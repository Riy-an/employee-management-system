import api from "./api";

export const taskService = {
  getStatistics: async () => {
    const response = await api.get("/tasks/statistics");
    return response.data;
  },

  getMyTasks: async (params = {}) => {
    const response = await api.get("/tasks/my-tasks", { params });
    return response.data;
  },

  getCreatedByMe: async (params = {}) => {
    const response = await api.get("/tasks/created-by-me", { params });
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get("/tasks", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/tasks", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/tasks/${id}/status`, { status });
    return response.data;
  },

  getComments: async (id) => {
    const response = await api.get(`/tasks/${id}/comments`);
    return response.data;
  },

  addComment: async (id, comment) => {
    const response = await api.post(`/tasks/${id}/comments`, { comment });
    return response.data;
  },

  deleteComment: async (commentId) => {
    const response = await api.delete(`/tasks/comments/${commentId}`);
    return response.data;
  },
};
