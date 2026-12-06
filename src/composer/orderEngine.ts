// ─── Order Engine ─────────────────────────────────────────────────────────────
// Sorts composed charts into a deterministic render order.
//
// Sort priority:
//   1. visualWeight DESC  (primary signal — combined intelligence)
//   2. priorityScore DESC (tiebreak — semantic wins over spatial)
//   3. densityScore DESC  (final tiebreak — denser chart goes first)
//   4. chartTitle ASC     (alphabetical stability for identical scores)
//
// After sorting, assigns 1-indexed renderOrder to each chart.
// ─────────────────────────────────────────────────────────────────────────────

import type { ComposedChart } from './composerTypes';

/**
 * Sort charts by visual weight and assign renderOrder (1-indexed).
 * Mutates renderOrder in place on the provided array.
 * Returns a new sorted array.
 */
export function assignRenderOrder(charts: ComposedChart[]): ComposedChart[] {
  const sorted = [...charts].sort((a, b) => {
    // 1. visualWeight DESC
    if (b.visualWeight !== a.visualWeight) return b.visualWeight - a.visualWeight;
    // 2. priorityScore DESC
    if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
    // 3. normalizedDensityScore DESC
    if (b.normalizedDensityScore !== a.normalizedDensityScore) {
      return b.normalizedDensityScore - a.normalizedDensityScore;
    }
    // 4. title ASC (stable alphabetical tiebreak)
    return a.chartTitle.localeCompare(b.chartTitle);
  });

  // Assign 1-indexed renderOrder
  sorted.forEach((chart, index) => {
    chart.renderOrder = index + 1;
  });

  return sorted;
}
