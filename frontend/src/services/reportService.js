import api from "./api";

export const reportService = {
  getDashboardSummary: async () => {
    const response = await api.get("/reports/dashboard");
    return response.data;
  },

  getEmployeeReport: async (params = {}) => {
    const response = await api.get("/reports/employees", { params });
    return response.data;
  },

  getAttendanceReport: async (params = {}) => {
    const response = await api.get("/reports/attendance", { params });
    return response.data;
  },

  getMonthlyAttendanceSummary: async (month, year) => {
    const response = await api.get("/reports/attendance/monthly-summary", {
      params: { month, year },
    });
    return response.data;
  },

  getLeaveReport: async (params = {}) => {
    const response = await api.get("/reports/leaves", { params });
    return response.data;
  },

  getLeaveSummary: async () => {
    const response = await api.get("/reports/leaves/summary");
    return response.data;
  },

  getPayrollReport: async (params = {}) => {
    const response = await api.get("/reports/payroll", { params });
    return response.data;
  },

  getPayrollSummary: async () => {
    const response = await api.get("/reports/payroll/summary");
    return response.data;
  },
};
