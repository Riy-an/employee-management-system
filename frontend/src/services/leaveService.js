import api from "./api";

export const leaveService = {
  getStatistics: async () => {
    const response = await api.get("/leave/statistics");
    return response.data;
  },

  getPendingCount: async () => {
    const response = await api.get("/leave/pending/count");
    return response.data;
  },

  getSummary: async (employeeId) => {
    const response = await api.get(`/leave/summary/${employeeId}`);
    return response.data;
  },

  getEmployeeLeaves: async (employeeId, params = {}) => {
    const response = await api.get(`/leave/employee/${employeeId}`, { params });
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get("/leave", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/leave/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/leave", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/leave/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/leave/${id}`);
    return response.data;
  },

  approve: async (id) => {
    const response = await api.patch(`/leave/${id}/approve`);
    return response.data;
  },

  reject: async (id) => {
    const response = await api.patch(`/leave/${id}/reject`);
    return response.data;
  },

  cancel: async (id) => {
    const response = await api.patch(`/leave/${id}/cancel`);
    return response.data;
  },
};
