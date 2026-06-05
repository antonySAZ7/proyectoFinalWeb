import { env } from "./config/env.js";
import { app } from "./app.js";
import { prisma } from "./lib/prisma.js";
import { startMonitorScheduler } from "./services/monitor.service.js";

const server = app.listen(env.PORT, () => {
  console.log(`API Pulse backend running on port ${env.PORT}`);
});

const scheduler = startMonitorScheduler();

const shutdown = async () => {
  clearInterval(scheduler);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

