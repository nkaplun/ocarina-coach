# Session log: issue #15 hooks

Exported from the Claude Code transcript. Thinking blocks and injected system
context are omitted; long outputs are clipped. Home-folder paths, emails and
account names are replaced with placeholders such as `<repo>` and `<user>`.

## User

<command-args>15</command-args>

## User

`/fix-issue 15` (skill instructions omitted)

**Tool: Bash**

```bash
gh issue view 15; echo ---; git status --short; git branch --show-current; git log --oneline main..HEAD
```

<details><summary>Result</summary>

```text
title:	S1-4: Hooks (`.claude/settings.json`)
state:	OPEN
author:	<github-user> (<name>)
labels:	enhancement, sprint-1
comments:	0
assignees:	<github-user> (<name>)
projects:	
milestone:	
number:	15
--
Sprint 1 item **S1-4**, owner: <user>, size: S. Plan: [docs/p3/sprints/sprint-1.md](../blob/main/docs/p3/sprints/sprint-1.md)

## Acceptance criteria

- AC1: PostToolUse on `Edit|Write` runs Prettier on the edited file.
- AC2: Stop hook runs `npm test` and reports failures back to Claude.
- AC3: Screenshot or log of each hook firing saved to `docs/p3/evidence/`.

## Definition of Done

See the Definition of Done (including the security criteria) in the sprint plan. Branch: `feat/<this issue #>-short-name`.

---
?? src/generated/
main
```

</details>

**Tool: Bash**

```bash
cat .claude/settings.json; echo ---; ls .claude .claude/hooks 2>/dev/null; echo ---; ls docs/p3 docs/p3/evidence 2>/dev/null; echo ---; grep -n -i -A25 "definition of done" docs/p3/sprints/sprint-1.md | head -60; echo ---; grep -n -B2 -A10 "S1-4" docs/p3/sprints/sprint-1.md | head -40; echo ---; ls src/generated | head; cat .gitignore | head -40; cat .prettierignore 2>/dev/null
```

<details><summary>Result</summary>

```text
Exit code 1
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(npm run test:*)",
      "Bash(npm test:*)",
      "Bash(npm run lint:*)",
      "Bash(npm run typecheck:*)",
      "Bash(npm run build:*)",
      "Bash(npm run coverage:*)",
      "Bash(npm run format:*)",
      "Bash(npx vitest:*)",
      "Bash(npx prettier:*)",
      "Bash(git status:*)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash(git add:*)",
      "Bash(git commit:*)",
      "Bash(git switch:*)",
      "Bash(git checkout -b:*)",
      "Bash(gh pr view:*)",
      "Bash(gh issue view:*)"
    ],
    "ask": [
      "Bash(git push:*)",
      "Bash(npm install:*)",
      "Bash(npm i:*)",
      "Bash(gh pr create:*)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Bash(git push --force:*)",
      "Bash(git push -f:*)",
      "Bash(git reset --hard:*)",
      "Bash(rm -rf:*)"
    ]
  }
}
... (120 more lines)
```

</details>

**Tool: Bash**

```bash
grep -c hooks .claude/settings.json .claude/settings.local.json; which jq node; cat .prettierignore 2>/dev/null; npm test 2>&1 | tail -5
```

<details><summary>Result</summary>

```text
.claude/settings.local.json:0
.claude/settings.json:0
/usr/bin/jq
/opt/homebrew/bin/node
 Test Files  12 passed (12)
      Tests  189 passed (189)
   Start at  13:13:59
   Duration  1.77s (transform 322ms, setup 1.82s, import 349ms, tests 588ms, environment 6.44s)
```

</details>

## Claude

Nothing is set up yet: **the project settings file has no hooks**, and tests pass right now (189/189). That confirms the issue is real. Nothing is broken; the feature just hasn't been built.

## Issue #15: Claude Code hooks

**The problem:**
- Nothing runs Prettier automatically after Claude edits a file.
- Nothing runs the tests when Claude finishes a turn, so a failing test can go unnoticed.
- The issue has no "Done when" section. Its ACs are the check:
  - "AC1: PostToolUse on `Edit|Write` runs Prettier on the edited file."
  - "AC2: Stop hook runs `npm test` and reports failures back to Claude."
  - "AC3: Screenshot or log of each hook firing saved to `docs/p3/evidence/`."

## Plan

**Files:**

| File | Change |
|---|---|
| `.claude/settings.json` | Add a `hooks` section. Permissions stay as they are. |
| `.claude/hooks/format-on-edit.mjs` (new) | Reads the edited file's path and runs Prettier on that one file. |
| `.claude/hooks/test-on-stop.mjs` (new) | Runs `npm test`. If tests fail, it sends the last part of the failure output back to Claude so it keeps working. |
| `docs/p3/evidence/hooks-log.md` (new) | Log of each hook firing, for AC3 |

**Design choices:**
- **Node scripts instead of shell plus `jq`** (a small tool for reading JSON). Kishan's machine may not have `jq`, and every machine that runs this repo has Node.
- **Only code files get formatted** (`.ts`, `.tsx`, `.js`, `.mjs`, `.json`, `.css`). Markdown is skipped so the hook doesn't rewrite docs and tables. This is the same reason the skill bans `npm run format`. Say so if you want Markdown included.
- **No endless test loop:** if tests still fail after Claude's second try, the stop hook lets the turn end instead of looping forever. Claude Code passes a flag that says "this turn was already sent back once" (`stop_hook_active`).
- The formatter never blocks an edit. If Prettier errors, it reports the error and the edit stands.

**Type of fix:** config and tooling with no app behavior change, so it's a direct change with no red/green commits. Vitest only runs tests under `src/`, so instead I'll check each script by feeding it sample input:
1. A badly formatted `.ts` file → it comes back formatted
2. A `.md` file → left unchanged
3. A deliberately failing test → the script exits with code 2 and prints the failure (code 2 is how a stop hook tells Claude Code to keep going)
4. Passing tests → the script exits with code 0 and prints nothing

The output of those runs goes into the AC3 log.

**One limit:** Claude Code reads hooks when a session starts, so **this session probably can't show them firing live.** To capture real firings for AC3, you'd open a new session and make one edit. I'll add a short how-to in the log file.

**Checks:** the 4 runs above, then `npm test`, `npm run typecheck`, `npm run lint`, then Prettier on only the files I changed.

**Branch:** `feat/15-claude-hooks` from `main`. The sprint plan uses `feat/` for this issue; the skill's default would be `fix/`. `main` has no extra commits. The untracked `src/generated/` folder (Prisma output) isn't mine and won't be staged.

**UI change:** none, so no Playwright check.

**Commit:** `chore(hooks): format on edit, run tests on stop`, ending with `Closes #15`.

Should I create the branch `feat/15-claude-hooks` from `main` and build the two hooks as described?

## User

<pasted_content id="a51c">
Approved, with these additions:
- After the scripts and settings.json are in place, stop and tell me. I'll open /hooks to load them into this session. Then do a live demo: a badly formatted edit to a scratch .ts file (show the PostToolUse hook fixed it), and a deliberately failing test (show the Stop hook sending the failure back). Remove both afterwards. Put the script runs and the live firings in docs/p3/evidence/hooks-log.md.
- Add a short "Hooks" section to CLAUDE.md saying what each hook does and why Markdown is skipped, plus a changelog row (v1.2).
- Then push, open a PR that closes #15 with the AI disclosure line, request review from <reviewer>, and save the session log to docs/p3/logs/15-hooks.md with no email addresses, account names, or home-folder paths anywhere, including inside any redaction script.
</pasted_content id="a51c">

**Tool: Bash**

```bash
git switch -c feat/15-claude-hooks && mkdir -p .claude/hooks docs/p3/evidence && cat .prettierrc* 2>/dev/null; ls node_modules/.bin/prettier
```

<details><summary>Result</summary>

```text
Switched to a new branch 'feat/15-claude-hooks'
{ "semi": true, "singleQuote": false, "trailingComma": "all" }
node_modules/.bin/prettier
```

</details>

**Tool: Write**

`<repo>/.claude/hooks/format-on-edit.mjs`

```text
#!/usr/bin/env node
// PostToolUse hook (Edit|Write): run Prettier on the one file Claude just edited.
// Issue #15 AC1. Never blocks the edit: on any problem it reports and exits 0.
//
// Markdown is skipped on purpose: Prettier rewrites tables and wrapping in docs,
// which is why the repo never runs `npm run format` across everything.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const FORMATTED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".mts",
  ".cts",
  ".json",
  ".css",
]);

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return {};
  }
... (35 more lines)
```

**Tool: Write**

`<repo>/.claude/hooks/test-on-stop.mjs`

```text
#!/usr/bin/env node
// Stop hook: run `npm test` when Claude finishes a turn. Issue #15 AC2.
// Tests pass  -> exit 0, Claude stops normally.
// Tests fail  -> exit 2 with the tail of the output on stderr; Claude Code sends
//                that back to Claude and it keeps working.
// Loop guard  -> if this turn was already sent back once (stop_hook_active),
//                report the failure but let Claude stop, so it can't loop forever.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const MAX_OUTPUT_LINES = 60;

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return {};
  }
}

const input = readHookInput();
const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

const result = spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", ["test"], {
  cwd: projectDir,
  encoding: "utf8",
  shell: process.platform === "win32",
  env: { ...process.env, CI: "1", FORCE_COLOR: "0" },
});
... (18 more lines)
```

<details><summary>Result</summary>

```text
File created successfully at: <repo>/.claude/hooks/format-on-edit.mjs (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```text
File created successfully at: <repo>/.claude/hooks/test-on-stop.mjs (file state is current in your context — no need to Read it back)
```

</details>

**Tool: Edit**

`<repo>/.claude/settings.json`

```text
--- old
      "Bash(rm -rf:*)"
    ]
  }
}
--- new
      "Bash(rm -rf:*)"
    ]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/format-on-edit.mjs\"",
            "timeout": 30
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/test-on-stop.mjs\"",
            "timeout": 180
          }
        ]
      }
    ]
  }
}
```

<details><summary>Result</summary>

```text
The file <repo>/.claude/settings.json has been updated successfully.
```

</details>

## Claude

Scripts and settings are in place. Before you load them, I'll run each script by hand with sample input:

**Tool: Bash**

```bash
export CLAUDE_PROJECT_DIR="$PWD"
printf 'const  x={a:1,b:[1,2,3]}\nexport default   x\n' > hook-check.ts
printf '| a |  b |\n|-|-|\n|1|2|\n' > hook-check.md
echo '### 1. badly formatted .ts'; echo '--- before'; cat hook-check.ts
echo '{"tool_name":"Write","tool_input":{"file_path":"hook-check.ts"}}' | node .claude/hooks/format-on-edit.mjs; echo "exit=$?"
echo '--- after'; cat hook-check.ts
echo '### 2. .md file'; cp hook-check.md <scratch>
echo '{"tool_name":"Edit","tool_input":{"file_path":"hook-check.md"}}' | node .claude/hooks/format-on-edit.mjs; echo "exit=$?"
cmp hook-check.md <scratch> && echo "unchanged"
rm hook-check.ts hook-check.md
echo '### 3. failing test'
printf 'import { it, expect } from "vitest";\nit("hook demo: deliberately failing", () => {\n  expect(1 + 1).toBe(3);\n});\n' > src/lib/hook-demo.test.ts
echo '{"hook_event_name":"Stop","stop_hook_active":false}' | node .claude/hooks/test-on-stop.mjs 2>&1 | head -25; echo "exit=${PIPESTATUS[1]}"
echo '### 3b. same failure, second time (loop guard)'
echo '{"hook_event_name":"Stop","stop_hook_active":true}' | node .claude/hooks/test-on-stop.mjs >/dev/null 2>&1; echo "exit=$?"
rm src/lib/hook-demo.test.ts
echo '### 4. passing tests'
echo '{"hook_event_name":"Stop","stop_hook_active":false}' | node .claude/hooks/test-on-stop.mjs; echo "exit=$?"
git status --short
```

<details><summary>Result</summary>

```text
### 1. badly formatted .ts
--- before
const  x={a:1,b:[1,2,3]}
export default   x
format-on-edit: prettier --write hook-check.ts
exit=0
--- after
const x = { a: 1, b: [1, 2, 3] };
export default x;
### 2. .md file
exit=0
unchanged
### 3. failing test
test-on-stop: npm test failed. Fix the failing tests before finishing.
> ocarina-coach@0.1.0 test
> vitest run --passWithNoTests
 RUN  v4.1.12 <repo>
 ❯ src/lib/hook-demo.test.ts (1 test | 1 failed) 3ms
   × hook demo: deliberately failing 3ms
 Test Files  1 failed | 12 passed (13)
      Tests  1 failed | 189 passed (190)
   Start at  13:16:06
   Duration  1.93s (transform 291ms, setup 1.77s, import 344ms, tests 677ms, environment 6.72s)
[33m(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - `__dirname` (vitest.config.mts:7:41). Use `import.meta.dirname` instead
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.[39m
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/lib/hook-demo.test.ts > hook demo: deliberately failing
AssertionError: expected 2 to be 3 // Object.is equality
- Expected
+ Received
- 3
+ 2
 ❯ src/lib/hook-demo.test.ts:3:17
      1| import { it, expect } from "vitest";
      2| it("hook demo: deliberately failing", () => {
      3|   expect(1 + 1).toBe(3);
       |                 ^
exit=
### 3b. same failure, second time (loop guard)
... (6 more lines)
```

</details>

## Claude

All four behave as planned. Exit code for run 3 didn't print (my shell is zsh, which uses a different variable for that). Re-checking:

**Tool: Bash**

```bash
printf 'import { it, expect } from "vitest";\nit("hook demo: deliberately failing", () => {\n  expect(1 + 1).toBe(3);\n});\n' > src/lib/hook-demo.test.ts
echo '{"stop_hook_active":false}' | CLAUDE_PROJECT_DIR="$PWD" node .claude/hooks/test-on-stop.mjs >/dev/null 2>&1; echo "exit=$?"
rm src/lib/hook-demo.test.ts; git status --short src/lib
```

<details><summary>Result</summary>

```text
exit=2
```

</details>

## Claude

**Paused as you asked: both hooks are built and pass their hand-run checks. Your turn to load them.**

| Run | Result |
|---|---|
| Messy `.ts` file | Reformatted. `const  x={a:1...` became `const x = { a: 1, ... };` |
| `.md` file | Left unchanged, byte for byte |
| Failing test, first time | Exit code 2 plus the failure text. This is what sends the failure back to Claude. |
| Same failure, second time | Exit code 0, so it can't loop forever |
| Tests passing | Exit code 0 and no output |

I've saved these results and will write them into `docs/p3/evidence/hooks-log.md` with the live demo, with home-folder paths removed.

**On the branch, nothing committed yet:** `.claude/settings.json` (new `hooks` section), `.claude/hooks/format-on-edit.mjs`, `.claude/hooks/test-on-stop.mjs`.

Next, type `/hooks` to load them into this session, and you should see one PostToolUse hook (on `Edit|Write`) and one Stop hook. Then tell me to go, and I'll run the live demo.

## User

Loaded, both hooks show in /hooks. Go ahead with the live demo.

## Claude

Demo 1: writing a badly formatted scratch file. If the formatting hook (PostToolUse) is live, it should fix the file right after the write.

**Tool: Write**

`<repo>/src/lib/hook-demo.ts`

```text
export const   hookDemo={note:'A4',frequencyHz:440,
    cents:[ -50,0,50 ]}

```

<details><summary>Result</summary>

```text
File created successfully at: <repo>/src/lib/hook-demo.ts (file state is current in your context — no need to Read it back)
```

</details>

**Tool: Bash**

```bash
cat src/lib/hook-demo.ts
```

<details><summary>Result</summary>

```text
export const hookDemo = { note: "A4", frequencyHz: 440, cents: [-50, 0, 50] };
```

</details>

**Tool: Write**

`<repo>/src/lib/hook-demo.test.ts`

```text
import { it, expect } from "vitest";
import { hookDemo } from "@/lib/hook-demo";

it("hook demo: deliberately failing (issue #15 live demo)", () => {
  expect(hookDemo.frequencyHz).toBe(441);
});

```

<details><summary>Result</summary>

```text
File created successfully at: <repo>/src/lib/hook-demo.test.ts (file state is current in your context — no need to Read it back)
```

</details>

## Claude

The failing test is in place. Ending the turn now so the test hook fires.

## User

Stop hook feedback:
[node "$CLAUDE_PROJECT_DIR/.claude/hooks/test-on-stop.mjs"]: test-on-stop: npm test failed. Fix the failing tests before finishing.
> ocarina-coach@0.1.0 test
> vitest run --passWithNoTests
 RUN  v4.1.12 <repo>
 ❯ src/lib/hook-demo.test.ts (1 test | 1 failed) 25ms
   × hook demo: deliberately failing (issue #15 live demo) 24ms
 Test Files  1 failed | 12 passed (13)
      Tests  1 failed | 189 passed (190)
   Start at  13:19:26
   Duration  2.17s (transform 358ms, setup 1.96s, import 483ms, tests 980ms, environment 7.91s)
[33m(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - `__dirname` (vitest.config.mts:7:41). Use `import.meta.dirname` instead
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.[39m
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/lib/hook-demo.test.ts > hook demo: deliberately failing (issue #15 live demo)
AssertionError: expected 440 to be 441 // Object.is equality
- Expected
+ Received
- 441
+ 440
 ❯ src/lib/hook-demo.test.ts:5:32
      3|
      4| it("hook demo: deliberately failing (issue #15 live demo)", () => {
      5|   expect(hookDemo.frequencyHz).toBe(441);
       |                                ^
      6| });
      7|
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

## Claude

**Demo 2 worked.** The test hook blocked the end of my turn and sent the failure back to me (`expected 440 to be 441`). Removing both demo files:

**Tool: Bash**

```bash
rm src/lib/hook-demo.ts src/lib/hook-demo.test.ts && git status --short && npm test 2>&1 | grep -E "Test Files|Tests "
```

<details><summary>Result</summary>

```text
M .claude/settings.json
?? .claude/hooks/
?? src/generated/
 Test Files  12 passed (12)
      Tests  189 passed (189)
```

</details>

## Claude

Now the evidence log. Home-folder paths are shown as `<repo>`.

**Tool: Write**

`<repo>/docs/p3/evidence/hooks-log.md`

```text
# Hooks evidence (issue #15, S1-4)

Date: 2026-12-11. Branch: `feat/15-claude-hooks`.

Hooks are defined in `.claude/settings.json` and run two scripts:

| Hook | Script | What it does |
|---|---|---|
| PostToolUse, matcher `Edit\|Write` | `.claude/hooks/format-on-edit.mjs` | Runs Prettier on the one file Claude just edited. Code files only (`.ts .tsx .js .jsx .mjs .cjs .mts .cts .json .css`); Markdown is skipped. Never blocks the edit. |
| Stop | `.claude/hooks/test-on-stop.mjs` | Runs `npm test` when Claude finishes. On failure, exits 2 with the last 60 lines of output, which Claude Code sends back to Claude. If the turn was already sent back once (`stop_hook_active`), it reports but lets Claude stop, so it can't loop. |

Home-folder paths in the output below are replaced with `<repo>`. Long Vitest timing lines and a Vite config warning are trimmed (`...`).

## Part 1: script runs with sample input

Each script was fed a JSON payload on stdin, the same way Claude Code calls it, with `CLAUDE_PROJECT_DIR` set to the repo root.

### 1. AC1: badly formatted `.ts` file is formatted

ˋˋˋtext
--- before
const  x={a:1,b:[1,2,3]}
export default   x
$ echo '{"tool_name":"Write","tool_input":{"file_path":"hook-check.ts"}}' | node .claude/hooks/format-on-edit.mjs
format-on-edit: prettier --write hook-check.ts
exit=0
--- after
const x = { a: 1, b: [1, 2, 3] };
export default x;
ˋˋˋ
... (102 more lines)
```

<details><summary>Result</summary>

```text
File created successfully at: <repo>/docs/p3/evidence/hooks-log.md (file state is current in your context — no need to Read it back)
```

</details>

## Claude

Now the CLAUDE.md section and changelog row.

**Tool: Bash**

```bash
grep -n "^## \|^| 1.1" CLAUDE.md
```

<details><summary>Result</summary>

```text
8:## Project context
16:## Tech stack
40:## Architecture decisions
51:## Coding conventions
60:## Testing strategy (TDD)
79:## Do's and don'ts
94:## OWASP Top 10 (2025) notes for this app
107:## Rules changelog
113:| 1.1 | 2026-11-24 | After F1/F2: documented the red-commit stub practice Claude used without a rule, and the commit-format mismatch caused by a prompt overriding this file. Lesson: `/export` before `/clear` (see `docs/hw4/reflection.md`) |
```

</details>

**Tool: Bash**

```bash
python3 - <<'EOF'
p = "CLAUDE.md"
s = open(p).read()
section = """## Hooks

Defined in `.claude/settings.json`; scripts in `.claude/hooks/`. They load when a session starts (or via `/hooks`). Evidence: `docs/p3/evidence/hooks-log.md`.

| Hook | What it does |
|---|---|
| PostToolUse on `Edit\\|Write` | `format-on-edit.mjs` runs Prettier on the one file just edited. Never blocks the edit. |
| Stop | `test-on-stop.mjs` runs `npm test`. On failure it sends the last 60 lines back to Claude, which keeps working. After one retry it lets Claude stop, so it can't loop. |

- **Markdown is skipped by the format hook.** Prettier rewraps prose and realigns tables, which churns docs (the same reason `npm run format` is never run across the repo). Only code files are formatted: `.ts .tsx .js .jsx .mjs .cjs .mts .cts .json .css`.
- Because of the format hook, files Claude edits are already formatted; running Prettier on changed files before a commit is still fine.

## Rules changelog
"""
s = s.replace("## Rules changelog\n", section, 1)
row = "| 1.1 | 2026-11-24 |"
i = s.index(row); j = s.index("\n", i)
s = s[:j+1] + "| 1.2 | 2026-12-11 | Added Hooks section: Prettier on edit (Markdown skipped) and `npm test` on stop (issue #15) |\n" + s[j+1:]
open(p, "w").write(s)
EOF
sed -n '105,135p' CLAUDE.md
```

<details><summary>Result</summary>

```text
| A10 Mishandling of Exceptional Conditions | Pitch input, mic errors | Reject NaN, ≤0, and out-of-range frequencies (F2 AC4). Handle every `getUserMedia` rejection. |

## Hooks

Defined in `.claude/settings.json`; scripts in `.claude/hooks/`. They load when a session starts (or via `/hooks`). Evidence: `docs/p3/evidence/hooks-log.md`.

| Hook | What it does |
|---|---|
| PostToolUse on `Edit\|Write` | `format-on-edit.mjs` runs Prettier on the one file just edited. Never blocks the edit. |
| Stop | `test-on-stop.mjs` runs `npm test`. On failure it sends the last 60 lines back to Claude, which keeps working. After one retry it lets Claude stop, so it can't loop. |

- **Markdown is skipped by the format hook.** Prettier rewraps prose and realigns tables, which churns docs (the same reason `npm run format` is never run across the repo). Only code files are formatted: `.ts .tsx .js .jsx .mjs .cjs .mts .cts .json .css`.
- Because of the format hook, files Claude edits are already formatted; running Prettier on changed files before a commit is still fine.

## Rules changelog

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-11-24 | Generated by `/init` (archived at `docs/hw4/init-output.md`) |
| 1.0 | 2026-11-24 | Rewritten against the PRD: added sections, TDD commit format, OWASP notes, PRD import. See `docs/hw4/claude-md-changes.md` |
| 1.1 | 2026-11-24 | After F1/F2: documented the red-commit stub practice Claude used without a rule, and the commit-format mismatch caused by a prompt overriding this file. Lesson: `/export` before `/clear` (see `docs/hw4/reflection.md`) |
| 1.2 | 2026-12-11 | Added Hooks section: Prettier on edit (Markdown skipped) and `npm test` on stop (issue #15) |
[This command modified 1 file you've previously read: CLAUDE.md. Call Read before editing.]
```

</details>

## Claude

Now the checks, then Prettier on the code files I changed (Markdown left alone, per the rule):

**Tool: Bash**

```bash
npx prettier --write .claude/hooks/format-on-edit.mjs .claude/hooks/test-on-stop.mjs .claude/settings.json; npm test 2>&1 | grep -E "Test Files|Tests "; npm run typecheck 2>&1 | tail -2; npm run lint 2>&1 | tail -3; npx eslint .claude/hooks/*.mjs 2>&1 | tail -3; git status --short
```

<details><summary>Result</summary>

```text
.claude/hooks/format-on-edit.mjs 22ms
.claude/hooks/test-on-stop.mjs 7ms
.claude/settings.json 2ms (unchanged)
 Test Files  12 passed (12)
      Tests  189 passed (189)
> tsc --noEmit

> ocarina-coach@0.1.0 lint
> eslint

 M .claude/settings.json
 M CLAUDE.md
?? .claude/hooks/
?? docs/p3/evidence/
?? src/generated/
[This command modified 2 files you've previously read: .claude/hooks/test-on-stop.mjs, .claude/hooks/format-on-edit.mjs. Call Read before editing.]
```

</details>

## Claude

All checks pass: tests 189/189, and typecheck and lint come back clean. Scanning the files I'm about to commit for private info:

**Tool: Bash**

```bash
U=$(whoami); G=$(gh api user -q .login); grep -n -i -E "/Users/|$U|$G|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}" .claude/settings.json .claude/hooks/*.mjs docs/p3/evidence/hooks-log.md || echo "clean"; git diff CLAUDE.md | grep '^+' | grep -i -E "/Users/|$U|$G|@[a-z0-9.-]+\.[a-z]" || echo "CLAUDE.md diff clean"
```

<details><summary>Result</summary>

```text
clean
CLAUDE.md diff clean
```

</details>

**Tool: Bash**

```bash
git add .claude/settings.json .claude/hooks/format-on-edit.mjs .claude/hooks/test-on-stop.mjs CLAUDE.md docs/p3/evidence/hooks-log.md && git commit -q -F - <<'EOF'
chore(hooks): format on edit, run tests on stop

PostToolUse on Edit|Write runs Prettier on the edited code file (Markdown
skipped to avoid doc churn). Stop runs npm test and sends failures back to
Claude, with a one-retry guard against loops. Adds the Hooks section to
CLAUDE.md (v1.2) and hook evidence in docs/p3/evidence/hooks-log.md.

Closes #15

Co-Authored-By: Claude Opus 5.5 <<email>>
EOF
git log --oneline -1 && git status --short
```

<details><summary>Result</summary>

```text
bd21f3d chore(hooks): format on edit, run tests on stop
?? src/generated/
```

</details>

**Tool: Bash**

```bash
ls .github 2>/dev/null; cat .github/pull_request_template.md 2>/dev/null; gh pr list --state all --limit 3 --json number,title,body -q '.[0].body' | tail -15
```

<details><summary>Result</summary>

```text
- Open the Vercel preview link on this PR and check `/chart` loads
- Sign-in won't work on the preview (see "Known gap" in `docs/p3/deploy.md`); check it on production after merge

## Evidence

- Screenshot: `docs/p3/evidence/issue-14-preview.png`
- Session log: `docs/p3/logs/14-vercel.md`

Closes #14

AI disclosure: ~90% AI-generated | Tool: Claude Code (Claude Opus 5.5) | Human review: <user> did the Vercel and GitHub OAuth setup by hand, approved the plan and wrote the deploy-doc outline; review from Kishan pending

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

</details>

**Tool: Bash**

```bash
git push -u origin feat/15-claude-hooks 2>&1 | tail -2
gh pr create --base main --head feat/15-claude-hooks --reviewer <reviewer> --title "chore(hooks): format on edit, run tests on stop (S1-4)" --body-file - <<'EOF'
## What

Two Claude Code hooks in `.claude/settings.json` (issue #15, S1-4):

| Hook | Script | Behavior |
|---|---|---|
| PostToolUse on `Edit\|Write` | `.claude/hooks/format-on-edit.mjs` | Runs Prettier on the one file just edited. Code files only; Markdown skipped. Never blocks the edit. |
| Stop | `.claude/hooks/test-on-stop.mjs` | Runs `npm test`. On failure exits 2 with the last 60 lines, which Claude Code sends back to Claude. After one retry (`stop_hook_active`) it lets Claude stop, so it can't loop. |

Also adds a Hooks section to `CLAUDE.md` (changelog v1.2).

## Why these choices

- **Node scripts, not shell + `jq`:** works on any machine that can run the repo; no extra tool needed.
- **Markdown skipped:** Prettier rewraps prose and realigns tables in docs, the same reason we never run `npm run format` repo-wide.

## Acceptance criteria

- [x] AC1: PostToolUse on `Edit|Write` runs Prettier on the edited file
- [x] AC2: Stop hook runs `npm test` and reports failures back to Claude
- [x] AC3: Log of each hook firing in `docs/p3/evidence/hooks-log.md` (scripted runs + live firings in a session)

## How to review

- Pull the branch and start a new Claude Code session (hooks load at startup), or run `/hooks` in an open one.
- Ask Claude to write a messy `.ts` file: it should come back formatted.
- Ask Claude to add a failing test and finish: the Stop hook should send the failure back. Delete the test afterwards.
- No app code changes, so the Vercel preview should look the same as `main`.

## Checks

`npm test` (12 files, 189 tests), `npm run typecheck`, `npm run lint` all pass locally.

## Evidence

- Hook log: `docs/p3/evidence/hooks-log.md`
- Session log: `docs/p3/logs/15-hooks.md`

Closes #15

AI disclosure: ~90% AI-generated | Tool: Claude Code (Claude Opus 5.5) | Human review: <user> approved the plan, loaded the hooks with /hooks and watched both fire live; review from Kishan pending

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
```

<details><summary>Result</summary>

```text
* [new branch]      feat/15-claude-hooks -> feat/15-claude-hooks
branch 'feat/15-claude-hooks' set up to track 'origin/feat/15-claude-hooks'.
https://github.com/<github-user>/ocarina-coach/pull/26
```

</details>

## Claude

PR #26 is open, with Kishan requested as reviewer. Now the session log. First, I'll look at how the #14 log was formatted:

**Tool: Bash**

```bash
ls docs/p3/logs/; head -30 docs/p3/logs/14-vercel.md; wc -l docs/p3/logs/14-vercel.md; ls -t ~/.claude/projects/*ocarina-coach/*.jsonl | head -2
```

<details><summary>Result</summary>

```text
ls: docs/p3/logs/: No such file or directory
head: docs/p3/logs/14-vercel.md: No such file or directory
wc: docs/p3/logs/14-vercel.md: open: No such file or directory
~/.claude/projects/<home>-Documents-NEU-Fall--26-AI-Coding-Projects-Project-3-ocarina-coach/e4852754-907f-478e-9012-da846fe10888.jsonl
~/.claude/projects/<home>-Documents-NEU-Fall--26-AI-Coding-Projects-Project-3-ocarina-coach/5b810281-c6de-4684-8f9a-48bb55a982bc.jsonl
```

</details>

**Tool: Write**

`<scratch>`

```text
"""Convert a Claude Code session transcript (.jsonl) to a redacted Markdown log.

Usage: python3 -I export_log.py <transcript.jsonl> <out.md> <pr-number>

Nothing private is written in this file. Identifiers to redact are looked up at
run time: home folder, OS username, git name/email, GitHub logins on the PR.
"""

import getpass
import json
import os
import re
import subprocess
import sys

src, out, pr = sys.argv[1], sys.argv[2], sys.argv[3]


def run(*cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, check=False).stdout.strip()
    except OSError:
        return ""


home = os.path.expanduser("~")
user = getpass.getuser()
repo = run("git", "rev-parse", "--show-toplevel")
pr_logins = run(
    "gh", "pr", "view", pr, "--json", "author,reviewRequests",
... (112 more lines)
```

<details><summary>Result</summary>

```text
File created successfully at: <scratch> (file state is current in your context — no need to Read it back)
```

</details>

**Tool: Bash**

```bash
T=$(grep -l "feat/15-claude-hooks" $(ls -t ~/.claude/projects/*ocarina-coach/*.jsonl | head -3) | head -1); echo "${T##*/}"
mkdir -p docs/p3/logs && python3 -I <scratch> "$T" docs/p3/logs/15-hooks.md 26
wc -l docs/p3/logs/15-hooks.md
U=$(whoami); G=$(gh api user -q .login); R=$(gh pr view 26 --json reviewRequests -q '.reviewRequests[].login'); N=$(git config user.name); E=$(git config user.email)
grep -n -i -E "/Users/|$U|$G|$R|$N|$E|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}|/var/folders|/private/tmp" docs/p3/logs/15-hooks.md | head; echo "scan done"
grep -n -i -E "/Users/|$U|$G|$R|$E|@[a-z0-9-]+\.(com|net|org)" <scratch> || echo "script clean"
```

