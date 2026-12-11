import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer loads .env itself. Use Node's built-in loader, and
// skip it when there is no .env (CI and Vercel set real env vars).
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // process.env, not env(): `prisma generate` must work without a database
  // (postinstall in CI). Migrate commands fail clearly if it is unset.
  datasource: { url: process.env.DATABASE_URL },
});
