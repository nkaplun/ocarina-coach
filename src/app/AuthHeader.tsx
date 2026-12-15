import { AuthButton } from "@/components/AuthButton";
import { currentUser, signIn, signOut } from "@/auth";

/** Reads the session, so render it inside <Suspense>. */
export async function AuthHeader() {
  const user = await currentUser();

  async function signInAction() {
    "use server";
    await signIn("github");
  }

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <AuthButton
      user={user ? { name: user.name } : null}
      signInAction={signInAction}
      signOutAction={signOutAction}
    />
  );
}
