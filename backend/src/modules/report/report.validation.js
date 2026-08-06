// modules/report/validation.js

const Joi = require("joi");
const {
  EmployeeStatus,
  AttendanceStatus,
  LeaveStatus,
  LeaveType,
  PayrollStatus,
} = require("@prisma/client");

const employeeStatuses = Object.values(EmployeeStatus);
const attendanceStatuses = Object.values(AttendanceStatus);
const leaveStatuses = Object.values(LeaveStatus);
const leaveTypes = Object.values(LeaveType);
const payrollStatuses = Object.values(PayrollStatus);

/* -------------------------------------------------------------------------- */
/*                          Common Pagination Query                           */
/* -------------------------------------------------------------------------- */

const paginationQuery = {
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
};

/* -------------------------------------------------------------------------- */
/*                           Employee Report Query                            */
/* -------------------------------------------------------------------------- */

const employeeReportQuery = Joi.object({
  ...paginationQuery,

  departmentId: Joi.string().trim(),

  designationId: Joi.string().trim(),

  status: Joi.string().valid(...employeeStatuses),

  search: Joi.string().trim().allow("", null),
});

/* -------------------------------------------------------------------------- */
/*                         Attendance Report Query                            */
/* -------------------------------------------------------------------------- */

const attendanceReportQuery = Joi.object({
  ...paginationQuery,

  employeeId: Joi.string().trim(),

  status: Joi.string().valid(...attendanceStatuses),

  fromDate: Joi.date(),

  toDate: Joi.date(),
});

/* -------------------------------------------------------------------------- */
/*                            Leave Report Query                              */
/* -------------------------------------------------------------------------- */

const leaveReportQuery = Joi.object({
  ...paginationQuery,

  employeeId: Joi.string().trim(),

  status: Joi.string().valid(...leaveStatuses),

  type: Joi.string().valid(...leaveTypes),

  fromDate: Joi.date(),

  toDate: Joi.date(),
});

/* -------------------------------------------------------------------------- */
/*                           Payroll Report Query                             */
/* -------------------------------------------------------------------------- */

const payrollReportQuery = Joi.object({
  ...paginationQuery,

  employeeId: Joi.string().trim(),

  month: Joi.number().integer().min(1).max(12),

  year: Joi.number().integer().min(2000),

  status: Joi.string().valid(...payrollStatuses),
});

/* -------------------------------------------------------------------------- */
/*                   Monthly Attendance Summary Query                         */
/* -------------------------------------------------------------------------- */

const monthlyAttendanceSummaryQuery = Joi.object({
  month: Joi.number()
    .integer()
    .min(1)
    .max(12)
    .required(),

  year: Joi.number()
    .integer()
    .min(2000)
    .required(),
});

module.exports = {
  employeeReportQuery,
  attendanceReportQuery,
  leaveReportQuery,
  payrollReportQuery,
  monthlyAttendanceSummaryQuery,
};