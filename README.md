# Ocarina Coach

[![CI](https://github.com/nkaplun/ocarina-coach/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nkaplun/ocarina-coach/actions/workflows/ci.yml?query=branch%3Amain)

**Live app:** https://ocarina-coach-ashen.vercel.app (deploys from `main`; see [docs/p3/deploy.md](docs/p3/deploy.md))
**Project 3 submission index:** [docs/p3/README.md](docs/p3/README.md)

Learn the ocarina with live pitch feedback. Ocarina Coach shows which holes to cover for each note, listens to you play through the microphone, and tells you whether you hit the right note and whether it was in tune. Learners see their progress and the notes they miss most; teachers see every learner's results by note.

Built by Nicholas Kaplun and Kishan Kumar Selvakumar Anandraj for CS6983 AI Coding (Northeastern, Fall 2026), Project 3.

## Why

Ocarina pitch depends on breath pressure, so a correct fingering can still sound flat or sharp. Beginners without a teacher can't hear the difference, and they flip between a fingering chart, sheet music and a tuner app. Teachers can't see what a student practiced between lessons. Full requirements: [docs/PRD.md](docs/PRD.md).

## Features

| Feature | Who | Where |
|---|---|---|
| F1 Fingering chart: 12-hole Alto C, A4 to F6, SVG drawn from data, target pitch in Hz | Everyone | `/chart` |
| F2 Note detection: frequency to note, cents offset, in-tune check | Everyone | `src/lib/pitch/` |
| F3 Live practice: mic, detected note, flat / in tune / sharp meter, hit after 0.5 s in tune | Everyone (results saved when signed in) | practice page (#19) |
| Sign in with GitHub, pick learner or teacher once | Everyone | header, `/choose-role` |
| F5 Progress: totals, practice by day, most-missed notes, per-note table | Learners | `/progress` |
| Teacher view: each learner's attempts, hit rate and most-missed notes (names only) | Teachers | `/teacher` |

Out of scope for P3: song lessons (F4), class invites and assignments, other ocarina types, recording audio.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    Mic[Microphone] --> Audio["Web Audio + pitchy<br/>(audio never leaves the device)"]
    Audio --> Pitch["src/lib/pitch<br/>frequency to note, cents"]
    Pitch --> Practice["src/lib/practice<br/>volume gate, 0.5 s hold"]
    Practice --> UI["React pages<br/>/chart, practice, /progress, /teacher"]
  end

  UI -- "POST /api/results<br/>{ targetNote, detectedNote, cents, hit }" --> API
  UI -- "GitHub sign-in" --> Auth

  subgraph Vercel["Vercel (Next.js 16 server)"]
    Auth["Auth.js v5<br/>GitHub provider, DB sessions,<br/>role: LEARNER / TEACHER"]
    API["Route handler<br/>session check + zod validation"]
    Pages["Server pages<br/>role checks, read models<br/>(src/lib/progress)"]
  end

  Auth --> DB[("Neon Postgres<br/>Prisma 7")]
  API --> DB
  Pages --> DB
  GitHub["GitHub OAuth"] <--> Auth

  subgraph CI["GitHub Actions"]
    Checks["ESLint, Prettier, Typecheck,<br/>Vitest, npm audit"]
  end
  PR["Pull request"] --> Checks
  PR --> Preview["Vercel preview"]
  Main["Merge to main"] --> Prod["Vercel production"]
```

- **Pure logic in `src/lib/`, UI in `src/components/`, wiring in `src/app/`.** Pitch math, practice rules, validation and progress summaries are pure functions with unit tests; the database and audio are thin adapters.
- **Security by default:** every query is scoped to the session user, every request body is validated before the database, the session exposes only `{ id, name, image, role }`, and teachers never see emails. Details: [docs/claude/security.md](docs/claude/security.md).

## Stack

Next.js 16 (App Router) + React 19 + TypeScript strict, Tailwind CSS 4, Auth.js v5 (GitHub), Neon Postgres + Prisma 7, zod, Vitest + Testing Library, GitHub Actions, Vercel.

## Run it locally

```bash
npm ci                      # install the lockfile as-is (also runs prisma generate)
cp .env.example .env        # then fill in DATABASE_URL, AUTH_SECRET, AUTH_GITHUB_ID, AUTH_GITHUB_SECRET
npx prisma migrate deploy   # create the tables in your database
npx next typegen            # route types that typecheck needs
git config core.hooksPath .githooks   # turn on the Gitleaks pre-commit hook (needs `brew install gitleaks`)
npm run dev                 # http://localhost:3000
```

- GitHub sign-in needs an OAuth app with callback `http://localhost:3000/api/auth/callback/github`. Setup details: [docs/p3/deploy.md](docs/p3/deploy.md).
- **Gitleaks hook:** `.githooks/pre-commit` scans your staged changes and blocks the commit if it finds a secret. It also blocks commits when Gitleaks isn't installed, so install it first ([other platforms](https://github.com/gitleaks/gitleaks#installing)). Evidence: [docs/p3/evidence/issue-18-gitleaks-blocked.md](docs/p3/evidence/issue-18-gitleaks-blocked.md).
- **`npx next typegen`:** `tsc` needs route types such as `LayoutProps`, which Next generates into the gitignored `.next/`. Running `npm run dev` or `npm run build` once also generates them.

## Checks

```bash
npm test                    # unit + integration tests (Vitest)
npm run coverage            # coverage over src/lib and src/components (96% lines at submission)
npx playwright install chromium && npm run build && npm run e2e   # E2E tests in a real browser
npm run lint && npm run typecheck
npx prettier --check .
npm audit --audit-level=high
```

CI runs the same checks, plus `next build` and the E2E tests, on every pull request and on every push to `main`. An advisory AI review comments on every PR.

## How this repo is built with Claude Code

| What | Where |
|---|---|
| Project rules, imported modules | [CLAUDE.md](CLAUDE.md), [docs/claude/](docs/claude/) |
| Skills (`/fix-issue`, `/add-feature`, each v1 to v2) | [.claude/skills/](.claude/skills/) |
| Hooks (Prettier on edit, tests on stop) | [.claude/settings.json](.claude/settings.json), [.claude/hooks/](.claude/hooks/) |
| MCP server (Playwright) | [.mcp.json](.mcp.json) |
| Sub-agents | [.claude/agents/](.claude/agents/) |
| Sprints, standups, session logs, evidence | [docs/p3/](docs/p3/) |

Features are built test-first: each acceptance criterion gets a `[red]` commit with a failing test, then a `[green]` commit that passes it. Every PR has a C.L.E.A.R. review from the other partner and an AI disclosure line.

## Layout

```
src/app/                 routes: /, /chart, /choose-role, /progress, /teacher, /api/results, /api/auth
src/auth.ts              Auth.js setup, currentUser(), requirePageAccess()
src/components/          OcarinaChart, NotePicker, FingeringPanel, RolePicker, ProgressView, TeacherView, HomeView
src/lib/notes.ts         note numbers, names, parsing (A4 to F6)
src/lib/fingerings.ts    holes and per-note fingerings (data, not images)
src/lib/pitch/           frequency to note, cents, tuning status, checkNote
src/lib/practice/        volume gate, hold-to-hit
src/lib/auth/            roles, page access rules, public session shape
src/lib/results/         POST /api/results request schema and handler logic
src/lib/progress/        progress and teacher summaries (pure)
src/lib/db/              Prisma client and stores (server-only)
prisma/                  schema and migrations
docs/                    PRD, P3 docs, HW4/HW5 write-ups
```
