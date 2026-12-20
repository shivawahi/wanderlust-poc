// Creates a component, CSS Module and test from the templates.
// Usage: node scaffold.mjs <ComponentName> [feature=booking]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = join(skillDir, '..', '..', '..');
const [name, feature = 'booking'] = process.argv.slice(2);

if (!/^[A-Z][A-Za-z0-9]{2,40}$/.test(name ?? '')) fail(`Component name must be PascalCase, got "${name ?? ''}"`);
if (!/^[a-z][a-z0-9-]{1,30}$/.test(feature)) fail(`Feature must be kebab-case, got "${feature}"`);

const title = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
const outDir = join(repoRoot, 'src', 'features', feature);
const files = {
  [`${name}.tsx`]: 'Component.tsx.tmpl',
  [`${name}.module.css`]: 'Component.module.css.tmpl',
  [`${name}.test.tsx`]: 'Component.test.tsx.tmpl',
};

const clashes = Object.keys(files).filter((f) => existsSync(join(outDir, f)));
if (clashes.length) fail(`Refusing to overwrite: ${clashes.join(', ')}`);

mkdirSync(outDir, { recursive: true });
for (const [out, tmpl] of Object.entries(files)) {
  const src = readFileSync(join(skillDir, 'templates', tmpl), 'utf8');
  writeFileSync(join(outDir, out), src.replaceAll('__NAME__', name).replaceAll('__TITLE__', title));
  console.log(`created ${relative(repoRoot, join(outDir, out))}`);
}
console.log('Next: replace every TODO(booking-scaffold) marker, then validate.');

function fail(msg) {
  console.error(msg);
  process.exit(2);
}