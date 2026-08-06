// modules/leave/validation.js

const Joi = require("joi");
const { LeaveType } = require("@prisma/client");

const leaveTypes = Object.values(LeaveType);

/**
 * Create Leave Validation
 */
const createLeave = Joi.object({
  employeeId: Joi.string().trim().required().messages({
    "any.required": "Employee ID is required.",
    "string.empty": "Employee ID is required.",
  }),

  type: Joi.string()
    .valid(...leaveTypes)
    .required()
    .messages({
      "any.only": "Invalid leave type.",
      "any.required": "Leave type is required.",
    }),

  startDate: Joi.date().required().messages({
    "date.base": "Start date must be a valid date.",
    "any.required": "Start date is required.",
  }),

  endDate: Joi.date().required().messages({
    "date.base": "End date must be a valid date.",
    "any.required": "End date is required.",
  }),

  reason: Joi.string().trim().min(5).max(1000).required().messages({
    "string.empty": "Reason is required.",
    "string.min": "Reason must be at least 5 characters.",
    "string.max": "Reason cannot exceed 1000 characters.",
  }),
});

/**
 * Update Leave Validation
 */
const updateLeave = Joi.object({
  type: Joi.string()
    .valid(...leaveTypes)
    .messages({
      "any.only": "Invalid leave type.",
    }),

  startDate: Joi.date().messages({
    "date.base": "Start date must be a valid date.",
  }),

  endDate: Joi.date().messages({
    "date.base": "End date must be a valid date.",
  }),

  reason: Joi.string().trim().min(5).max(1000).messages({
    "string.min": "Reason must be at least 5 characters.",
    "string.max": "Reason cannot exceed 1000 characters.",
  }),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required to update.",
  });

/**
 * Leave ID Validation
 */
const leaveId = Joi.object({
  id: Joi.string().trim().required().messages({
    "any.required": "Leave ID is required.",
    "string.empty": "Leave ID is required.",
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
 * Leave List Query Validation
 */
const listLeaves = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  search: Joi.string().trim().allow("", null),

  status: Joi.string().valid(
    "PENDING",
    "APPROVED",
    "REJECTED",
    "CANCELLED"
  ),

  type: Joi.string().valid(...leaveTypes),

  employeeId: Joi.string().trim(),

  fromDate: Joi.date(),

  toDate: Joi.date(),
});

/**
 * Employee Leave Query Validation
 */
const employeeLeaveQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  status: Joi.string().valid(
    "PENDING",
    "APPROVED",
    "REJECTED",
    "CANCELLED"
  ),

  type: Joi.string().valid(...leaveTypes),

  fromDate: Joi.date(),

  toDate: Joi.date(),
});

module.exports = {
  createLeave,
  updateLeave,
  leaveId,
  employeeId,
  listLeaves,
  employeeLeaveQuery,
};