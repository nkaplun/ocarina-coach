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
