import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_DIR = path.resolve(process.cwd(), 'src/data/products');

function isValidHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return false;
  const d = new Date(`${value.trim()}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value.trim();
}

function validateFile(filePath) {
  const errors = [];
  const rel = path.relative(process.cwd(), filePath);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    return [`${rel}: Invalid JSON (${err.message})`];
  }

  if (!data || !Array.isArray(data.products)) {
    return [`${rel}: Must contain a "products" array`];
  }

  data.products.forEach((item, idx) => {
    const label = `${rel} -> products[${idx}]`;
    for (const key of ['brand', 'model']) {
      if (typeof item[key] !== 'string' || !item[key].trim()) {
        errors.push(`${label}: Missing or empty required string "${key}"`);
      }
    }
    if (typeof item.model_number !== 'string') {
      errors.push(`${label}: Required string field "model_number" must be a string (use "" if not published)`);
    }
    if (!item.specs || typeof item.specs !== 'object' || Array.isArray(item.specs)) {
      errors.push(`${label}: Missing required object "specs"`);
    }
    if (!isValidHttpUrl(item.source_url)) {
      errors.push(`${label}: Missing or invalid required URL "source_url"`);
    }
    if (!isValidIsoDate(item.checked_date)) {
      errors.push(`${label}: Missing or invalid required YYYY-MM-DD "checked_date"`);
    }
    if (typeof item.sold_on_amazon_us !== 'boolean') {
      errors.push(`${label}: Missing required boolean "sold_on_amazon_us"`);
    }
    if (item.product_url !== undefined && item.product_url !== null && item.product_url !== '') {
      if (!isValidHttpUrl(item.product_url)) {
        errors.push(`${label}: Invalid "product_url"`);
      } else if (/([?&])tag=/i.test(item.product_url)) {
        errors.push(`${label}: Amazon affiliate tag= is forbidden on preview branch`);
      }
    }
  });

  return errors;
}

if (!fs.existsSync(PRODUCTS_DIR)) {
  console.log('[validate-products] No src/data/products directory found.');
  process.exit(0);
}

const files = fs.readdirSync(PRODUCTS_DIR).filter((f) => f.endsWith('.json')).sort();
let allErrors = [];
for (const file of files) {
  allErrors = allErrors.concat(validateFile(path.join(PRODUCTS_DIR, file)));
}

if (allErrors.length > 0) {
  console.error('\n[validate-products] FAILED:');
  for (const err of allErrors) console.error('  -', err);
  process.exit(1);
}

console.log(`[validate-products] OK (${files.length} file(s) validated).`);
