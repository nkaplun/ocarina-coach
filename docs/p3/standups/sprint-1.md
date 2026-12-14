# Sprint 1 standups (Thu Dec 11 to Sat Dec 13)

Plan: [sprints/sprint-1.md](../sprints/sprint-1.md). Three entries each this sprint (Thu, Fri, Sat morning). Each of us commits our own entries, newest at the bottom.

Format:

```
### YYYY-MM-DD - Name
Done: ...
Next: ...
Blocked: ...
```

## Entries

### 2026-12-11 - Nicholas
Done: Sprint 1 plan and issues #12-#20. Neon Postgres project set up. S1-1 database (#12): Prisma 7 schema (User with role, PracticeResult, Auth.js tables), first migration applied to Neon, `DATABASE_URL` read from env only, `.env.example` added; `npm audit` at 0. PR #22 open. Opened #21 for the jest-dom/vitest peer conflict.
Next: S1-2 sign-in with GitHub and learner/teacher roles (#13). Fri: Vercel deploys (#14), hooks (#15), save a practice result (#16) in a worktree.
Blocked: Nothing. Waiting on Kishan's review of PR #22. Until #21 is fixed, `npm install` needs `--legacy-peer-deps`, which may affect the CI install step (#17).

### 2026-12-11 (end of day) - Nicholas
Done: All 5 of my Sprint 1 issues are built and in review. #13 GitHub sign-in with learner/teacher roles (PR #23; role picker and learner 403 checked by hand). #14 Vercel: production at https://ocarina-coach-ashen.vercel.app, preview link on every PR, previews made public (PR #25). #15 hooks: Prettier on edit, `npm test` on stop, both shown firing live (PR #26). #16 `POST /api/results` built test-first in a separate worktree; signed-in save returns 201 and the row shows in Neon (PR #27). Opened #24 for a real home page.
Next: Fri: review Kishan's PRs (#17 CI, #18 Gitleaks, #19 practice page) with C.L.E.A.R.; merge in order #22, #23, then #27; start Sprint 2 items (progress page, teacher page, home page #24).
Blocked: Nothing. PRs #22, #23, #25, #26, #27 are waiting for review. GitHub sign-in doesn't work on Vercel preview links yet (each preview has its own address), so signed-in checks are done locally for now.

### 2026-12-14 - Nicholas
Done: Read Kishan's C.L.E.A.R. reviews of #22, #23, #25, #26 and fixed every blocking item: cleaned the leaked names out of the #12 and #14 logs' history, fixed the session-token leak in #23 test-first, re-scoped #13 AC4, added migrations and preview-database notes to deploy.md, made the stop hook allow `[red]` steps. Reviewed and approved Kishan's CI PR (#29). Ran the Sprint 1 retro.
Next: Sprint 2 (see sprint-2.md).
Blocked: Nothing. The four rewritten branches need one force push, which only a person can run.

