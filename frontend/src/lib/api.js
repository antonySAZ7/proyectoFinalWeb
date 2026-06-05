const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

const getToken = () => localStorage.getItem("api-pulse-token");

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  const token = getToken();

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(payload.message ?? "Request failed", response.status, payload);
  }

  return payload;
}

export const api = {
  register: (data) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data)
    }),
  login: (data) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(data)
    }),
  me: () => request("/auth/me"),
  summary: () => request("/dashboard/summary"),
  logs: () => request("/dashboard/logs"),
  endpoints: () => request("/endpoints"),
  createEndpoint: (data) =>
    request("/endpoints", {
      method: "POST",
      body: JSON.stringify(data)
    }),
  updateEndpoint: (id, data) =>
    request(`/endpoints/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data)
    }),
  deleteEndpoint: (id) =>
    request(`/endpoints/${id}`, {
      method: "DELETE"
    }),
  checkNow: (id) =>
    request(`/endpoints/${id}/check-now`, {
      method: "POST"
    }),
  endpointChecks: (id) => request(`/endpoints/${id}/checks`)
};

export { API_URL };

