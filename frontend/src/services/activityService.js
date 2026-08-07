import api from "./api";

export const activityService = {
  getLogs: async (params = {}) => {
    const response = await api.get("/activity/logs", { params });
    return response.data;
  },

  getAudits: async (params = {}) => {
    const response = await api.get("/activity/audits", { params });
    return response.data;
  },

  getNotifications: async (params = {}) => {
    const response = await api.get("/activity/notifications", { params });
    return response.data;
  },

  markNotificationAsRead: async (id) => {
    const response = await api.patch(`/activity/notifications/${id}/read`);
    return response.data;
  },

  markAllNotificationsAsRead: async () => {
    const response = await api.patch("/activity/notifications/read-all");
    return response.data;
  },

  getAnnouncements: async (params = {}) => {
    const response = await api.get("/activity/announcements", { params });
    return response.data;
  },

  createAnnouncement: async (data) => {
    const response = await api.post("/activity/announcements", data);
    return response.data;
  },

  deleteAnnouncement: async (id) => {
    const response = await api.delete(`/activity/announcements/${id}`);
    return response.data;
  },
};
