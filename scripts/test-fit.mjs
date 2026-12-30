import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mirror fit logic from src/utils/fit.ts (plain Node ESM, zero deps)
const fitsStrictly = (productSizeIn, openingSizeIn) =>
  !Number.isNaN(productSizeIn) && !Number.isNaN(openingSizeIn) && productSizeIn < openingSizeIn;

const meetsMinimum = (spaceSizeIn, publishedMinIn) =>
  !Number.isNaN(spaceSizeIn) && !Number.isNaN(publishedMinIn) && spaceSizeIn >= publishedMinIn;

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

// Return all valid depths (< shelfDepthIn) for a pantry item (both orientations if rotatable)
const fittingDepths = (item, shelfDepthIn) => {
  const candidates = item.specs.rotatable
    ? [Number(item.specs.side_1_in), Number(item.specs.side_2_in)]
    : [Number(item.specs.depth_in)];
  return candidates.filter((d) => fitsStrictly(d, shelfDepthIn));
};

// 1. Core boundary checks
assert.equal(fitsStrictly(13, 13), false, 'Equal product dimension MUST NOT fit');
assert.equal(fitsStrictly(12.9, 13), true, 'Strictly smaller product dimension MUST fit');
assert.equal(fitsStrictly(13.01, 13), false, 'Larger product dimension MUST NOT fit');

// Manufacturer-published minimums: equal IS allowed (>=)
assert.equal(meetsMinimum(12, 12), true, 'Opening equal to published min_opening MUST pass');
assert.equal(meetsMinimum(11.9, 12), false, 'Opening below published min_opening MUST fail');
assert.equal(meetsMinimum(3.25, 3.25), true, 'Drawer height equal to published min_drawer_height MUST pass');
assert.equal(meetsMinimum(3.2, 3.25), false, 'Drawer height below published min_drawer_height MUST fail');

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

// 3. pantry-bins-by-shelf-depth deepest-fit verification (named model must have MAX depth among fitting options)
const pantryData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/pantry-bins-by-shelf-depth.json'), 'utf-8')
);
assert.equal(pantryData.products.length, 12, 'Expected 12 pantry options');

const pantryBestAt = {
  11: { depth: 10.7, models: ['ShelfBin Packet Organizer', 'ShelfBin Snack Organizer'] },
  14: { depth: 13.125, models: ['Deep Ultra Basket'] },
  16: { depth: 15.25, models: ['Beverage Bin'] },
  18: { depth: 16.5, models: ['Large Deep Bin'] },
  22: { depth: 21.5, models: ['Slide Out Wood Cabinet Organizer'] },
};

for (const [shelfDepth, expected] of Object.entries(pantryBestAt)) {
  const sd = Number(shelfDepth);
  let maxDepth = -1;
  let winners = [];
  for (const item of pantryData.products) {
    const valid = fittingDepths(item, sd);
    if (valid.length === 0) continue;
    const itemMax = Math.max(...valid);
    if (itemMax > maxDepth) {
      maxDepth = itemMax;
      winners = [item.model];
    } else if (itemMax === maxDepth) {
      winners.push(item.model);
    }
  }
  assert.equal(maxDepth, expected.depth, `pantry ${sd} in: expected max depth ${expected.depth}, got ${maxDepth}`);
  assert.deepEqual(winners.sort(), [...expected.models].sort(), `pantry ${sd} in winners mismatch`);
}

// Verify no option exists between 16.5 and 20 in deep
const allOrientations = pantryData.products.flatMap((p) =>
  p.specs.rotatable ? [Number(p.specs.side_1_in), Number(p.specs.side_2_in)] : [Number(p.specs.depth_in)]
);
const gapItems = allOrientations.filter((d) => d > 16.5 && d < 20);
assert.equal(gapItems.length, 0, `Expected no option between 16.5 and 20 in deep, found: ${gapItems}`);

// 4. lazy-susan-turntables verification
const lazyData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/lazy-susan-turntables.json'), 'utf-8')
);
assert.equal(lazyData.products.length, 10, 'Expected 10 turntable models');
const cabinetTurntables = lazyData.products.filter((p) => p.specs.group === 'cabinets');
const fridgeTurntables = lazyData.products.filter((p) => p.specs.group === 'refrigerators');
assert.equal(cabinetTurntables.length, 9, 'Expected 9 cabinet turntables');
assert.equal(fridgeTurntables.length, 1, 'Expected 1 refrigerator turntable (851666)');
assert.equal(fridgeTurntables[0].model_number, '851666');

// Check round + non-round 85196 (>13 in) counts at each cabinet threshold
const fitsCabinetTurntable = (item, sideIn) => {
  if (item.specs.non_round && item.specs.min_cabinet_in !== undefined) {
    return fitsStrictly(Number(item.specs.min_cabinet_in), sideIn);
  }
  return fitsStrictly(Math.max(Number(item.specs.width_in), Number(item.specs.depth_in)), sideIn);
};

const lazyExpected = { 10.6: 0, 11: 3, 12: 4, 13: 7, 14: 8, 16: 8, 17: 9 };
for (const [side, expectedCount] of Object.entries(lazyExpected)) {
  const actual = cabinetTurntables.filter((p) => fitsCabinetTurntable(p, Number(side))).length;
  assert.equal(actual, expectedCount, `lazy-susan at ${side} in: expected ${expectedCount}, got ${actual}`);
}

// Non-round 851666 uses brand minimum 13.5 x 11.5 (>=)
const fridge = fridgeTurntables[0];
assert.equal(meetsMinimum(13.5, fridge.specs.min_shelf_w_in) && meetsMinimum(11.5, fridge.specs.min_shelf_d_in), true);
assert.equal(meetsMinimum(13.4, fridge.specs.min_shelf_w_in) && meetsMinimum(11.5, fridge.specs.min_shelf_d_in), false);

// 5. grow-lights-for-apartments verification
const growRaw = fs.readFileSync(
  path.resolve(process.cwd(), 'src/data/products/grow-lights-for-apartments.json'),
  'utf-8'
);
assert.equal(/not certified/i.test(growRaw), false, 'Must never write "not certified"');
const growData = JSON.parse(growRaw);
assert.equal(growData.products.length, 12, 'Expected 12 grow light models');
const listedBrands = growData.products.filter((p) => p.specs.safety_listing).map((p) => `${p.brand}:${p.specs.safety_listing}`);
assert.equal(listedBrands.length, 9, 'Expected 9 grow lights with stated or brand-wide safety listing');
const unstated = growData.products.filter((p) => !p.specs.safety_listing).map((p) => p.model_number);
assert.deepEqual(unstated, ['93101231', '93101226', '980204-0100'], 'Expected only 2 GE + AeroGarden unstated');
assert.equal((40 * 12 * 30) / 1000, 14.4, 'Monthly kWh example mismatch');

// 6. railing-planters verification (inclusive brand ranges + discrete 'only' widths)
const railData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/railing-planters.json'), 'utf-8')
);
assert.equal(railData.products.length, 9, 'Expected 9 railing planters');

const fitsRail = (item, widthIn) => {
  if (Array.isArray(item.specs.fit_discrete)) {
    return item.specs.fit_discrete.includes(widthIn);
  }
  if (Array.isArray(item.specs.fit_ranges)) {
    return item.specs.fit_ranges.some(([min, max]) => widthIn >= min && widthIn <= max);
  }
  return false;
};

const byCode = (code) => railData.products.find((p) => p.model_number === code || p.model.includes(code));

// Inclusive boundary checks
assert.equal(fitsRail(byCode('FDR2400'), 3), true, 'Finley must fit exact 3 in');
assert.equal(fitsRail(byCode('FDR2400'), 6), true, 'Finley must fit exact 6 in');
assert.equal(fitsRail(byCode('FDR2400'), 2.9), false, 'Finley must reject 2.9 in');
assert.equal(fitsRail(byCode('FDR2400'), 6.1), false, 'Finley must reject 6.1 in');
assert.equal(fitsRail(byCode('2435-1'), 1.25), true, 'Emsco must fit exact 1.25 in');
assert.equal(fitsRail(byCode('2435-1'), 3.875), true, 'Emsco must fit exact 3.875 in');
assert.equal(fitsRail(byCode('2435-1'), 4), false, 'Emsco must reject 4 in');
assert.equal(fitsRail(byCode('GXL02-TQ'), 1), true, 'Greenbo must fit exact 1 in');
assert.equal(fitsRail(byCode('GXL02-TQ'), 6), true, 'Greenbo must fit exact 6 in');
assert.equal(fitsRail(byCode('4882-B'), 3), true, 'Mayne must fit exact 3 in');
assert.equal(fitsRail(byCode('4882-B'), 3.1), false, 'Mayne must reject 3.1 in');

// Discrete "only" checks (NOT continuous ranges)
assert.equal(fitsRail(byCode('11931'), 3.5), true);
assert.equal(fitsRail(byCode('11931'), 5.5), true);
assert.equal(fitsRail(byCode('11931'), 4.0), false, 'Gardener Supply 11931 must reject 4.0 in');
assert.equal(fitsRail(byCode('11931'), 4.5), false, 'Gardener Supply 11931 must reject 4.5 in');
assert.equal(fitsRail(byCode('Countryside'), 3.5), true);
assert.equal(fitsRail(byCode('Countryside'), 5.5), true);
assert.equal(fitsRail(byCode('Countryside'), 4.0), false, 'Novelty Countryside must reject 4.0 in');
assert.equal(fitsRail(byCode('SPX24DB0E21C0-HD'), 4), true);
assert.equal(fitsRail(byCode('SPX24DB0E21C0-HD'), 6), true);
assert.equal(fitsRail(byCode('SPX24DB0E21C0-HD'), 5.5), false, 'HC Companies must reject 5.5 in');

// 7. Automated guard: best_for ("Fits:") must NOT cite a number equal to the product's own width/depth
// as a fitting gap/bay/cabinet size (e.g. "9 in wide bay" or "12 in cabinets" without "wider than"/"larger than"/"over")
const spaceFiles = [
  'under-sink-organization.json',
  'lazy-susan-turntables.json',
  'drawer-organizers.json',
  'pantry-bins-by-shelf-depth.json',
  'plant-stands.json',
];
const badFits = [];
const spaceWordRe = /(?:^|[\s,(])(\d+(?:\.\d+)?)\s*in(?:\s+wide)?\s+(?:gap|bay|cabinet|cabinets|drawer|drawers|shelf|shelves|corner|corners|wall|walls)\b/gi;
for (const file of spaceFiles) {
  const data = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/products', file), 'utf-8'));
  for (const p of data.products) {
    const text = p.best_for || '';
    const dims = [
      p.specs.width_in,
      p.specs.min_width_in,
      p.specs.depth_in,
    ]
      .filter((v) => typeof v === 'number' && !Number.isNaN(v))
      .map(Number);

    for (const m of text.matchAll(spaceWordRe)) {
      const val = Number(m[1]);
      const prefix = text.slice(Math.max(0, m.index - 18), m.index).toLowerCase();
      // Skip safe qualifiers like "wider than ", "larger than ", "over ", "more than ", "at least "
      if (/(?:wider than|larger than|deeper than|over|more than|at least)\s*$/.test(prefix)) continue;
      if (dims.includes(val)) {
        badFits.push(`${file} :: ${p.brand} ${p.model}: "${m[0].trim()}" equals product dimension ${val} in`);
      }
    }
  }
}
assert.equal(badFits.length, 0, `best_for cites exact product dimension as a fitting space:\n  - ${badFits.join('\n  - ')}`);

// 8. indoor-herb-garden-kits verification
const herbData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/indoor-herb-garden-kits.json'), 'utf-8')
);
assert.equal(herbData.products.length, 8, 'Expected 8 indoor herb garden kits');
assert.equal(
  herbData.products.filter((p) => p.specs.group === 'Fits under 18 in').length,
  3,
  'Expected 3 kits under 18 in'
);

// 9. plant-stands verification
const standData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/products/plant-stands.json'), 'utf-8')
);
assert.equal(standData.products.length, 10, 'Expected 10 plant stands');
const demeter = standData.products.find((p) => p.model.includes('Demeter'));
assert.ok(demeter && demeter.specs.group !== 'compact-footprint', 'Demeter (27.75 in deep) must NOT be in compact-footprint');
const antiTipCount = standData.products.filter((p) => /anti-tip/i.test(p.data_note || '')).length;
assert.equal(antiTipCount, 1, 'Only Costway should list an anti-tip kit');

console.log('[test-fit] OK — drawer, pantry, lazy-susan, grow-lights, railing-planters, indoor-herb-garden-kits (8), plant-stands (10), and Fits contradiction guard verified.');
