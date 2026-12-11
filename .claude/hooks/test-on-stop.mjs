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

if (input.stop_hook_active) {
  console.error(
    `test-on-stop: npm test still failing after one retry; letting Claude stop.\n${reason}`,
  );
  process.exit(0);
}

console.error(
  `test-on-stop: npm test failed. Fix the failing tests before finishing.\n${reason}`,
);
process.exit(2);
