import { useTheme } from '../../theme/ThemeProvider';
import type { ComposedChart } from '../../composer/composerTypes';
import {
  formatPlacementTier,
  formatSpan,
  formatWeight,
} from '../../composer/composerDebug';

interface ComposedChartCardProps {
  chart: ComposedChart;
}

/**
 * ComposedChartCard
 * Shows the Composer's decision for a single chart:
 * rank, placement, span, visual weight, and full rationale.
 */
export default function ComposedChartCard({ chart }: ComposedChartCardProps) {
  const { theme } = useTheme();

  const tierColor = getTierColor(chart.placement, theme);
  const isHero = chart.placement === 'hero';
  const isPrimary = chart.placement === 'primary';

  return (
    <div
      className="p-3 space-y-2"
      style={{
        borderRadius: theme.cardStyle.borderRadius,
        border: `${theme.cardStyle.borderWidth} solid ${isHero ? `${tierColor}40` : theme.colors.border}`,
        backgroundColor: isHero ? `${tierColor}08` : theme.colors.cardBackground,
        transition: `all ${theme.motion.transitionSpeed} ease`,
      }}
    >
      {/* ── Header row ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Render order badge */}
        <div
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-[9px] font-bold"
          style={{
            backgroundColor: isHero || isPrimary ? `${tierColor}25` : theme.colors.border,
            color: isHero || isPrimary ? tierColor : theme.colors.textMuted,
            border: isHero ? `1px solid ${tierColor}50` : 'none',
          }}
        >
          {chart.renderOrder}
        </div>

        {/* Chart title */}
        <span
          className="text-[11px] font-semibold flex-1 min-w-0 truncate"
          style={{ color: theme.colors.textPrimary }}
        >
          {chart.chartTitle}
        </span>

        {/* Placement tier badge */}
        <span
          className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full flex-shrink-0"
          style={{
            backgroundColor: `${tierColor}18`,
            color: tierColor,
          }}
        >
          {formatPlacementTier(chart.placement)}
        </span>
      </div>

      {/* ── Score grid ── */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 ml-8">
        <ScoreRow
          label="Visual Weight"
          value={formatWeight(chart.visualWeight)}
          color={tierColor}
          theme={theme}
          bold
        />
        <ScoreRow
          label="Span"
          value={formatSpan(chart.preferredSpan)}
          color={tierColor}
          theme={theme}
        />
        <ScoreRow
          label="Priority"
          value={`${chart.priorityScore} · ${chart.priorityTier}`}
          color={theme.colors.accentPrimary}
          theme={theme}
        />
        <ScoreRow
          label="Density"
          value={`${chart.normalizedDensityScore} · ${chart.densityTier}`}
          color={theme.colors.accentSecondary}
          theme={theme}
        />
      </div>

      {/* ── Rationale bullets ── */}
      {chart.rationale.length > 0 && (
        <ul className="ml-8 space-y-0.5">
          {chart.rationale.map((r, i) => (
            <li
              key={i}
              className="text-[9px] leading-relaxed flex items-start gap-1"
              style={{ color: theme.colors.textMuted }}
            >
              <span className="flex-shrink-0 mt-px" style={{ color: tierColor }}>›</span>
              {r}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ScoreRow({
  label, value, color, theme, bold,
}: {
  label: string;
  value: string;
  color: string;
  theme: import('../../theme/themeTypes').ThemeTokens;
  bold?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-1">
      <span className="text-[9px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
        {label}:
      </span>
      <span
        className={`text-[9px] font-mono ${bold ? 'font-bold' : ''}`}
        style={{ color: bold ? color : theme.colors.textSecondary }}
      >
        {value}
      </span>
    </div>
  );
}

function getTierColor(
  tier: ComposedChart['placement'],
  theme: import('../../theme/themeTypes').ThemeTokens,
): string {
  switch (tier) {
    case 'hero':      return theme.colors.accentPrimary;
    case 'primary':   return theme.colors.accentSecondary;
    case 'secondary': return theme.colors.warning;
    case 'supporting':return theme.colors.textMuted;
  }
}
