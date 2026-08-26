// modules/screenshot/repository.js

const prisma = require("../../config/prisma");
const fs = require("fs");
const path = require("path");

class ScreenshotRepository {
  /**
   * Helper to delete physical screenshot file from uploads directory
   */
  deletePhysicalFile(imageUrl) {
    if (!imageUrl) return;
    try {
      const filename = path.basename(imageUrl);
      const filePath = path.join(__dirname, "../../uploads/screenshots", filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.error(`[ScreenshotRepository] Failed to delete file ${imageUrl}:`, err);
    }
  }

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
      limit = 50,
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
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        where.capturedAt.lte = end;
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
   * Delete Single Screenshot
   */
  async delete(id) {
    const screenshot = await this.findById(id);
    if (screenshot) {
      this.deletePhysicalFile(screenshot.imageUrl);
      return prisma.screenshot.delete({
        where: { id },
      });
    }
    return null;
  }

  /**
   * Bulk Delete Screenshots by IDs
   */
  async bulkDelete(ids = []) {
    if (!ids || ids.length === 0) return { count: 0 };

    const screenshots = await prisma.screenshot.findMany({
      where: { id: { in: ids } },
      select: { id: true, imageUrl: true },
    });

    for (const item of screenshots) {
      this.deletePhysicalFile(item.imageUrl);
    }

    const result = await prisma.screenshot.deleteMany({
      where: { id: { in: ids } },
    });

    return { count: result.count };
  }

  /**
   * Delete Screenshots in Date Range
   */
  async deleteDateRange({ fromDate, toDate, includePermanent = false }) {
    if (!fromDate || !toDate) {
      throw new Error("Both start date and end date are required.");
    }

    const start = new Date(fromDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(toDate);
    end.setHours(23, 59, 59, 999);

    const where = {
      capturedAt: {
        gte: start,
        lte: end,
      },
    };

    if (!includePermanent) {
      where.isPermanent = false;
    }

    const screenshots = await prisma.screenshot.findMany({
      where,
      select: { id: true, imageUrl: true, isPermanent: true },
    });

    for (const item of screenshots) {
      this.deletePhysicalFile(item.imageUrl);
    }

    const result = await prisma.screenshot.deleteMany({
      where,
    });

    return { count: result.count, screenshots };
  }

  /**
   * Toggle Permanent Status
   */
  async togglePermanent(id) {
    const screenshot = await this.findById(id);
    if (!screenshot) throw new Error("Screenshot not found.");

    return prisma.screenshot.update({
      where: { id },
      data: {
        isPermanent: !screenshot.isPermanent,
      },
      include: {
        employee: {
          include: {
            user: {
              select: { id: true, username: true, email: true },
            },
          },
        },
      },
    });
  }

  /**
   * Cleanup Non-Permanent Screenshots Older than 7 Days
   */
  async cleanupOldScreenshots() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const expiredScreenshots = await prisma.screenshot.findMany({
      where: {
        createdAt: { lt: sevenDaysAgo },
        isPermanent: false,
      },
      select: { id: true, imageUrl: true },
    });

    if (expiredScreenshots.length > 0) {
      for (const item of expiredScreenshots) {
        this.deletePhysicalFile(item.imageUrl);
      }

      const idsToDelete = expiredScreenshots.map((item) => item.id);
      const result = await prisma.screenshot.deleteMany({
        where: { id: { in: idsToDelete } },
      });

      console.log(`[7-Day Cleanup] Removed ${result.count} expired non-permanent screenshots.`);
      return result.count;
    }

    return 0;
  }

  /**
   * Screenshot Statistics
   */
  async getStatistics() {
    const [
      total,
      today,
      permanentCount,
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

      prisma.screenshot.count({
        where: {
          isPermanent: true,
        },
      }),
    ]);

    return {
      total,
      today,
      permanentCount,
    };
  }
}

module.exports = new ScreenshotRepository();