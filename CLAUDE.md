# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@docs/PRD.md
@docs/claude/security.md
@docs/claude/workflow.md

## Project context

Ocarina Coach is a browser app for beginners on a **12-hole Alto C ocarina (A4–F6, 21 chromatic notes)**. It shows the fingering for a note, listens through the mic, and reports the detected note, cents offset, and flat / in-tune / sharp. The PRD (imported above) is the source of truth: features F1–F5, each with numbered acceptance criteria (ACs). Cite them as `F2 AC3` in tests, commits, and PRs.

- v1 (HW4): F1 fingering chart, F2 pitch→note, F3 practice logic (volume gate, 0.5 s hold). No backend.
- P3: GitHub sign-in with **learner** and **teacher** roles (#13), saved practice results (#16), learner progress (#30), teacher view of every learner's results by note (#31), F3 live practice page (#19). Plan and scope: `docs/p3/PLAN.md`.
- Cut from P3 (future work): F4 song lessons, class invites and assignments, the Agent SDK practice coach.
- Out of scope: other ocarina types, sheet music import, recording/playback, native mobile, payments. Don't build these without being asked.

## Tech stack

| Area | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript strict | Newer than training data; read `node_modules/next/dist/docs/` first (see AGENTS.md) |
| Styling | Tailwind CSS v4 | CSS-first config in `src/app/globals.css`; there is no `tailwind.config.js` |
| Pitch detection | Web Audio API + `pitchy` 4.1.0 | Hook `src/components/useMicPitch.ts`, detector `src/lib/pitch/detectPitch.ts` (#19) |
| Auth | Auth.js v5 (`next-auth` beta), GitHub provider, database sessions | `src/auth.ts`; role picked once on first sign-in |
| Database | Neon Postgres + Prisma 7 (`@prisma/adapter-pg`) | Schema `prisma/schema.prisma`; client `src/lib/db/client.ts` (`server-only`); migrations run by hand, see `docs/p3/deploy.md` |
| Validation | zod 4 | Request schemas live in `src/lib/` next to the logic |
| Tests | Vitest 4, jsdom, Testing Library, jest-dom | Config: `vitest.config.mts`, `vitest.setup.ts` |
| Hosting | Vercel (preview per branch, production from `main`) | Gives HTTPS, which `getUserMedia` requires outside localhost |
| CI | GitHub Actions `.github/workflows/ci.yml`, `ai-review.yml` | ESLint, Prettier, Typecheck, Vitest, npm audit (#17), Build (#39), E2E with Playwright (#35); advisory AI review (#37) |
| E2E | Playwright 1.66, `e2e/`, `playwright.config.ts` | `npm run build && npm run e2e`; Chromium's fake mic plays a generated C5 tone |
| Secrets | Gitleaks pre-commit hook, `.githooks/pre-commit` | `git config core.hooksPath .githooks` once per clone (#18) |

```bash
npm run dev            # http://localhost:3000
npm run build
npm run lint           # ESLint flat config
npm run typecheck      # tsc --noEmit
npm test               # vitest run
npm run test:watch
npm run coverage       # v8, over src/lib and src/components only
npm run format         # Prettier
npx vitest run src/lib/<file>.test.ts   # one file
npx vitest run -t "<test name>"         # by name
```

## Architecture decisions

1. **Three layers.** `src/lib/` holds pure, framework-free logic (note math, fingering data, scoring). `src/components/` holds React UI. `src/app/` holds routes and only wires the two together. Coverage only measures `lib` and `components`, so logic in route files goes untested.
2. **Pitch math is pure functions.** Frequency → `{ note, octave, cents }` uses A4 = 440 Hz and equal temperament. Cents are clamped to −50..+50. "In tune" means |cents| ≤ 15. These constants live in one module, never inlined.
3. **Audio I/O is a thin adapter.** One client-side hook owns `getUserMedia`, the `AudioContext`, and the `pitchy` detector. It emits `{ frequency, clarity, volume }` samples. Everything downstream (volume gate, note matching, the 0.5 s hold-to-hit rule) is pure and fed by those samples, so it is testable without a mic.
4. **Fingerings are data.** One typed table maps each of the 21 notes to its set of covered hole IDs. The chart is an SVG drawn from that table. No fingering images.
5. **Note identity has one representation.** Pick a single note type (e.g. `{ pitchClass, octave }` or a MIDI number) and convert at the edges. Sharps and flats must resolve to the same note (A#4 = Bb4).
6. **Songs are static typed data** (title, source/license, note sequence) in `src/lib/songs/`. Public-domain or original melodies only.
7. **No audio leaves the device.** Only results (note, cents, timestamp) are ever persisted, and only for signed-in users (P3).
8. **Server code validates everything (P3).** Song IDs, note names, and numeric results are validated with a schema at the route/action boundary before any DB call.
9. **Notes are stored as text in one spelling.** The database keeps note names, normalized to sharps at the API boundary (`Bb4` is saved as `A#4`, #16). This keeps decision 5's "one representation" without a MIDI-number migration (decided on PR #22, S1).
10. **The session exposes only public fields.** Auth.js hands the session callback the whole DB session row, so `toPublicSession` (`src/lib/auth/publicSession.ts`) builds `{ expires, user: { id, name, image, role } }` field by field. Never return the incoming session object (PR #23 review B1).
11. **Role checks are allow-lists on the server.** `/teacher` allows only `role === "TEACHER"`; a `null` role goes to `/choose-role`. A role can be set once, only while it is `null`.
12. **Read models are pure.** Progress and teacher summaries (`src/lib/progress/`) are pure functions over result rows; the DB layer (`src/lib/db/progressStore.ts`) only selects rows, scoped by the session user, and never selects emails.

## Coding conventions

- TypeScript strict. No `any`. Prefer discriminated unions for results, e.g. `{ ok: true, value } | { ok: false, error }`, over throwing for expected failures like out-of-range input.
- Import with the `@/` alias (`@/lib/...`) rather than deep relative paths.
- Add `"use client"` only to components that need browser APIs or state. Keep pages as Server Components by default.
- Name units: `frequencyHz`, `cents`, `durationMs`. No bare `freq` or `t`.
- Prettier settings: double quotes, semicolons, trailing commas. The format hook formats code files on edit; `.prettierignore` skips Markdown and `docs/`, so `npm run format` is safe.
- Commits use Conventional Commits (`feat:`, `fix:`, `test:`, `refactor:`, `docs:`, `chore:`), plus the AC reference when there is one.

## Testing strategy (TDD)

Work AC by AC, red → green → refactor, **one commit per step**:

| Step | What | Commit format | Tests |
|---|---|---|---|
| Red | Write a failing test for one AC | `test(F2): AC1 frequency maps to nearest note [red]` | Fail, for the expected reason |
| Green | Minimum code to pass | `feat(F2): AC1 frequency maps to nearest note [green]` | Pass |
| Refactor | Clean up, no behavior change | `refactor(F2): extract note constants` | Still pass |

- The F2 history uses an equivalent older form (`test(red): F2 AC1 ...`, `feat(green): F2 AC1 ...`). Use the table format above for new work. A prompt that asks for a different format wins over this file, so flag the mismatch before committing.
- A red commit may add a stub with no logic (e.g. a function that only throws "not implemented") so typecheck and lint pass and the test fails on behavior, not on a missing import.
- Colocate tests as `src/**/*.test.ts(x)`. Vitest only picks up that pattern.
- Put the AC in the `describe`/`it` name (`describe("F2 AC3 tuning status")`) so coverage of ACs can be grepped.
- Pitch tests use known frequencies (440 → A4, 523.25 → C5) and boundaries (±15 and ±50 cents, range edges). Feed generated sine waves to the detector wrapper. **Never require a real mic.**
- Hook/component tests mock `navigator.mediaDevices.getUserMedia` and `AudioContext`. Test the denied-permission path (F3 AC1).
- Time-based rules (0.5 s hold) use `vi.useFakeTimers()` or injected timestamps, not real waits.
- Before a green or refactor commit, `npm test`, `npm run typecheck`, and `npm run lint` must all pass.

## Do's and don'ts

**Do**
- Read the PRD AC before writing a test. If an AC is ambiguous, ask instead of guessing.
- Record the source of the fingering chart in the fingering data file. Verify fingerings against it, not from memory.
- Show a plain-language reason before the mic prompt, and a clear message when access is denied.
- Stop the mic tracks and close the `AudioContext` when the practice view unmounts.

**Don't**
- Don't upload, record, or store audio, or send it to any API.
- Don't add copyrighted songs (game, film, or pop melodies) to the song list.
- Don't add dependencies without asking. `npm install` is gated in `.claude/settings.json`.
- Don't touch `.env*`, force-push, or `git reset --hard`. These are denied in settings.
- Don't remove the AGENTS.md block. `next dev` regenerates it.

## Security

OWASP Top 10 notes and the security Definition of Done are in `docs/claude/security.md` (imported above).

## Workflow

Branches, PRs, reviews, AI disclosure, session logs, migrations and memory are in `docs/claude/workflow.md` (imported above).

## Hooks

Defined in `.claude/settings.json`; scripts in `.claude/hooks/`. They load when a session starts (or via `/hooks`). Evidence: `docs/p3/evidence/hooks-log.md`.

| Hook | What it does |
|---|---|
| PostToolUse on `Edit\|Write` | `format-on-edit.mjs` runs Prettier on the one file just edited. Never blocks the edit. |
| Stop | `test-on-stop.mjs` runs `npm test`. On failure it sends the last 60 lines back to Claude, which keeps working. Skipped when the turn was already sent back once (no loops), when the last commit is a `[red]` step (failing tests are expected), and when `node_modules` is missing. |

- **Markdown is skipped by the format hook.** Prettier rewraps prose and realigns tables, which churns docs (the same reason `.prettierignore` skips `*.md` and `docs/`). Only code files are formatted: `.ts .tsx .js .jsx .mjs .cjs .mts .cts .json .css`.
- Because of the format hook, files Claude edits are already formatted; running Prettier on changed files before a commit is still fine.

## Rules changelog

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-11-24 | Generated by `/init` (archived at `docs/hw4/init-output.md`) |
| 1.0 | 2026-11-24 | Rewritten against the PRD: added sections, TDD commit format, OWASP notes, PRD import. See `docs/hw4/claude-md-changes.md` |
| 1.1 | 2026-11-24 | After F1/F2: documented the red-commit stub practice Claude used without a rule, and the commit-format mismatch caused by a prompt overriding this file. Lesson: `/export` before `/clear` (see `docs/hw4/reflection.md`) |
| 1.2 | 2026-12-11 | Added Hooks section: Prettier on edit (Markdown skipped) and `npm test` on stop (issue #15) |
| 1.3 | 2026-12-14 | Stop hook allows `[red]` steps and fresh clones, and no longer reruns tests on the retry (PR #26 review) |
| 2.0 | 2026-12-14 | P3 rewrite: real stack (GitHub sign-in, Neon + Prisma, zod, CI), decisions 9-12 from the Sprint 1 reviews, OWASP and workflow rules moved to imported files (`docs/claude/`) |
| 2.1 | 2026-12-15 | Practice page, AI review, E2E and Gitleaks in the stack table; Build job; stacked-PR retarget rule in `workflow.md` (PR #43); Prettier note fixed (PR #26 review) |
