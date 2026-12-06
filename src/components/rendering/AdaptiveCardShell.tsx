import { motion } from 'framer-motion';
import { useTheme } from '../../theme/ThemeProvider';
import type { ComposedChart } from '../../composer/composerTypes';
import type { ChartConfig } from '../../types';
import ChartRenderer from '../charts/ChartRenderer';
import {
  getCardElevation,
  getCardPadding,
  getBorderGlow,
  getTypographyScale,
} from './visualHierarchy';
import { getGridSpanClass } from './renderRules';

interface AdaptiveCardShellProps {
  composed: ComposedChart;
  chart: ChartConfig;
}

/**
 * Orchestration-aware container for a single chart.
 * Applies size, typography, padding, elevation, and motion based on
 * the semantic and spatial metadata assigned by the Composer.
 */
export default function AdaptiveCardShell({ composed, chart }: AdaptiveCardShellProps) {
  const { theme } = useTheme();

  // Extract orchestration data
  const { placement, visualWeight, preferredSpan, normalizedDensityScore } = composed;

  // Derive visual styles
  const elevation = getCardElevation(placement, theme);
  const padding = getCardPadding(placement, normalizedDensityScore, theme);
  const borderGlow = getBorderGlow(placement, visualWeight, theme);
  const typography = getTypographyScale(placement);
  const gridClass = getGridSpanClass(preferredSpan);

  // Removed motion variants

  // Hero-specific visual overrides
  const isHero = placement === 'hero';
  const borderColor = isHero ? theme.colors.accentPrimary : theme.colors.border;
  const borderWidth = isHero ? '2px' : theme.cardStyle.borderWidth;
  const bgOpacity = isHero ? 'FA' : 'FF'; // slightly transparent if hero, though typically handled in hex

  return (
    <motion.div
      layout
      layoutId={composed.chartId}
      className={`${gridClass} flex flex-col`}
      style={{
        backgroundColor: `${theme.colors.surface}${bgOpacity}`,
        borderRadius: theme.cardStyle.borderRadius,
        border: `${borderWidth} solid ${borderColor}`,
        boxShadow: `${elevation}, ${borderGlow}`,
        padding: padding,
        position: 'relative',
        overflow: 'hidden',
        // Slight z-index boost for hero to ensure box-shadow covers adjacent borders
        zIndex: isHero ? 10 : 1,
      }}
    >
      {/* Optional gradient overlay for Hero cards */}
      {isHero && (
        <div 
          className="absolute inset-0 pointer-events-none opacity-5"
          style={{
            background: `linear-gradient(135deg, ${theme.colors.accentPrimary} 0%, transparent 100%)`
          }}
        />
      )}

      {/* Header section */}
      <div className="mb-4 relative z-10 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 
            className={typography.title} 
            style={{ 
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.headingFont 
            }}
          >
            {chart.title}
          </h2>
          <p 
            className={typography.meta} 
            style={{ 
              color: theme.colors.textMuted,
              fontFamily: theme.typography.bodyFont 
            }}
          >
            Weight {visualWeight} · Density {normalizedDensityScore} · {placement}
          </p>
        </div>

        {/* Small debug badge showing orchestration info (optional, keeps explainability) */}
        {isHero && (
          <span 
            className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm flex-shrink-0"
            style={{
              backgroundColor: `${theme.colors.accentPrimary}20`,
              color: theme.colors.accentPrimary,
            }}
          >
            Hero
          </span>
        )}
      </div>

      {/* Chart container */}
      <div className="flex-1 relative z-10 min-h-[250px]">
        {/* We pass the 'hero' boolean down to the ChartRenderer if it wants to adjust internal sizing */}
        <ChartRenderer config={chart} hero={isHero} />
      </div>
    </motion.div>
  );
}
