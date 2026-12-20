// Checks a generated post file against package data and brand rules.
// Usage: node lint-post.mjs content/social/<package-id>.md
// Exit 0 = pass, 1 = errors found, 2 = bad input.
import { readFileSync } from 'node:fs';
import { packages } from '../../../../src/data/packages.ts';

const LIMITS = {
  instagram: { chars: 2200, tags: [3, 8], emoji: 2 },
  linkedin: { chars: 3000, tags: [0, 3], emoji: 0 },
  x: { chars: 280, tags: [1, 2], emoji: 1 },
  facebook: { chars: 1000, tags: [0, 3], emoji: 2 },
};
const BANNED = ['cheapest', 'lowest price', 'best price', 'guaranteed', 'limited time', 'last chance',
  'once in a lifetime', '#1', 'award-winning', /only \d+ left/i];

const file = process.argv[2];
if (!file) { console.error('Usage: node lint-post.mjs <file>'); process.exit(2); }
const text = readFileSync(file, 'utf8');

const id = text.match(/^package:\s*(\S+)/m)?.[1];
const pkg = packages.find((p) => p.id === id);
if (!pkg) { console.error(`${file}: front matter "package: ${id}" is not a catalogue id`); process.exit(2); }

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const price = usd.format(pkg.priceFromUsd);
const errors = [];
const sections = [...text.matchAll(/^## (\w+)\n([\s\S]*?)(?=^## |(?![\s\S]))/gm)];
if (sections.length === 0) errors.push('no "## <platform>" sections found');

for (const [, platform, raw] of sections) {
  const body = raw.trim();
  const rule = LIMITS[platform];
  const err = (msg) => errors.push(`[${platform}] ${msg}`);
  if (!rule) { err(`unknown platform (use ${Object.keys(LIMITS).join(', ')})`); continue; }

  const chars = [...body].length;
  if (chars > rule.chars) err(`${chars} chars, limit ${rule.chars}`);
  const tags = body.match(/#\w+/g) ?? [];
  if (tags.length < rule.tags[0] || tags.length > rule.tags[1]) err(`${tags.length} hashtags, allowed ${rule.tags.join('–')}`);
  if (platform !== 'linkedin' && !tags.includes('#WanderlustTravel')) err('missing #WanderlustTravel');
  const emoji = body.match(/\p{Extended_Pictographic}/gu)?.length ?? 0;
  if (emoji > rule.emoji) err(`${emoji} emoji, allowed ${rule.emoji}`);

  if (!body.includes(`from ${price} pp`)) err(`price must appear as "from ${price} pp"`);
  for (const [amount] of body.matchAll(/\$[\d,]+/g)) if (amount !== price) err(`unknown amount ${amount} (catalogue price is ${price})`);
  if (!new RegExp(`\\b${pkg.nights} nights\\b`).test(body)) err(`must state "${pkg.nights} nights"`);
  for (const [, n] of body.matchAll(/\b(\d+) nights\b/g)) if (Number(n) !== pkg.nights) err(`wrong nights: ${n}`);
  if (!body.includes(`wanderlust.example/p/${pkg.id}`)) err(`missing CTA link wanderlust.example/p/${pkg.id}`);
  if (!body.includes('T&Cs apply.')) err('missing "T&Cs apply."');
  for (const b of BANNED) {
    const hit = typeof b === 'string' ? body.toLowerCase().includes(b) : b.test(body);
    if (hit) err(`banned phrase: ${b}`);
  }
}

if (errors.length) {
  console.log(errors.join('\n'));
  console.log(`FAIL ${file}: ${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`PASS ${file}: ${sections.length} post(s) checked against ${pkg.id}`);