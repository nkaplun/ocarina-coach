export type AuthButtonProps = {
  user: { name: string | null } | null;
  signInAction: () => Promise<void>;
  signOutAction: () => Promise<void>;
};

export function AuthButton(_props: AuthButtonProps): React.ReactElement {
  throw new Error("not implemented");
}
