# Security rules (imported by CLAUDE.md)

## OWASP Top 10 (2025) notes for this app

| Risk | Where it applies here | Rule |
|---|---|---|
| A01 Broken Access Control | `/progress`, `/teacher`, `POST /api/results` | Scope every query by the session's user ID. Never trust a user ID from the client; a `userId` in a request body is rejected (#16). Role checks are allow-lists on the server (`role === "TEACHER"`). |
| A02 Security Misconfiguration | Next config, Vercel env | Set security headers. Use `Permissions-Policy: microphone=(self)` before the practice page ships. No secrets in `NEXT_PUBLIC_*`. Vercel env vars per environment, values never in the repo. |
| A03 Software Supply Chain Failures | npm deps, GitHub Actions | Few dependencies, exact versions, lockfile committed, `npm audit --audit-level=high` in CI, actions pinned to commit SHAs. |
| A05 Injection | DB writes, rendered names | Prisma only (parameterized). Validate with zod at the boundary. Rely on React escaping; never use `dangerouslySetInnerHTML`. |
| A06 Insecure Design | Audio, teacher view | Audio is processed locally and never uploaded. Store only note, cents, hit and time. Teachers see names and results, never emails. |
| A07 Authentication Failures | Auth.js GitHub sign-in | Auth.js defaults (httpOnly, SameSite=Lax, Secure on HTTPS, CSRF, same-origin redirects). The session exposes only `{ id, name, image, role }` (decision 10). |
| A09 Logging & Alerting Failures | Server actions and routes | Log auth and validation failures by user ID only, never emails or tokens. |
| A10 Mishandling of Exceptional Conditions | Pitch input, mic errors | Reject NaN, ≤0, and out-of-range frequencies (F2 AC4). Handle every `getUserMedia` rejection. |

## Security Definition of Done (every PR)

- No secrets in code, commits or session logs. New env vars go in `.env.example` with placeholder values only.
- Every server route checks the session, and every query is scoped to the session's user ID.
- All input is validated with a schema at the server boundary before any DB call.
- `npm audit` shows no high or critical issues after adding a dependency.
- No audio leaves the browser.

## Security gates in this repo

| Gate | Where |
|---|---|
| Dependency scanning | `npm audit` job in CI (#17) |
| Security criteria in Definition of Done | above, and `docs/p3/sprints/sprint-1.md` |
| OWASP awareness | this file, imported by `CLAUDE.md` |
| Secrets detection before commit | Gitleaks pre-commit hook (#18) |
| Security-focused sub-agent | `.claude/agents/security-reviewer.md` (#36) |
