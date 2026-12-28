export interface FitProduct {
  brand: string;
  model: string;
  model_number: string;
  specs: Record<string, string | number | boolean | null | undefined>;
}

/**
 * Global fit rule for ALL Kaliolab Home guides:
 * A product must be STRICTLY SMALLER than the opening/space.
 * Equal measurements do NOT fit.
 */
export function fitsStrictly(productSizeIn: number, openingSizeIn: number): boolean {
  if (Number.isNaN(productSizeIn) || Number.isNaN(openingSizeIn)) return false;
  return productSizeIn < openingSizeIn;
}

/**
 * Rule for manufacturer-published minimums (e.g. min_opening, min_drawer_height):
 * Matching the exact published minimum IS allowed (space >= publishedMin).
 */
export function meetsMinimum(spaceSizeIn: number, publishedMinIn: number): boolean {
  if (Number.isNaN(spaceSizeIn) || Number.isNaN(publishedMinIn)) return false;
  return spaceSizeIn >= publishedMinIn;
}

/**
 * Check if a drawer organizer fits an interior drawer width strictly (<).
 * For rotatable trays, tries both orientations (uses the shorter side).
 */
export function fitsDrawerWidth(item: FitProduct, drawerWidthIn: number): boolean {
  if (item.specs.rotatable) {
    const s1 = Number(item.specs.side_1_in);
    const s2 = Number(item.specs.side_2_in);
    return fitsStrictly(Math.min(s1, s2), drawerWidthIn);
  }
  const minW = Number(item.specs.min_width_in);
  return fitsStrictly(minW, drawerWidthIn);
}

/**
 * Check if a width-expandable drawer organizer can expand to fill targetWidthIn.
 * Requires collapsed width < targetWidthIn and max expanded width > targetWidthIn.
 */
export function expandsToFillWidth(item: FitProduct, targetWidthIn: number): boolean {
  if (item.specs.group !== 'expandable width') return false;
  const minW = Number(item.specs.min_width_in);
  const maxW = Number(item.specs.max_width_in);
  return fitsStrictly(minW, targetWidthIn) && fitsStrictly(targetWidthIn, maxW);
}

/**
 * Check if a pantry bin/organizer fits a shelf depth strictly (<).
 * For rotatable bins, tries both orientations (uses the shorter side).
 */
export function fitsShelfDepth(item: FitProduct, shelfDepthIn: number): boolean {
  if (item.specs.rotatable) {
    const s1 = Number(item.specs.side_1_in);
    const s2 = Number(item.specs.side_2_in);
    return fitsStrictly(Math.min(s1, s2), shelfDepthIn);
  }
  const depth = Number(item.specs.depth_in);
  return fitsStrictly(depth, shelfDepthIn);
}

/**
 * Check if a rotatable pantry bin fits lengthwise (longer side < shelfDepthIn).
 */
export function fitsShelfDepthLengthwise(item: FitProduct, shelfDepthIn: number): boolean {
  if (!item.specs.rotatable) return false;
  const s1 = Number(item.specs.side_1_in);
  const s2 = Number(item.specs.side_2_in);
  return fitsStrictly(Math.max(s1, s2), shelfDepthIn);
}

/** Round a number to 1 decimal place without trailing .0 clutter. */
export function roundOneDecimal(val: number): string {
  return String(Number(val.toFixed(1)));
}

/** Convert inches to approximate cm rounded to 1 decimal place. */
export function inchesToCmApprox(inches: number): string {
  return roundOneDecimal(inches * 2.54);
}
