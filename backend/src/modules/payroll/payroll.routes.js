// modules/payroll/routes.js

const express = require("express");
const controller = require("./payroll.controller");
const validation = require("./payroll.validation");

// Update these paths according to your project structure
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/**
 * ==========================================================
 * Payroll Management Routes
 * Base Route: /api/v1/payroll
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
 * Employee Payroll History
 */
router.get(
  "/employee/:employeeId",
  authenticate,
  validate(validation.employeeId, "params"),
  validate(validation.employeePayrollQuery, "query"),
  controller.getEmployeePayroll
);

/**
 * Payroll CRUD
 */
router.get(
  "/",
  authenticate,
  validate(validation.listPayrolls, "query"),
  controller.getAll
);

router.get(
  "/:id",
  authenticate,
  validate(validation.payrollId, "params"),
  controller.getById
);

router.post(
  "/",
  authenticate,
  // authorize("ADMIN", "HR"),
  validate(validation.createPayroll),
  controller.create
);

router.put(
  "/:id",
  authenticate,
  // authorize("ADMIN", "HR"),
  validate(validation.payrollId, "params"),
  validate(validation.updatePayroll),
  controller.update
);

router.delete(
  "/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.payrollId, "params"),
  controller.delete
);

/**
 * Payroll Actions
 */
router.patch(
  "/:id/pay",
  authenticate,
  // authorize("ADMIN", "HR"),
  validate(validation.payrollId, "params"),
  controller.markAsPaid
);

router.patch(
  "/:id/cancel",
  authenticate,
  // authorize("ADMIN", "HR"),
  validate(validation.payrollId, "params"),
  controller.cancel
);

module.exports = router;
