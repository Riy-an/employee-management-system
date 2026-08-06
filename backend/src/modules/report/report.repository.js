// modules/report/repository.js

const { PrismaClient, AttendanceStatus, LeaveStatus, PayrollStatus } = require("@prisma/client");

const prisma = new PrismaClient();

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
  /*                          Monthly Attendance Summary                        */
  /* -------------------------------------------------------------------------- */

  async getMonthlyAttendanceSummary(month, year) {
    return prisma.attendance.groupBy({
      by: ["status"],
      where: {
        date: {
          gte: new Date(year, month - 1, 1),
          lt: new Date(year, month, 1),
        },
      },
      _count: {
        id: true,
      },
    });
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