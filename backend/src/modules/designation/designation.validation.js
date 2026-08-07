// modules/designation/validation.js

const Joi = require("joi");

/* -------------------------------------------------------------------------- */
/*                              Route Parameters                              */
/* -------------------------------------------------------------------------- */

const idParam = Joi.object({
  id: Joi.string().trim().required().messages({
    "any.required": "Designation ID is required.",
    "string.empty": "Designation ID is required.",
  }),
});

/* -------------------------------------------------------------------------- */
/*                           Create Designation                               */
/* -------------------------------------------------------------------------- */

const createDesignation = Joi.object({
  title: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      "any.required": "Title is required.",
      "string.empty": "Title is required.",
      "string.min": "Title must be at least 2 characters.",
      "string.max": "Title cannot exceed 100 characters.",
    }),

  description: Joi.string()
    .trim()
    .max(500)
    .allow("", null)
    .messages({
      "string.max": "Description cannot exceed 500 characters.",
    }),
});

/* -------------------------------------------------------------------------- */
/*                           Update Designation                               */
/* -------------------------------------------------------------------------- */

const updateDesignation = Joi.object({
  title: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .messages({
      "string.min": "Title must be at least 2 characters.",
      "string.max": "Title cannot exceed 100 characters.",
    }),

  description: Joi.string()
    .trim()
    .max(500)
    .allow("", null)
    .messages({
      "string.max": "Description cannot exceed 500 characters.",
    }),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required for update.",
  });

/* -------------------------------------------------------------------------- */
/*                           List Query Validation                            */
/* -------------------------------------------------------------------------- */

const designationQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  search: Joi.string().trim().allow("", null),
});

module.exports = {
  idParam,
  createDesignation,
  updateDesignation,
  designationQuery,
};