# Auto-memory evidence (Nicholas's machine)

Claude Code keeps an auto-memory per working folder: short Markdown files that load at the start of every session, plus an index (`MEMORY.md`). It lives in the user's home folder, not in the repo, so this page summarizes what it held for P3 instead of committing it. Personal entries unrelated to the project are left out.

## P3 entries and how they were used

| Memory entry | Written | What it held | Where it paid off |
|---|---|---|---|
| P3 project status | 2026-12-11, updated each work block | Due date, the one-GitHub-link submission rule, the work split, open PRs and their merge order (#22 → #23 → #27), decisions (GitHub sign-in, scope cuts), setup gotchas | A new session on Dec 14 picked up the merge order and the stacked branches without re-reading every PR |
| Repo push credential | 2026-11 (HCI repo), extended to this repo 2026-12-11 | Plain `git push` uses another saved GitHub login and gets a 403; push with the `gh` credential helper | Every push in Sprint 1 used the helper on the first try after the first 403 |
| HW4 / HW5 history | 2026-11-24, 2026-12-04 | What the HW4/HW5 work already put on `main` (F1, F2, F3 AC2/AC4, both skills, Playwright MCP) | The P3 plan started from what existed instead of rebuilding F3 AC2/AC4 |
| Writing rules | earlier | No em dashes in anything submitted or sent | Applied to the sprint docs, PR text and messages |

## What we learned

- Memory is good for *personal* context that changes daily (status, merge order, which credential to use).
- Rules the whole team needs (branching, AI disclosure, log scrubbing, migrations) were moved into `CLAUDE.md` and its imports (`docs/claude/`), because Kishan's sessions don't see Nicholas's memory.
