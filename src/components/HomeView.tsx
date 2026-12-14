import type { Role } from "@/lib/auth/role";

export type HomeUser = { name: string | null; role: Role | null } | null;

export function HomeView(_props: { user: HomeUser }) {
  return null;
}
