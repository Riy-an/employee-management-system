// modules/task/service.js

const repository = require("./task.repository");
const { TaskStatus } = require("@prisma/client");

class TaskService {
  /**
   * Create Task
   */
  async create(payload) {
    const {
      title,
      description,
      priority,
      dueDate,
      assignedToId,
      createdById,
    } = payload;

    const task = await repository.create({
      title,
      description,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      assignedToId,
      createdById,
    });

    return task;
  }

  /**
   * Get Task By ID
   */
  async getById(id) {
    const task = await repository.findById(id);

    if (!task) {
      throw new Error("Task not found.");
    }

    return task;
  }

  /**
   * Get All Tasks
   */
  async getAll(query) {
    return repository.findAll(query);
  }

  /**
   * Get Tasks Assigned To User
   */
  async getAssignedTasks(userId, query) {
    return repository.findAssignedTasks(userId, query);
  }

  /**
   * Get Tasks Created By User
   */
  async getCreatedTasks(userId, query) {
    return repository.findCreatedTasks(userId, query);
  }

  /**
   * Update Task
   */
  async update(id, payload) {
    const existing = await repository.findById(id);

    if (!existing) {
      throw new Error("Task not found.");
    }

    const data = {
      ...payload,
    };

    if (payload.dueDate) {
      data.dueDate = new Date(payload.dueDate);
    }

    if (payload.startDate) {
      data.startDate = new Date(payload.startDate);
    }

    if (payload.completedAt) {
      data.completedAt = new Date(payload.completedAt);
    }

    return repository.update(id, data);
  }

  /**
   * Delete Task
   */
  async delete(id) {
    const task = await repository.findById(id);

    if (!task) {
      throw new Error("Task not found.");
    }

    await repository.delete(id);

    return {
      message: "Task deleted successfully.",
    };
  }

  /**
   * Change Task Status
   */
  async updateStatus(id, status) {
    const task = await repository.findById(id);

    if (!task) {
      throw new Error("Task not found.");
    }

    if (!Object.values(TaskStatus).includes(status)) {
      throw new Error("Invalid task status.");
    }

    return repository.updateStatus(id, status);
  }

  /**
   * Add Comment
   */
  async addComment(taskId, userId, comment) {
    const task = await repository.findById(taskId);

    if (!task) {
      throw new Error("Task not found.");
    }

    return repository.addComment({
      taskId,
      userId,
      comment,
    });
  }

  /**
   * Delete Comment
   */
  async deleteComment(commentId) {
    await repository.deleteComment(commentId);

    return {
      message: "Comment deleted successfully.",
    };
  }

  /**
   * Get Task Comments
   */
  async getComments(taskId) {
    const task = await repository.findById(taskId);

    if (!task) {
      throw new Error("Task not found.");
    }

    return repository.getComments(taskId);
  }

  /**
   * Task Statistics
   */
  async getStatistics() {
    return repository.getStatistics();
  }
}

module.exports = new TaskService();
