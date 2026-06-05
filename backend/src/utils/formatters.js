const statusMap = {
  RUNNING: "running",
  FAILED: "failed",
  PAUSED: "paused"
};

export const toApiStatus = (status) => statusMap[status] ?? status?.toLowerCase?.();

export const toPrismaStatus = (status) => {
  if (!status) return undefined;
  const normalized = String(status).toUpperCase();
  if (!["RUNNING", "FAILED", "PAUSED"].includes(normalized)) return undefined;
  return normalized;
};

export const formatUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt
});

export const formatEndpoint = (endpoint) => ({
  ...endpoint,
  status: toApiStatus(endpoint.status)
});

export const formatCheckLog = (log) => ({
  ...log,
  status: toApiStatus(log.status)
});

