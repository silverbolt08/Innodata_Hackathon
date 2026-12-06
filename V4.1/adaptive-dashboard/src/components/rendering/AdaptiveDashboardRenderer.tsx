import { motion, AnimatePresence, type Variants } from 'framer-motion';
import type { DashboardPlan } from '../../composer/composerTypes';
import type { ChartConfig } from '../../types';
import { useTheme } from '../../theme/ThemeProvider';
import AdaptiveCardShell from './AdaptiveCardShell';
import { themeTokens } from '../../design-system/tokens/themeTokens';
import { gridSystem } from '../../design-system/layouts/gridSystem';
import { 
  reflowSpring,
  heroCardVariants,
  primaryCardVariants,
  supportingCardVariants,
  secondaryCardVariants
} from '../../design-system/motion/presets';

// ─── Promoted Hero variant ───────────────────────────────────────────────────
// Slightly different from true hero: enters from below with a subtle scale-up
// to create visual distinction as an interlude between primary and supporting.

const promotedHeroVariants: Variants = {
  initial: { opacity: 0, scale: 0.97, y: 40 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 140,
      damping: 20,
      mass: 1.1,
    },
  },
};

interface AdaptiveDashboardRendererProps {
  plan: DashboardPlan | null;
  charts: ChartConfig[];
}

function getGridSpanClass(gridSpan: number): string {
  switch (gridSpan) {
    case 12: return 'col-span-12';
    case 9:  return 'col-span-12 md:col-span-9';
    case 8:  return 'col-span-12 md:col-span-8';
    case 6:  return 'col-span-12 md:col-span-6';
    case 4:  return 'col-span-12 sm:col-span-6 md:col-span-4';
    case 3:  return 'col-span-12 sm:col-span-6 lg:col-span-3';
    default: return 'col-span-12 md:col-span-6';
  }
}

function getRowGroup(rowType: string): string {
  if (rowType === 'hero' || rowType === 'spotlight') {
    return 'Key Analytics Centerpiece';
  } else if (rowType === 'featured') {
    return 'Featured Insight';
  } else if (rowType === 'primary') {
    return 'Primary Analysis';
  } else if (rowType === 'micro' || rowType === 'ambient') {
    return 'Granular Details';
  }
  return 'Supporting Telemetry';
}

export default function AdaptiveDashboardRenderer({ plan, charts }: AdaptiveDashboardRendererProps) {
  const { theme } = useTheme();

  if (charts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-5xl mb-4 opacity-30">◻</div>
        <p className="text-sm" style={{ color: theme.colors.textMuted }}>
          No charts to display.
        </p>
        <p className="text-xs mt-1" style={{ color: theme.colors.textSecondary }}>
          Provide orchestration inputs on the landing page to generate a dashboard.
        </p>
      </div>
    );
  }

  if (!plan || plan.charts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-3xl mb-4 opacity-30 animate-pulse">⬡</div>
        <p className="text-sm" style={{ color: theme.colors.textMuted }}>
          Awaiting Composer orchestration...
        </p>
      </div>
    );
  }

  const chartLookup = new Map(charts.map((chart) => [chart.id, chart]));

  // ── Render Dynamic Row-Based Editorial Layout ─────────────────────────────
  if (plan.rows && plan.rows.length > 0) {
    return (
      <div className="flex flex-col gap-10 w-full">
        {plan.rows.map((row, idx) => {
          if (row.charts.length === 0) return null;

          // Categorize row type for visual section grouping
          const rowGroup = getRowGroup(row.rowType);

          // Only render header if group changes or it's the first row
          const showHeader = idx === 0 || (idx > 0 && rowGroup !== getRowGroup(plan.rows![idx - 1].rowType));

          return (
            <div key={row.rowId} className="flex flex-col gap-4">
              {showHeader && (
                <h3
                  className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mb-1"
                  style={{ fontFamily: themeTokens.typography.fonts.heading }}
                >
                  {rowGroup}
                </h3>
              )}
              <motion.div
                className="grid grid-cols-1 md:grid-cols-12 w-full"
                style={{ gap: theme.spacing.gridGap || themeTokens.spacing.gridGap }}
                variants={{
                  initial: {},
                  animate: {
                    transition: {
                      staggerChildren: 0.08,
                    }
                  }
                }}
                initial="initial"
                animate="animate"
              >
                <AnimatePresence mode="popLayout">
                  {row.charts.map(c => {
                    const rawChart = chartLookup.get(c.chartId);
                    if (!rawChart) return null;

                    // Choose animation variant
                    let variants: Variants;
                    if (c.placement === 'hero' || c.placement === 'spotlight') {
                      variants = c.promotedHero ? promotedHeroVariants : heroCardVariants;
                    } else if (c.placement === 'primary' || c.placement === 'featured') {
                      variants = primaryCardVariants;
                    } else if (c.placement === 'supporting') {
                      variants = supportingCardVariants;
                    } else {
                      variants = secondaryCardVariants;
                    }

                    const spanClass = getGridSpanClass(c.gridSpan);

                    return (
                      <motion.div
                        key={c.chartId}
                        layout={true}
                        layoutId={c.chartId}
                        variants={variants}
                        transition={reflowSpring}
                        className={spanClass}
                      >
                        <AdaptiveCardShell
                          composed={c}
                          chart={rawChart}
                          layout={c.placement}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </div>
          );
        })}
      </div>
    );
  }

  // ── Fallback: Legacy Section-based Rendering ──────────────────────────────
  const trueHeroes = plan.charts.filter(c => c.placement === 'hero' && !c.promotedHero);
  const primaryCharts = plan.charts.filter(c => c.placement === 'primary');
  const promotedHeroes = plan.charts.filter(c => c.placement === 'hero' && c.promotedHero);
  const supportingCharts = plan.charts.filter(c => c.placement === 'supporting');

  const renderSection = (
    title: string,
    composedCharts: typeof plan.charts,
    layoutClass: string,
    variants: Variants
  ) => {
    if (composedCharts.length === 0) return null;

    return (
      <div className={gridSystem.section.className} style={{ gap: gridSystem.section.gap }}>
        <h3
          className="text-xs font-semibold uppercase tracking-widest opacity-40 mb-2"
          style={{ fontFamily: themeTokens.typography.fonts.heading }}
        >
          {title}
        </h3>
        <motion.div
          className={gridSystem.grids.containerClass}
          style={{ gap: themeTokens.spacing.gridGap }}
          variants={{
            initial: {},
            animate: {
              transition: {
                staggerChildren: 0.08,
              }
            }
          }}
          initial="initial"
          animate="animate"
        >
          <AnimatePresence mode="popLayout">
            {composedCharts.map(c => {
              const rawChart = chartLookup.get(c.chartId);
              if (!rawChart) return null;

              return (
                <motion.div
                  key={c.chartId}
                  layout={true}
                  layoutId={c.chartId}
                  variants={variants}
                  transition={reflowSpring}
                  className={layoutClass}
                >
                  <AdaptiveCardShell
                    composed={c}
                    chart={rawChart}
                    layout={c.placement}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-12 w-full">
      {/* 1. TRUE HEROES — the headline centerpiece(s) */}
      {renderSection('Key Orchestration Centerpiece', trueHeroes, gridSystem.grids.hero, heroCardVariants)}

      {/* 2. PRIMARY — balanced 2-column insight grid */}
      {renderSection('Primary Insights', primaryCharts, gridSystem.grids.primary, primaryCardVariants)}

      {/* 3. PROMOTED HERO — cinematic interlude, full-width visual break */}
      {renderSection('Featured Insight', promotedHeroes, gridSystem.grids.hero, promotedHeroVariants)}

      {/* 4. SUPPORTING — compact 3-column data grid */}
      {renderSection('Supporting Metrics', supportingCharts, gridSystem.grids.supporting, supportingCardVariants)}
    </div>
  );
}