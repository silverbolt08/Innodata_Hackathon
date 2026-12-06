// ─── Priority Debug Utilities ─────────────────────────────────────────────────
// Helpers for the PriorityDebugCard and PriorityPanel components.
// ─────────────────────────────────────────────────────────────────────────────

import type { PriorityResult, PriorityBatchResult } from './priorityTypes';
import { getPriorityColor, getPriorityLabel } from './prioritySchemas';

export interface PriorityDisplayMeta {
  result: PriorityResult;
  label: string;
  colorClass: 'high' | 'medium' | 'low';
  /** Percentage bar width (0–100) */
  barWidth: number;
  /** Confidence percentage (0–100) */
  confidencePct: number;
}

/**
 * Build display-ready metadata for each result in a batch.
 * Results must already be sorted (highest first).
 */
export function buildDisplayMeta(batch: PriorityBatchResult): PriorityDisplayMeta[] {
  return batch.rankings.map((result) => ({
    result,
    label: getPriorityLabel(result.priorityScore),
    colorClass: getPriorityColor(result.priorityScore),
    barWidth: result.priorityScore,
    confidencePct: Math.round(result.confidence * 100),
  }));
}

/**
 * Get a short summary line for a batch result.
 * Example: "4 of 6 charts align with financial intent"
 */
export function getBatchSummary(batch: PriorityBatchResult): string {
  const total = batch.rankings.length;
  const high = batch.rankings.filter(r => r.priorityScore >= 60).length;
  const category = batch.dominantCategory;
  return `${high} of ${total} charts align with ${category} intent`;
}

/**
 * Get a color token key for a priority level.
 * Returns theme-compatible property names.
 */
export function getPriorityThemeColor(
  colorClass: 'high' | 'medium' | 'low',
  theme: { colors: { accentPrimary: string; warning: string; textMuted: string } },
): string {
  if (colorClass === 'high') return theme.colors.accentPrimary;
  if (colorClass === 'medium') return theme.colors.warning;
  return theme.colors.textMuted;
}

/**
 * Format duration in ms to a human-readable string.
 * e.g. 1234 → "1.2s", 850 → "850ms"
 */
export function formatDuration(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${ms}ms`;
}

/**
 * Compare two PriorityBatchResults for the same titles, different intents.
 * Used in the "intent comparison" debug view.
 */
export function compareIntents(
  batchA: PriorityBatchResult,
  batchB: PriorityBatchResult,
): Array<{
  chartTitle: string;
  scoreA: number;
  scoreB: number;
  delta: number;
  swappedRank: boolean;
}> {
  const mapA = new Map(batchA.rankings.map((r, i) => [r.chartTitle, { score: r.priorityScore, rank: i }]));
  const mapB = new Map(batchB.rankings.map((r, i) => [r.chartTitle, { score: r.priorityScore, rank: i }]));

  const titles = [...new Set([...mapA.keys(), ...mapB.keys()])];

  return titles.map(title => {
    const a = mapA.get(title) ?? { score: 50, rank: 99 };
    const b = mapB.get(title) ?? { score: 50, rank: 99 };
    return {
      chartTitle: title,
      scoreA: a.score,
      scoreB: b.score,
      delta: b.score - a.score,
      swappedRank: (a.rank < b.rank && a.score < b.score) || (a.rank > b.rank && a.score > b.score),
    };
  }).sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
}
