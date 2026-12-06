// ─── Dashboard Composer ───────────────────────────────────────────────────────
// THE ORCHESTRATION BRAIN.
//
// Fuses semantic intelligence (Priority Engine) with spatial intelligence
// (Density Engine) into a deterministic DashboardPlan.
//
// NO LLM CALLS HERE. This is a pure deterministic function.
//
// Pipeline:
//   ComposeDashboardPlanInput
//     → merge scores
//     → normalize density
//     → calculate visualWeight
//     → assign placement + span
//     → density-adjust span
//     → sort by render order
//     → generate rationale
//     → return DashboardPlan
//
// Version: 1.0.0
// ─────────────────────────────────────────────────────────────────────────────

import type { ComposedChart, DashboardPlan, ComposeDashboardPlanInput } from './composerTypes';
import {
  normalizeDensityScore,
  calculateVisualWeight,
  getBatchDensityMax,
} from './weightEngine';
import {
  assignPlacement,
  assignSpan,
  applyDensitySpanAdjustment,
} from './placementEngine';
import { assignRenderOrder } from './orderEngine';
import { generateRationale } from './composerDebug';

const ORCHESTRATION_VERSION = '1.0.0';

// ─── Default priority score when Priority Engine hasn't run ───────────────────

const DEFAULT_PRIORITY_SCORE = 50;
const DEFAULT_PRIORITY_TIER = 'secondary';

// ─── Main entrypoint ─────────────────────────────────────────────────────────

/**
 * Produce a complete DashboardPlan from chart metadata, density scores,
 * and (optionally) priority scores.
 *
 * If no priorityBatch is provided, all charts receive the default priority
 * score and the plan is driven purely by density (density-only mode).
 */
export function composeDashboardPlan(input: ComposeDashboardPlanInput): DashboardPlan {
  const { charts, densityByTitle, priorityBatch } = input;

  if (charts.length === 0) {
    return emptyPlan();
  }

  // ── Step 1: Collect raw density scores for normalization ceiling ────────────
  const rawDensityScores = charts.map(c => {
    const d = densityByTitle.get(c.title);
    return d?.densityScore ?? 0;
  });
  const batchDensityMax = getBatchDensityMax(rawDensityScores);

  // ── Step 2: Build priority lookup map from batch result ────────────────────
  const priorityByTitle = new Map<string, { score: number; tier: string }>();
  if (priorityBatch) {
    for (const r of priorityBatch.rankings) {
      priorityByTitle.set(r.chartTitle.toLowerCase(), {
        score: r.priorityScore,
        tier: r.priorityTier,
      });
    }
  }

  // ── Step 3: Build intermediate composed chart objects ──────────────────────
  const composed: ComposedChart[] = charts.map(chart => {
    const densityData  = densityByTitle.get(chart.title);
    const priorityData = priorityByTitle.get(chart.title.toLowerCase());

    const rawDensity    = densityData?.densityScore ?? 0;
    const densityTier   = densityData?.preferredSpan ?? 'compact';
    const priorityScore = priorityData?.score ?? DEFAULT_PRIORITY_SCORE;
    const priorityTier  = priorityData?.tier  ?? DEFAULT_PRIORITY_TIER;

    const normalizedDensity = normalizeDensityScore(rawDensity, batchDensityMax);
    const visualWeight = calculateVisualWeight(priorityScore, normalizedDensity);

    return {
      chartId: chart.id,
      chartTitle: chart.title,
      densityScore: rawDensity,
      normalizedDensityScore: normalizedDensity,
      priorityScore,
      densityTier,
      priorityTier,
      visualWeight,
      // Placeholders — assigned in steps 4–6
      placement: 'supporting' as const,
      preferredSpan: 'third' as const,
      renderOrder: 0,
      rationale: [],
    };
  });

  // ── Step 4: Sort by visual weight to determine relative ranks ──────────────
  const sortedByWeight = [...composed].sort((a, b) => b.visualWeight - a.visualWeight);
  const topWeight = sortedByWeight[0]?.visualWeight ?? 0;
  const total = composed.length;

  // ── Step 5: Assign placement + span per chart ──────────────────────────────
  sortedByWeight.forEach((chart, index) => {
    const rank = index + 1;

    chart.placement = assignPlacement(rank, chart.visualWeight, topWeight, total);
    const baseSpan  = assignSpan(chart.placement);
    chart.preferredSpan = applyDensitySpanAdjustment(baseSpan, chart.densityTier, chart.placement);
  });

  // ── Step 6: Assign final render order ──────────────────────────────────────
  const ordered = assignRenderOrder(composed);

  // ── Step 7: Generate rationale ─────────────────────────────────────────────
  ordered.forEach((chart, index) => {
    chart.rationale = generateRationale(chart, index + 1, total);
  });

  // ── Step 8: Collect hero + supporting IDs ─────────────────────────────────
  const heroCharts = ordered
    .filter(c => c.placement === 'hero')
    .map(c => c.chartId);

  const supportingCharts = ordered
    .filter(c => c.placement === 'supporting')
    .map(c => c.chartId);

  if (import.meta.env.DEV) {
    console.log('[DashboardComposer] Plan generated:', {
      total,
      heroes: heroCharts.length,
      version: ORCHESTRATION_VERSION,
    });
  }

  return {
    charts: ordered,
    heroCharts,
    supportingCharts,
    generatedAt: new Date().toISOString(),
    orchestrationVersion: ORCHESTRATION_VERSION,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function emptyPlan(): DashboardPlan {
  return {
    charts: [],
    heroCharts: [],
    supportingCharts: [],
    generatedAt: new Date().toISOString(),
    orchestrationVersion: ORCHESTRATION_VERSION,
  };
}

// ─── Convenience builder ──────────────────────────────────────────────────────

/**
 * Build a ComposeDashboardPlanInput from raw ChartConfigs and engine outputs.
 * Convenience wrapper so callers don't need to build the Map manually.
 */
export function buildComposerInput(
  charts: Array<{ id?: string; title: string; type: string }>,
  densityMetas: Array<{ title: string; densityScore: number; preferredSpan: string }>,
  priorityBatch?: import('../priority/priorityTypes').PriorityBatchResult,
): ComposeDashboardPlanInput {
  const densityByTitle = new Map<string, { densityScore: number; preferredSpan: string }>();
  for (const d of densityMetas) {
    densityByTitle.set(d.title, { densityScore: d.densityScore, preferredSpan: d.preferredSpan });
  }

  return {
    charts: charts.map((c, i) => ({
      id: c.id ?? `chart-${i}`,
      title: c.title,
      type: c.type,
    })),
    densityByTitle,
    priorityBatch,
  };
}
