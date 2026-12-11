export type RolePickerProps = {
  chooseAction: (formData: FormData) => Promise<void>;
};

const CHOICES = [
  {
    value: "LEARNER",
    label: "I'm a learner",
    detail: "Practice notes and songs.",
  },
  {
    value: "TEACHER",
    label: "I'm a teacher",
    detail: "Assign songs and see learners' results.",
  },
] as const;

/**
 * First-sign-in role choice. Each button submits `role`; the server action
 * validates it and takes the user ID from the session, not the form.
 */
export function RolePicker({ chooseAction }: RolePickerProps) {
  return (
    <form action={chooseAction} className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">
        How will you use Ocarina Coach?
      </h1>
      <p className="text-sm">You can only pick once.</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        {CHOICES.map((choice) => (
          <button
            key={choice.value}
            type="submit"
            name="role"
            value={choice.value}
            className="flex flex-col items-start rounded border border-current p-4 text-left hover:opacity-80"
          >
            <span className="font-medium">{choice.label}</span>
            <span className="text-sm">{choice.detail}</span>
          </button>
        ))}
      </div>
    </form>
  );
}
