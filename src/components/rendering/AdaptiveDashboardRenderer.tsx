import type { DashboardPlan } from '../../composer/composerTypes';
import type { ChartConfig } from '../../types';
import { useTheme } from '../../theme/ThemeProvider';
import AdaptiveGrid from './AdaptiveGrid';
import AdaptiveCardShell from './AdaptiveCardShell';

interface AdaptiveDashboardRendererProps {
  plan: DashboardPlan | null;
  charts: ChartConfig[]; // Raw chart configs with data
}

/**
 * AdaptiveDashboardRenderer
 * Replaces the old static Layout engine.
 * Consumes the deterministic DashboardPlan from the Composer and renders
 * an intelligently orchestrated dashboard using semantic and spatial metadata.
 */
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
          Paste JSON below or pick a preset to get started.
        </p>
      </div>
    );
  }

  // If there's no plan yet, we show a loading or fallback state.
  // In our setup, HomePage creates a default plan synchronously if none exists,
  // but just in case, we render a fallback message.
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

  return (
    <div className="flex flex-col">
      <AdaptiveGrid>
        {plan.charts.map((composedChart) => {
          // Find the corresponding raw ChartConfig to pass to the renderer
          const rawChart = charts.find(c => c.id === composedChart.chartId);
          if (!rawChart) return null;

          return (
            <AdaptiveCardShell
              key={composedChart.chartId}
              composed={composedChart}
              chart={rawChart}
            />
          );
        })}
      </AdaptiveGrid>
    </div>
  );
}
