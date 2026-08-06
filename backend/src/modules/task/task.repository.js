// modules/task/repository.js

const { PrismaClient, TaskStatus, TaskPriority } = require("@prisma/client");

const prisma = new PrismaClient();

class TaskRepository {
  /**
   * Create Task
   */
  async create(data) {
    return prisma.task.create({
      data,
      include: {
        assignedTo: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });
  }

  /**
   * Get Task By ID
   */
  async findById(id) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        assignedTo: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });
  }

  /**
   * Get All Tasks
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      priority,
      assignedToId,
      createdById,
    } = options;

    const where = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedToId) where.assignedToId = assignedToId;
    if (createdById) where.createdById = createdById;

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.task.findMany({
        where,
        skip: (page - 1) * Number(limit),
        take: Number(limit),
        orderBy: [
          { priority: "desc" },
          { createdAt: "desc" },
        ],
        include: {
          assignedTo: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      }),
      prisma.task.count({ where }),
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
   * Get Tasks Assigned To User
   */
  async findAssignedTasks(userId, options = {}) {
    return this.findAll({
      ...options,
      assignedToId: userId,
    });
  }

  /**
   * Get Tasks Created By User
   */
  async findCreatedTasks(userId, options = {}) {
    return this.findAll({
      ...options,
      createdById: userId,
    });
  }

  /**
   * Update Task
   */
  async update(id, data) {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignedTo: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        comments: {
          include: {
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
   * Delete Task
   */
  async delete(id) {
    return prisma.task.delete({
      where: {
        id,
      },
    });
  }

  /**
   * Change Status
   */
  async updateStatus(id, status) {
    const data = {
      status,
    };

    if (status === TaskStatus.IN_PROGRESS) {
      data.startDate = new Date();
    }

    if (status === TaskStatus.COMPLETED) {
      data.completedAt = new Date();
    }

    return prisma.task.update({
      where: { id },
      data,
    });
  }

  /**
   * Add Comment
   */
  async addComment(data) {
    return prisma.taskComment.create({
      data,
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

  /**
   * Delete Comment
   */
  async deleteComment(id) {
    return prisma.taskComment.delete({
      where: {
        id,
      },
    });
  }

  /**
   * Get Task Comments
   */
  async getComments(taskId) {
    return prisma.taskComment.findMany({
      where: {
        taskId,
      },
      orderBy: {
        createdAt: "asc",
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
    });
  }

  /**
   * Dashboard Statistics
   */
  async getStatistics() {
    const [
      total,
      todo,
      inProgress,
      review,
      completed,
      cancelled,
      low,
      medium,
      high,
      urgent,
    ] = await prisma.$transaction([
      prisma.task.count(),
      prisma.task.count({
        where: {
          status: TaskStatus.TODO,
        },
      }),
      prisma.task.count({
        where: {
          status: TaskStatus.IN_PROGRESS,
        },
      }),
      prisma.task.count({
        where: {
          status: TaskStatus.REVIEW,
        },
      }),
      prisma.task.count({
        where: {
          status: TaskStatus.COMPLETED,
        },
      }),
      prisma.task.count({
        where: {
          status: TaskStatus.CANCELLED,
        },
      }),
      prisma.task.count({
        where: {
          priority: TaskPriority.LOW,
        },
      }),
      prisma.task.count({
        where: {
          priority: TaskPriority.MEDIUM,
        },
      }),
      prisma.task.count({
        where: {
          priority: TaskPriority.HIGH,
        },
      }),
      prisma.task.count({
        where: {
          priority: TaskPriority.URGENT,
        },
      }),
    ]);

    return {
      total,
      byStatus: {
        todo,
        inProgress,
        review,
        completed,
        cancelled,
      },
      byPriority: {
        low,
        medium,
        high,
        urgent,
      },
    };
  }
}

module.exports = new TaskRepository();