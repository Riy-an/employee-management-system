// modules/payroll/validation.js

const Joi = require("joi");
const { PayrollStatus } = require("@prisma/client");

const payrollStatuses = Object.values(PayrollStatus);

/**
 * Create Payroll Validation
 */
const createPayroll = Joi.object({
  employeeId: Joi.string().trim().required().messages({
    "any.required": "Employee ID is required.",
    "string.empty": "Employee ID is required.",
  }),

  month: Joi.number().integer().min(1).max(12).required().messages({
    "any.required": "Month is required.",
    "number.base": "Month must be a number.",
    "number.min": "Month must be between 1 and 12.",
    "number.max": "Month must be between 1 and 12.",
  }),

  year: Joi.number().integer().min(2000).required().messages({
    "any.required": "Year is required.",
    "number.base": "Year must be a number.",
    "number.min": "Year must be greater than or equal to 2000.",
  }),

  basicSalary: Joi.number().min(0).required().messages({
    "any.required": "Basic salary is required.",
    "number.base": "Basic salary must be a number.",
    "number.min": "Basic salary cannot be negative.",
  }),

  allowance: Joi.number().min(0).default(0).messages({
    "number.base": "Allowance must be a number.",
    "number.min": "Allowance cannot be negative.",
  }),

  bonus: Joi.number().min(0).default(0).messages({
    "number.base": "Bonus must be a number.",
    "number.min": "Bonus cannot be negative.",
  }),

  deduction: Joi.number().min(0).default(0).messages({
    "number.base": "Deduction must be a number.",
    "number.min": "Deduction cannot be negative.",
  }),

  tax: Joi.number().min(0).default(0).messages({
    "number.base": "Tax must be a number.",
    "number.min": "Tax cannot be negative.",
  }),
});

/**
 * Update Payroll Validation
 */
const updatePayroll = Joi.object({
  basicSalary: Joi.number().min(0),

  allowance: Joi.number().min(0),

  bonus: Joi.number().min(0),

  deduction: Joi.number().min(0),

  tax: Joi.number().min(0),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required.",
  });

/**
 * Payroll ID Validation
 */
const payrollId = Joi.object({
  id: Joi.string().trim().required().messages({
    "any.required": "Payroll ID is required.",
    "string.empty": "Payroll ID is required.",
  }),
});

/**
 * Employee ID Validation
 */
const employeeId = Joi.object({
  employeeId: Joi.string().trim().required().messages({
    "any.required": "Employee ID is required.",
    "string.empty": "Employee ID is required.",
  }),
});

/**
 * Payroll List Query Validation
 */
const listPayrolls = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  employeeId: Joi.string().trim(),

  month: Joi.number().integer().min(1).max(12),

  year: Joi.number().integer().min(2000),

  status: Joi.string().valid(...payrollStatuses),

  search: Joi.string().trim().allow("", null),
});

/**
 * Employee Payroll Query Validation
 */
const employeePayrollQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createPayroll,
  updatePayroll,
  payrollId,
  employeeId,
  listPayrolls,
  employeePayrollQuery,
};