const express = require("express");

const attendanceController = require("./attendance.controller");
const validate = require("../../middlewares/validation");

const {
  attendanceHistoryValidation,
  getAllAttendanceValidation,
} = require("./attendance.validation");

const authenticate = require("../../middlewares/authenticate");
const authorize = require("../../middlewares/authorize");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Employee Attendance
|--------------------------------------------------------------------------
*/

// Clock In
router.post(
  "/clock-in",
  authenticate,
  authorize("EMPLOYEE", "ADMIN"),
  attendanceController.clockIn
);

// Break In
router.post(
  "/break-in",
  authenticate,
  authorize("EMPLOYEE", "ADMIN"),
  attendanceController.breakIn
);

// Break Out
router.post(
  "/break-out",
  authenticate,
  authorize("EMPLOYEE", "ADMIN"),
  attendanceController.breakOut
);

// Clock Out
router.post(
  "/clock-out",
  authenticate,
  authorize("EMPLOYEE", "ADMIN"),
  attendanceController.clockOut
);

// Today's Attendance
router.get(
  "/today",
  authenticate,
  authorize("EMPLOYEE", "ADMIN"),
  attendanceController.getTodayAttendance
);

// Attendance History (Employee)
router.get(
  "/history",
  authenticate,
  authorize("EMPLOYEE", "ADMIN"),
  attendanceHistoryValidation,
  validate,
  attendanceController.getAttendanceHistory
);

/*
|--------------------------------------------------------------------------
| Admin Attendance
|--------------------------------------------------------------------------
*/

// Get All Attendance
router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  getAllAttendanceValidation,
  validate,
  attendanceController.getAllAttendance
);

module.exports = router;