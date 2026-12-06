// ─── Placement Engine ─────────────────────────────────────────────────────────
// Assigns placement tier and span preference to each chart based on
// relative visual weight within the batch.
//
// Key design: placements are RELATIVE, not absolute.
// The top chart always wins the hero slot — it doesn't need to hit a
// fixed threshold. The gap between ranks determines how decisively
// placements differ.
//
// Span derivation:
//   hero      → full  (100% width)
//   primary   → half  (50% width)
//   secondary → half  (50% width)
//   supporting→ third (33% width)
// ─────────────────────────────────────────────────────────────────────────────

import type { PlacementTier, SpanPreference } from './composerTypes';

// ─── Placement derivation ─────────────────────────────────────────────────────

/**
 * Derive placement tier from rank and visual weight distribution.
 *
 * Uses RELATIVE thresholds so the hero always emerges naturally from
 * the highest-weight chart, regardless of absolute scores.
 *
 * @param rank             - 1-indexed rank by visual weight (1 = highest)
 * @param visualWeight     - The chart's composite weight (0–100)
 * @param topWeight        - The highest visual weight in the batch
 * @param totalCharts      - Total number of charts being placed
 */
export function assignPlacement(
  rank: number,
  visualWeight: number,
  topWeight: number,
  totalCharts: number,
): PlacementTier {
  // Single-chart dashboard: always hero
  if (totalCharts === 1) return 'hero';

  // Rank 1 is always hero
  if (rank === 1) return 'hero';

  // Rank 2: hero if it's very close to rank 1 and total charts are few,
  // otherwise primary
  if (rank === 2) {
    const gap = topWeight - visualWeight;
    // If the gap is tiny (<5pts) and we have many charts, give rank-2 hero too
    // But respect the hero quota from the Priority Engine (max 2 heroes)
    if (totalCharts >= 5 && gap < 5) return 'hero';
    return 'primary';
  }

  // Remaining: classify by ratio to top weight
  const ratio = topWeight > 0 ? visualWeight / topWeight : 0;

  if (ratio >= 0.8) return 'primary';
  if (ratio >= 0.5) return 'secondary';
  return 'supporting';
}

/**
 * Derive preferred span from placement tier.
 *
 * The renderer uses this as a hint — it can override for responsive breakpoints.
 */
export function assignSpan(placement: PlacementTier): SpanPreference {
  switch (placement) {
    case 'hero':      return 'full';
    case 'primary':   return 'half';
    case 'secondary': return 'half';
    case 'supporting':return 'third';
  }
}

/**
 * Derive a density-adjusted span override.
 * If density is high (large span preferred), upgrade from third→half or half→full.
 * Only applies when density pressure is strong enough to warrant it.
 *
 * This ensures density still influences spatial sizing even after semantic
 * placement is decided.
 */
export function applyDensitySpanAdjustment(
  baseSpan: SpanPreference,
  densityTier: string,
  placement: PlacementTier,
): SpanPreference {
  // Never downgrade the hero's span
  if (placement === 'hero') return 'full';

  if (densityTier === 'large') {
    // Upgrade: third → half, half → full
    if (baseSpan === 'third') return 'half';
    if (baseSpan === 'half')  return 'full';
  }

  return baseSpan;
}
