# /add-feature: v1 to v2

The skill lives at `.claude/skills/add-feature/SKILL.md` (v2, live). v1 is kept at `.claude/skills/add-feature/history/SKILL.v1.md` and in commit `cfc1807`.

## How it was tested

Both runs were real tasks from the PRD, run as `claude -p "/add-feature <AC>"` inside this repo. The full session logs are in `docs/hw5/logs/` (raw JSON plus a readable Markdown version).

| Run | Skill | Task | Result |
|---|---|---|---|
| 1 | v1 | F3 AC2: ignore sound below a volume threshold | `217f63c` red, `34052e7` green, merged in `5e015c2`. 8 new tests. |
| 2 | v2 | F3 AC4: a note counts as "hit" only after 0.5 s held in tune | `a2dd4cb` plan, `2c4cb4a` red, `623533a` green, `c4206ef` refactor, merged in `2c68478`. 11 new tests, 160 total. |

## What went wrong in run 1 (v1)

The code was good: a pure `passesVolumeGate` function, a stub in the red commit, tests built from generated sine waves, and the threshold placed in the constants module. The problems were all in the process around the code.

| # | What happened in run 1 | Why it matters |
|---|---|---|
| 1 | Claude ran `npm run format`, which reformatted 13 unrelated files (CLAUDE.md, PRD, README, all of `docs/hw4/`). It tried `git restore`, which my permission settings blocked, and the run ended with a dirty working tree. | A feature commit should never touch unrelated files. I had to clean up by hand. |
| 2 | v1 said "say in a few bullets which files you will create". Claude went straight from reading files to `git switch -c` and writing code. No plan appeared in the log. | The Plan step of Explore, Plan, Implement, Commit was skipped silently, and nothing in the repo records it. |
| 3 | The AC says "a volume threshold" but not which one. Claude chose 0.01 RMS (about -40 dB) itself. It did flag the choice in the report, but only because it happened to. | Numbers the PRD leaves open are product decisions. They need to be written down every time, not by luck. |
| 4 | The branch was created from whatever was checked out. That happened to be `main`, but a second run would have branched off `feature/f3-ac2`. | Feature branches stacked on each other make merges confusing. |
| 5 | Lint reported a warning from the generated `coverage/` folder, and Claude spent a step working out whether it was its fault. | Wasted turns on noise. |
| 6 | The report format varied: no fixed sections, refactor skip mentioned only in passing. | Harder to scan and compare runs. |

## What v2 changes

| v1 problem | v2 rule |
|---|---|
| 1. Whole-repo format | "Format only the files you changed" with `npx prettier --write <file>`. Never `npm run format`. Only `git add` files named in the plan. |
| 2. Plan skipped | Plan is a file, `docs/plans/f<n>-ac<m>.md`, with fixed headings, committed as `docs(plan): ...` **before any `src/` edit**. |
| 3. Unstated decisions | The plan has a **Decisions** heading, and the report has a **Decisions to confirm** section. Claude records instead of asking mid-run, which also works in headless `-p` mode. |
| 4. Branch base | New **Preflight** step: stop on a dirty tree, `git switch main`, then create the branch; stop if the branch exists. |
| 5. Lint noise | Says `coverage/` warnings are pre-existing and to ignore them. |
| 6. Loose report | Report has 5 fixed sections. Refactor skip must be stated with a reason. |

Also added: the AC is quoted word for word up front (so a misread AC shows up immediately), a pointer to reuse `AudioSample` and the constants module, and a rule that time-based logic uses injected timestamps (needed for AC4's 0.5 s rule).

## Run 2 (v2): did the changes work?

Log: `docs/hw5/logs/task2-v2-f3-ac4.md`.

| v1 problem | In run 2 |
|---|---|
| 1. Whole-repo format | **Fixed.** Claude never ran `npm run format` and only staged files from the plan. The working tree was clean at the end. |
| 2. Plan skipped | **Fixed.** `docs/plans/f3-ac4.md` was committed (`a2dd4cb`) before the first `src/` file was written. |
| 3. Unstated decisions | **Fixed, and the biggest improvement.** The plan and report list 7 decisions the AC leaves open: what restarts the 0.5 s count, whether exactly 500 ms counts, whether a hit stays a hit, timestamps going backwards, and more. In run 1 there was one, found by chance. |
| 4. Branch base | **Fixed.** Preflight checked the tree, switched to `main`, and created `feature/f3-ac4` from there. |
| 5. Lint noise | **Fixed.** Claude confirmed the `coverage/` warning was the known one and moved on. |
| 6. Loose report | **Fixed.** The report had all 5 sections. This time the refactor step produced a real commit (removed a `!` non-null assertion). |

### New problem found in run 2

v2 says "format with `npx prettier --write <file>`", but my permission file (`.claude/settings.json`) allows `npm run format` and not `npx prettier`. In headless mode nothing can approve the command, so it was blocked. Claude did the right thing: it skipped formatting and put the exact command under "Not done / next". The code files turned out to be formatted already. Only the plan doc needed a `style:` commit (`c9ac030`).

**Fix:** add `"Bash(npx prettier:*)"` to the `allow` list in `.claude/settings.json`. Lesson: a skill rule that names a command has to be checked against the permission file. The skill and the settings have to agree.

### What I'd change in a v3

- Have Preflight run `npx prettier --version` so a blocked formatter shows up at the start, not at the end.
- Add an optional `--ui` mode for ACs that need a component, with a screenshot check through the Playwright MCP server (Part 2).
