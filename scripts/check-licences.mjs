// Fails when a dependency's licence is outside ADR-007.
import { readFileSync } from 'node:fs';

const allowed = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', 'CC0-1.0', '0BSD', 'BlueOak-1.0.0', 'Python-2.0', 'MIT-0', 'CC-BY-4.0']);
// Permitted only for tools that run while building or testing, never in the shipped site.
const buildOnly = /^(MPL-2\.0|LGPL-3\.0-or-later)$/;

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const bad = [];
const restricted = new Set();
for (const [path, pkg] of Object.entries(lock.packages)) {
  if (!path) continue;
  const name = path.split('node_modules/').pop();
  const licence = pkg.license ?? 'UNKNOWN';
  const parts = licence.replace(/[()]/g, '').split(/\s+(?:AND|OR)\s+/);
  if (parts.every((p) => allowed.has(p))) continue;
  // Open Font Licence, for self-hosted font files only (DEC-2026-12-26-003).
  if (licence === 'OFL-1.1' && name.startsWith('@fontsource')) continue;
  if (licence.includes(' OR ') && parts.some((p) => allowed.has(p))) continue;
  if (parts.every((p) => allowed.has(p) || buildOnly.test(p))) restricted.add(`${name} (${licence})`);
  else bad.push(`${name}: ${licence}`);
}
console.log(`Build-only licences in use: ${restricted.size}`);
if (bad.length) {
  console.error(`Licences not allowed:\n${bad.join('\n')}`);
  process.exit(1);
}
console.log('All dependency licences are allowed.');
