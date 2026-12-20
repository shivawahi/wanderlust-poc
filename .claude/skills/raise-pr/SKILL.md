---
name: raise-pr
description: Ship the current changes as a GitHub pull request - branch, conventional commit, quality gate, push, and a PR body from the team template. Run only when the user types /raise-pr.
disable-model-invocation: true
argument-hint: "[what to include, e.g. 'only the booking form'] [draft]"
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/scripts/preflight.mjs") Bash(git switch -c *) Bash(git add -- *) Bash(git commit -m *) Bash(npm run check) Bash(gh pr create *) Bash(gh pr view *) Bash(gh pr edit *)
---

# Raise a pull request

## Hard rules (read first)
- Never commit to or push the default branch. Never force-push. Never use `--no-verify`.
- Stage files by explicit path only. Never `git add -A`, `git add .` or `git commit -a`.
- Never stage `.env*`, keys, `dist/`, `node_modules/`, `CLAUDE.local.md` or `.claude/settings.local.json`.
- This skill ships work; it doesn't change code. If the gate fails, stop and report.

## Preflight (live)
!`node "${CLAUDE_SKILL_DIR}/scripts/preflight.mjs"`

Request: $ARGUMENTS

## Steps
1. **Blockers.** If the preflight shows any `BLOCKER`, explain the fix and stop.
2. **Scope.** Group the changed files into logical changes (a feature, a fix, a tooling change).
   - If the request names what to include, take only those files.
   - If more than one group remains and the request didn't choose, list the groups with their files and ask
     which one to ship. One PR = one logical change.
   - Run `git diff -- <file>` on modified files so you can describe them accurately.
3. **Branch.** If on the default branch, run `git switch -c <type>/<short-kebab-summary>` (naming per AGENTS.md).
   If already on a feature branch that doesn't match the change, ask before continuing.
4. **Gate.** Run `npm run check`. If it fails, show the failing lines and stop.
5. **Commit.** `git add -- <path> <path> ...` for the chosen files only, then
   `git commit -m "<type>(<scope>): <summary>" -m "<body>"`.
   - Header: Conventional Commit per AGENTS.md, imperative, max 72 chars.
   - Body: why the change exists, in 1-3 short lines. Mention business-rule IDs (e.g. B4) when relevant.
   - The `commit-msg` hook validates the message. If it rejects it, fix the message and retry (max 2 tries).
6. **Push.** `git push -u origin <branch>`. This step asks the user for approval; that is intended.
7. **Pull request.**
   - If the preflight shows an open PR for this branch: don't create another. After pushing, update its
     body with `gh pr edit` only if the scope changed, then report its URL.
   - Otherwise fill `.github/pull_request_template.md`: keep every heading, fill every section, tick only the
     checklist boxes that are true, and write "N/A (reason)" rather than deleting a section. Then:
     ```
     gh pr create --base <default-branch> --title "<commit header>" --body-file - <<'EOF'
     <filled template>
     EOF
     ```
     Add `--draft` if the request says draft.
8. **Report.** PR URL, branch, commit header(s), the gate result line, and any changed files left out of the PR.