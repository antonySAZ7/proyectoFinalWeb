import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { formatCheckLog, formatEndpoint } from "../utils/formatters.js";

const router = Router();

router.use(requireAuth);

router.get(
  "/summary",
  asyncHandler(async (req, res) => {
    const endpoints = await prisma.endpoint.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: "desc" }
    });

    const recentChecks = await prisma.checkLog.findMany({
      where: {
        endpoint: {
          userId: req.user.id
        }
      },
      orderBy: { checkedAt: "desc" },
      take: 20,
      include: {
        endpoint: {
          select: { id: true, name: true, url: true }
        }
      }
    });

    const responseTimes = recentChecks
      .map((check) => check.responseTime)
      .filter((value) => Number.isFinite(value));

    const statusCounts = endpoints.reduce(
      (acc, endpoint) => {
        acc[endpoint.status.toLowerCase()] += 1;
        return acc;
      },
      { running: 0, failed: 0, paused: 0 }
    );

    const activeTotal = statusCounts.running + statusCounts.failed;
    const uptime = activeTotal === 0 ? 100 : Math.round((statusCounts.running / activeTotal) * 100);

    res.json({
      summary: {
        totalEndpoints: endpoints.length,
        running: statusCounts.running,
        failed: statusCounts.failed,
        paused: statusCounts.paused,
        uptime,
        averageResponseTime:
          responseTimes.length === 0
            ? 0
            : Math.round(responseTimes.reduce((sum, value) => sum + value, 0) / responseTimes.length)
      },
      endpoints: endpoints.slice(0, 8).map(formatEndpoint),
      recentChecks: recentChecks.map((check) => ({
        ...formatCheckLog(check),
        endpoint: check.endpoint
      }))
    });
  })
);

router.get(
  "/logs",
  asyncHandler(async (req, res) => {
    const checks = await prisma.checkLog.findMany({
      where: {
        endpoint: {
          userId: req.user.id
        }
      },
      orderBy: { checkedAt: "desc" },
      take: 100,
      include: {
        endpoint: {
          select: { id: true, name: true, url: true }
        }
      }
    });

    res.json({
      logs: checks.map((check) => ({
        ...formatCheckLog(check),
        endpoint: check.endpoint
      }))
    });
  })
);

export default router;

