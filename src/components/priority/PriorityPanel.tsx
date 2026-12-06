import { useState } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { scoreDashboardPriorities } from '../../priority/priorityEngine';
import type { PriorityBatchResult, PriorityScoringResult } from '../../priority/priorityTypes';

const EXAMPLE_INTENTS = [
  'Focus on financial growth and revenue performance',
  'Understand user engagement and retention patterns',
  'Identify operational bottlenecks and efficiency gaps',
  'Monitor customer acquisition and conversion funnels',
  'Analyze platform usage across different segments',
];

type ScoringStage = 'idle' | 'scoring' | 'done' | 'error';

interface PriorityPanelProps {
  /** Chart titles extracted from the current dashboard — NEVER the data */
  chartTitles: string[];
  /** Called when scoring completes */
  onResult?: (result: PriorityBatchResult, durationMs: number) => void;
}

/**
 * PriorityPanel
 * Control surface for the Priority Engine.
 * User enters an intent → engine scores all chart titles → results surfaced.
 */
export default function PriorityPanel({ chartTitles, onResult }: PriorityPanelProps) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState('');
  const [stage, setStage] = useState<ScoringStage>('idle');
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<PriorityScoringResult | null>(null);

  const isLoading = stage === 'scoring';

  const handleScore = async () => {
    if (!intent.trim() || chartTitles.length === 0 || isLoading) return;

    setStage('scoring');
    setError(null);

    const result = await scoreDashboardPriorities({
      userIntent: intent,
      chartTitles,
    });

    setLastResult(result);

    if (result.error && !result.result) {
      setStage('error');
      setError(result.error.message);
    } else {
      setStage('done');
      if (result.result) {
        onResult?.(result.result, result.durationMs);
      }
    }
  };

  const handleReset = () => {
    setIntent('');
    setStage('idle');
    setError(null);
    setLastResult(null);
  };

  const stageLabel: Record<ScoringStage, string> = {
    idle: 'Ready',
    scoring: `⟳ Scoring ${chartTitles.length} chart titles...`,
    done: `✓ Scored — ${lastResult?.result?.rankings.length ?? 0} charts ranked`,
    error: '✕ Error',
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
            ? `${theme.colors.accentSecondary}50`
            : theme.colors.border}`,
          backgroundColor: open ? `${theme.colors.accentSecondary}12` : theme.colors.cardBackground,
          color: open ? theme.colors.accentSecondary : theme.colors.textSecondary,
          transition: `all ${theme.motion.transitionSpeed} ease`,
          fontFamily: theme.typography.bodyFont,
        }}
      >
        <span className="text-base leading-none">◈</span>
        Priority Engine
        {stage === 'done' && (
          <span
            className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ml-1"
            style={{ backgroundColor: `${theme.colors.success}20`, color: theme.colors.success }}
          >
            Active
          </span>
        )}
        {chartTitles.length > 0 && stage === 'idle' && (
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-1"
            style={{ backgroundColor: `${theme.colors.accentSecondary}15`, color: theme.colors.accentSecondary }}
          >
            {chartTitles.length} charts
          </span>
        )}
      </button>

      {open && (
        <div
          className="mt-3 space-y-3"
          style={{
            borderRadius: theme.cardStyle.borderRadius,
            border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
            padding: theme.spacing.cardPadding,
            backgroundColor: theme.colors.surface,
          }}
        >
          {/* Header */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textSecondary }}>
              Semantic Priority Scoring
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: theme.colors.textMuted }}>
              State your business intent → Engine scores chart titles for relevance (no data inspected)
            </p>
          </div>

          {/* Pipeline indicator */}
          <div
            className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider flex-wrap"
            style={{ color: theme.colors.textMuted }}
          >
            {['Intent', '→', 'Gemini', '→', 'Titles Only', '→', 'Ranked Scores', '→', 'Debug Card'].map((s, i) => (
              <span
                key={i}
                style={{
                  color: s === '→' ? theme.colors.divider :
                    (stage === 'scoring' && s === 'Gemini') ? theme.colors.accentSecondary :
                    (stage === 'done') ? theme.colors.success :
                    theme.colors.textMuted,
                  whiteSpace: 'nowrap', flexShrink: 0,
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* Current dashboard charts */}
          {chartTitles.length > 0 ? (
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider mb-1.5" style={{ color: theme.colors.textMuted }}>
                Charts to rank ({chartTitles.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {chartTitles.map((t) => (
                  <span
                    key={t}
                    className="text-[9px] px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${theme.colors.border}`,
                      color: theme.colors.textMuted,
                      border: `1px solid ${theme.colors.border}`,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div
              className="text-[11px] text-center py-3"
              style={{ color: theme.colors.textMuted }}
            >
              No charts on dashboard yet. Load a preset or paste JSON first.
            </div>
          )}

          {/* Intent input */}
          <div className="space-y-2">
            <textarea
              value={intent}
              onChange={e => { setIntent(e.target.value); if (stage !== 'idle') setStage('idle'); }}
              placeholder="State your business intent… e.g. 'Focus on customer retention and revenue growth'"
              rows={2}
              className="w-full text-xs focus:outline-none resize-none"
              style={{
                backgroundColor: theme.colors.cardBackground,
                border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                borderRadius: theme.cardStyle.borderRadius,
                padding: '0.625rem 0.75rem',
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.bodyFont,
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_INTENTS.map(ex => (
                <button
                  key={ex}
                  onClick={() => { setIntent(ex); setStage('idle'); }}
                  className="text-[10px] px-2 py-0.5 cursor-pointer"
                  style={{
                    borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                    border: `1px solid ${theme.colors.border}`,
                    backgroundColor: 'transparent',
                    color: theme.colors.textMuted,
                    fontFamily: theme.typography.bodyFont,
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Stage status */}
          {stage !== 'idle' && (
            <div className="flex items-center gap-2">
              {isLoading && (
                <span
                  className="inline-block h-3 w-3 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.colors.accentSecondary }}
                />
              )}
              <span
                className="text-[11px]"
                style={{
                  color: stage === 'error' ? theme.colors.danger :
                    stage === 'done' ? theme.colors.success :
                    theme.colors.accentSecondary,
                  fontFamily: theme.typography.bodyFont,
                }}
              >
                {stageLabel[stage]}
              </span>
            </div>
          )}

          {/* Error */}
          {stage === 'error' && error && (
            <div
              className="text-xs px-3 py-2"
              style={{
                borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                color: theme.colors.danger,
                backgroundColor: `${theme.colors.danger}12`,
                border: `1px solid ${theme.colors.danger}25`,
              }}
            >
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleScore}
              disabled={!intent.trim() || chartTitles.length === 0 || isLoading}
              className="px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                borderRadius: theme.cardStyle.borderRadius,
                backgroundColor: theme.colors.accentSecondary,
                color: theme.colors.background,
                transition: `all ${theme.motion.transitionSpeed} ease`,
                fontFamily: theme.typography.bodyFont,
              }}
            >
              {isLoading ? 'Scoring...' : '◈ Score Priorities'}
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
          </div>
        </div>
      )}
    </div>
  );
}
