// ─── Composer Debug Utilities ─────────────────────────────────────────────────
// Helpers for generating explainability rationale strings and formatting
// ComposedChart data for the debug UI.
// ─────────────────────────────────────────────────────────────────────────────

import type { ComposedChart, DashboardPlan, PlacementTier, SpanPreference } from './composerTypes';
import { PRIORITY_WEIGHT_COEFFICIENT, DENSITY_WEIGHT_COEFFICIENT } from './weightEngine';

// ─── Rationale generators ─────────────────────────────────────────────────────

/**
 * Generate a human-readable rationale array for a composed chart.
 * Each string is one bullet point of explanation in the debug UI.
 */
export function generateRationale(
  chart: ComposedChart,
  rank: number,
  totalCharts: number,
): string[] {
  const reasons: string[] = [];

  // Placement rationale
  reasons.push(placementRationale(chart.placement, rank, totalCharts, chart.visualWeight));

  // Span rationale
  reasons.push(spanRationale(chart.preferredSpan, chart.placement, chart.densityTier));

  // Weight formula breakdown
  reasons.push(
    `Visual weight ${chart.visualWeight}: ` +
    `priority ${chart.priorityScore} × ${PRIORITY_WEIGHT_COEFFICIENT} + ` +
    `density ${chart.normalizedDensityScore} × ${DENSITY_WEIGHT_COEFFICIENT}.`
  );

  // Priority tier signal
  if (chart.priorityTier === 'hero' || chart.priorityTier === 'primary') {
    reasons.push(`Semantic tier "${chart.priorityTier}" confirms high narrative importance.`);
  } else if (chart.priorityTier === 'peripheral') {
    reasons.push(`Semantic tier "peripheral" — low relevance to current intent.`);
  }

  // Density signal
  if (chart.densityTier === 'large') {
    reasons.push(`High label density creates spatial pressure — span upgraded.`);
  } else if (chart.densityTier === 'compact') {
    reasons.push(`Low density — chart fits compact slot without information loss.`);
  }

  return reasons;
}

function placementRationale(
  placement: PlacementTier,
  rank: number,
  total: number,
  weight: number,
): string {
  switch (placement) {
    case 'hero':
      if (rank === 1) return `Placed as HERO (rank #1 of ${total}) — highest visual weight ${weight}.`;
      return `Placed as HERO (rank #${rank}) — very close to top weight, dashboard has ≥5 charts.`;
    case 'primary':
      return `Placed as PRIMARY (rank #${rank} of ${total}) — strong visual weight ${weight}.`;
    case 'secondary':
      return `Placed as SECONDARY (rank #${rank} of ${total}) — moderate visual weight ${weight}.`;
    case 'supporting':
      return `Placed as SUPPORTING (rank #${rank} of ${total}) — lower visual weight ${weight}.`;
  }
}

function spanRationale(
  span: SpanPreference,
  _placement: PlacementTier,
  densityTier: string,
): string {
  const densityNote = densityTier === 'large' ? ' (density upgraded span)' : '';
  switch (span) {
    case 'full':
      return `Full-width span${densityNote} — maximum visual attention.`;
    case 'half':
      return `Half-width span${densityNote} — balanced grid placement.`;
    case 'third':
      return `Third-width span — compact supporting slot.`;
  }
}

// ─── Formatting helpers ───────────────────────────────────────────────────────

/** Format a visual weight number for display */
export function formatWeight(weight: number): string {
  return weight.toFixed(1);
}

/** Format a tier label for display with a leading emoji */
export function formatPlacementTier(tier: PlacementTier): string {
  switch (tier) {
    case 'hero':      return '★ Hero';
    case 'primary':   return '◆ Primary';
    case 'secondary': return '◇ Secondary';
    case 'supporting':return '· Supporting';
  }
}

/** Format a span preference for display */
export function formatSpan(span: SpanPreference): string {
  switch (span) {
    case 'full':  return 'Full (12 col)';
    case 'half':  return 'Half (6 col)';
    case 'third': return 'Third (4 col)';
  }
}

/** Generate a one-line summary of the entire DashboardPlan */
export function formatPlanSummary(plan: DashboardPlan): string {
  const total = plan.charts.length;
  const heroCount = plan.heroCharts.length;
  const supportingCount = plan.supportingCharts.length;
  return (
    `${total} chart${total !== 1 ? 's' : ''} orchestrated · ` +
    `${heroCount} hero · ` +
    `${total - heroCount - supportingCount} primary/secondary · ` +
    `${supportingCount} supporting`
  );
}

/** Get a color class name for a placement tier */
export function getPlacementColor(tier: PlacementTier): 'hero' | 'primary' | 'secondary' | 'supporting' {
  return tier;
}
