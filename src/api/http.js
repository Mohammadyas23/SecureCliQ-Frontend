import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

export const http = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

export function setAuthHeader(basicHeader) {
  if (basicHeader) http.defaults.headers.common["Authorization"] = basicHeader;
  else delete http.defaults.headers.common["Authorization"];
}

// Backend ApiResponse: {message, data, status, timestamp}
export function unwrap(res) {
  const payload = res?.data;
  if (!payload) throw new Error("No response payload");
  // Some controllers return ApiResponse<T>, others might return plain
  if (payload?.status && payload?.message !== undefined) return payload;
  return { status: res.status, message: "OK", data: payload };
}

export function extractError(err) {
  // Try to get ApiResponse message
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Unknown error";
  return msg;
}
