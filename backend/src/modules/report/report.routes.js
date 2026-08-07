// modules/report/routes.js

const express = require("express");
const controller = require("./report.controller");
const validation = require("./report.validation");

// Update these paths according to your project structure
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/* ==========================================================================
 * Report Module Routes
 * Base Route: /api/v1/reports
 * ========================================================================== */

/* -------------------------------------------------------------------------- */
/*                           Dashboard Summary                                */
/* -------------------------------------------------------------------------- */

router.get(
  "/dashboard",
  authenticate,
  controller.getDashboardSummary
);

/* -------------------------------------------------------------------------- */
/*                           Employee Report                                  */
/* -------------------------------------------------------------------------- */

router.get(
  "/employees",
  authenticate,
  // authorize("ADMIN", "HR", "MANAGER"),
  validate(validation.employeeReportQuery, "query"),
  controller.getEmployeeReport
);

/* -------------------------------------------------------------------------- */
/*                          Attendance Report                                 */
/* -------------------------------------------------------------------------- */

router.get(
  "/attendance",
  authenticate,
  validate(validation.attendanceReportQuery, "query"),
  controller.getAttendanceReport
);

router.get(
  "/attendance/monthly-summary",
  authenticate,
  validate(validation.monthlyAttendanceSummaryQuery, "query"),
  controller.getMonthlyAttendanceSummary
);

/* -------------------------------------------------------------------------- */
/*                              Leave Report                                  */
/* -------------------------------------------------------------------------- */

router.get(
  "/leaves",
  authenticate,
  validate(validation.leaveReportQuery, "query"),
  controller.getLeaveReport
);

router.get(
  "/leaves/summary",
  authenticate,
  controller.getLeaveSummary
);

/* -------------------------------------------------------------------------- */
/*                             Payroll Report                                 */
/* -------------------------------------------------------------------------- */

router.get(
  "/payroll",
  authenticate,
  validate(validation.payrollReportQuery, "query"),
  controller.getPayrollReport
);

router.get(
  "/payroll/summary",
  authenticate,
  controller.getPayrollSummary
);

module.exports = router;
