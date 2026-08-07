// modules/activity/routes.js

const express = require("express");
const controller = require("./activity.controller");
const validation = require("./activity.validation");

// Update these paths according to your project structure
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/* ==========================================================================
 * Activity Management Routes
 * Base Route: /api/v1/activity
 * ========================================================================== */

/* -------------------------------------------------------------------------- */
/*                               Activity Logs                                */
/* -------------------------------------------------------------------------- */

router.post(
  "/logs",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.createActivity),
  controller.createActivity
);

router.get(
  "/logs",
  authenticate,
  validate(validation.activityQuery, "query"),
  controller.getActivities
);

router.get(
  "/logs/:id",
  authenticate,
  validate(validation.idParam, "params"),
  controller.getActivityById
);

router.delete(
  "/logs/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.idParam, "params"),
  controller.deleteActivity
);

/* -------------------------------------------------------------------------- */
/*                                 Audit Logs                                 */
/* -------------------------------------------------------------------------- */

router.post(
  "/audits",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.createAudit),
  controller.createAudit
);

router.get(
  "/audits",
  authenticate,
  validate(validation.auditQuery, "query"),
  controller.getAudits
);

router.get(
  "/audits/:id",
  authenticate,
  validate(validation.idParam, "params"),
  controller.getAuditById
);

router.delete(
  "/audits/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.idParam, "params"),
  controller.deleteAudit
);

/* -------------------------------------------------------------------------- */
/*                               Notifications                                */
/* -------------------------------------------------------------------------- */

router.post(
  "/notifications",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.createNotification),
  controller.createNotification
);

router.get(
  "/notifications",
  authenticate,
  validate(validation.notificationQuery, "query"),
  controller.getNotifications
);

router.get(
  "/notifications/:id",
  authenticate,
  validate(validation.idParam, "params"),
  controller.getNotificationById
);

router.patch(
  "/notifications/:id/read",
  authenticate,
  validate(validation.idParam, "params"),
  controller.markNotificationAsRead
);

router.patch(
  "/notifications/read-all",
  authenticate,
  controller.markAllNotificationsAsRead
);

router.delete(
  "/notifications/:id",
  authenticate,
  validate(validation.idParam, "params"),
  controller.deleteNotification
);

/* -------------------------------------------------------------------------- */
/*                               Announcements                                */
/* -------------------------------------------------------------------------- */

router.post(
  "/announcements",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.createAnnouncement),
  controller.createAnnouncement
);

router.get(
  "/announcements",
  authenticate,
  validate(validation.announcementQuery, "query"),
  controller.getAnnouncements
);

router.get(
  "/announcements/:id",
  authenticate,
  validate(validation.idParam, "params"),
  controller.getAnnouncementById
);

router.put(
  "/announcements/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.idParam, "params"),
  validate(validation.updateAnnouncement),
  controller.updateAnnouncement
);

router.delete(
  "/announcements/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.idParam, "params"),
  controller.deleteAnnouncement
);

module.exports = router;
