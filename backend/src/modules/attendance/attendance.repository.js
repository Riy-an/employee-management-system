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

      attendanceDate: {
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

  return await prisma.attendance.create({
    data: {
      employeeId,

      attendanceDate: today,

      checkIn: now,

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

  const now = new Date();

  let totalWorkingHours = 0;

  if (attendance.checkIn) {
    const milliseconds = now - attendance.checkIn;

    totalWorkingHours = Number(
      (milliseconds / (1000 * 60 * 60)).toFixed(2)
    );
  }

  return await prisma.attendance.update({
    where: {
      id: attendanceId,
    },

    data: {
      checkOut: now,
      totalWorkingHours,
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
  {
    page = 1,
    limit = 10,
  }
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
      attendanceDate: "desc",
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

  /*
  |--------------------------------------------------------------------------
  | Employee Filter
  |--------------------------------------------------------------------------
  */

  if (employeeId) {
    where.employeeId = Number(employeeId);
  }

  /*
  |--------------------------------------------------------------------------
  | Date Filter
  |--------------------------------------------------------------------------
  */

  if (date) {
    const start = new Date(date);

    start.setHours(0, 0, 0, 0);

    const end = new Date(start);

    end.setDate(end.getDate() + 1);

    where.attendanceDate = {
      gte: start,
      lt: end,
    };
  }

  const attendance = await prisma.attendance.findMany({
    where,

    include: attendanceInclude,

    orderBy: {
      attendanceDate: "desc",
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
            ? `${process.env.BASE_URL}/uploads/profile/${attendance.employee.profileImage}`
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