// Fails the build when content breaks a schema or integrity rule.
import { loadContent } from '../src/core/content/load.ts';
import { validate } from '../src/core/content/validate.ts';

const root = process.env['CONTENT_DIR'] ?? 'src/content';
const loaded = loadContent(root);
const { errors, warnings } = validate(loaded, {
  publicDir: process.env['PUBLIC_DIR'] ?? 'public',
  today: new Date().toISOString().slice(0, 10),
});
for (const warning of warnings) console.warn(`warning: ${warning}`);
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`Content check failed: ${errors.length} problem(s).`);
  process.exit(1);
}
const count = Object.values(loaded.records).reduce((n, list) => n + list.length, 0);
console.log(`Content check passed: ${count} record(s).`);
