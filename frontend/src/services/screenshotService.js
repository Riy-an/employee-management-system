import api from "./api";

export const screenshotService = {
  getStatistics: async () => {
    const response = await api.get("/screenshots/statistics");
    return response.data;
  },

  getEmployeeScreenshots: async (employeeId, params = {}) => {
    const response = await api.get(`/screenshots/employee/${employeeId}`, { params });
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get("/screenshots", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/screenshots/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/screenshots", data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/screenshots/${id}`);
    return response.data;
  },

  getSetting: async () => {
    const response = await api.get("/settings/screenshot");
    return response.data;
  },

  updateSetting: async (screenshotIntervalMinutes) => {
    const response = await api.put("/settings/screenshot", {
      screenshotIntervalMinutes,
    });
    return response.data;
  },
};
