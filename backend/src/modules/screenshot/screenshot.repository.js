// modules/screenshot/repository.js

const prisma = require("../../config/prisma");

class ScreenshotRepository {
  /**
   * Get Employee By User ID
   */
  async getEmployeeByUserId(userId) {
    return prisma.employee.findUnique({
      where: { userId },
    });
  }

  /**
   * Create Screenshot
   */
  async create(data) {
    return prisma.screenshot.create({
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
   * Get Screenshot By ID
   */
  async findById(id) {
    return prisma.screenshot.findUnique({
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
   * Get All Screenshots
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      employeeId,
      fromDate,
      toDate,
    } = options;

    const where = {};

    if (employeeId) where.employeeId = employeeId;

    if (fromDate || toDate) {
      where.capturedAt = {};

      if (fromDate) {
        where.capturedAt.gte = new Date(fromDate);
      }

      if (toDate) {
        where.capturedAt.lte = new Date(toDate);
      }
    }

    const [data, total] = await prisma.$transaction([
      prisma.screenshot.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          capturedAt: "desc",
        },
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
      }),

      prisma.screenshot.count({
        where,
      }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  /**
   * Get Employee Screenshots
   */
  async findByEmployee(employeeId, options = {}) {
    return this.findAll({
      ...options,
      employeeId,
    });
  }

  /**
   * Delete Screenshot
   */
  async delete(id) {
    return prisma.screenshot.delete({
      where: {
        id,
      },
    });
  }

  /**
   * Screenshot Statistics
   */
  async getStatistics() {
    const [
      total,
      today,
    ] = await prisma.$transaction([
      prisma.screenshot.count(),

      prisma.screenshot.count({
        where: {
          capturedAt: {
            gte: new Date(
              new Date().setHours(0, 0, 0, 0)
            ),
          },
        },
      }),
    ]);

    return {
      total,
      today,
    };
  }
}

module.exports = new ScreenshotRepository();