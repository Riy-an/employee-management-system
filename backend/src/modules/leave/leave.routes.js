// modules/leave/routes.js

const express = require("express");
const controller = require("./leave.controller");
const validation = require("./leave.validation");

// Update these paths if your project structure differs
const validate = require("../../middlewares/validation");
const authenticate = require("../../middlewares/authenticate");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/**
 * ==========================================================
 * Leave Management Routes
 * Base Route: /api/v1/leaves
 * ==========================================================
 */

// Dashboard / Statistics
router.get(
  "/statistics",
  authenticate,
  controller.getStatistics
);

router.get(
  "/pending/count",
  authenticate,
  controller.getPendingCount
);

// Employee Leave Summary
router.get(
  "/summary/:employeeId",
  authenticate,
  validate(validation.employeeId, "params"),
  controller.getSummary
);

// Employee Leave History
router.get(
  "/employee/:employeeId",
  authenticate,
  validate(validation.employeeId, "params"),
  validate(validation.employeeLeaveQuery, "query"),
  controller.getEmployeeLeaves
);

// Get All Leaves
router.get(
  "/",
  authenticate,
  validate(validation.listLeaves, "query"),
  controller.getAll
);

// Get Leave By ID
router.get(
  "/:id",
  authenticate,
  validate(validation.leaveId, "params"),
  controller.getById
);

// Apply Leave
router.post(
  "/",
  authenticate,
  validate(validation.createLeave),
  controller.create
);

// Update Leave
router.put(
  "/:id",
  authenticate,
  validate(validation.leaveId, "params"),
  validate(validation.updateLeave),
  controller.update
);

// Delete Leave
router.delete(
  "/:id",
  authenticate,
  validate(validation.leaveId, "params"),
  controller.delete
);

// Approve Leave
router.patch(
  "/:id/approve",
  authenticate,
  validate(validation.leaveId, "params"),
  // authorize("ADMIN", "HR"),
  controller.approve
);

// Reject Leave
router.patch(
  "/:id/reject",
  authenticate,
  validate(validation.leaveId, "params"),
  // authorize("ADMIN", "HR"),
  controller.reject
);

// Cancel Leave
router.patch(
  "/:id/cancel",
  authenticate,
  validate(validation.leaveId, "params"),
  controller.cancel
);

module.exports = router;
