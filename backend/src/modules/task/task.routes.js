// modules/task/routes.js

const express = require("express");
const controller = require("./task.controller");
const validation = require("./task.validation");

// Update these paths according to your project structure
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/**
 * ==========================================================
 * Task Management Routes
 * Base Route: /api/v1/tasks
 * ==========================================================
 */

/**
 * Dashboard Statistics
 */
router.get(
  "/statistics",
  authenticate,
  controller.getStatistics
);

/**
 * Logged-in User Tasks
 */
router.get(
  "/my-tasks",
  authenticate,
  validate(validation.listTasks, "query"),
  controller.getAssignedTasks
);

router.get(
  "/created-by-me",
  authenticate,
  validate(validation.listTasks, "query"),
  controller.getCreatedTasks
);

/**
 * Task Comments
 */
router.get(
  "/:id/comments",
  authenticate,
  validate(validation.taskId, "params"),
  controller.getComments
);

router.post(
  "/:id/comments",
  authenticate,
  validate(validation.taskId, "params"),
  validate(validation.addComment),
  controller.addComment
);

router.delete(
  "/comments/:commentId",
  authenticate,
  validate(validation.commentId, "params"),
  controller.deleteComment
);

/**
 * Update Task Status
 */
router.patch(
  "/:id/status",
  authenticate,
  validate(validation.taskId, "params"),
  validate(validation.updateTaskStatus),
  controller.updateStatus
);

/**
 * CRUD
 */
router.get(
  "/",
  authenticate,
  validate(validation.listTasks, "query"),
  controller.getAll
);

router.get(
  "/:id",
  authenticate,
  validate(validation.taskId, "params"),
  controller.getById
);

router.post(
  "/",
  authenticate,
  // authorize("ADMIN", "MANAGER"),
  validate(validation.createTask),
  controller.create
);

router.put(
  "/:id",
  authenticate,
  // authorize("ADMIN", "MANAGER"),
  validate(validation.taskId, "params"),
  validate(validation.updateTask),
  controller.update
);

router.delete(
  "/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.taskId, "params"),
  controller.delete
);

module.exports = router;
