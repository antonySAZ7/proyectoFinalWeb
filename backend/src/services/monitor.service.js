import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";
import { sendN8nAlert } from "./n8n.service.js";

const buildCheckResult = async (endpoint) => {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), endpoint.timeoutMs);

  try {
    const response = await fetch(endpoint.url, {
      method: endpoint.method,
      signal: controller.signal
    });

    const responseTime = Date.now() - startedAt;
    const isHealthy = response.status === endpoint.expectedStatus;

    return {
      status: isHealthy ? "RUNNING" : "FAILED",
      statusCode: response.status,
      responseTime,
      errorMessage: isHealthy
        ? null
        : `Expected ${endpoint.expectedStatus}, received ${response.status}`
    };
  } catch (error) {
    return {
      status: "FAILED",
      statusCode: null,
      responseTime: Date.now() - startedAt,
      errorMessage: error.name === "AbortError" ? "Request timed out" : error.message
    };
  } finally {
    clearTimeout(timeout);
  }
};

export const runEndpointCheck = async (endpointId, userId) => {
  const endpoint = await prisma.endpoint.findFirst({
    where: {
      id: endpointId,
      ...(userId ? { userId } : {})
    }
  });

  if (!endpoint) {
    const error = new Error("Endpoint not found");
    error.statusCode = 404;
    throw error;
  }

  if (endpoint.status === "PAUSED") {
    const log = await prisma.checkLog.create({
      data: {
        endpointId: endpoint.id,
        status: "PAUSED",
        statusCode: null,
        responseTime: null,
        errorMessage: "Endpoint is paused"
      }
    });

    return { endpoint, log };
  }

  const result = await buildCheckResult(endpoint);

  const [updatedEndpoint, log] = await prisma.$transaction([
    prisma.endpoint.update({
      where: { id: endpoint.id },
      data: {
        status: result.status,
        lastStatusCode: result.statusCode,
        lastResponseTime: result.responseTime,
        lastCheckedAt: new Date(),
        lastError: result.errorMessage
      }
    }),
    prisma.checkLog.create({
      data: {
        endpointId: endpoint.id,
        status: result.status,
        statusCode: result.statusCode,
        responseTime: result.responseTime,
        errorMessage: result.errorMessage
      }
    })
  ]);

  if (result.status === "FAILED") {
    await sendN8nAlert({ endpoint: updatedEndpoint, log });
  }

  return { endpoint: updatedEndpoint, log };
};

export const startMonitorScheduler = () => {
  const scheduler = setInterval(async () => {
    const now = new Date();

    try {
      const endpoints = await prisma.endpoint.findMany({
        where: {
          status: { not: "PAUSED" }
        },
        take: 25,
        orderBy: { lastCheckedAt: "asc" }
      });

      const dueEndpoints = endpoints.filter((endpoint) => {
        if (!endpoint.lastCheckedAt) return true;
        const nextCheckAt = endpoint.lastCheckedAt.getTime() + endpoint.intervalSeconds * 1000;
        return nextCheckAt <= now.getTime();
      });

      await Promise.allSettled(
        dueEndpoints.map((endpoint) => runEndpointCheck(endpoint.id))
      );
    } catch (error) {
      console.error("Monitor scheduler failed", error);
    }
  }, env.CHECK_INTERVAL_SECONDS * 1000);

  return scheduler;
};
