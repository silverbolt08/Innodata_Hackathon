import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { ChartConfig, ThemeTokens } from '../../types';
import { formatNumber } from '../../utils/helpers';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  config: ChartConfig;
  /** When true renders a taller hero-sized chart */
  hero?: boolean;
}

interface TooltipPayload {
  value: number;
  name: string;
  payload: { label: string; value: number };
}

function renderTooltipContent(
  theme: ThemeTokens,
  accent: string,
  { active, payload }: { active?: boolean; payload?: TooltipPayload[] },
) {
  if (!active || !payload?.length) return null;
  const { label, value } = payload[0].payload;
  return (
    <div
      className="border text-sm"
      style={{
        backgroundColor: theme.colors.tooltipBackground,
        borderColor: theme.colors.tooltipBorder,
        borderRadius: theme.cardStyle.borderRadius,
        padding: '0.5rem 0.75rem',
        boxShadow: theme.cardStyle.shadow !== 'none' ? theme.cardStyle.shadow : '0 4px 24px rgba(0,0,0,0.2)',
        backdropFilter: `blur(${theme.chartStyle.tooltipBlur})`,
      }}
    >
      <p className="mb-0.5" style={{ color: theme.colors.textSecondary }}>
        {label}
      </p>
      <p style={{ color: accent, fontWeight: theme.typography.fontWeightHeading }}>
        {formatNumber(value)}
      </p>
    </div>
  );
}

export default function BarChartCard({ config, hero = false }: Props) {
  const { theme } = useTheme();
  const chartData = config.data.map((d) => ({ label: d.label, value: d.value }));
  const height = hero ? 320 : 220;
  const accent = theme.chartStyle.chartAccents.bar;

  return (
    <div
      className="group relative border"
      style={{
        backgroundColor: theme.colors.cardBackground,
        borderColor: theme.colors.border,
        borderWidth: theme.cardStyle.borderWidth,
        borderRadius: theme.cardStyle.borderRadius,
        padding: theme.spacing.cardPadding,
        boxShadow: theme.cardStyle.shadow,
        transition: `all ${theme.motion.transitionSpeed} ease`,
      }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p
            className="font-semibold uppercase"
            style={{
              color: theme.colors.textMuted,
              fontSize: '10px',
              letterSpacing: '0.18em',
              fontFamily: theme.typography.bodyFont,
            }}
          >
            Bar Chart
          </p>
          <h3
            className="mt-0.5"
            style={{
              fontFamily: theme.typography.headingFont,
              color: theme.colors.textPrimary,
              fontSize: theme.typography.titleSize,
              fontWeight: theme.typography.fontWeightHeading,
            }}
          >
            {config.title}
          </h3>
        </div>
        {/* Decorative accent dot */}
        <span
          className="h-2 w-2 rounded-full opacity-80 group-hover:opacity-100"
          style={{
            backgroundColor: accent,
            transition: `opacity ${theme.motion.transitionSpeed} ease`,
          }}
        />
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke={theme.colors.grid} strokeOpacity={theme.chartStyle.gridOpacity} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: theme.colors.textSecondary,
              fontSize: theme.typography.captionSize,
              fontFamily: theme.typography.bodyFont,
            }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={formatNumber}
            tick={{
              fill: theme.colors.textSecondary,
              fontSize: theme.typography.captionSize,
              fontFamily: theme.typography.bodyFont,
            }}
            width={40}
          />
          <Tooltip
            content={(props) => renderTooltipContent(theme, accent, props as unknown as { active?: boolean; payload?: TooltipPayload[] })}
            cursor={{ fill: theme.colors.grid }}
          />
          <Bar dataKey="value" radius={[theme.chartStyle.barRadius, theme.chartStyle.barRadius, 0, 0]}>
            {chartData.map((_, i) => (
              <Cell
                key={i}
                fill={theme.colors.chartPalette[i % theme.colors.chartPalette.length]}
                fillOpacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
