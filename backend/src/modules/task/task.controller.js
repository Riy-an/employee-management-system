// modules/task/controller.js

const taskService = require("./task.service");

class TaskController {
  /**
   * Create Task
   * POST /tasks
   */
  async create(req, res, next) {
    try {
      const task = await taskService.create({
        ...req.body,
        createdById: req.user.id,
      });

      return res.status(201).json({
        success: true,
        message: "Task created successfully.",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get All Tasks
   * GET /tasks
   */
  async getAll(req, res, next) {
    try {
      const result = await taskService.getAll(req.query);

      return res.status(200).json({
        success: true,
        message: "Tasks fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Task By ID
   * GET /tasks/:id
   */
  async getById(req, res, next) {
    try {
      const task = await taskService.getById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Task fetched successfully.",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Logged-in User Assigned Tasks
   * GET /tasks/my-tasks
   */
  async getAssignedTasks(req, res, next) {
    try {
      const result = await taskService.getAssignedTasks(
        req.user.id,
        req.query
      );

      return res.status(200).json({
        success: true,
        message: "Assigned tasks fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Logged-in User Created Tasks
   * GET /tasks/created-by-me
   */
  async getCreatedTasks(req, res, next) {
    try {
      const result = await taskService.getCreatedTasks(
        req.user.id,
        req.query
      );

      return res.status(200).json({
        success: true,
        message: "Created tasks fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Task
   * PUT /tasks/:id
   */
  async update(req, res, next) {
    try {
      const task = await taskService.update(
        req.params.id,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "Task updated successfully.",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete Task
   * DELETE /tasks/:id
   */
  async delete(req, res, next) {
    try {
      const result = await taskService.delete(req.params.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Task Status
   * PATCH /tasks/:id/status
   */
  async updateStatus(req, res, next) {
    try {
      const task = await taskService.updateStatus(
        req.params.id,
        req.body.status
      );

      return res.status(200).json({
        success: true,
        message: "Task status updated successfully.",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add Task Comment
   * POST /tasks/:id/comments
   */
  async addComment(req, res, next) {
    try {
      const comment = await taskService.addComment(
        req.params.id,
        req.user.id,
        req.body.comment
      );

      return res.status(201).json({
        success: true,
        message: "Comment added successfully.",
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete Task Comment
   * DELETE /tasks/comments/:commentId
   */
  async deleteComment(req, res, next) {
    try {
      const result = await taskService.deleteComment(
        req.params.commentId
      );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Task Comments
   * GET /tasks/:id/comments
   */
  async getComments(req, res, next) {
    try {
      const comments = await taskService.getComments(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Comments fetched successfully.",
        data: comments,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Task Statistics
   * GET /tasks/statistics
   */
  async getStatistics(req, res, next) {
    try {
      const statistics = await taskService.getStatistics();

      return res.status(200).json({
        success: true,
        message: "Task statistics fetched successfully.",
        data: statistics,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();
