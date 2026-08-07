// modules/payroll/repository.js

const { PayrollStatus } = require("@prisma/client");
const prisma = require("../../config/prisma");

class PayrollRepository {
  /**
   * Create Payroll
   */
  async create(data) {
    return prisma.payroll.create({
      data,
      include: {
        employee: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
            department: true,
            designation: true,
          },
        },
      },
    });
  }

  /**
   * Find Payroll By ID
   */
  async findById(id) {
    return prisma.payroll.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
            department: true,
            designation: true,
          },
        },
      },
    });
  }

  /**
   * Find Existing Payroll
   */
  async findExisting(employeeId, month, year) {
    return prisma.payroll.findUnique({
      where: {
        employeeId_month_year: {
          employeeId,
          month,
          year,
        },
      },
    });
  }

  /**
   * Get Payroll List
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      employeeId,
      month,
      year,
      status,
      search,
    } = options;

    const where = {};

    if (employeeId) where.employeeId = employeeId;
    if (month) where.month = Number(month);
    if (year) where.year = Number(year);
    if (status) where.status = status;

    if (search) {
      where.employee = { is: {
        OR: [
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
        ],
      } };
    }

    const [data, total] = await prisma.$transaction([
      prisma.payroll.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: [
          { year: "desc" },
          { month: "desc" },
          { createdAt: "desc" },
        ],
        include: {
          employee: {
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
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Update Payroll
   */
  async update(id, data) {
    return prisma.payroll.update({
      where: { id },
      data,
      include: {
        employee: {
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
        },
      },
    });
  }

  /**
   * Delete Payroll
   */
  async delete(id) {
    return prisma.payroll.delete({
      where: { id },
    });
  }

  /**
   * Mark Payroll As Paid
   */
  async markAsPaid(id) {
    return prisma.payroll.update({
      where: { id },
      data: {
        status: PayrollStatus.PAID,
        paymentDate: new Date(),
      },
      include: {
        employee: {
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
        },
      },
    });
  }

  /**
   * Cancel Payroll
   */
  async cancel(id) {
    return prisma.payroll.update({
      where: { id },
      data: {
        status: PayrollStatus.CANCELLED,
      },
    });
  }

  /**
   * Employee Payroll History
   */
  async findByEmployee(employeeId, options = {}) {
    const {
      page = 1,
      limit = 10,
    } = options;

    const [data, total] = await prisma.$transaction([
      prisma.payroll.findMany({
        where: {
          employeeId,
        },
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: [
          { year: "desc" },
          { month: "desc" },
        ],
      }),
      prisma.payroll.count({
        where: {
          employeeId,
        },
      }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Payroll Statistics
   */
  async getStatistics() {
    const [
      total,
      pending,
      paid,
      cancelled,
      totalNetSalary,
    ] = await prisma.$transaction([
      prisma.payroll.count(),

      prisma.payroll.count({
        where: {
          status: PayrollStatus.PENDING,
        },
      }),

      prisma.payroll.count({
        where: {
          status: PayrollStatus.PAID,
        },
      }),

      prisma.payroll.count({
        where: {
          status: PayrollStatus.CANCELLED,
        },
      }),

      prisma.payroll.aggregate({
        _sum: {
          netSalary: true,
        },
      }),
    ]);

    return {
      total,
      pending,
      paid,
      cancelled,
      totalNetSalary: totalNetSalary._sum.netSalary || 0,
    };
  }
}

module.exports = new PayrollRepository();
