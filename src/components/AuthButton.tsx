export type AuthButtonProps = {
  user: { name: string | null } | null;
  signInAction: () => Promise<void>;
  signOutAction: () => Promise<void>;
};

/**
 * Sign in / sign out control for the header. The actions are passed in
 * (Auth.js server actions in the app) so this stays testable without Auth.js.
 */
export function AuthButton({
  user,
  signInAction,
  signOutAction,
}: AuthButtonProps) {
  const buttonClass =
    "rounded border border-current px-3 py-1 text-sm hover:opacity-80";

  if (!user) {
    return (
      <form action={signInAction}>
        <button type="submit" className={buttonClass}>
          Sign in with GitHub
        </button>
      </form>
    );
  }

  return (
    <form action={signOutAction} className="flex items-center gap-3">
      <span className="text-sm">{user.name ?? "Signed in"}</span>
      <button type="submit" className={buttonClass}>
        Sign out
      </button>
    </form>
  );
}
