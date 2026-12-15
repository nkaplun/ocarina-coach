import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { readDatabaseUrl } from "@/lib/db/databaseUrl";

function createClient(): PrismaClient {
  const url = readDatabaseUrl(process.env);
  if (!url.ok) throw new Error(url.error);
  return new PrismaClient({ adapter: new PrismaPg(url.value) });
}

// Reuse one client across hot reloads in dev so each edit doesn't open a
// new connection pool.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db: PrismaClient = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
