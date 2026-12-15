import "server-only";
import { db } from "@/lib/db/client";
import type { ResultStore } from "@/lib/results/result";

/** Prisma-backed ResultStore: one PracticeResult row per call. */
export const prismaResultStore: ResultStore = {
  async create(userId, result) {
    await db.practiceResult.create({ data: { userId, ...result } });
  },
};
