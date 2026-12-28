import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('[check-brand] FAILED: dist/ directory does not exist.');
  process.exit(1);
}

const files = walk(DIST_DIR).filter((f) => /\.(html|xml|txt)$/i.test(f));
const errors = [];

for (const f of files) {
  const rel = path.relative(DIST_DIR, f);
  const content = fs.readFileSync(f, 'utf-8');
  if (/chewehome/i.test(content)) {
    errors.push(`${rel}: still contains "Chewehome"`);
  }
  if (/github\.io/i.test(content)) {
    errors.push(`${rel}: still contains "github.io"`);
  }
}

if (errors.length > 0) {
  console.error('\n[check-brand] FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(`[check-brand] OK (${files.length} built files checked; 0 "Chewehome" or "github.io" references).`);
