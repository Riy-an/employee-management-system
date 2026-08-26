import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

let tokenMemoryCache = null;

// Helper to get token securely from IPC or fallback to memory/localStorage
export async function getAuthToken() {
  if (tokenMemoryCache) return tokenMemoryCache;
  if (window.electronAPI?.getToken) {
    tokenMemoryCache = await window.electronAPI.getToken();
  } else {
    tokenMemoryCache = localStorage.getItem("ems_agent_token");
  }
  return tokenMemoryCache;
}

// Helper to save token
export async function setAuthToken(token) {
  tokenMemoryCache = token;
  if (window.electronAPI?.saveToken) {
    await window.electronAPI.saveToken(token);
  } else {
    localStorage.setItem("ems_agent_token", token);
  }
}

// Helper to clear token
export async function removeAuthToken() {
  tokenMemoryCache = null;
  if (window.electronAPI?.clearToken) {
    await window.electronAPI.clearToken();
  } else {
    localStorage.removeItem("ems_agent_token");
  }
}

api.interceptors.request.use(
  async (config) => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await removeAuthToken();
    }
    return Promise.reject(error);
  }
);

export default api;
