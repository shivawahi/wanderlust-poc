// Prints package facts from src/data/packages.ts so posts are grounded in real data.
// Usage: node package-facts.mjs --all | <package-id>
// Needs Node 22.18+ (imports the .ts data file directly).
import { packages } from '../../../../src/data/packages.ts';

const arg = process.argv[2] ?? '--all';
const fields = ({ id, title, destination, category, nights, priceFromUsd, highlights }) =>
  ({ id, title, destination, category, nights, priceFromUsd, highlights });

if (arg === '--all') {
  for (const p of packages) console.log(JSON.stringify(fields(p)));
} else {
  const pkg = packages.find((p) => p.id === arg);
  if (!pkg) {
    console.error(`Unknown package "${arg}". Valid ids: ${packages.map((p) => p.id).join(', ')}`);
    process.exit(2);
  }
  console.log(JSON.stringify(fields(pkg), null, 2));
}