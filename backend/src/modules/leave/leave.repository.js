// modules/leave/repository.js

const { LeaveStatus } = require("@prisma/client");
const prisma = require("../../config/prisma");

class LeaveRepository {
  /**
   * Create Leave
   */
  async create(data) {
    return prisma.leave.create({
      data,
      include: {
        employee: {
          include: {
            department: true,
            designation: true,
            user: {
              select: {
                id: true,
                email: true,
                username: true,
              },
            },
          },
        },
        approvedBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Find by ID
   */
  async findById(id) {
    return prisma.leave.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            department: true,
            designation: true,
            user: {
              select: {
                id: true,
                email: true,
                username: true,
              },
            },
          },
        },
        approvedBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Find by Employee
   */
  async findByEmployee(employeeId, options = {}) {
    const {
      page = 1,
      limit = 10,
      status,
      type,
      fromDate,
      toDate,
    } = options;

    const where = {
      employeeId,
    };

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
        skip: (page - 1) * limit,
        take: Number(limit),
        orderBy: {
          createdAt: "desc",
        },
        include: {
          approvedBy: {
            select: {
              id: true,
              username: true,
              email: true,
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
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get All Leaves
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      status,
      type,
      employeeId,
      search,
    } = options;

    const where = {};

    if (status) where.status = status;
    if (type) where.type = type;
    if (employeeId) where.employeeId = employeeId;

    if (search) {
      where.OR = [
        {
          reason: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          employee: { is: {
            firstName: {
              contains: search,
              mode: "insensitive",
            },
          } },
        },
        {
          employee: { is: {
            lastName: {
              contains: search,
              mode: "insensitive",
            },
          } },
        },
        {
          employee: { is: {
            employeeCode: {
              contains: search,
              mode: "insensitive",
            },
          } },
        },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.leave.findMany({
        where,
        skip: (page - 1) * limit,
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
              email: true,
            },
          },
        },
      }),
      prisma.leave.count({
        where,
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
   * Update Leave
   */
  async update(id, data) {
    return prisma.leave.update({
      where: { id },
      data,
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
            email: true,
          },
        },
      },
    });
  }

  /**
   * Delete Leave
   */
  async delete(id) {
    return prisma.leave.delete({
      where: { id },
    });
  }

  /**
   * Approve Leave
   */
  async approve(id, approvedById) {
    return prisma.leave.update({
      where: { id },
      data: {
        status: LeaveStatus.APPROVED,
        approvedById,
        approvedAt: new Date(),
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
            email: true,
          },
        },
      },
    });
  }

  /**
   * Reject Leave
   */
  async reject(id, approvedById) {
    return prisma.leave.update({
      where: { id },
      data: {
        status: LeaveStatus.REJECTED,
        approvedById,
        approvedAt: new Date(),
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
            email: true,
          },
        },
      },
    });
  }

  /**
   * Cancel Leave
   */
  async cancel(id) {
    return prisma.leave.update({
      where: { id },
      data: {
        status: LeaveStatus.CANCELLED,
      },
    });
  }

  /**
   * Check overlapping leave
   */
  async hasOverlappingLeave(employeeId, startDate, endDate, excludeId = null) {
    const where = {
      employeeId,
      status: {
        in: [LeaveStatus.PENDING, LeaveStatus.APPROVED],
      },
      AND: [
        {
          startDate: {
            lte: new Date(endDate),
          },
        },
        {
          endDate: {
            gte: new Date(startDate),
          },
        },
      ],
    };

    if (excludeId) {
      where.NOT = {
        id: excludeId,
      };
    }

    const leave = await prisma.leave.findFirst({
      where,
    });

    return !!leave;
  }

  /**
   * Employee Leave Summary
   */
  async getLeaveSummary(employeeId) {
    const leaves = await prisma.leave.groupBy({
      by: ["status", "type"],
      where: {
        employeeId,
      },
      _count: {
        id: true,
      },
      _sum: {
        totalDays: true,
      },
    });

    return leaves;
  }

  /**
   * Pending Count
   */
  async countPending() {
    return prisma.leave.count({
      where: {
        status: LeaveStatus.PENDING,
      },
    });
  }

  /**
   * Dashboard Statistics
   */
  async getStatistics() {
    const [
      total,
      pending,
      approved,
      rejected,
      cancelled,
    ] = await prisma.$transaction([
      prisma.leave.count(),
      prisma.leave.count({
        where: {
          status: LeaveStatus.PENDING,
        },
      }),
      prisma.leave.count({
        where: {
          status: LeaveStatus.APPROVED,
        },
      }),
      prisma.leave.count({
        where: {
          status: LeaveStatus.REJECTED,
        },
      }),
      prisma.leave.count({
        where: {
          status: LeaveStatus.CANCELLED,
        },
      }),
    ]);

    return {
      total,
      pending,
      approved,
      rejected,
      cancelled,
    };
  }

  /**
   * Get Employee by User ID
   */
  async getEmployeeByUserId(userId) {
    return prisma.employee.findUnique({
      where: { userId },
    });
  }

  /**
   * Get Employee by ID
   */
  async getEmployeeById(id) {
    return prisma.employee.findUnique({
      where: { id },
    });
  }
}

module.exports = new LeaveRepository();
