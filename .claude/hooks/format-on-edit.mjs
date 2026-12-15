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
}

const input = readHookInput();
const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const filePath = input.tool_input?.file_path;

if (typeof filePath !== "string" || filePath.length === 0) process.exit(0);

const absolutePath = path.resolve(projectDir, filePath);
const relativePath = path.relative(projectDir, absolutePath);
const outsideProject =
  relativePath.startsWith("..") || path.isAbsolute(relativePath);

if (outsideProject || relativePath.split(path.sep).includes("node_modules"))
  process.exit(0);
if (!FORMATTED_EXTENSIONS.has(path.extname(absolutePath).toLowerCase()))
  process.exit(0);

const prettierBin = path.join(
  projectDir,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "prettier.cmd" : "prettier",
);

const result = spawnSync(
  prettierBin,
  ["--write", "--ignore-unknown", absolutePath],
  {
    cwd: projectDir,
    encoding: "utf8",
    shell: process.platform === "win32",
  },
);

if (result.status === 0) {
  console.log(`format-on-edit: prettier --write ${relativePath}`);
} else {
  const reason =
    result.error?.message || result.stderr || `exit ${result.status}`;
  console.error(
    `format-on-edit: prettier failed on ${relativePath}: ${reason.trim()}`,
  );
}
process.exit(0);
