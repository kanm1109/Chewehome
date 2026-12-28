# Kaliolab Home Article Template

Every published buying guide on Kaliolab Home follows this structure so readers can check fit before buying using published manufacturer specs only.

## 1. Required Section Order
1. **Quick Answer** (`#quick-answer`)
   - Lead sentence stating what to measure first.
   - Short bullet list matching common reader constraints (e.g., narrowest gap / drawer width, shallow depth, height, weight limit).
   - Closing sentence stating what does **not** fit any listed model when applicable.
   - When ranges can be computed directly from `src/data/products/{slug}.json` (e.g., rotatable or expandable trays), generate the Quick Answer bullets by code from the JSON data.
2. **How to Measure** (`#measure-diagram`)
   - Inline labeled SVG diagrams using the shared `.dg` CSS class (`var(--cream)` card background, `var(--accent)` terracotta callouts, `#e8f0ec` / `#4d6b5f` dashed target zones).
   - **Markers:** Each `<svg>` must contain its own `<defs><marker id="...">` with a **unique `id` per diagram** (e.g., `ar-us-a`, `ar-gl-b`). Never put `marker-start` or `marker-end` in shared CSS (such as `.dg .m`), because CSS overrides SVG presentation attributes and drops arrowheads on pages that lack that marker ID.
   - **Verification:** For every new article, capture screenshots and visually inspect **every diagram** at both **`375px`** and **`1280px`** before reporting completion.
   - One short plain-English caption beneath each diagram explaining exactly what edge-to-edge distance to measure.
3. **Comparison Table** (`#spec-table`)
   - Rendered via `SpecTable.astro` from `src/data/products/{slug}.json`.
   - **Mobile (`< 640px`):** Hide the grouping column (`Product Width` / `Group` / `Type`). Keep column order `Model, W, D, H` first so all 4 columns are visible at `375px` without horizontal scroll. Pin the `Model` column (`position: sticky; left: 0`) when scrolling horizontally. Numbers and units never wrap (`white-space: nowrap`).
   - **Units:** Default to **`in`** only; users tap `cm` or `in+cm` to show centimeters.
   - **Controls:** For guides with **under 15 models**, show only the unit toggle and the single most important filter (no Reset button). On mobile, keep controls on **1 row**.
   - No long data-notes wall above the table; move decision-relevant caveats into each model's card.
4. **Model Cards** (`#products`)
   - Grouped by the primary fit dimension (using a `groupOrder` list in the product JSON or frontmatter).
   - Group headings describe the **product's own size** (e.g., `6.75-7.9 in wide`, `9 in and wider`), not the cabinet or drawer gap.
   - One card per model containing:
     - Brand pill (+ model number only when published; never show `Not published` under the name).
     - Product model name.
     - Single **dimension summary line** right under the name (e.g., `6.75 W × 18.2 D × 4.5 H in`).
     - One **`Fits:`** sentence explaining the deciding use case.
     - One **`Skip if:`** sentence explaining the deciding deal-breaker (never repeat `"Skip if:"` twice; start directly with `"your cabinet..."` / `"your gap is..."` and avoid repeating dimensions already shown on the line above).
     - Optional model-specific **`data_note`** **only** for details affecting the buying decision (orientation, hanging basket depth, conflicting brand releases, unconfirmed availability, fixed mounting). Omit filler like `"rounded to 1 decimal place"`, `"Manufacturer publishes inches only"`, or `"Exact dimensions published by the brand"`.
     - Direct link to the source page with formatted date (`"Dec 28, 2026"`).
5. **Safety & Clearance Reminders** (`#safety-limits`)
   - Plain general reminders (shutoff valve access, label instructions, load/wind limits, electrical ratings, renter mounting warnings).
   - Only link an external source when that exact page directly supports the sentence written. Otherwise remove the link and keep plain general advice.
6. **FAQ** (`#faq`)
   - Accessible `<details>` / `<summary>` accordions answering real buyer questions about measuring, fit limits, and missing published specs.
   - All section anchors include `scroll-margin-top: 88px` so jumping from the table of contents never hides headings behind the sticky header.
   - Display dates as **`"Dec 28, 2026"`** (keep ISO `YYYY-MM-DD` in JSON and schema); hide the stray `"·"` separator on mobile.

## 2. Fit & Minimum Rules (All Guides)
- **Product dimensions vs. space (`product < opening`):**
  - Equal measurements do **not** fit. Write `"X in or narrower"` / `"X in or less"` in `Skip if:`.
- **Manufacturer-published minimums (`space >= published_min`):**
  - Applies to published `min_opening`, `min_drawer_height`, and similar brand minimums. Matching the exact minimum **is** allowed. Write `"narrower than X in"` / `"under X in"` in `Skip if:`.
- Always import and use the shared helpers in `src/utils/fit.ts` (`fitsStrictly`, `meetsMinimum`) and verify every guide's threshold counts in `scripts/test-fit.mjs` (runs automatically during `npm run build`).
- **Quick Answer threshold bullets:**
  - List the total count or deepest-fit match at each threshold and name **every model** directly (never hide models behind `"plus X more"`).

## 3. Measurement, Rounding & Data Rules
- **Required fields** in `src/data/products/{slug}.json` (enforced by `scripts/validate-products.mjs`):
  - `brand` (non-empty string)
  - `model` (non-empty string)
  - `model_number` (string; use `""` if the brand does not publish one)
  - `specs` (object)
  - `source_url` (valid `http`/`https` URL to the manufacturer page or PDF)
  - `source_note` (optional string, e.g., `"Retailer listing"` when the source is a retailer rather than the manufacturer)
  - `checked_date` (valid ISO `YYYY-MM-DD`)
  - `sold_on_amazon_us` (boolean)
  - `product_url` (`null` or exact URL without `tag=` affiliate parameter on `preview`)
- **Units & rounding:**
  - Display published centimeters rounded to **1 decimal place** (e.g., `45.085` → `45.1 cm`, `33.655` → `33.7 cm`, `22.543` → `22.5 cm`).
  - When a manufacturer publishes both inches and centimeters and they differ, use the **larger** value.
  - When a brand does **not** publish centimeters, convert from inches rounded to 1 decimal place and prefix with **`≈ `** (e.g., `≈ 19.1 cm`). Applies to **all** guides.
  - Use `Not published` inside table cells where a specification is missing from manufacturer documentation.
- **Rotatable / multi-orientation items:**
  - Test both orientations when computing whether a fixed tray or bin fits an opening.
- **Author & testing honesty:**
  - Author is always **`Kaliolab Home Editorial Team`** (no fictional personas).
  - Include the single concise honesty line: `"We compared published specs and have not tested these products."`

## 3. Title, Meta & Images
- **Title:** Clear, buyer-facing, includes product count and primary fit criterion.
- **Meta description:** ≤ 155 characters, written for buyers.
- **Cover image:** `og:image` set to the article cover WebP. AI-generated illustrations must carry the caption `"AI-generated illustration, not a specific product"` and must not be presented as product photos.

## 4. Forbidden Copy & Internal Jargon
Never publish:
- Subjective quality claims or unverified verdicts: `"best"`, `"sturdy"`, `"smooth"`, fabricated ratings/stars, prices, or customer review quotes.
- Internal/dev terms: `"4 SVG"`, `"Framework demonstration"`, `"Three Equal Pillars"`, `"was removed because"`, `"No arbitrary minimum"`, branch names (e.g., `refactor/spec-framework`), or notes about buy-button logic.
- Affiliate tracking tags (`tag=`) or unverified Amazon search fallback buttons on `preview`.
- Unsourced claims like `"(verify before buying)"` or `"Check current price"`.
