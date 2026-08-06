// modules/screenshot/validation.js

const Joi = require("joi");

/* -------------------------------------------------------------------------- */
/*                              Route Parameters                              */
/* -------------------------------------------------------------------------- */

const screenshotId = Joi.object({
  id: Joi.string().trim().required().messages({
    "any.required": "Screenshot ID is required.",
    "string.empty": "Screenshot ID is required.",
  }),
});

const employeeId = Joi.object({
  employeeId: Joi.string().trim().required().messages({
    "any.required": "Employee ID is required.",
    "string.empty": "Employee ID is required.",
  }),
});

/* -------------------------------------------------------------------------- */
/*                           Create Screenshot                                */
/* -------------------------------------------------------------------------- */

const createScreenshot = Joi.object({
  employeeId: Joi.string().trim().required().messages({
    "any.required": "Employee ID is required.",
    "string.empty": "Employee ID is required.",
  }),

  imageUrl: Joi.string().trim().uri().required().messages({
    "any.required": "Image URL is required.",
    "string.empty": "Image URL is required.",
    "string.uri": "Image URL must be a valid URL.",
  }),

  capturedAt: Joi.date().optional().messages({
    "date.base": "Captured time must be a valid date.",
  }),
});

/* -------------------------------------------------------------------------- */
/*                             Screenshot Query                               */
/* -------------------------------------------------------------------------- */

const listScreenshots = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  employeeId: Joi.string().trim(),

  fromDate: Joi.date(),

  toDate: Joi.date(),
});

const employeeScreenshotQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  fromDate: Joi.date(),

  toDate: Joi.date(),
});

module.exports = {
  screenshotId,
  employeeId,
  createScreenshot,
  listScreenshots,
  employeeScreenshotQuery,
};