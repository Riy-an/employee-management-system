const { query } = require("express-validator");

/*
|--------------------------------------------------------------------------
| Attendance History Validation
|--------------------------------------------------------------------------
*/

const attendanceHistoryValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer.")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Limit must be a positive integer.")
    .toInt(),
];

/*
|--------------------------------------------------------------------------
| Admin Attendance Validation
|--------------------------------------------------------------------------
*/

const getAllAttendanceValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer.")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Limit must be a positive integer.")
    .toInt(),

  query("employeeId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Employee ID must be a positive integer.")
    .toInt(),

  query("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be in YYYY-MM-DD format."),
];

module.exports = {
  attendanceHistoryValidation,
  getAllAttendanceValidation,
};