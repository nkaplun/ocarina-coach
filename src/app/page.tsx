import { currentUser } from "@/auth";
import { HomeView } from "@/components/HomeView";

// Reads the session cookie, so the page cannot be prerendered at build time.
// Render it per request, like /progress and /teacher.
export const instant = false;

// Home page (#24). Reads the session on the server so the next-step link
// matches the visitor: sign in, pick a role, progress, or teacher dashboard.
export default async function Home() {
  const user = await currentUser();
  return <HomeView user={user ? { name: user.name, role: user.role } : null} />;
}
