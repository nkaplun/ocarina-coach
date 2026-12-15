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

```text
--- before
const  x={a:1,b:[1,2,3]}
export default   x
$ echo '{"tool_name":"Write","tool_input":{"file_path":"hook-check.ts"}}' | node .claude/hooks/format-on-edit.mjs
format-on-edit: prettier --write hook-check.ts
exit=0
--- after
const x = { a: 1, b: [1, 2, 3] };
export default x;
```

### 2. AC1: Markdown file is left alone

```text
$ echo '{"tool_name":"Edit","tool_input":{"file_path":"hook-check.md"}}' | node .claude/hooks/format-on-edit.mjs
exit=0
$ cmp hook-check.md md.orig && echo unchanged
unchanged
```

### 3. AC2: failing test blocks the stop and reports the failure

```text
$ echo '{"hook_event_name":"Stop","stop_hook_active":false}' | node .claude/hooks/test-on-stop.mjs
test-on-stop: npm test failed. Fix the failing tests before finishing.
> ocarina-coach@0.1.0 test
> vitest run --passWithNoTests
 RUN  v4.1.12 <repo>
 ❯ src/lib/hook-demo.test.ts (1 test | 1 failed) 3ms
   × hook demo: deliberately failing 3ms
 Test Files  1 failed | 12 passed (13)
      Tests  1 failed | 189 passed (190)
...
 FAIL  src/lib/hook-demo.test.ts > hook demo: deliberately failing
AssertionError: expected 2 to be 3 // Object.is equality
...
exit=2
```

### 3b. AC2: loop guard, same failure on the second stop

```text
$ echo '{"hook_event_name":"Stop","stop_hook_active":true}' | node .claude/hooks/test-on-stop.mjs
exit=0
```

### 4. AC2: passing tests let Claude stop silently

```text
$ echo '{"hook_event_name":"Stop","stop_hook_active":false}' | node .claude/hooks/test-on-stop.mjs
exit=0
```

## Part 2: live firings in a Claude Code session

The hooks were loaded into the running session with `/hooks`, then triggered by real tool calls.

### Live PostToolUse (AC1)

Claude wrote `src/lib/hook-demo.ts` with this content:

```ts
export const   hookDemo={note:'A4',frequencyHz:440,
    cents:[ -50,0,50 ]}
```

Claude Code reported right after the write:

```text
PostToolUse:Write hook additional context: PostToolUse hook modified
<repo>/src/lib/hook-demo.ts after your edit (likely a formatter).
```

File contents afterwards (`cat src/lib/hook-demo.ts`):

```ts
export const hookDemo = { note: "A4", frequencyHz: 440, cents: [-50, 0, 50] };
```

### Live Stop (AC2)

Claude wrote `src/lib/hook-demo.test.ts` asserting `hookDemo.frequencyHz` is `441`, then ended its turn. The Stop hook blocked the stop and Claude Code passed this back to Claude:

```text
Stop hook feedback:
[node "$CLAUDE_PROJECT_DIR/.claude/hooks/test-on-stop.mjs"]: test-on-stop: npm test failed. Fix the failing tests before finishing.
> ocarina-coach@0.1.0 test
> vitest run --passWithNoTests
 RUN  v4.1.12 <repo>
 ❯ src/lib/hook-demo.test.ts (1 test | 1 failed) 25ms
   × hook demo: deliberately failing (issue #15 live demo) 24ms
 Test Files  1 failed | 12 passed (13)
      Tests  1 failed | 189 passed (190)
...
 FAIL  src/lib/hook-demo.test.ts > hook demo: deliberately failing (issue #15 live demo)
AssertionError: expected 440 to be 441 // Object.is equality
- Expected
+ Received
- 441
+ 440
 ❯ src/lib/hook-demo.test.ts:5:32
      5|   expect(hookDemo.frequencyHz).toBe(441);
       |                                ^
```

Claude then deleted both demo files; `npm test` is back to 12 files, 189 tests passing.

## Reproducing this

1. Start a new Claude Code session in the repo (hooks load at startup), or run `/hooks` in an open one after pulling.
2. Ask Claude to write a messy `.ts` file; it should come back formatted.
3. Ask Claude to add a failing test and finish; the Stop hook should send the failure back.
