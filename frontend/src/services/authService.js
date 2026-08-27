import api from "./api";
import { STORAGE_KEYS } from "../utils/constants";

export const authService = {
  login: async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    if (response.data.success && response.data.data?.token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, response.data.data.token);
      localStorage.setItem(
        STORAGE_KEYS.USER,
        JSON.stringify(response.data.data.user)
      );
    }
    return response.data;
  },

  register: async (registrationData) => {
    const isFormData = registrationData instanceof FormData;
    const response = await api.post("/auth/register", registrationData, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : {},
    });
    return response.data;
  },

  getPublicDepartments: async () => {
    const response = await api.get("/auth/departments");
    return response.data;
  },

  getPublicDesignations: async () => {
    const response = await api.get("/auth/designations");
    return response.data;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    window.location.href = "/login";
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  getToken: () => localStorage.getItem(STORAGE_KEYS.TOKEN),
};
