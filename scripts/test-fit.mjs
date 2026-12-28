import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mirror strict < fit logic from src/utils/fit.ts (plain Node ESM, zero deps)
const fitsStrictly = (productSizeIn, openingSizeIn) =>
  !Number.isNaN(productSizeIn) && !Number.isNaN(openingSizeIn) && productSizeIn < openingSizeIn;

const fitsDrawerWidth = (item, drawerWidthIn) => {
  if (item.specs.rotatable) {
    return fitsStrictly(Math.min(Number(item.specs.side_1_in), Number(item.specs.side_2_in)), drawerWidthIn);
  }
  return fitsStrictly(Number(item.specs.min_width_in), drawerWidthIn);
};

const expandsToFillWidth = (item, targetWidthIn) =>
  item.specs.group === 'expandable width' &&
  fitsStrictly(Number(item.specs.min_width_in), targetWidthIn) &&
  fitsStrictly(targetWidthIn, Number(item.specs.max_width_in));

const fitsShelfDepth = (item, shelfDepthIn) => {
  if (item.specs.rotatable) {
    return fitsStrictly(Math.min(Number(item.specs.side_1_in), Number(item.specs.side_2_in)), shelfDepthIn);
  }
  return fitsStrictly(Number(item.specs.depth_in), shelfDepthIn);
};

// 1. Core strict-< boundary checks
assert.equal(fitsStrictly(13, 13), false, 'Equal measurement MUST NOT fit');
assert.equal(fitsStrictly(12.9, 13), true, 'Strictly smaller measurement MUST fit');
assert.equal(fitsStrictly(13.01, 13), false, 'Larger measurement MUST NOT fit');

// 2. drawer-organizers threshold verification
const drawerData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/drawer-organizers.json'), 'utf-8')
);
const cutlery = drawerData.products.filter((p) => p.specs.group !== 'deep drawer');
assert.equal(cutlery.length, 10, 'Expected 10 cutlery/utensil trays excluding Umbra Peggy');

const drawerExpected = { 4.33: 0, 5: 1, 7: 2, 10: 3, 12: 5, 13: 8, 14: 10 };
for (const [w, expectedCount] of Object.entries(drawerExpected)) {
  const actual = cutlery.filter((p) => fitsDrawerWidth(p, Number(w))).length;
  assert.equal(actual, expectedCount, `drawer-organizers at ${w} in: expected ${expectedCount}, got ${actual}`);
}

const fills18 = cutlery.filter((p) => expandsToFillWidth(p, 18)).map((p) => p.model_number);
assert.deepEqual(fills18, ['85042', '85166', 'BMB17129B'], '18 in expand-to-fill mismatch');

const fills20to22 = cutlery
  .filter((p) => expandsToFillWidth(p, 20) && expandsToFillWidth(p, 22))
  .map((p) => p.model_number);
assert.deepEqual(fills20to22, ['85166', 'BMB17129B'], '20-22 in expand-to-fill mismatch');

// 3. pantry-bins-by-shelf-depth threshold verification
const pantryData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/pantry-bins-by-shelf-depth.json'), 'utf-8')
);
assert.equal(pantryData.products.length, 12, 'Expected 12 pantry options');

const pantryExpected = { 5: 0, 11: 8, 14: 9, 16: 9, 18: 9, 24: 12 };
for (const [d, expectedCount] of Object.entries(pantryExpected)) {
  const actual = pantryData.products.filter((p) => fitsShelfDepth(p, Number(d))).length;
  assert.equal(actual, expectedCount, `pantry at ${d} in: expected ${expectedCount}, got ${actual}`);
}

console.log('[test-fit] OK — strict < fit verified for drawer-organizers (13 in = 8, 14 in = 10) and pantry-bins-by-shelf-depth.');
