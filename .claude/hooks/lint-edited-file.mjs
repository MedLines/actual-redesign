#!/usr/bin/env node
// Lints the file an agent has just edited and hands the problems back.
// Errors exit with 2, which returns them to the agent until they are fixed.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const file = input.tool_input?.file_path ?? input.tool_response?.filePath;
if (!file) process.exit(0);

const project = path.resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
const absolute = path.resolve(project, file);
const isInProject = !path.relative(project, absolute).startsWith('..');
if (!isInProject || !existsSync(absolute)) process.exit(0);

// A worktree inside the project is linted with its own config and packages.
let root = path.dirname(absolute);
while (!existsSync(path.join(root, '.git'))) {
  if (root === path.dirname(root)) process.exit(0);
  root = path.dirname(root);
}
const relative = path.relative(root, absolute);
if (!/\.tsx?$/.test(relative) || relative.includes('node_modules')) {
  process.exit(0);
}

const oxlint = path.join(root, 'node_modules', '.bin', 'oxlint');
if (!existsSync(oxlint)) {
  const additionalContext = `Not linted: Oxlint is not installed in ${root}. Run yarn install there.`;
  const hookSpecificOutput = {
    hookEventName: 'PostToolUse',
    additionalContext,
  };
  process.stdout.write(JSON.stringify({ hookSpecificOutput }));
  process.exit(0);
}

const result = spawnSync(
  oxlint,
  ['--quiet', '--no-error-on-unmatched-pattern', relative],
  { cwd: root, encoding: 'utf8' },
);
if (result.status === 0) process.exit(0);

const problems = result.error
  ? `Oxlint could not run: ${result.error.message}`
  : `${result.stdout}${result.stderr}`.trim();
process.stderr.write(
  `Oxlint found problems in ${relative}. Fix them with the rules under "Design system" in AGENTS.md:\n${problems}\n`,
);
process.exit(2);
