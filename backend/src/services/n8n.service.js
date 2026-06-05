import { env } from "../config/env.js";
import { toApiStatus } from "../utils/formatters.js";

export const sendN8nAlert = async ({ endpoint, log }) => {
  if (!env.N8N_WEBHOOK_URL || !endpoint.webhookEnabled) {
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  const payload = {
    endpointName: endpoint.name,
    url: endpoint.url,
    status: toApiStatus(log.status),
    statusCode: log.statusCode,
    responseTime: log.responseTime,
    errorMessage: log.errorMessage,
    checkedAt: log.checkedAt.toISOString()
  };

  try {
    const response = await fetch(env.N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!response.ok) {
      console.warn(`n8n webhook returned ${response.status}`);
    }
  } catch (error) {
    console.warn(`Could not send n8n alert: ${error.message}`);
  } finally {
    clearTimeout(timeout);
  }
};

