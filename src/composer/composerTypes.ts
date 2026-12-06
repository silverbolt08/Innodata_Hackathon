// ─── Composer Types ───────────────────────────────────────────────────────────
// Defines the complete contract for the Dashboard Composer output.
//
// The Composer is the orchestration brain. It fuses:
//   - semantic intelligence  (PriorityBatchResult)
//   - spatial intelligence   (DensityDebugMeta[])
//
// It produces a DashboardPlan — a deterministic, explainable layout plan
// that the renderer consumes as a READ-ONLY data structure.
//
// IMPORTANT: The Composer NEVER calls any LLM.
//            All intelligence is rule-driven and reproducible.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Where a chart sits in the visual hierarchy of the dashboard.
 *
 * hero       → top of the page, widest slot, maximum visual attention
 * primary    → prominent placement, second tier
 * secondary  → grid-level placement, visible but not dominant
 * supporting → compact/peripheral placement, bottom of page or sidebar-level
 */
export type PlacementTier = 'hero' | 'primary' | 'secondary' | 'supporting';

/**
 * How much horizontal space a chart should prefer.
 *
 * full  → spans 100% of the grid (12 cols)
 * half  → spans 50% of the grid (6 cols)
 * third → spans 33% of the grid (4 cols)
 */
export type SpanPreference = 'full' | 'half' | 'third';

/**
 * The complete orchestration result for a single chart.
 * This is what the renderer reads — it does NOT make decisions.
 */
export interface ComposedChart {
  /** Matches ChartConfig.id */
  chartId: string;

  /** Matches ChartConfig.title */
  chartTitle: string;

  // ── Input scores (from upstream engines) ───────────────────────────────────

  /** Raw density score from the density engine (unbounded, typically 0–200+) */
  densityScore: number;

  /** Normalized density score mapped to 0–100 */
  normalizedDensityScore: number;

  /** Semantic priority score from the Priority Engine (0–100) */
  priorityScore: number;

  // ── Tier labels ────────────────────────────────────────────────────────────

  /** Density tier label (from density engine: 'compact' | 'medium' | 'large') */
  densityTier: string;

  /** Semantic priority tier (from priority engine V2) */
  priorityTier: string;

  // ── Composer decision outputs ──────────────────────────────────────────────

  /**
   * Combined importance score.
   * Formula: (priorityScore * 0.7) + (normalizedDensityScore * 0.3)
   * Range: 0–100
   */
  visualWeight: number;

  /** Where in the dashboard hierarchy this chart belongs */
  placement: PlacementTier;

  /** How wide the chart should render */
  preferredSpan: SpanPreference;

  /**
   * 1-indexed render order.
   * Lower = rendered first (top of page, left of grid).
   */
  renderOrder: number;

  /**
   * Human-readable reasoning for every decision the Composer made.
   * Used for explainability UI — the ComposerDebugPanel renders these.
   */
  rationale: string[];
}

/**
 * The complete dashboard orchestration plan.
 * Produced by composeDashboardPlan() — consumed by the renderer.
 */
export interface DashboardPlan {
  /** All charts, sorted by renderOrder ascending */
  charts: ComposedChart[];

  /** IDs of charts assigned placement === 'hero' */
  heroCharts: string[];

  /** IDs of charts assigned placement === 'supporting' */
  supportingCharts: string[];

  /** ISO timestamp of when this plan was generated */
  generatedAt: string;

  /**
   * Semantic version of the orchestration rules used.
   * Increment when rule logic changes to track which plan version was used.
   */
  orchestrationVersion: string;
}

// ─── Composer Input Types ─────────────────────────────────────────────────────

export interface ComposeDashboardPlanInput {
  /** The ChartConfig objects (id + title only used, data not read by composer) */
  charts: Array<{ id: string; title: string; type: string }>;

  /** Density results, keyed by chart title */
  densityByTitle: Map<string, { densityScore: number; preferredSpan: string }>;

  /**
   * Priority batch result. Optional — if not provided, composer runs in
   * density-only mode (all charts get equal semantic weight).
   */
  priorityBatch?: import('../priority/priorityTypes').PriorityBatchResult;
}
