export type DatabaseUrlResult =
  { ok: true; value: string } | { ok: false; error: string };

/** Reads the Postgres connection string from the given environment only. */
export function readDatabaseUrl(
  _env: Record<string, string | undefined>,
): DatabaseUrlResult {
  throw new Error("not implemented");
}
