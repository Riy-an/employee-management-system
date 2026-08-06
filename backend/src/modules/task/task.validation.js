// modules/task/validation.js

const Joi = require("joi");
const { TaskPriority, TaskStatus } = require("@prisma/client");

const taskPriorities = Object.values(TaskPriority);
const taskStatuses = Object.values(TaskStatus);

/**
 * Create Task Validation
 */
const createTask = Joi.object({
  title: Joi.string().trim().min(3).max(255).required().messages({
    "any.required": "Title is required.",
    "string.empty": "Title is required.",
    "string.min": "Title must be at least 3 characters.",
    "string.max": "Title cannot exceed 255 characters.",
  }),

  description: Joi.string().trim().allow("", null),

  priority: Joi.string()
    .valid(...taskPriorities)
    .default(TaskPriority.MEDIUM)
    .messages({
      "any.only": "Invalid task priority.",
    }),

  assignedToId: Joi.string().trim().required().messages({
    "any.required": "Assigned user is required.",
    "string.empty": "Assigned user is required.",
  }),

  dueDate: Joi.date()
    .greater("now")
    .allow(null)
    .messages({
      "date.base": "Due date must be a valid date.",
      "date.greater": "Due date must be in the future.",
    }),
});

/**
 * Update Task Validation
 */
const updateTask = Joi.object({
  title: Joi.string().trim().min(3).max(255),

  description: Joi.string().trim().allow("", null),

  priority: Joi.string().valid(...taskPriorities),

  assignedToId: Joi.string().trim(),

  dueDate: Joi.date().allow(null),

  startDate: Joi.date().allow(null),

  completedAt: Joi.date().allow(null),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required.",
  });

/**
 * Update Task Status
 */
const updateTaskStatus = Joi.object({
  status: Joi.string()
    .valid(...taskStatuses)
    .required()
    .messages({
      "any.required": "Task status is required.",
      "any.only": "Invalid task status.",
    }),
});

/**
 * Add Comment
 */
const addComment = Joi.object({
  comment: Joi.string()
    .trim()
    .min(1)
    .max(5000)
    .required()
    .messages({
      "any.required": "Comment is required.",
      "string.empty": "Comment is required.",
      "string.max": "Comment cannot exceed 5000 characters.",
    }),
});

/**
 * Route Params
 */
const taskId = Joi.object({
  id: Joi.string().trim().required().messages({
    "any.required": "Task ID is required.",
  }),
});

const commentId = Joi.object({
  commentId: Joi.string().trim().required().messages({
    "any.required": "Comment ID is required.",
  }),
});

/**
 * Task List Query
 */
const listTasks = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  search: Joi.string().trim().allow("", null),

  status: Joi.string().valid(...taskStatuses),

  priority: Joi.string().valid(...taskPriorities),

  assignedToId: Joi.string().trim(),

  createdById: Joi.string().trim(),
});

module.exports = {
  createTask,
  updateTask,
  updateTaskStatus,
  addComment,
  taskId,
  commentId,
  listTasks,
};