// Mechanical convention checks for React components (see AGENTS.md and booking-rules.md).
// Usage: node validate.mjs <file-or-dir> [...]
// Exit 0 = no errors (warnings allowed), 1 = errors, 2 = bad input.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

const targets = process.argv.slice(2);
if (!targets.length) { console.error('Usage: node validate.mjs <file-or-dir> [...]'); process.exit(2); }

const components = targets.flatMap((t) => {
  if (!existsSync(t)) { console.error(`Not found: ${t}`); process.exit(2); }
  return statSync(t).isDirectory() ? walk(t) : [t];
}).filter((f) => f.endsWith('.tsx') && !f.endsWith('.test.tsx'));

const findings = [];
const add = (level, file, line, msg) => findings.push({ level, file, line, msg });

for (const file of components) {
  const src = readFileSync(file, 'utf8');
  const lines = src.split('\n');
  const name = basename(file, '.tsx');
  const dir = dirname(file);
  const testFile = join(dir, `${name}.test.tsx`);

  if (name !== 'App' && name !== 'main') {
    if (!existsSync(testFile)) add('error', file, 1, `missing co-located test ${name}.test.tsx`);
    if (/export default/.test(src)) add('error', file, lineOf(/export default/), 'use a named export');
    if (!new RegExp(`export function ${name}\\b`).test(src)) add('error', file, 1, `expected "export function ${name}"`);
    if (/export function \w+\(\{/.test(src) && !new RegExp(`interface ${name}Props\\b`).test(src))
      add('error', file, 1, `props need "interface ${name}Props"`);
  }
  if (/\bstyles\./.test(src) && !existsSync(join(dir, `${name}.module.css`))) add('error', file, 1, `missing ${name}.module.css`);

  const lineRules = [
    ['error', /:\s*any\b|as any\b/, 'no `any`'],
    ['error', /key=\{(i|idx|index)\}/, 'list key must be a stable id, not an index'],
    ['error', /TODO\(booking-scaffold\)/, 'scaffold marker still present'],
    ['error', /console\.log\(/, 'remove console.log'],
    ['error', /card ?number|cvv|cvc|expiry/i, 'payment fields are out of scope (B9)'],
    ['warn', /style=\{\{/, 'inline style: use the CSS Module unless the value is dynamic'],
    ['warn', /new Date\(\)/, 'pass "today" in instead of reading the clock (B5)'],
  ];
  lines.forEach((l, i) => lineRules.forEach(([lvl, re, msg]) => re.test(l) && add(lvl, file, i + 1, msg)));
  if (lines.length > 150) add('warn', file, 150, `${lines.length} lines; consider splitting (limit ~150)`);

  if (existsSync(testFile)) {
    readFileSync(testFile, 'utf8').split('\n').forEach((l, i) => {
      if (/getByTestId|querySelector|container\./.test(l)) add('warn', testFile, i + 1, 'query by role/label instead');
      if (/TODO\(booking-scaffold\)/.test(l)) add('error', testFile, i + 1, 'scaffold marker still present');
      if (/fireEvent\./.test(l)) add('warn', testFile, i + 1, 'prefer userEvent over fireEvent');
    });
  }

  function lineOf(re) { return lines.findIndex((l) => re.test(l)) + 1; }
}

for (const f of findings) console.log(`${f.level === 'error' ? '❌' : '⚠️ '} ${f.file}:${f.line}  ${f.msg}`);
const errors = findings.filter((f) => f.level === 'error').length;
const warns = findings.length - errors;
console.log(`${errors ? 'FAIL' : 'PASS'}: ${components.length} component(s), ${errors} error(s), ${warns} warning(s)`);
process.exit(errors ? 1 : 0);

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
}