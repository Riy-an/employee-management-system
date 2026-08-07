// modules/activity/service.js

const repository = require("./activity.repository");

class ActivityService {
  /* -------------------------------------------------------------------------- */
  /*                               Activity Logs                                */
  /* -------------------------------------------------------------------------- */

  async createActivity(payload) {
    return repository.createActivity(payload);
  }

  async getActivityById(id) {
    const activity = await repository.getActivityById(id);

    if (!activity) {
      throw new Error("Activity log not found.");
    }

    return activity;
  }

  async getActivities(query) {
    return repository.getActivities(query);
  }

  async deleteActivity(id) {
    await this.getActivityById(id);

    await repository.deleteActivity(id);

    return {
      message: "Activity log deleted successfully.",
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                                 Audit Logs                                 */
  /* -------------------------------------------------------------------------- */

  async createAudit(payload) {
    return repository.createAudit(payload);
  }

  async getAuditById(id) {
    const audit = await repository.getAuditById(id);

    if (!audit) {
      throw new Error("Audit log not found.");
    }

    return audit;
  }

  async getAudits(query) {
    return repository.getAudits(query);
  }

  async deleteAudit(id) {
    await this.getAuditById(id);

    await repository.deleteAudit(id);

    return {
      message: "Audit log deleted successfully.",
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                               Notifications                                */
  /* -------------------------------------------------------------------------- */

  async createNotification(payload) {
    return repository.createNotification(payload);
  }

  async getNotificationById(id) {
    const notification =
      await repository.getNotificationById(id);

    if (!notification) {
      throw new Error("Notification not found.");
    }

    return notification;
  }

  async getNotifications(userId, query) {
    return repository.getNotifications(userId, query);
  }

  async markNotificationAsRead(id) {
    await this.getNotificationById(id);

    return repository.markNotificationAsRead(id);
  }

  async markAllNotificationsAsRead(userId) {
    await repository.markAllNotificationsAsRead(userId);

    return {
      message: "All notifications marked as read.",
    };
  }

  async deleteNotification(id) {
    await this.getNotificationById(id);

    await repository.deleteNotification(id);

    return {
      message: "Notification deleted successfully.",
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                               Announcements                                */
  /* -------------------------------------------------------------------------- */

  async createAnnouncement(payload) {
    return repository.createAnnouncement(payload);
  }

  async getAnnouncementById(id) {
    const announcement =
      await repository.getAnnouncementById(id);

    if (!announcement) {
      throw new Error("Announcement not found.");
    }

    return announcement;
  }

  async getAnnouncements(query) {
    return repository.getAnnouncements(query);
  }

  async updateAnnouncement(id, payload) {
    await this.getAnnouncementById(id);

    return repository.updateAnnouncement(id, payload);
  }

  async deleteAnnouncement(id) {
    await this.getAnnouncementById(id);

    await repository.deleteAnnouncement(id);

    return {
      message: "Announcement deleted successfully.",
    };
  }
}

module.exports = new ActivityService();
