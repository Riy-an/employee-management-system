// modules/activity/controller.js

const activityService = require("./activity.service");

class ActivityController {
  /* -------------------------------------------------------------------------- */
  /*                               Activity Logs                                */
  /* -------------------------------------------------------------------------- */

  async createActivity(req, res, next) {
    try {
      const activity = await activityService.createActivity(req.body);

      return res.status(201).json({
        success: true,
        message: "Activity log created successfully.",
        data: activity,
      });
    } catch (error) {
      next(error);
    }
  }

  async getActivities(req, res, next) {
    try {
      const result = await activityService.getActivities(req.query);

      return res.status(200).json({
        success: true,
        message: "Activity logs fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getActivityById(req, res, next) {
    try {
      const activity = await activityService.getActivityById(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Activity log fetched successfully.",
        data: activity,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteActivity(req, res, next) {
    try {
      const result = await activityService.deleteActivity(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                                 Audit Logs                                 */
  /* -------------------------------------------------------------------------- */

  async createAudit(req, res, next) {
    try {
      const audit = await activityService.createAudit(req.body);

      return res.status(201).json({
        success: true,
        message: "Audit log created successfully.",
        data: audit,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAudits(req, res, next) {
    try {
      const result = await activityService.getAudits(req.query);

      return res.status(200).json({
        success: true,
        message: "Audit logs fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAuditById(req, res, next) {
    try {
      const audit = await activityService.getAuditById(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Audit log fetched successfully.",
        data: audit,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteAudit(req, res, next) {
    try {
      const result = await activityService.deleteAudit(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                               Notifications                                */
  /* -------------------------------------------------------------------------- */

  async createNotification(req, res, next) {
    try {
      const notification =
        await activityService.createNotification(req.body);

      return res.status(201).json({
        success: true,
        message: "Notification created successfully.",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  }

  async getNotifications(req, res, next) {
    try {
      const result = await activityService.getNotifications(
        req.user.id,
        req.query
      );

      return res.status(200).json({
        success: true,
        message: "Notifications fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getNotificationById(req, res, next) {
    try {
      const notification =
        await activityService.getNotificationById(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        message: "Notification fetched successfully.",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  }

  async markNotificationAsRead(req, res, next) {
    try {
      const notification =
        await activityService.markNotificationAsRead(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        message: "Notification marked as read.",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  }

  async markAllNotificationsAsRead(req, res, next) {
    try {
      const result =
        await activityService.markAllNotificationsAsRead(
          req.user.id
        );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteNotification(req, res, next) {
    try {
      const result =
        await activityService.deleteNotification(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                               Announcements                                */
  /* -------------------------------------------------------------------------- */

  async createAnnouncement(req, res, next) {
    try {
      const announcement =
        await activityService.createAnnouncement({
          ...req.body,
          authorId: req.user.id,
        });

      return res.status(201).json({
        success: true,
        message: "Announcement created successfully.",
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAnnouncements(req, res, next) {
    try {
      const result =
        await activityService.getAnnouncements(req.query);

      return res.status(200).json({
        success: true,
        message: "Announcements fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAnnouncementById(req, res, next) {
    try {
      const announcement =
        await activityService.getAnnouncementById(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        message: "Announcement fetched successfully.",
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateAnnouncement(req, res, next) {
    try {
      const announcement =
        await activityService.updateAnnouncement(
          req.params.id,
          req.body
        );

      return res.status(200).json({
        success: true,
        message: "Announcement updated successfully.",
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteAnnouncement(req, res, next) {
    try {
      const result =
        await activityService.deleteAnnouncement(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ActivityController();
