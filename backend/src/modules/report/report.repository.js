// modules/report/repository.js

const { AttendanceStatus, LeaveStatus, PayrollStatus } = require("@prisma/client");
const prisma = require("../../config/prisma");

class ReportRepository {
  /* -------------------------------------------------------------------------- */
  /*                             Dashboard Summary                              */
  /* -------------------------------------------------------------------------- */

  async getDashboardSummary() {
    const [
      employees,
      departments,
      designations,
      tasks,
      pendingTasks,
      leaves,
      pendingLeaves,
      payrolls,
      pendingPayrolls,
      screenshots,
    ] = await prisma.$transaction([
      prisma.employee.count(),
      prisma.department.count(),
      prisma.designation.count(),
      prisma.task.count(),
      prisma.task.count({
        where: {
          status: {
            in: ["TODO", "IN_PROGRESS", "REVIEW"],
          },
        },
      }),
      prisma.leave.count(),
      prisma.leave.count({
        where: {
          status: LeaveStatus.PENDING,
        },
      }),
      prisma.payroll.count(),
      prisma.payroll.count({
        where: {
          status: PayrollStatus.PENDING,
        },
      }),
      prisma.screenshot.count(),
    ]);

    const weeklyAttendance = await this.getWeeklyAttendanceSummary();

    return {
      employees,
      departments,
      designations,
      tasks,
      pendingTasks,
      leaves,
      pendingLeaves,
      payrolls,
      pendingPayrolls,
      screenshots,
      weeklyAttendance,
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                           Employee Report                                  */
  /* -------------------------------------------------------------------------- */

  async getEmployeeReport(options = {}) {
    const {
      page = 1,
      limit = 10,
      departmentId,
      designationId,
      status,
      search,
    } = options;

    const where = {};

    if (departmentId) where.departmentId = departmentId;
    if (designationId) where.designationId = designationId;
    if (status) where.status = status;

    if (search) {
      where.OR = [
        {
          firstName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          lastName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          employeeCode: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.employee.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          firstName: "asc",
        },
        include: {
          department: true,
          designation: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      }),
      prisma.employee.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                           Attendance Report                                */
  /* -------------------------------------------------------------------------- */

  async getAttendanceReport(options = {}) {
    const {
      page = 1,
      limit = 10,
      employeeId,
      status,
      fromDate,
      toDate,
    } = options;

    const where = {};

    if (employeeId) where.employeeId = employeeId;
    if (status) where.status = status;

    if (fromDate || toDate) {
      where.date = {};

      if (fromDate) where.date.gte = new Date(fromDate);
      if (toDate) where.date.lte = new Date(toDate);
    }

    const [data, total] = await prisma.$transaction([
      prisma.attendance.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          date: "desc",
        },
        include: {
          employee: {
            include: {
              department: true,
              designation: true,
            },
          },
        },
      }),
      prisma.attendance.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                              Leave Report                                  */
  /* -------------------------------------------------------------------------- */

  async getLeaveReport(options = {}) {
    const {
      page = 1,
      limit = 10,
      employeeId,
      status,
      type,
      fromDate,
      toDate,
    } = options;

    const where = {};

    if (employeeId) where.employeeId = employeeId;
    if (status) where.status = status;
    if (type) where.type = type;

    if (fromDate || toDate) {
      where.startDate = {};

      if (fromDate) where.startDate.gte = new Date(fromDate);
      if (toDate) where.startDate.lte = new Date(toDate);
    }

    const [data, total] = await prisma.$transaction([
      prisma.leave.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          createdAt: "desc",
        },
        include: {
          employee: {
            include: {
              department: true,
              designation: true,
            },
          },
          approvedBy: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      }),
      prisma.leave.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                              Payroll Report                                */
  /* -------------------------------------------------------------------------- */

  async getPayrollReport(options = {}) {
    const {
      page = 1,
      limit = 10,
      employeeId,
      month,
      year,
      status,
    } = options;

    const where = {};

    if (employeeId) where.employeeId = employeeId;
    if (month) where.month = Number(month);
    if (year) where.year = Number(year);
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.payroll.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: [
          {
            year: "desc",
          },
          {
            month: "desc",
          },
        ],
        include: {
          employee: {
            include: {
              department: true,
              designation: true,
            },
          },
        },
      }),
      prisma.payroll.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                          Weekly 7-Day Attendance Breakdown                */
  /* -------------------------------------------------------------------------- */

  async getWeeklyAttendanceSummary(month, year) {
    const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const dayIndexMap = { 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday", 0: "Sunday" };

    let startDate, endDate;
    if (month && year) {
      startDate = new Date(Number(year), Number(month) - 1, 1, 0, 0, 0, 0);
      endDate = new Date(Number(year), Number(month), 0, 23, 59, 59, 999);
    } else {
      const now = new Date();
      const currentDay = now.getDay();
      const diffToMon = now.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
      startDate = new Date(now.setDate(diffToMon));
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    }

    const records = await prisma.attendance.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        date: true,
        status: true,
      },
    });

    const dayCounts = {
      Monday: { name: "Monday", Present: 0, Absent: 0, Late: 0 },
      Tuesday: { name: "Tuesday", Present: 0, Absent: 0, Late: 0 },
      Wednesday: { name: "Wednesday", Present: 0, Absent: 0, Late: 0 },
      Thursday: { name: "Thursday", Present: 0, Absent: 0, Late: 0 },
      Friday: { name: "Friday", Present: 0, Absent: 0, Late: 0 },
      Saturday: { name: "Saturday", Present: 0, Absent: 0, Late: 0 },
      Sunday: { name: "Sunday", Present: 0, Absent: 0, Late: 0 },
    };

    records.forEach((rec) => {
      const dayName = dayIndexMap[rec.date.getDay()];
      if (dayCounts[dayName]) {
        if (rec.status === "PRESENT") dayCounts[dayName].Present += 1;
        else if (rec.status === "ABSENT") dayCounts[dayName].Absent += 1;
        else if (rec.status === "LATE") dayCounts[dayName].Late += 1;
      }
    });

    return daysOrder.map((d) => dayCounts[d]);
  }

  /* -------------------------------------------------------------------------- */
  /*                          Monthly Attendance Summary                        */
  /* -------------------------------------------------------------------------- */

  async getMonthlyAttendanceSummary(month, year) {
    const startDate = new Date(Number(year), Number(month) - 1, 1, 0, 0, 0, 0);
    const endDate = new Date(Number(year), Number(month), 0, 23, 59, 59, 999);

    const statusGroup = await prisma.attendance.groupBy({
      by: ["status"],
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      _count: {
        id: true,
      },
    });

    const weeklyData = await this.getWeeklyAttendanceSummary(month, year);

    return {
      statusGroup,
      weeklyData,
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                             Leave Summary                                  */
  /* -------------------------------------------------------------------------- */

  async getLeaveSummary() {
    return prisma.leave.groupBy({
      by: ["status"],
      _count: {
        id: true,
      },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                            Payroll Summary                                 */
  /* -------------------------------------------------------------------------- */

  async getPayrollSummary() {
    return prisma.payroll.aggregate({
      _count: {
        id: true,
      },
      _sum: {
        basicSalary: true,
        allowance: true,
        bonus: true,
        deduction: true,
        tax: true,
        netSalary: true,
      },
    });
  }
}

module.exports = new ReportRepository();