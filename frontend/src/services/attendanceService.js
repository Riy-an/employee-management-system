import api from "./api";

export const attendanceService = {
  clockIn: async () => {
    const response = await api.post("/attendance/clock-in");
    return response.data;
  },

  breakIn: async () => {
    const response = await api.post("/attendance/break-in");
    return response.data;
  },

  breakOut: async () => {
    const response = await api.post("/attendance/break-out");
    return response.data;
  },

  clockOut: async () => {
    const response = await api.post("/attendance/clock-out");
    return response.data;
  },

  getToday: async () => {
    const response = await api.get("/attendance/today");
    return response.data;
  },

  getHistory: async (params = {}) => {
    const response = await api.get("/attendance/history", { params });
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get("/attendance", { params });
    return response.data;
  },
};
