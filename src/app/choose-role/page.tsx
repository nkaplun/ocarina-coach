import { redirect } from "next/navigation";
import { currentUser } from "@/auth";
import { RolePicker } from "@/components/RolePicker";
import { chooseRole } from "@/app/choose-role/actions";

// Block on the server until the session check finishes, so redirects and the
// 403 are real HTTP responses instead of being streamed after a 200.
export const instant = false;

export default async function ChooseRolePage() {
  const user = await currentUser();
  if (!user) redirect("/api/auth/signin?callbackUrl=%2Fchoose-role");
  if (user.role) redirect(user.role === "TEACHER" ? "/teacher" : "/progress");

  return (
    <main className="mx-auto max-w-2xl p-8">
      <RolePicker chooseAction={chooseRole} />
    </main>
  );
}
