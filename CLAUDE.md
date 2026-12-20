@AGENTS.md

# Claude Code specifics

Everything above is shared with every coding agent. Below is only what is specific to Claude Code.

## How to work in this repo
- For changes touching 3+ files, start in plan mode and get the plan approved before editing.
- After editing, run `npm run check` yourself and fix failures before reporting back. Show the final result line.
- If a request conflicts with AGENTS.md, stop and ask; do not silently pick one.
- When you learn a repo fact that a teammate would also need, propose a one-line addition to AGENTS.md
  (not this file) in your summary. Do not edit AGENTS.md or CLAUDE.md without being asked.

## Context hygiene
- Don't read `node_modules/`, `dist/`, or `package-lock.json`.
- Domain shapes are in `src/types/travel.ts`. Read it before writing travel-related code.
- Path-scoped rules in `.claude/rules/` load automatically when you touch matching files.

## Skills
- Repeatable workflows (content generation, scaffolding, PRs, reviews) live in `.claude/skills/`.
  When a matching skill exists, use it instead of improvising the workflow.

## Compaction
When compacting, keep: the current task goal, files changed so far, and the last `npm run check` result.