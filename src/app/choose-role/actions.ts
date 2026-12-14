"use server";

import { redirect } from "next/navigation";
import { currentUser } from "@/auth";
import { parseRole, saveRole } from "@/lib/auth/role";
import { prismaRoleStore } from "@/lib/db/roleStore";

/**
 * Saves the first-sign-in role (S1-2 AC2). The user ID comes from the server
 * session only (OWASP A01) and the role is validated before the DB call
 * (OWASP A05). Failures are logged by user ID, never by email (OWASP A09).
 */
export async function chooseRole(formData: FormData): Promise<void> {
  const user = await currentUser();
  if (!user) {
    console.warn("[auth] chooseRole called without a session");
    redirect("/api/auth/signin");
  }

  const parsed = parseRole(formData.get("role"));
  if (!parsed.ok) {
    console.warn(`[auth] invalid role submitted by user ${user.id}`);
    redirect("/choose-role");
  }

  const saved = await saveRole(prismaRoleStore, user.id, parsed.value);
  if (!saved.ok) {
    console.warn(`[auth] user ${user.id} tried to change an existing role`);
  }

  // Redirect by the *stored* role, not the submitted one: /choose-role sends
  // each user to their own page (PR #23 review S2).
  redirect("/choose-role");
}
