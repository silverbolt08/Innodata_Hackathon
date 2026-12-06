import { useTheme } from '../../theme/ThemeProvider';
import type { PriorityBatchResult } from '../../priority/priorityTypes';
import {
  buildDisplayMeta,
  getBatchSummary,
  getPriorityThemeColor,
  formatDuration,
} from '../../priority/priorityDebug';
import { HERO_PRIORITY_THRESHOLD, HIGH_PRIORITY_THRESHOLD } from '../../priority/prioritySchemas';

interface PriorityDebugCardProps {
  batch: PriorityBatchResult;
  durationMs?: number;
  /** If provided, shows a second intent column for comparison */
  compareBatch?: PriorityBatchResult;
}

/**
 * PriorityDebugCard
 * Full explainability panel for the Priority Engine output.
 * Shows ranked chart titles with scores, confidence, matched concepts, and rationale.
 */
export default function PriorityDebugCard({ batch, durationMs }: PriorityDebugCardProps) {
  const { theme } = useTheme();
  const displayItems = buildDisplayMeta(batch);
  const summary = getBatchSummary(batch);

  return (
    <div
      style={{
        borderRadius: theme.cardStyle.borderRadius,
        border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
        backgroundColor: theme.colors.surface,
        overflow: 'hidden',
        fontFamily: theme.typography.bodyFont,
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
              Priority Analysis
            </span>
            <span
              className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: `${theme.colors.accentPrimary}15`, color: theme.colors.accentPrimary }}
            >
              Semantic Engine
            </span>
          </div>
          <p className="text-[11px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
            Intent: <span style={{ color: theme.colors.accentPrimary }}>"{batch.userIntent}"</span>
          </p>
        </div>
        <div className="flex items-center gap-3 text-right">
          <div>
            <p className="text-[9px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>Category</p>
            <p className="text-[11px] font-semibold capitalize" style={{ color: theme.colors.accentSecondary }}>
              {batch.dominantCategory}
            </p>
          </div>
          {durationMs !== undefined && (
            <div>
              <p className="text-[9px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>Duration</p>
              <p className="text-[11px] font-semibold" style={{ color: theme.colors.textSecondary }}>
                {formatDuration(durationMs)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Summary bar ── */}
      <div
        className="px-4 py-2 flex items-center gap-4"
        style={{ backgroundColor: theme.colors.cardBackground, borderBottom: `1px solid ${theme.colors.divider}` }}
      >
        <p className="text-[10px]" style={{ color: theme.colors.textMuted }}>{summary}</p>
        <div className="flex items-center gap-2 ml-auto">
          <ScoreLegendDot color={theme.colors.accentPrimary} label={`≥${HERO_PRIORITY_THRESHOLD} Hero/High`} theme={theme} />
          <ScoreLegendDot color={theme.colors.warning} label={`≥${HIGH_PRIORITY_THRESHOLD} Medium`} theme={theme} />
          <ScoreLegendDot color={theme.colors.textMuted} label="Low" theme={theme} />
        </div>
      </div>

      {/* ── Rankings ── */}
      <div className="divide-y" style={{ borderColor: theme.colors.divider }}>
        {displayItems.map((item) => {
          const accentColor = getPriorityThemeColor(item.colorClass, theme);
          return (
            <div
              key={item.result.chartTitle}
              className="px-4 py-3"
              style={{ backgroundColor: item.result.rank === 1 ? `${accentColor}06` : 'transparent' }}
            >
              {/* Row header */}
              <div className="flex items-start gap-3 mb-2">
                {/* Rank badge */}
                <div
                  className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-[10px] font-bold"
                  style={{
                    backgroundColor: item.result.rank <= 2 ? `${accentColor}20` : `${theme.colors.border}`,
                    color: item.result.rank <= 2 ? accentColor : theme.colors.textMuted,
                    border: item.result.rank === 1 ? `1px solid ${accentColor}40` : 'none',
                  }}
                >
                  #{item.result.rank}
                </div>

                {/* Title + label */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-[12px] font-semibold leading-tight"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {item.result.chartTitle}
                    </span>
                    <span
                      className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                    >
                      {item.result.priorityTier}
                    </span>
                    {item.result.intentCategory && (
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: `${theme.colors.accentSecondary}12`,
                          color: theme.colors.accentSecondary,
                        }}
                      >
                        {item.result.intentCategory}
                      </span>
                    )}
                  </div>

                  {/* Score bar */}
                  <div className="flex items-center gap-2 mt-1.5">
                    <div
                      className="flex-1 rounded-full overflow-hidden"
                      style={{ height: '5px', backgroundColor: theme.colors.border }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.barWidth}%`,
                          backgroundColor: accentColor,
                          transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                        }}
                      />
                    </div>
                    <div className="flex flex-col items-end flex-shrink-0" style={{ minWidth: '40px' }}>
                      <span
                        className="text-[11px] font-bold font-mono leading-none"
                        style={{ color: accentColor }}
                      >
                        {item.result.priorityScore}
                      </span>
                      {item.result.priorityScore !== item.result.rawScore && (
                        <span
                          className="text-[8px] font-mono leading-none mt-0.5"
                          style={{ color: theme.colors.textMuted }}
                          title={`Raw LLM score: ${item.result.rawScore}`}
                        >
                          ↓ from {item.result.rawScore}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Confidence and Percentile micro-bar */}
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px]" style={{ color: theme.colors.textMuted }}>
                        Confidence
                      </span>
                      <div
                        className="rounded-full overflow-hidden"
                        style={{ width: '32px', height: '3px', backgroundColor: theme.colors.border }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${item.confidencePct}%`,
                            backgroundColor: `${accentColor}88`,
                          }}
                        />
                      </div>
                      <span className="text-[9px] font-mono" style={{ color: theme.colors.textMuted }}>
                        {item.confidencePct}%
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5" style={{ color: theme.colors.textMuted }}>
                      <span className="text-[9px]">Rank Pct:</span>
                      <span className="text-[9px] font-mono font-bold">{item.result.percentile}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Matched concepts */}
              {item.result.matchedConcepts.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap mb-2 ml-10">
                  <span className="text-[9px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
                    Matched:
                  </span>
                  {item.result.matchedConcepts.map(concept => (
                    <span
                      key={concept}
                      className="text-[9px] px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: `${accentColor}15`,
                        color: accentColor,
                        border: `1px solid ${accentColor}25`,
                      }}
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              )}

              {/* Rationale */}
              <p
                className="text-[10px] ml-10 leading-relaxed"
                style={{ color: theme.colors.textMuted }}
              >
                {item.result.rationale}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── Top Charts summary ── */}
      {batch.topCharts.length > 0 && (
        <div
          className="px-4 py-2.5 flex items-center gap-2 flex-wrap"
          style={{ borderTop: `1px solid ${theme.colors.divider}`, backgroundColor: theme.colors.cardBackground }}
        >
          <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            High Priority:
          </span>
          {batch.topCharts.map(t => (
            <span
              key={t}
              className="text-[9px] px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: `${theme.colors.accentPrimary}15`,
                color: theme.colors.accentPrimary,
                border: `1px solid ${theme.colors.accentPrimary}25`,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ScoreLegendDot({
  color, label, theme,
}: {
  color: string;
  label: string;
  theme: import('../../theme/themeTypes').ThemeTokens;
}) {
  return (
    <div className="flex items-center gap-1">
      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      <span className="text-[9px]" style={{ color: theme.colors.textMuted }}>{label}</span>
    </div>
  );
}
