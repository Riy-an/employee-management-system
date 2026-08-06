// modules/activity/validation.js

const Joi = require("joi");
const {
  LogAction,
  NotificationType,
} = require("@prisma/client");

const logActions = Object.values(LogAction);
const notificationTypes = Object.values(NotificationType);

/* -------------------------------------------------------------------------- */
/*                               Common Schemas                               */
/* -------------------------------------------------------------------------- */

const idParam = Joi.object({
  id: Joi.string().trim().required().messages({
    "any.required": "ID is required.",
    "string.empty": "ID is required.",
  }),
});

/* -------------------------------------------------------------------------- */
/*                              Activity Validation                           */
/* -------------------------------------------------------------------------- */

const createActivity = Joi.object({
  userId: Joi.string().trim().required(),

  action: Joi.string()
    .valid(...logActions)
    .required(),

  module: Joi.string().trim().max(100).required(),

  description: Joi.string()
    .trim()
    .max(1000)
    .allow("", null),

  ipAddress: Joi.string()
    .trim()
    .max(100)
    .allow("", null),

  userAgent: Joi.string()
    .trim()
    .max(1000)
    .allow("", null),
});

const activityQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  userId: Joi.string().trim(),

  action: Joi.string().valid(...logActions),

  module: Joi.string().trim(),

  search: Joi.string().trim().allow("", null),
});

/* -------------------------------------------------------------------------- */
/*                               Audit Validation                             */
/* -------------------------------------------------------------------------- */

const createAudit = Joi.object({
  userId: Joi.string().trim().allow(null, ""),

  tableName: Joi.string().trim().required(),

  recordId: Joi.string().trim().required(),

  action: Joi.string()
    .valid(...logActions)
    .required(),

  oldValues: Joi.object().allow(null),

  newValues: Joi.object().allow(null),

  ipAddress: Joi.string()
    .trim()
    .max(100)
    .allow("", null),
});

const auditQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  userId: Joi.string().trim(),

  tableName: Joi.string().trim(),

  recordId: Joi.string().trim(),

  action: Joi.string().valid(...logActions),
});

/* -------------------------------------------------------------------------- */
/*                            Notification Validation                         */
/* -------------------------------------------------------------------------- */

const createNotification = Joi.object({
  userId: Joi.string().trim().required(),

  title: Joi.string().trim().max(255).required(),

  message: Joi.string().trim().required(),

  type: Joi.string()
    .valid(...notificationTypes)
    .required(),

  link: Joi.string()
    .trim()
    .uri()
    .allow("", null),
});

const notificationQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  type: Joi.string().valid(...notificationTypes),

  isRead: Joi.boolean(),
});

/* -------------------------------------------------------------------------- */
/*                            Announcement Validation                         */
/* -------------------------------------------------------------------------- */

const createAnnouncement = Joi.object({
  title: Joi.string()
    .trim()
    .max(255)
    .required(),

  content: Joi.string().trim().required(),

  published: Joi.boolean().default(false),

  publishedAt: Joi.date().allow(null),

  expiresAt: Joi.date().allow(null),
});

const updateAnnouncement = Joi.object({
  title: Joi.string().trim().max(255),

  content: Joi.string().trim(),

  published: Joi.boolean(),

  publishedAt: Joi.date().allow(null),

  expiresAt: Joi.date().allow(null),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required.",
  });

const announcementQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  published: Joi.boolean(),

  search: Joi.string().trim().allow("", null),
});

module.exports = {
  idParam,

  createActivity,
  activityQuery,

  createAudit,
  auditQuery,

  createNotification,
  notificationQuery,

  createAnnouncement,
  updateAnnouncement,
  announcementQuery,
};