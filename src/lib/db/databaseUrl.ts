export type DatabaseUrlResult =
  { ok: true; value: string } | { ok: false; error: string };

const POSTGRES_SCHEME = /^postgres(ql)?:\/\//;

/**
 * Reads the Postgres connection string from the given environment only.
 * Error messages never include the value, since it holds a password.
 */
export function readDatabaseUrl(
  env: Record<string, string | undefined>,
): DatabaseUrlResult {
  const url = env.DATABASE_URL?.trim();
  if (!url) {
    return {
      ok: false,
      error:
        "DATABASE_URL is not set. Copy .env.example to .env and fill it in.",
    };
  }
  if (!POSTGRES_SCHEME.test(url)) {
    return {
      ok: false,
      error: "DATABASE_URL must start with postgres:// or postgresql://.",
    };
  }
  return { ok: true, value: url };
}
