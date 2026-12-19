import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:8900";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return config;
});

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw || raw === "null" || raw === "undefined") return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredSession(user, token) {
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  }
  if (token) {
    localStorage.setItem("token", token);
  }
}

export function clearStoredSession() {
  localStorage.removeItem("user");
  localStorage.removeItem("user2");
  localStorage.removeItem("token");
}

export default api;
