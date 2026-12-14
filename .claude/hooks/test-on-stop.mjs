#!/usr/bin/env node
// Stop hook: run `npm test` when Claude finishes a turn. Issue #15 AC2.
// Tests pass  -> exit 0, Claude stops normally.
// Tests fail  -> exit 2 with the tail of the output on stderr; Claude Code sends
//                that back to Claude and it keeps working.
// Skips (exit 0, no test run), from the PR #26 review:
//   - this turn was already sent back once (stop_hook_active), so it can't loop
//   - the last commit is a TDD red step (subject ends in "[red]"), where failing
//     tests are the intended state
//   - dependencies aren't installed yet (fresh clone), so a failure would be noise

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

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

if (input.stop_hook_active) process.exit(0);

if (!existsSync(join(projectDir, "node_modules", ".bin", "vitest"))) {
  console.error(
    "test-on-stop: dependencies not installed (run npm ci); skipped.",
  );
  process.exit(0);
}

const lastSubject = spawnSync("git", ["log", "-1", "--format=%s"], {
  cwd: projectDir,
  encoding: "utf8",
});
if (lastSubject.status === 0 && lastSubject.stdout.trim().endsWith("[red]")) {
  console.error(
    "test-on-stop: last commit is a [red] step; failing tests are expected. Skipped.",
  );
  process.exit(0);
}

const result = spawnSync(
  process.platform === "win32" ? "npm.cmd" : "npm",
  ["test"],
  {
    cwd: projectDir,
    encoding: "utf8",
    shell: process.platform === "win32",
    env: { ...process.env, CI: "1", FORCE_COLOR: "0" },
  },
);

if (result.status === 0) process.exit(0);

const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`
  .split("\n")
  .filter((line) => line.trim().length > 0)
  .slice(-MAX_OUTPUT_LINES)
  .join("\n");

const reason = result.error ? result.error.message : output;

console.error(
  `test-on-stop: npm test fails. If this is an intentional red step, commit it as [red] or say so and stop. Otherwise fix the code, not the test.\n${reason}`,
);
process.exit(2);
