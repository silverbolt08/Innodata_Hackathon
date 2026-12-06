import { useState } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import type { DashboardPlan } from '../../composer/composerTypes';
import type { ChartConfig } from '../../types';
import type { PriorityBatchResult } from '../../priority/priorityTypes';
import {
  formatPlanSummary,
  formatWeight,
  formatPlacementTier,
} from '../../composer/composerDebug';
import { formatDuration } from '../../priority/priorityDebug';
import ComposedChartCard from './ComposedChartCard';
import { getDensityDebugMeta } from '../../utils/densityEngine';
import { composeDashboardPlan, buildComposerInput } from '../../composer/dashboardComposer';

interface ComposerDebugPanelProps {
  /** The current dashboard charts */
  charts: ChartConfig[];
  /** Optional: already-computed priority results from the Priority Engine */
  priorityBatch?: PriorityBatchResult | null;
  /** Called when the full LangChain pipeline completes */
  onPipelineComplete?: (plan: DashboardPlan) => void;
}

type RunMode = 'composer-only' | 'full-pipeline';
type RunStage = 'idle' | 'running' | 'done' | 'error';

/**
 * ComposerDebugPanel
 * Full explainability panel for the Dashboard Composer.
 *
 * Supports two modes:
 *  1. Composer-only: uses already-computed density + priority data
 *  2. Full pipeline: runs the complete LangChain chain (Theme + Priority + Density + Composer)
 */
export default function ComposerDebugPanel({
  charts,
  priorityBatch,
  onPipelineComplete,
}: ComposerDebugPanelProps) {
  const { theme, applyPipelineTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<RunStage>('idle');
  const [plan, setPlan] = useState<DashboardPlan | null>(null);
  const [durationMs, setDurationMs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [runMode, setRunMode] = useState<RunMode>('composer-only');
  const [themePrompt, setThemePrompt] = useState('');
  const [intentPrompt, setIntentPrompt] = useState('');

  const isRunning = stage === 'running';

  const handleComposerOnly = () => {
    if (charts.length === 0 || isRunning) return;
    setStage('running');
    setError(null);

    try {
      const start = Date.now();
      const densityMetas = charts.map(c => {
        const meta = getDensityDebugMeta(c);
        return { title: c.title, densityScore: meta.densityScore, preferredSpan: meta.preferredSpan };
      });
      const composerInput = buildComposerInput(charts, densityMetas, priorityBatch ?? undefined);
      const result = composeDashboardPlan(composerInput);
      setPlan(result);
      setDurationMs(Date.now() - start);
      setStage('done');
      onPipelineComplete?.(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStage('error');
    }
  };

  const handleFullPipeline = async () => {
    if (charts.length === 0 || isRunning) return;
    setStage('running');
    setError(null);

    try {
      const activeThemePrompt = themePrompt || 'professional dark dashboard';
      const { runPicassoPipeline } = await import('../../langchain/pipeline');
      const result = await runPicassoPipeline({
        charts,
        themePrompt: activeThemePrompt,
        userIntent: intentPrompt || 'general business overview',
      });
      
      // Apply the generated theme tokens to the application
      if (Object.keys(result.themeTokens).length > 0) {
        applyPipelineTheme(result.themeTokens, activeThemePrompt);
      }

      setPlan(result.dashboardPlan);
      setDurationMs(result.durationMs);
      setStage('done');
      onPipelineComplete?.(result.dashboardPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStage('error');
    }
  };

  const handleReset = () => {
    setPlan(null);
    setStage('idle');
    setError(null);
    setDurationMs(0);
  };

  return (
    <div>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold cursor-pointer"
        style={{
          borderRadius: theme.cardStyle.borderRadius,
          border: `${theme.cardStyle.borderWidth} solid ${open
            ? `${theme.colors.accentPrimary}50`
            : theme.colors.border}`,
          backgroundColor: open ? `${theme.colors.accentPrimary}12` : theme.colors.cardBackground,
          color: open ? theme.colors.accentPrimary : theme.colors.textSecondary,
          transition: `all ${theme.motion.transitionSpeed} ease`,
          fontFamily: theme.typography.bodyFont,
        }}
      >
        <span className="text-base leading-none">⬡</span>
        Dashboard Composer
        {stage === 'done' && plan && (
          <span
            className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ml-1"
            style={{ backgroundColor: `${theme.colors.success}20`, color: theme.colors.success }}
          >
            {plan.charts.length} orchestrated
          </span>
        )}
      </button>

      {open && (
        <div
          className="mt-3"
          style={{
            borderRadius: theme.cardStyle.borderRadius,
            border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
            backgroundColor: theme.colors.surface,
            overflow: 'hidden',
          }}
        >
          {/* ── Header ── */}
          <div
            className="px-4 py-3 flex items-center justify-between flex-wrap gap-2"
            style={{ borderBottom: `1px solid ${theme.colors.divider}` }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: theme.colors.textMuted }}>
                  Dashboard Composer
                </span>
                <span
                  className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: `${theme.colors.accentPrimary}15`, color: theme.colors.accentPrimary }}
                >
                  Orchestration Layer
                </span>
                <span
                  className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: `${theme.colors.accentSecondary}12`, color: theme.colors.accentSecondary }}
                >
                  LangChain ⬡
                </span>
              </div>
              <p className="text-[10px] mt-0.5" style={{ color: theme.colors.textMuted }}>
                Fuses semantic priority + spatial density → deterministic layout plan
              </p>
            </div>
            {stage === 'done' && (
              <span className="text-[10px]" style={{ color: theme.colors.textMuted }}>
                {formatDuration(durationMs)}
              </span>
            )}
          </div>

          {/* ── Pipeline diagram ── */}
          <div
            className="px-4 py-2 flex items-center gap-1 flex-wrap text-[9px] font-bold uppercase tracking-wider"
            style={{ backgroundColor: theme.colors.cardBackground, borderBottom: `1px solid ${theme.colors.divider}` }}
          >
            {['Priority', '+', 'Density', '→', 'Weight Fusion', '→', 'Placement', '→', 'Order', '→', 'Plan'].map((s, i) => (
              <span key={i} style={{ color: s === '→' || s === '+' ? theme.colors.divider : theme.colors.textMuted, flexShrink: 0 }}>
                {s}
              </span>
            ))}
          </div>

          {/* ── Run mode selector ── */}
          <div className="px-4 py-3 space-y-3" style={{ borderBottom: `1px solid ${theme.colors.divider}` }}>
            <div className="flex items-center gap-2">
              <ModeButton
                active={runMode === 'composer-only'}
                onClick={() => setRunMode('composer-only')}
                label="⚙ Composer Only"
                description="Uses existing density + priority data"
                theme={theme}
                color={theme.colors.accentSecondary}
              />
              <ModeButton
                active={runMode === 'full-pipeline'}
                onClick={() => setRunMode('full-pipeline')}
                label="⬡ Full LangChain Pipeline"
                description="Theme + Priority + Density + Composer"
                theme={theme}
                color={theme.colors.accentPrimary}
              />
            </div>

            {runMode === 'full-pipeline' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={themePrompt}
                  onChange={e => setThemePrompt(e.target.value)}
                  placeholder="Theme prompt (e.g. 'cyberpunk dark terminal')"
                  className="w-full text-xs focus:outline-none"
                  style={{
                    backgroundColor: theme.colors.cardBackground,
                    border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                    borderRadius: theme.cardStyle.borderRadius,
                    padding: '0.5rem 0.75rem',
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.bodyFont,
                  }}
                />
                <input
                  type="text"
                  value={intentPrompt}
                  onChange={e => setIntentPrompt(e.target.value)}
                  placeholder="Business intent (e.g. 'Focus on revenue growth')"
                  className="w-full text-xs focus:outline-none"
                  style={{
                    backgroundColor: theme.colors.cardBackground,
                    border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                    borderRadius: theme.cardStyle.borderRadius,
                    padding: '0.5rem 0.75rem',
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.bodyFont,
                  }}
                />
              </div>
            )}

            {/* Charts to compose */}
            {charts.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {charts.map(c => (
                  <span
                    key={c.title}
                    className="text-[9px] px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: theme.colors.border, color: theme.colors.textMuted }}
                  >
                    {c.title}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ── Actions ── */}
          <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: `1px solid ${theme.colors.divider}` }}>
            <button
              onClick={runMode === 'composer-only' ? handleComposerOnly : handleFullPipeline}
              disabled={charts.length === 0 || isRunning}
              className="px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                borderRadius: theme.cardStyle.borderRadius,
                backgroundColor: theme.colors.accentPrimary,
                color: theme.colors.background,
                fontFamily: theme.typography.bodyFont,
              }}
            >
              {isRunning ? 'Composing...' : '⬡ Compose Dashboard Plan'}
            </button>
            {stage !== 'idle' && (
              <button
                onClick={handleReset}
                className="px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{
                  borderRadius: theme.cardStyle.borderRadius,
                  border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                  backgroundColor: 'transparent',
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.bodyFont,
                }}
              >
                Reset
              </button>
            )}
            {stage === 'running' && (
              <div className="flex items-center gap-1.5">
                <span
                  className="inline-block h-3 w-3 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                />
                <span className="text-[10px]" style={{ color: theme.colors.accentPrimary }}>
                  {runMode === 'full-pipeline' ? 'Running LangChain pipeline...' : 'Composing plan...'}
                </span>
              </div>
            )}
            {stage === 'error' && error && (
              <span className="text-[10px]" style={{ color: theme.colors.danger }}>{error}</span>
            )}
          </div>

          {/* ── Plan results ── */}
          {stage === 'done' && plan && (
            <div>
              {/* Summary bar */}
              <div
                className="px-4 py-2 flex items-center justify-between flex-wrap gap-2"
                style={{ backgroundColor: theme.colors.cardBackground, borderBottom: `1px solid ${theme.colors.divider}` }}
              >
                <p className="text-[10px]" style={{ color: theme.colors.textMuted }}>
                  {formatPlanSummary(plan)}
                </p>
                <p className="text-[9px]" style={{ color: theme.colors.textMuted }}>
                  v{plan.orchestrationVersion}
                </p>
              </div>

              {/* Legend */}
              <div
                className="px-4 py-1.5 flex items-center gap-4 flex-wrap"
                style={{ backgroundColor: theme.colors.cardBackground, borderBottom: `1px solid ${theme.colors.divider}` }}
              >
                {(['hero', 'primary', 'secondary', 'supporting'] as const).map(tier => (
                  <div key={tier} className="flex items-center gap-1">
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: getTierColorForLegend(tier, theme) }}
                    />
                    <span className="text-[9px] capitalize" style={{ color: theme.colors.textMuted }}>
                      {formatPlacementTier(tier as import('../../composer/composerTypes').PlacementTier)}
                    </span>
                  </div>
                ))}
                <div className="ml-auto flex items-center gap-3">
                  <span className="text-[9px]" style={{ color: theme.colors.textMuted }}>
                    Weight = priority×0.7 + density×0.3
                  </span>
                </div>
              </div>

              {/* Chart cards */}
              <div className="p-4 space-y-3">
                {plan.charts.map(c => (
                  <ComposedChartCard key={c.chartId} chart={c} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Internal sub-components ──────────────────────────────────────────────────

function ModeButton({
  active, onClick, label, description, theme, color,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  description: string;
  theme: import('../../theme/themeTypes').ThemeTokens;
  color: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 text-left p-2 cursor-pointer"
      style={{
        borderRadius: theme.cardStyle.borderRadius,
        border: `${theme.cardStyle.borderWidth} solid ${active ? `${color}40` : theme.colors.border}`,
        backgroundColor: active ? `${color}12` : 'transparent',
        transition: `all ${theme.motion.transitionSpeed} ease`,
      }}
    >
      <p className="text-[10px] font-bold" style={{ color: active ? color : theme.colors.textSecondary }}>
        {label}
      </p>
      <p className="text-[9px]" style={{ color: theme.colors.textMuted }}>{description}</p>
    </button>
  );
}

function getTierColorForLegend(
  tier: string,
  theme: import('../../theme/themeTypes').ThemeTokens,
): string {
  switch (tier) {
    case 'hero':      return theme.colors.accentPrimary;
    case 'primary':   return theme.colors.accentSecondary;
    case 'secondary': return theme.colors.warning;
    case 'supporting':return theme.colors.textMuted;
    default:          return theme.colors.textMuted;
  }
}

// formatWeight used above in ScoreRow — no dead code
void formatWeight;
