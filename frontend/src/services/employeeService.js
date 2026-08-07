import api from "./api";

export const employeeService = {
  getAll: async (params = {}) => {
    const response = await api.get("/employees", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get("/employees/profile");
    return response.data;
  },

  create: async (formData) => {
    const response = await api.post("/employees", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  update: async (id, formData) => {
    const isFormData = formData instanceof FormData;
    const response = await api.put(`/employees/${id}`, formData, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : {},
    });
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  },
};
