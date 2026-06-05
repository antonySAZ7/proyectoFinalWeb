import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { formatCheckLog, formatEndpoint, toPrismaStatus } from "../utils/formatters.js";
import { runEndpointCheck } from "../services/monitor.service.js";

const router = Router();

router.use(requireAuth);

const methodSchema = z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]);

const endpointCreateSchema = z.object({
  name: z.string().trim().min(2),
  url: z.string().trim().url(),
  method: methodSchema.default("GET"),
  status: z.enum(["running", "paused"]).default("running"),
  intervalSeconds: z.coerce.number().int().min(30).max(3600).default(60),
  timeoutMs: z.coerce.number().int().min(1000).max(30000).default(5000),
  expectedStatus: z.coerce.number().int().min(100).max(599).default(200),
  webhookEnabled: z.boolean().default(true)
});

const endpointUpdateSchema = endpointCreateSchema
  .partial()
  .extend({
    status: z.enum(["running", "failed", "paused"]).optional()
  });

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const endpoints = await prisma.endpoint.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { checkLogs: true } }
      }
    });

    res.json({ endpoints: endpoints.map(formatEndpoint) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = endpointCreateSchema.parse(req.body);
    const endpoint = await prisma.endpoint.create({
      data: {
        ...data,
        status: toPrismaStatus(data.status),
        userId: req.user.id
      }
    });

    res.status(201).json({ endpoint: formatEndpoint(endpoint) });
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = endpointUpdateSchema.parse(req.body);
    const existing = await prisma.endpoint.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ message: "Endpoint not found" });
    }

    const endpoint = await prisma.endpoint.update({
      where: { id: existing.id },
      data: {
        ...data,
        status: data.status ? toPrismaStatus(data.status) : undefined
      }
    });

    res.json({ endpoint: formatEndpoint(endpoint) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const result = await prisma.endpoint.deleteMany({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (result.count === 0) {
      return res.status(404).json({ message: "Endpoint not found" });
    }

    res.status(204).send();
  })
);

router.post(
  "/:id/check-now",
  asyncHandler(async (req, res) => {
    const { endpoint, log } = await runEndpointCheck(req.params.id, req.user.id);

    res.json({
      endpoint: formatEndpoint(endpoint),
      log: formatCheckLog(log)
    });
  })
);

router.get(
  "/:id/checks",
  asyncHandler(async (req, res) => {
    const endpoint = await prisma.endpoint.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!endpoint) {
      return res.status(404).json({ message: "Endpoint not found" });
    }

    const checks = await prisma.checkLog.findMany({
      where: { endpointId: endpoint.id },
      orderBy: { checkedAt: "desc" },
      take: 100
    });

    res.json({ checks: checks.map(formatCheckLog) });
  })
);

export default router;

