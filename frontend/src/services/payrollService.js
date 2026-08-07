import api from "./api";

export const payrollService = {
  getStatistics: async () => {
    const response = await api.get("/payroll/statistics");
    return response.data;
  },

  getEmployeePayroll: async (employeeId, params = {}) => {
    const response = await api.get(`/payroll/employee/${employeeId}`, { params });
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get("/payroll", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/payroll/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/payroll", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/payroll/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/payroll/${id}`);
    return response.data;
  },

  markAsPaid: async (id) => {
    const response = await api.patch(`/payroll/${id}/pay`);
    return response.data;
  },

  cancel: async (id) => {
    const response = await api.patch(`/payroll/${id}/cancel`);
    return response.data;
  },
};
