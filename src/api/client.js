import axios from "axios";

const rawBase = import.meta.env.VITE_API_URL || "/api";
const baseURL = rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const url = config.url || "";

  const adminToken = localStorage.getItem("admin_access_token");
  const shipperToken = localStorage.getItem("shipper_access_token");

  // ✅ endpoints publics (sans token)
  const isPublicAuth =
    url === "/auth/login" ||
    url === "/auth/shipper/login" ||
    url === "/auth/shipper/register" ||
    url === "/auth/forgot-password" ||
    url === "/auth/verify-otp" ||
    url === "/auth/reset-password";

  const isAdmin = url.startsWith("/admin/");

  const token = isPublicAuth ? null : (isAdmin ? adminToken : shipperToken);

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});