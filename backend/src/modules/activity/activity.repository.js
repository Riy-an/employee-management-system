// modules/activity/repository.js

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

class ActivityRepository {
  /* -------------------------------------------------------------------------- */
  /*                               Activity Logs                                */
  /* -------------------------------------------------------------------------- */

  async createActivity(data) {
    return prisma.activityLog.create({
      data,
    });
  }

  async getActivityById(id) {
    return prisma.activityLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async getActivities(options = {}) {
    const {
      page = 1,
      limit = 10,
      userId,
      action,
      module,
      search,
    } = options;

    const where = {};

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (module) where.module = module;

    if (search) {
      where.description = {
        contains: search,
        mode: "insensitive",
      };
    }

    const [data, total] = await prisma.$transaction([
      prisma.activityLog.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      }),
      prisma.activityLog.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteActivity(id) {
    return prisma.activityLog.delete({
      where: { id },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                                 Audit Logs                                 */
  /* -------------------------------------------------------------------------- */

  async createAudit(data) {
    return prisma.auditLog.create({
      data,
    });
  }

  async getAuditById(id) {
    return prisma.auditLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async getAudits(options = {}) {
    const {
      page = 1,
      limit = 10,
      userId,
      action,
      tableName,
      recordId,
    } = options;

    const where = {};

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (tableName) where.tableName = tableName;
    if (recordId) where.recordId = recordId;

    const [data, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteAudit(id) {
    return prisma.auditLog.delete({
      where: {
        id,
      },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                               Notifications                                */
  /* -------------------------------------------------------------------------- */

  async createNotification(data) {
    return prisma.notification.create({
      data,
    });
  }

  async getNotificationById(id) {
    return prisma.notification.findUnique({
      where: { id },
    });
  }

  async getNotifications(userId, options = {}) {
    const {
      page = 1,
      limit = 10,
      isRead,
      type,
    } = options;

    const where = {
      userId,
    };

    if (typeof isRead !== "undefined") {
      where.isRead = isRead === "true" || isRead === true;
    }

    if (type) where.type = type;

    const [data, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async markNotificationAsRead(id) {
    return prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
      },
    });
  }

  async markAllNotificationsAsRead(userId) {
    return prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });
  }

  async deleteNotification(id) {
    return prisma.notification.delete({
      where: { id },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                               Announcements                                */
  /* -------------------------------------------------------------------------- */

  async createAnnouncement(data) {
    return prisma.announcement.create({
      data,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async getAnnouncementById(id) {
    return prisma.announcement.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async getAnnouncements(options = {}) {
    const {
      page = 1,
      limit = 10,
      published,
      search,
    } = options;

    const where = {};

    if (typeof published !== "undefined") {
      where.published =
        published === true || published === "true";
    }

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          content: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.announcement.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          createdAt: "desc",
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      }),
      prisma.announcement.count({ where }),
    ]);

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateAnnouncement(id, data) {
    return prisma.announcement.update({
      where: { id },
      data,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async deleteAnnouncement(id) {
    return prisma.announcement.delete({
      where: {
        id,
      },
    });
  }
}

module.exports = new ActivityRepository();