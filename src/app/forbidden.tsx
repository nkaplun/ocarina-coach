import Link from "next/link";

// Rendered with a 403 status when forbidden() runs (S1-2 AC4).
export default function Forbidden() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">403: Teachers only</h1>
      <p className="mt-2 text-sm">
        This page is for teacher accounts.{" "}
        <Link href="/progress" className="underline">
          Go to your progress
        </Link>
        .
      </p>
    </main>
  );
}
