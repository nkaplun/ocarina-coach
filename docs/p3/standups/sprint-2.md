# Sprint 2 standups (Sun Dec 14 to Mon Dec 15)

Plan: [sprints/sprint-2.md](../sprints/sprint-2.md). Three entries each this sprint. Each of us commits our own entries, newest at the bottom.

```
### YYYY-MM-DD - Name
Done: ...
Next: ...
Blocked: ...
```

## Entries

### 2026-12-14 - Nicholas
Done: Built #30 progress page, #31 teacher page and #24 home page test-first (PRs #32, #33, #34; 281 tests, 92% line coverage). Opened #35, #36, #37 for the E2E test, security sub-agent and AI review job. CLAUDE.md v2 with imported security and workflow rules, README with the architecture diagram, submission index.
Next: Mon morning: review Kishan's PRs as they open, add the AI review token secret, turn on branch protection once every open PR has run CI.
Blocked: Nothing.

### 2026-12-15 - Nicholas
Done: Merged #29 (CI), so all 5 checks now run on every PR. Cleaned personal details out of two session logs and pushed the rewritten branches (#22, #23, #25, #27); CI green on all. Added the AI review token secret for #37 and fixed the Vercel install setting. Checked home, progress and teacher pages locally. Drafted the blog post and demo video outline.
Next: Finish the #19 practice page with Kishan so the live tuner works in the demo. Merge the PR stack in order (#22 → #23 → #27, #25, #26, #32 → #33 → #34, Kishan's PRs, #38 last). Turn on branch protection, record the video, publish the blog, submit.
Blocked: Merges are waiting on PR approvals.

I (Kishan) wrote the entries below on Dec 15 from the commit, PR and review history plus my own notes.

### 2026-12-14 - Kishan
Done: Opened PR #41 for #19. Reworked AC5 so each sustained sound is one attempt, sent as a hit or a miss with cents measured from the target, because that's what the progress page (#32) counts (3 more `[red]` → `[green]` pairs). Re-checked Nicholas's fixes on #22, #23, #25 and #26 and approved all four. Reviewed and approved #27 (S1: the route reads the body before deciding on 401). #28 and #29 merged, so CI now runs on every PR. Handed Gitleaks (#18) and the E2E test (#35) to Nicholas so I can finish #19, #36 and #37.
Next: Review #32-#34. Build the AI review job (#37) and the security sub-agent (#36).
Blocked: Saving on #41 stays off until #27 merges.

### 2026-12-15 (midday) - Kishan
Done: Reviewed and approved #32, #33 and #34, with R items in my notes. #33 and #34 had never run CI, because the stack was branched before `ci.yml` reached `main`. #32's "usually flat/sharp" label mixed hits with misses. Opened PR #42 for #37: `claude-code-action` posts one advisory C.L.E.A.R. comment per push. It authenticates with the `claude setup-token` secret and the job's own `GITHUB_TOKEN`, so no Claude GitHub App is installed. It reviewed its own PR on the first run (run 49640898314).
Next: #36 security-reviewer sub-agent with one logged run.
Blocked: Nothing.

### 2026-12-15 (end of day) - Kishan
Done: #36: a read-only `security-reviewer` sub-agent (Read, Grep and Glob only), run blind on #27 with the report posted there. It found 2 of the 8 items in my human review and missed the body-before-401 one (PR #44). Reviewed and approved #40 (CI Build job) after building it merged with `main`: it passes with only a placeholder `DATABASE_URL` and fails on the #34 prerender error. Nicholas merged #41 (saving switched on, checked with a real ocarina) and #42. Confirmed with Nicholas that he has Gitleaks (#18) and the E2E test (#35).
Next: Sprint 2 retro, reflection, and the video and blog post with Nicholas.
Blocked: #44 is waiting for review.

### 2026-12-15 (end of day) - Nicholas
Done: Fixed Kishan's review items on #32 and #33 test-first (sharp/flat label now uses misses only, inside the in-tune band it says "no clear pattern"), replaced the Next.js favicon on #34, and merged `main` down the stack so CI ran on #33 and #34. Merged #22-#27, #32 and #40. #33 and #34 merged into their base branches instead of `main`, so PR #43 landed them; the retarget rule is now in `workflow.md`. On #41: merged `main`, switched saving on (`[red]` → `[green]`), added the `/practice` links, and tested with a real ocarina on localhost and production: hits save and show on `/progress`, and the teacher view shows them. Hardened #42's comment tool after its own AI review (R1). Built #18 Gitleaks pre-commit hook (PR #45) and #35 Playwright E2E with a fake-mic C5 test in CI (PR #46). Docs and submission index updated.
Next: Merge #44, #45, #46, then #38 last. Branch protection, record the video, publish the blog, submit.
Blocked: #45 and #46 waiting for Kishan's review.
