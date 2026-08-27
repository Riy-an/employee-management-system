const prisma = require("../../config/prisma");

/*
|--------------------------------------------------------------------------
| Includes
|--------------------------------------------------------------------------
*/

const attendanceInclude = {
  employee: {
    include: {
      department: true,
      designation: true,
      user: {
        select: {
          id: true,
          email: true,
        },
      },
    },
  },
};

/*
|--------------------------------------------------------------------------
| Get Employee By User ID
|--------------------------------------------------------------------------
*/

const getEmployeeByUserId = async (userId) => {
  return await prisma.employee.findUnique({
    where: {
      userId,
    },
  });
};

/*
|--------------------------------------------------------------------------
| Get Today's Attendance
|--------------------------------------------------------------------------
*/

const getTodayAttendance = async (employeeId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  return await prisma.attendance.findFirst({
    where: {
      employeeId,
      date: {
        gte: today,
        lt: tomorrow,
      },
    },
    include: attendanceInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Clock In
|--------------------------------------------------------------------------
*/

const clockIn = async (employeeId) => {
  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await getTodayAttendance(employeeId);

  if (existing) {
    return await prisma.attendance.update({
      where: {
        id: existing.id,
      },
      data: {
        checkIn: now,
        checkOut: null,
        breakIn: null,
        breakOut: null,
        workHours: existing.workHours || 0,
        status: "PRESENT",
      },
      include: attendanceInclude,
    });
  }

  return await prisma.attendance.create({
    data: {
      employeeId,
      date: today,
      checkIn: now,
      workHours: 0,
      status: "PRESENT",
    },
    include: attendanceInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Break In
|--------------------------------------------------------------------------
*/

const breakIn = async (attendanceId) => {
  return await prisma.attendance.update({
    where: {
      id: attendanceId,
    },
    data: {
      breakIn: new Date(),
      breakOut: null,
    },
    include: attendanceInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Break Out
|--------------------------------------------------------------------------
*/

const breakOut = async (attendanceId) => {
  return await prisma.attendance.update({
    where: {
      id: attendanceId,
    },
    data: {
      breakOut: new Date(),
    },
    include: attendanceInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Clock Out
|--------------------------------------------------------------------------
*/

const clockOut = async (attendanceId) => {
  const attendance = await prisma.attendance.findUnique({
    where: {
      id: attendanceId,
    },
  });

  if (!attendance) {
    throw new Error("Attendance record not found.");
  }

  const now = new Date();
  let sessionWorkingHours = 0;

  if (attendance.checkIn) {
    let durationMs = now - new Date(attendance.checkIn);

    if (attendance.breakIn && attendance.breakOut) {
      const breakMs = new Date(attendance.breakOut) - new Date(attendance.breakIn);
      if (breakMs > 0) {
        durationMs -= breakMs;
      }
    }

    sessionWorkingHours = Number(
      (Math.max(0, durationMs) / (1000 * 60 * 60)).toFixed(2)
    );
  }

  const previousWorkHours = attendance.workHours ? Number(attendance.workHours) : 0;
  const totalWorkHours = Number((previousWorkHours + sessionWorkingHours).toFixed(2));

  return await prisma.attendance.update({
    where: {
      id: attendanceId,
    },
    data: {
      checkOut: now,
      workHours: totalWorkHours,
    },
    include: attendanceInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Get Attendance History (Employee)
|--------------------------------------------------------------------------
*/

const getAttendanceHistory = async (
  employeeId,
  { page = 1, limit = 10 }
) => {
  page = Number(page);
  limit = Number(limit);

  const skip = (page - 1) * limit;

  const where = {
    employeeId,
  };

  const attendance = await prisma.attendance.findMany({
    where,
    include: attendanceInclude,
    orderBy: {
      date: "desc",
    },
    skip,
    take: limit,
  });

  const total = await prisma.attendance.count({
    where,
  });

  return {
    attendance,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/*
|--------------------------------------------------------------------------
| Get All Attendance (Admin)
|--------------------------------------------------------------------------
*/

const getAllAttendance = async ({
  page = 1,
  limit = 10,
  employeeId,
  date,
}) => {
  page = Number(page);
  limit = Number(limit);

  const skip = (page - 1) * limit;

  const where = {};

  if (employeeId) {
    where.employeeId = employeeId;
  }

  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    where.date = {
      gte: start,
      lt: end,
    };
  }

  const attendance = await prisma.attendance.findMany({
    where,
    include: attendanceInclude,
    orderBy: {
      date: "desc",
    },
    skip,
    take: limit,
  });

  const total = await prisma.attendance.count({
    where,
  });

  return {
    attendance,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/*
|--------------------------------------------------------------------------
| Build Response
|--------------------------------------------------------------------------
*/

const buildAttendanceResponse = (attendance) => {
  if (!attendance) return attendance;

  if (Array.isArray(attendance)) {
    return attendance.map(buildAttendanceResponse);
  }

  return {
    ...attendance,
    employee: attendance.employee
      ? {
          ...attendance.employee,
          profileImage: attendance.employee.profileImage
            ? `${process.env.BASE_URL || ""}/uploads/profile/${attendance.employee.profileImage}`
            : null,
        }
      : null,
  };
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  getEmployeeByUserId,
  getTodayAttendance,
  clockIn,
  breakIn,
  breakOut,
  clockOut,
  getAttendanceHistory,
  getAllAttendance,
  buildAttendanceResponse,
};
