// ─── Scenario Plans ───────────────────────────────────────────────────────────
// Three pre-computed DashboardPlan states used by the LivingDashboard hero.
// Each represents a different semantic orchestration — different hero, different
// visual hierarchy — demonstrating that the system truly understands intent.
//
// These are NOT mock data. They are valid DashboardPlan structures that the
// AdaptiveDashboardRenderer can consume directly. The charts array contains
// real chart data with IDs that match the composedChart.chartId.
// ─────────────────────────────────────────────────────────────────────────────

import type { DashboardPlan } from '../composer/composerTypes';
import type { ChartConfig } from '../types';

// ── Shared chart data (the underlying data never changes — orchestration does)

export const scenarioCharts: ChartConfig[] = [
  {
    id: 'chart-revenue',
    type: 'line',
    title: 'Quarterly Revenue Growth',
    data: [
      { label: 'Q1', value: 4200 },
      { label: 'Q2', value: 5800 },
      { label: 'Q3', value: 5100 },
      { label: 'Q4', value: 8900 },
    ],
  },
  {
    id: 'chart-retention',
    type: 'bar',
    title: 'User Retention Rate',
    data: [
      { label: 'Jan', value: 84 },
      { label: 'Feb', value: 79 },
      { label: 'Mar', value: 88 },
      { label: 'Apr', value: 91 },
    ],
  },
  {
    id: 'chart-segments',
    type: 'pie',
    title: 'Customer Segments',
    data: [
      { label: 'Enterprise', value: 42 },
      { label: 'SMB', value: 31 },
      { label: 'Consumer', value: 27 },
    ],
  },
  {
    id: 'chart-ops',
    type: 'bar',
    title: 'Operational Efficiency',
    data: [
      { label: 'Fulfillment', value: 72 },
      { label: 'Support', value: 88 },
      { label: 'Logistics', value: 61 },
      { label: 'QA', value: 94 },
    ],
  },
];

// ── Scenario A: "Focus on revenue growth"
// Hero = Revenue, supporting = Ops

export const scenarioRevenue: DashboardPlan = {
  orchestrationVersion: '2.0.0',
  generatedAt: new Date().toISOString(),
  heroCharts: ['chart-revenue'],
  supportingCharts: ['chart-ops'],
  charts: [
    {
      chartId: 'chart-revenue',
      chartTitle: 'Quarterly Revenue Growth',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 95,
      densityTier: 'medium',
      priorityTier: 'critical',
      visualWeight: 79,
      placement: 'hero',
      preferredSpan: 'full',
      renderOrder: 1,
      rationale: ['Highest semantic alignment with revenue intent', 'Trend data deserves full-width treatment'],
    },
    {
      chartId: 'chart-retention',
      chartTitle: 'User Retention Rate',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 72,
      densityTier: 'medium',
      priorityTier: 'high',
      visualWeight: 62,
      placement: 'primary',
      preferredSpan: 'half',
      renderOrder: 2,
      rationale: ['Retention directly impacts revenue growth narrative'],
    },
    {
      chartId: 'chart-segments',
      chartTitle: 'Customer Segments',
      densityScore: 30,
      normalizedDensityScore: 30,
      priorityScore: 58,
      densityTier: 'compact',
      priorityTier: 'medium',
      visualWeight: 49,
      placement: 'secondary',
      preferredSpan: 'half',
      renderOrder: 3,
      rationale: ['Segment distribution provides context for revenue'],
    },
    {
      chartId: 'chart-ops',
      chartTitle: 'Operational Efficiency',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 28,
      densityTier: 'medium',
      priorityTier: 'low',
      visualWeight: 32,
      placement: 'supporting',
      preferredSpan: 'full',
      renderOrder: 4,
      rationale: ['Low semantic relevance to revenue focus intent'],
    },
  ],
};

// ── Scenario B: "Prioritize user retention analytics"
// Hero = Retention, supporting = Revenue

export const scenarioRetention: DashboardPlan = {
  orchestrationVersion: '2.0.0',
  generatedAt: new Date().toISOString(),
  heroCharts: ['chart-retention'],
  supportingCharts: ['chart-revenue'],
  charts: [
    {
      chartId: 'chart-retention',
      chartTitle: 'User Retention Rate',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 96,
      densityTier: 'medium',
      priorityTier: 'critical',
      visualWeight: 79,
      placement: 'hero',
      preferredSpan: 'full',
      renderOrder: 1,
      rationale: ['Exact semantic match for retention analytics intent'],
    },
    {
      chartId: 'chart-segments',
      chartTitle: 'Customer Segments',
      densityScore: 30,
      normalizedDensityScore: 30,
      priorityScore: 78,
      densityTier: 'compact',
      priorityTier: 'high',
      visualWeight: 64,
      placement: 'primary',
      preferredSpan: 'half',
      renderOrder: 2,
      rationale: ['Segment data explains retention variance'],
    },
    {
      chartId: 'chart-ops',
      chartTitle: 'Operational Efficiency',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 61,
      densityTier: 'medium',
      priorityTier: 'medium',
      visualWeight: 55,
      placement: 'secondary',
      preferredSpan: 'half',
      renderOrder: 3,
      rationale: ['Ops efficiency contextually relevant to retention'],
    },
    {
      chartId: 'chart-revenue',
      chartTitle: 'Quarterly Revenue Growth',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 31,
      densityTier: 'medium',
      priorityTier: 'low',
      visualWeight: 34,
      placement: 'supporting',
      preferredSpan: 'full',
      renderOrder: 4,
      rationale: ['Revenue is secondary to retention focus'],
    },
  ],
};

// ── Scenario C: "Executive operational overview"
// Hero = Ops, balanced distribution

export const scenarioOperations: DashboardPlan = {
  orchestrationVersion: '2.0.0',
  generatedAt: new Date().toISOString(),
  heroCharts: ['chart-ops'],
  supportingCharts: ['chart-segments'],
  charts: [
    {
      chartId: 'chart-ops',
      chartTitle: 'Operational Efficiency',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 93,
      densityTier: 'medium',
      priorityTier: 'critical',
      visualWeight: 77,
      placement: 'hero',
      preferredSpan: 'full',
      renderOrder: 1,
      rationale: ['Highest relevance to operational overview intent'],
    },
    {
      chartId: 'chart-revenue',
      chartTitle: 'Quarterly Revenue Growth',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 74,
      densityTier: 'medium',
      priorityTier: 'high',
      visualWeight: 64,
      placement: 'primary',
      preferredSpan: 'half',
      renderOrder: 2,
      rationale: ['Revenue critical for executive overview'],
    },
    {
      chartId: 'chart-retention',
      chartTitle: 'User Retention Rate',
      densityScore: 40,
      normalizedDensityScore: 40,
      priorityScore: 66,
      densityTier: 'medium',
      priorityTier: 'medium',
      visualWeight: 58,
      placement: 'secondary',
      preferredSpan: 'half',
      renderOrder: 3,
      rationale: ['Retention metric relevant for exec view'],
    },
    {
      chartId: 'chart-segments',
      chartTitle: 'Customer Segments',
      densityScore: 30,
      normalizedDensityScore: 30,
      priorityScore: 29,
      densityTier: 'compact',
      priorityTier: 'low',
      visualWeight: 29,
      placement: 'supporting',
      preferredSpan: 'full',
      renderOrder: 4,
      rationale: ['Segment breakdown peripheral to ops focus'],
    },
  ],
};

export const ALL_SCENARIOS = [scenarioRevenue, scenarioRetention, scenarioOperations];

export const SCENARIO_LABELS = [
  { intent: 'Revenue Growth Focus', theme: 'Deep financial dark' },
  { intent: 'User Retention Analytics', theme: 'Clinical data intelligence' },
  { intent: 'Executive Operational Overview', theme: 'Command center dark' },
];
