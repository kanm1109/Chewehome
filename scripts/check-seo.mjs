import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const ORIGIN = 'https://home.kaliolab.com';
const SITEMAP_PATH = path.join(DIST_DIR, 'sitemap.xml');

function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

const errors = [];

// 1. Validate sitemap.xml
if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('[check-seo] FAILED: dist/sitemap.xml not found.');
  process.exit(1);
}
const sitemap = fs.readFileSync(SITEMAP_PATH, 'utf-8');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
if (locs.length === 0) {
  errors.push('sitemap.xml contains 0 URLs');
}

const lastmods = [...sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1].trim());
if (lastmods.length !== locs.length) {
  errors.push(`sitemap.xml lastmod count (${lastmods.length}) != loc count (${locs.length})`);
}

for (const url of locs) {
  if (!url.startsWith(ORIGIN)) {
    errors.push(`sitemap URL has wrong origin: ${url}`);
    continue;
  }
  const relPath = url.slice(ORIGIN.length).replace(/^\/+/, '');
  const htmlPath = relPath
    ? path.join(DIST_DIR, relPath, 'index.html')
    : path.join(DIST_DIR, 'index.html');

  if (!fs.existsSync(htmlPath)) {
    errors.push(`sitemap URL missing built file: ${url} -> ${path.relative(DIST_DIR, htmlPath)}`);
    continue;
  }

  const html = fs.readFileSync(htmlPath, 'utf-8');
  if (/<meta[^>]*name=["']robots["'][^>]*noindex/i.test(html)) {
    errors.push(`sitemap URL has noindex: ${url}`);
  }
  if (!/<link[^>]*rel=["']canonical["'][^>]*href=["'][^"']+["']/i.test(html)) {
    errors.push(`sitemap URL missing canonical: ${url}`);
  }
  // Forbid Product, Review, AggregateRating JSON-LD types
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    if (/"@type"\s*:\s*"(Product|Review|AggregateRating)"/i.test(m[1])) {
      errors.push(`Disallowed JSON-LD @type found on ${url}`);
    }
  }
}

// 2. Check all built HTML files for broken internal href/src links
const htmlFiles = walk(DIST_DIR).filter((f) => f.endsWith('.html'));
for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, 'utf-8');
  if (/http-equiv=["']refresh["']/i.test(html)) continue;
  for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const val = m[1];
    if (['http://', 'https://', 'mailto:', 'tel:', '#', 'data:'].some((p) => val.startsWith(p))) continue;
    const clean = val.split('#')[0].split('?')[0];
    if (!clean || clean === '/') continue;
    const target = path.join(DIST_DIR, clean.replace(/^\/+/, ''));
    if (!fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'))) {
      errors.push(`[${rel}] Broken internal link/asset: ${val}`);
    }
  }
}

// 3. Verify 404.html has noindex
const notFoundPath = path.join(DIST_DIR, '404.html');
if (!fs.existsSync(notFoundPath)) {
  errors.push('Missing dist/404.html');
} else {
  const html404 = fs.readFileSync(notFoundPath, 'utf-8');
  if (!/<meta[^>]*name=["']robots["'][^>]*noindex/i.test(html404)) {
    errors.push('dist/404.html MUST have noindex');
  }
}

if (errors.length > 0) {
  console.error('\n[check-seo] FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(`[check-seo] OK (${locs.length} sitemap URLs checked, 0 noindex/canonical/link/schema errors).`);
