# #36 evidence: security-reviewer subagent, blind run on PR #27

Issue #36 AC2: "One real run on an open PR, with its output posted as a PR comment and the session log in `docs/p3/logs/`."

## What ran

| | |
|---|---|
| Agent | `.claude/agents/security-reviewer.md` at `b67be7b`: `tools: Read, Grep, Glob`, `model: inherit` |
| PR | #27 `feat/16-save-results` at `155499a`, base `main` (merge base `c7b4f68`). Stacked, so the diff also carries the #12 and #13 commits |
| Date | 2026-12-15 |
| Blind | The agent got only the inputs below. Kishan's C.L.E.A.R. review of #27 was not in its prompt or in the repo. Two checks drafted from that review (string length caps, spread order) were left out of the agent file for this reason |

## How

The caller (the main session) made the inputs, leaving out `.env*` and the lockfile:

```bash
git diff origin/main...origin/feat/16-save-results -- . ':(exclude).env' ':(exclude).env.*' ':(exclude)package-lock.json' > <scratchpad>/pr-27.diff   # 8,051 lines, 0 .env headers
gh pr diff 27 --name-only > <scratchpad>/pr-27-files.txt                                                                                            # 51 files, .env.example among them
```

The main session couldn't call the agent directly. It was started in the main checkout, and Claude Code loads agents from the `.claude/agents/` folder of the folder a session starts in, while the agent lives in the `ocarina-coach-19` worktree. So the run went headless from the worktree folder:

```bash
cd ocarina-coach-19 && claude -p "Use the security-reviewer subagent to review PR #27. Pass it exactly these inputs: … Do not review it yourself. When the subagent returns, output its report exactly as returned …" \
  --add-dir <scratchpad> \
  --disallowedTools Bash Edit Write NotebookEdit WebFetch WebSearch \
  --output-format stream-json --verbose > <scratchpad>/pr-27-run.jsonl
```

## Proof it was the subagent, and that it was read-only

From the stream-json events:

| Check | Result |
|---|---|
| `init` event, `agents` | `claude, Explore, general-purpose, Plan, security-reviewer, statusline-setup, web-fetch` |
| Main-thread tool calls | 1: `Agent` with `subagent_type: "security-reviewer"` |
| Subagent tool calls | `Grep` 31, `Read` 15, `Glob` 2. No Bash, Edit or Write |
| `.env` guard | First call was `Grep ^diff --git a/(\S*/)?\.env` on the diff (no match), as the procedure says |
| `git status --short` before and after | Empty both times. HEAD `b67be7b` both times |
| Result | `success`, 404 s, USD 2.05 |

## Posted

The report was posted unedited on #27, followed by Kishan's reviewer notes (M2 rated Low; S1 missed; M1 matches #22 R4) and the AI disclosure line: https://github.com/nkaplun/ocarina-coach/pull/27#issuecomment-7751123467

## Report (verbatim)

## Security review: PR #27

**Scope:** `/private/tmp/claude-501/s/062304116820/scratchpad/pr-27.diff` (8,051 lines, 51 files). I read all of the code and config in full: diff:L1-66 and L6553-8051. The three session logs (diff:L67-6552) I only searched with the pattern list, then read the command and its outcome around each hit. Not in the diff: `package-lock.json` and `.env.example` (left out on purpose) and 8 binary PNGs. I deliberately did not read diff:L969-970 (see M2). Reviewed blind, against CLAUDE.md (OWASP 2025 table, decisions 7-8) and the sprint 1 security criteria.

**Summary:** 0 Critical, 0 High, 2 Medium, 4 Low. Nothing blocks the merge in the code. The #23 session-token fix (K1) holds, and the role picker has to change before the teacher dashboard is built.

### Findings

#### M1 · Medium · Anyone can make themselves a teacher, and teachers will see all learners
- **Check:** S3, CLAUDE.md OWASP A01; `docs/p3/sprints/sprint-1.md:136` ("see all learners' results")
- **Where:** `src/app/choose-role/actions.ts:20`, `:26`; `src/components/RolePicker.tsx:12`
- **Evidence:**
  ```ts
  const parsed = parseRole(formData.get("role")); // "LEARNER" | "TEACHER", user's own pick
  const saved = await saveRole(prismaRoleStore, user.id, parsed.value);
  ```
- **Why it matters:** The server-side gate at `src/lib/auth/access.ts:27` is correct: it allow-lists `TEACHER`. But users choose that role themselves. Under the sprint decision, the teacher view shows every learner's results. So anyone with a GitHub account can sign in, click "I'm a teacher" and read every learner's practice history. It can't be exploited yet because `/teacher` shows no data. It becomes High as soon as that page queries `PracticeResult`.
- **Suggested fix:** Give every new user `LEARNER`. Grant `TEACHER` only on the server, for example from an allow-list of GitHub account IDs in an env var (named in `.env.example`) or with a one-time invite code. Teacher queries should select names and results only, never emails (Q2). Settle this before the teacher-dashboard issue starts.
- **Confidence:** high that the role is self-assigned (S1-2 AC2 asks for that). Medium on severity, because there's no data behind the gate yet.

#### M2 · Medium · Session logs contain `.env.example` read attempts and the file body (K2)
- **Check:** K2, L2
- **Where:** `docs/p3/logs/12-database.md:43-47`, `docs/p3/logs/12-database.md:895-898` (diff:L967-970), `docs/p3/logs/13-signin-roles.md:106-110`
- **Evidence (commands and outcomes only):**
  ```text
  12-database.md:43     … ls .env* ; cat .env.example 2>/dev/null; …  -> "Permission … has been denied."
  12-database.md:895    cat > .env.example <<'EOF'                   -> file body follows in the log
  13-signin-roles.md:106 … cat .env.example 2>/dev/null; …           -> "… was blocked by a deny rule."
  ```
- **Why it matters:** The `:(exclude).env.*` pathspec keeps `.env.example` out of the diff, but the #12 log copies its body back in. That happened during this review: a grep showed me diff:L968, which is a comment line. I stopped there and did not read L969-970. Both read attempts were stopped (one at the permission prompt, one by `Read(./.env.*)`), so no output from them was logged. The logs also show the writing agent tried to `cat .env.example` in two separate sessions.
- **Suggested fix:** Change the log export script to replace the body of any heredoc that writes to `.env*` with a placeholder, then regenerate `12-database.md`. Add a CLAUDE.md line that forbids `cat`, `grep` or `sed` on `.env*` in Bash.
- **Confidence:** medium. That these lines hold only placeholders is inferred from the secret-pattern scan (no hits), not from reading them.

#### L1 · Low · Spread order lets `result` overwrite the session user ID
- **Check:** Q1, S2
- **Where:** `src/lib/db/resultStore.ts:8`
- **Evidence:**
  ```ts
  await db.practiceResult.create({ data: { userId, ...result } });
  ```
- **Why it matters:** A `userId` key inside `result` would win over the session's ID. Today `z.strictObject` (`src/lib/results/result.ts:52`) rejects that key, and a test covers it, so this is safe for now. If someone later loosens the schema (`z.looseObject` or `.passthrough()`), a client-supplied `userId` would write results into another user's history.
- **Suggested fix:** Write `data: { ...result, userId }`, or list the four fields explicitly.
- **Confidence:** high on the code, low on exploitability today.

#### L2 · Low · No security headers (already missing on main)
- **Check:** X3, CLAUDE.md OWASP A02
- **Where:** `next.config.ts:3-17` (this PR only adds `experimental` at `:8`). There is no `proxy.ts` and no `vercel.json`.
- **Why it matters:** This is not a regression, but this PR adds the first signed-in pages. With no `frame-ancestors` or `X-Frame-Options`, another site can frame `/choose-role` and trick a new user into a one-time role choice they can't undo. `Permissions-Policy: microphone=(self)`, which CLAUDE.md requires, is also missing, and the mic page (#19) is next.
- **Suggested fix:** Add `headers()` to the Next config with `frame-ancestors 'none'` (or `X-Frame-Options: DENY`), `nosniff`, `Referrer-Policy` and `Permissions-Policy: microphone=(self)`. A separate issue is fine.
- **Confidence:** high that the headers are missing; the clickjacking impact is small.

#### L3 · Low · GitHub OAuth tokens are stored but never used
- **Check:** Q2 (minimal data, A06)
- **Where:** `prisma/schema.prisma:57-62`; `src/auth.ts:21`
- **Why it matters:** The adapter's `linkAccount` saves the GitHub access token (`read:user user:email`) in plaintext, and the app never calls GitHub's API. A database leak would also give away tokens that can read each user's profile and private email addresses.
- **Suggested fix:** Wrap the adapter so `linkAccount` drops `access_token`, `refresh_token` and `id_token` before saving.
- **Confidence:** medium. This is standard Auth.js behaviour, and the impact is limited.

#### L4 · Low · `POST /api/results` has no rate limit and doesn't handle database errors
- **Check:** V5 (A10), CLAUDE.md A09
- **Where:** `src/app/api/results/route.ts:16-27`, `src/lib/results/result.ts:94`
- **Why it matters:** Any signed-in user can insert rows without limit, which costs Neon storage and can skew progress stats later. A database failure is thrown unhandled. Next returns a generic 500, so nothing leaks, but the app writes no log line of its own.
- **Suggested fix:** Add a per-user rate limit, and wrap `store.create` so a failure is logged by user ID and returns a 500 with a fixed message.
- **Confidence:** high; this is hardening only.

### Needs human check
- **`.env.example`:** contents not read, both the file itself and its copy in `12-database.md:896-898`. Confirm it holds placeholders only.
- **`npm audit`** for the new packages: `@auth/prisma-adapter@2.11.3`, `@prisma/adapter-pg@7.10.1`, `@prisma/client@7.10.1`, `prisma@7.10.1`, `next-auth@5.0.0-beta.32` (a beta), `server-only@0.0.1` and `zod@4.6.7`, plus the `effect@3.22.6` override. Also check `package-lock.json`, which the diff leaves out.
- **Screenshots:** 8 new PNGs in `docs/p3/evidence/`. Four of them were not made in the logged sessions, so check those first:
  - `issue-16-neon-row.png`: may show the Neon host or project ID, or the account email in the console header.
  - `issue-16-post-201.png`: devtools may show an `authjs.session-token` cookie or request headers.
  - `issue-13-role-picker-after.png` and `issue-13-teacher-403-after.png`: the header shows the GitHub display name.
- **Vercel:** check the env vars per environment, and whether previews use their own OAuth app and database branch.
- **K1 at runtime:** on the preview, confirm `GET /api/auth/session` returns only `{ expires, user: { id, name, image, role } }`. The unit test covers the function, not the Auth.js wiring.
- **Gitleaks:** `src/lib/db/databaseUrl.test.ts:6,14,37` contain dummy credentials in database URLs. They may need an allow-list entry.

### Checked, no finding
| Check | Result | Where |
|---|---|---|
| S1 | ok | `src/app/api/results/route.ts:12` and `src/lib/results/result.ts:89`; `src/app/choose-role/actions.ts:14-17`; `src/app/progress/page.tsx:9`; `src/app/teacher/page.tsx:9`; `src/app/choose-role/page.tsx:11-12` |
| S2 | ok | `route.ts:17` (session ID only); strict schema `result.ts:52`; `actions.ts:26` |
| S3 | finding M1 | `src/lib/auth/access.ts:27` (allow-list is correct) |
| S4 | ok | `src/auth.ts:20-31`: no dangerous account linking, default `redirect` callback, default cookies, no `localStorage` |
| Q1 | finding L1 | `resultStore.ts:8`; `src/lib/db/roleStore.ts:9` is scoped `{ id: userId, role: null }` |
| Q2 | finding L3 | No user-data reads besides the session; `src/app/AuthHeader.tsx:20` passes the name only |
| V1 | ok | Zod schema at `result.ts:92` runs before `:94`; `actions.ts:20` uses an exact allow-list (not Zod, but meets decision 8) |
| V2 | ok | `result.ts:55` limits cents to -50..50; Zod 4 rejects NaN and Infinity (`result.test.ts:52-53`); zero and negative cents are valid |
| V3 | ok | Prisma API only; no raw queries |
| V4 | ok | No `dangerouslySetInnerHTML`; names are rendered through React |
| V5 | ok | A 400 returns Zod messages as JSON, with no internals; `src/lib/db/databaseUrl.ts` never repeats the URL |
| X1 | ok | No secret pattern matched in code, config or docs (`.env.example` is in "Needs human check") |
| X2 | ok | No `NEXT_PUBLIC_*` and no `"use client"` files; `server-only` is imported in `src/auth.ts:1`, `src/lib/db/client.ts:1`, `resultStore.ts:1`, `roleStore.ts:1` |
| X3 | finding L2 | `next.config.ts` |
| X4 | ok | Exact versions at `package.json:18-26`, `:43`, `:49` |
| X5 | ok | Base `.gitignore:34` `.env*`; PR `.gitignore:42` `!.env.example` |
| L1 | ok | `route.ts:23,25` and `actions.ts:16,22,28` log by user ID only |
| L2 | finding M2 | Otherwise redacted: OAuth client ID, PKCE value, Neon host, other GitHub accounts, home paths; only `noreply` and `example` emails |
| L3 | human check | 8 PNGs |
| A1 | n/a | No audio code in this diff |
| A2 | ok | `prisma/schema.prisma:36-45`: notes, cents, hit, server-set `createdAt` and `userId` |
| A3 | n/a | The practice view is #19 |
| K1 | ok | `src/auth.ts:27-29` calls `src/lib/auth/publicSession.ts:24-32`; test at `src/lib/auth/publicSession.test.ts:35-42`; `currentUser` (`src/auth.ts:46-50`) returns only id, name and role |
| K2 | finding M2 | No changes to `.claude/`, `.github/`, hooks or scripts; `prisma.config.ts:6` uses `loadEnvFile` at runtime (expected); no `.env` file committed other than `.env.example` |

## Comparison with Kishan's C.L.E.A.R. review of #27

The scopes differ:
- **Kishan:** #16's own commits only (#12 and #13 were reviewed on #22 and #23), plus live tests against a production build with a seeded database.
- **Agent:** all 51 files, static only.

### Kishan's items

| Kishan's #27 item | Agent | Why |
|---|---|---|
| S1: `route.ts:14` reads the body before the 401 decision | **Missed.** S1 marked ok | It read `route.ts` in full. Check S1 says "refuses when there is none", so it judged the outcome, not the order |
| S2: no `Origin` or content-type check; `SameSite=Lax` is the only CSRF defense | **Missed** | No check covers CSRF on route handlers (Server Actions get it free; route handlers don't) |
| S3: `hit` not checked against the notes | **Missed** | Data integrity, not in the checklist |
| S4: note strings uncapped, echoed back in the 400 | **Missed** | Left out of the checklist to keep the run blind. V5 looked at what the error contains, not its size |
| S5: `{ userId, ...result }` spread order | **Found, L1** | Same line, same reasoning (`strictObject` protects it today), same fix |
| Q1: users with no role, and teachers, can save results | Not raised | M1 is a different role problem |
| F1: no rate limit | **Found, L4** | The agent also notes that database errors aren't caught or logged |
| F2: `sslmode=require` notice | **Missed** | It came from a screenshot, and the agent can't see images |
| Verified OK: 401 when signed out, strict schema, bounded cents, user ID from the session only, logs by user ID, `server-only`, `zod` pinned, no secrets | **Agrees** on every one | S1, S2, V1, V2, L1, X2, X4, X1 |
| `npm audit` 0 | Listed under "Needs human check" | It can't run commands |

### Agent-only findings

| Finding | Assessment |
|---|---|
| M1: self-chosen teacher role exposes all learners | **Already known** as Kishan's #22 R4. #13 added the null-only lock and the server allow-list, but anyone can still pick Teacher. The agent found it independently and suggests the stronger fix, granting the role on the server. Matters for #31/#33 |
| M2: logs contain `.env.example` read attempts and the heredoc body | **Over-rated; Low at most.** Both read attempts were *blocked*, so the deny rule worked, which is the opposite of K2. The heredoc writes the same placeholder template this PR commits. The real lesson for the agent: excluding `.env*` from the diff doesn't exclude copies inside session logs. Two causes in the agent file: the K2 pattern's `cat` matches `cat >` writes, and the severity rubric doesn't tell blocked attempts from successful reads. Also, there is no "log export script"; logs come from `/export` |
| L2: no security headers | **Valid, pre-existing on `main`.** #41 adds `Permissions-Policy: microphone=(self), …`, but nothing sets `frame-ancestors` or `nosniff` |
| L3: unused GitHub OAuth tokens stored | **Valid hardening.** It comes from the #12 schema and the Auth.js default |
| Screenshots under "Needs human check" | Already covered: Kishan viewed the two #16 screenshots (#27 review) and the six #13 ones (#23 review) |

### Score

- Of Kishan's 8 items, the agent found **2** (S5, F1). It agreed with all of his verified-OK items.
- Of its own 6 findings, **2** overlap Kishan's #27 review, **1** repeats his #22 R4, **2** are new and valid (L2, L3), and **1** is over-rated (M2).
- The misses are mostly what live testing found (S2, S3, Q1, F2), plus one ordering issue a static read should have caught (S1).

### Possible agent changes (not applied; they'd be the agent's v2)

1. S1: "refuses *before reading the body* or doing any other work."
2. A new S check: route handlers (unlike Server Actions) check `Origin` or `Content-Type`, so `SameSite` isn't the only CSRF defense.
3. A new V check: string inputs have a max length, and errors don't echo unbounded input. This is fine to add now that the blind run is done.
4. K2: rate blocked attempts as Info and successful reads by severity; match writes (`cat >`, heredocs) separately; skip heredoc bodies that write `.env*` in logs.
