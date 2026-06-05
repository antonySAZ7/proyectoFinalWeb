import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16, "JWT_SECRET should be at least 16 characters"),
  PORT: z.coerce.number().default(4000),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  N8N_WEBHOOK_URL: z.string().url().optional(),
  CHECK_INTERVAL_SECONDS: z.coerce.number().int().positive().default(30)
});

export const env = envSchema.parse(process.env);

