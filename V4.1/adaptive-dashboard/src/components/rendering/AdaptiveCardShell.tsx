import { useTheme } from '../../theme/ThemeProvider';
import type { ComposedChart, PlacementTier } from '../../composer/composerTypes';
import type { ChartConfig } from '../../types';
import ChartRenderer from '../charts/ChartRenderer';
import { HeroSurface, PrimarySurface, SecondarySurface } from '../../design-system/surfaces/Surfaces';
import { getTextStyle } from '../../design-system/typography/typeScale';
import { themeTokens } from '../../design-system/tokens/themeTokens';
import { formatNumber } from '../../utils/helpers';

interface AdaptiveCardShellProps {
  composed: ComposedChart;
  chart: ChartConfig;
  layout: PlacementTier;
}

export default function AdaptiveCardShell({ composed, chart, layout }: AdaptiveCardShellProps) {
  const { theme } = useTheme();

  const typeLabel = chart.type === 'bar' ? 'Bar Chart'
    : chart.type === 'line' ? 'Line Chart'
    : 'Pie Chart';
  const accent = theme.chartStyle.chartAccents[chart.type];

  // Map placement to surface component
  let SurfaceComponent: typeof PrimarySurface;
  if (layout === 'hero' || layout === 'spotlight') {
    SurfaceComponent = HeroSurface as typeof PrimarySurface;
  } else if (layout === 'primary' || layout === 'featured') {
    SurfaceComponent = PrimarySurface;
  } else {
    SurfaceComponent = SecondarySurface as typeof PrimarySurface;
  }

  // Determine typography scale for the card header
  const titleStyle = getTextStyle((layout === 'hero' || layout === 'spotlight') ? 'heading' : 'subheading');
  const metaStyle = getTextStyle('micro');

  // Compute a key KPI metric for the Hero Centerpiece
  const summaryMetric = (() => {
    if (!chart.data || chart.data.length === 0) return null;
    const values = chart.data.map(d => d.value);
    const sum = values.reduce((acc, curr) => acc + curr, 0);
    const avg = sum / values.length;
    const max = Math.max(...values);
    
    const isPercentage = chart.title.toLowerCase().includes('percent') || chart.title.toLowerCase().includes('rate');
    
    if (chart.type === 'pie') {
      return {
        label: 'Max Segment',
        value: `${formatNumber(max)}%`,
      };
    }
    
    if (chart.title.toLowerCase().includes('revenue') || chart.title.toLowerCase().includes('sales') || chart.title.toLowerCase().includes('price')) {
      return {
        label: 'Total Cumulative Revenue',
        value: `$${formatNumber(sum)}`,
      };
    }
    
    return {
      label: 'Run Rate Average',
      value: isPercentage ? `${formatNumber(avg)}%` : formatNumber(Math.round(avg)),
    };
  })();

  return (
    <SurfaceComponent
      glowColor={accent}
      isHoverable={true}
      className="flex flex-col h-full w-full"
      style={{
        borderColor: (layout === 'hero' || layout === 'spotlight') ? theme.colors.accentPrimary : theme.colors.border,
      }}
    >
      {/* Header section */}
      <div className="mb-8 relative z-10 flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1 min-w-[200px]">
          <p
            style={{
              ...metaStyle,
              color: theme.colors.textMuted,
            }}
          >
            {typeLabel}
          </p>
          <h2
            className="mt-2"
            style={{
              ...titleStyle,
              color: theme.colors.textPrimary,
              fontWeight: 600,
            }}
          >
            {chart.title}
          </h2>

          {/* Large KPI Highlight on Hero/Spotlight/Featured widgets */}
          {(layout === 'hero' || layout === 'spotlight' || layout === 'featured') && summaryMetric && (
            <div className="mt-4 flex items-baseline gap-2.5">
              <span
                style={{
                  fontFamily: themeTokens.typography.fonts.mono,
                  fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
                  fontWeight: 700,
                  color: theme.colors.textPrimary,
                  letterSpacing: themeTokens.typography.tracking.tightest,
                  lineHeight: 1,
                }}
              >
                {summaryMetric.value}
              </span>
              <span
                style={{
                  fontFamily: themeTokens.typography.fonts.body,
                  fontSize: '11px',
                  fontWeight: 500,
                  color: theme.colors.textMuted,
                  letterSpacing: themeTokens.typography.tracking.wide,
                  textTransform: 'uppercase',
                }}
              >
                {summaryMetric.label}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mt-1">
          {(layout === 'hero' || layout === 'spotlight' || layout === 'featured') && (
            <span
              className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded"
              style={{
                backgroundColor: (composed.promotedHero || layout === 'featured')
                  ? `${theme.colors.accentSecondary}15`
                  : `${theme.colors.accentPrimary}15`,
                color: (composed.promotedHero || layout === 'featured')
                  ? theme.colors.accentSecondary
                  : theme.colors.accentPrimary,
                fontFamily: themeTokens.typography.fonts.mono,
              }}
            >
              {layout === 'featured' || composed.promotedHero
                ? 'Featured'
                : layout === 'spotlight'
                ? 'Spotlight'
                : 'Executive'}
            </span>
          )}
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: accent }}
          />
        </div>
      </div>

      {/* Chart container */}
      <div className="flex-1 relative z-10 min-h-[260px] w-full">
        <ChartRenderer config={chart} hero={layout === 'hero' || layout === 'spotlight'} />
      </div>

      {/* Rationale and explainability at the bottom of editorial cards */}
      {(layout === 'hero' || layout === 'spotlight' || layout === 'primary' || layout === 'featured') && composed.rationale && composed.rationale.length > 0 && (
        <div 
          className="mt-6 pt-4 border-t text-[11px] leading-relaxed" 
          style={{ 
            borderColor: theme.colors.divider,
            color: theme.colors.textMuted,
            fontFamily: themeTokens.typography.fonts.body 
          }}
        >
          <p>{composed.rationale[0]}</p>
        </div>
      )}
    </SurfaceComponent>
  );
}