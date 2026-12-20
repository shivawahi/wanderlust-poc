// Read-only snapshot of git/GitHub state for the raise-pr skill.
// ALWAYS exits 0: a non-zero exit inside !`command` would abort the whole skill,
// so problems are reported as "BLOCKER:" lines for Claude to act on instead.
import { execFileSync } from 'node:child_process';

const run = (cmd, args) => {
  try {
    return { ok: true, out: execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 20_000 }).trimEnd() };
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}`.trim() };
  }
};

const blockers = [];
const warnings = [];

const branch = run('git', ['branch', '--show-current']).out.trim() || '(detached HEAD)';
const remote = run('git', ['remote', 'get-url', 'origin']);
const originHead = run('git', ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']);
const defaultBranch = originHead.ok ? originHead.out.replace(/^origin\//, '') : 'main';
const gh = run('gh', ['auth', 'status']);
const hooks = run('git', ['config', '--get', 'core.hooksPath']).out.trim();
const status = run('git', ['status', '--porcelain=v1', '--untracked-files=all']).out;
const changed = status ? status.split('\n') : [];

if (!remote.ok) blockers.push('No "origin" remote. Create one: gh repo create <name> --private --source=. --remote=origin --push');
if (!gh.ok) blockers.push('GitHub CLI is not logged in. Run: gh auth login --scopes workflow');
if (hooks !== '.githooks') blockers.push('Git hooks not installed. Run: npm install (or: git config core.hooksPath .githooks)');
if (branch === '(detached HEAD)') blockers.push('Detached HEAD. Check out a branch first.');

const secretLike = changed.filter((l) => /(^|\/)\.env(\.|$)|\.pem$|id_(rsa|ed25519)|credentials/i.test(l.slice(3)));
if (secretLike.length) blockers.push(`Possible secrets in the working tree, never stage these: ${secretLike.map((l) => l.slice(3)).join(', ')}`);

let ahead = [];
if (remote.ok) {
  run('git', ['fetch', '--quiet', 'origin']);
  // Compare with the branch's own upstream if it has one, otherwise with the default branch.
  const upstream = run('git', ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
  const base = upstream.ok ? upstream.out : `origin/${defaultBranch}`;
  ahead = run('git', ['log', '--oneline', `${base}..HEAD`]).out.split('\n').filter(Boolean);
  const behind = run('git', ['rev-list', '--count', `HEAD..origin/${defaultBranch}`]).out;
  if (Number(behind) > 0) warnings.push(`Branch is ${behind} commit(s) behind origin/${defaultBranch}. Consider: git pull --rebase origin ${defaultBranch}`);
}
if (!changed.length && !ahead.length) blockers.push('Nothing to ship: no uncommitted changes and no unpushed commits.');

let existingPr = 'none';
if (gh.ok && remote.ok && branch !== defaultBranch) {
  const pr = run('gh', ['pr', 'view', '--json', 'number,url,state,isDraft', '--jq', '"#\\(.number) \\(.state) draft=\\(.isDraft) \\(.url)"']);
  if (pr.ok && pr.out) existingPr = pr.out;
}

const out = [
  `- Current branch: \`${branch}\` (default: \`${defaultBranch}\`)`,
  `- Remote origin: ${remote.ok ? remote.out : 'NONE'}`,
  `- GitHub CLI: ${gh.ok ? 'logged in' : 'NOT logged in'}`,
  `- Hooks path: ${hooks || 'not set'}`,
  `- Open PR for this branch: ${existingPr}`,
  `- Unpushed commits: ${ahead.length ? '\n' + ahead.map((c) => `  - ${c}`).join('\n') : 'none'}`,
  `- Changed files (git status --porcelain):${changed.length ? '\n```\n' + changed.slice(0, 150).join('\n') + '\n```' : ' none'}`,
  ...warnings.map((w) => `- WARNING: ${w}`),
  ...(blockers.length ? blockers.map((b) => `- BLOCKER: ${b}`) : ['- Blockers: none']),
];
console.log(out.join('\n'));