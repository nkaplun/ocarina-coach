import "server-only";
import { db } from "@/lib/db/client";
import type { RoleStore } from "@/lib/auth/role";

/** Prisma-backed RoleStore: only writes when User.role is still null. */
export const prismaRoleStore: RoleStore = {
  async setRoleIfUnset(userId, role) {
    const { count } = await db.user.updateMany({
      where: { id: userId, role: null },
      data: { role },
    });
    return count;
  },
};
