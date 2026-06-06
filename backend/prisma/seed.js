import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const demoUser = {
  name: "Demo User",
  email: "demo@apipulse.dev",
  password: "DemoPassword123!"
};

const backendHealthUrl =
  process.env.BACKEND_HEALTH_URL ?? `http://localhost:${process.env.PORT ?? 4000}/health`;

async function upsertEndpoint(userId, endpoint) {
  const existing = await prisma.endpoint.findFirst({
    where: {
      userId,
      name: endpoint.name
    }
  });

  if (existing) {
    return prisma.endpoint.update({
      where: { id: existing.id },
      data: endpoint
    });
  }

  return prisma.endpoint.create({
    data: {
      ...endpoint,
      userId
    }
  });
}

async function main() {
  const passwordHash = await bcrypt.hash(demoUser.password, 12);

  const user = await prisma.user.upsert({
    where: { email: demoUser.email },
    update: {
      name: demoUser.name,
      passwordHash
    },
    create: {
      name: demoUser.name,
      email: demoUser.email,
      passwordHash
    }
  });

  await upsertEndpoint(user.id, {
    name: "Backend Health",
    url: backendHealthUrl,
    method: "GET",
    status: "RUNNING",
    expectedStatus: 200,
    intervalSeconds: 60,
    timeoutMs: 5000,
    webhookEnabled: true
  });

  await upsertEndpoint(user.id, {
    name: "Stable Failure Demo",
    url: "https://httpbin.org/status/500",
    method: "GET",
    status: "RUNNING",
    expectedStatus: 200,
    intervalSeconds: 120,
    timeoutMs: 8000,
    webhookEnabled: true
  });

  await upsertEndpoint(user.id, {
    name: "Paused External API",
    url: "https://httpbin.org/status/200",
    method: "GET",
    status: "PAUSED",
    expectedStatus: 200,
    intervalSeconds: 300,
    timeoutMs: 5000,
    webhookEnabled: false
  });

  console.log(`Seed ready: ${demoUser.email} / ${demoUser.password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
