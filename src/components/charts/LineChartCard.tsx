import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { ChartConfig, ThemeTokens } from '../../types';
import { formatNumber } from '../../utils/helpers';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  config: ChartConfig;
  hero?: boolean;
}

interface TooltipPayload {
  value: number;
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

export default function LineChartCard({ config, hero = false }: Props) {
  const { theme } = useTheme();
  const chartData = config.data.map((d) => ({ label: d.label, value: d.value }));
  const height = hero ? 320 : 220;
  const gradId = `line-grad-${config.title.replace(/\s+/g, '-')}`;
  const accent = theme.chartStyle.chartAccents.line;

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
            Line Chart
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
        <span
          className="h-2 w-2 rounded-full opacity-80 group-hover:opacity-100"
          style={{
            backgroundColor: accent,
            transition: `opacity ${theme.motion.transitionSpeed} ease`,
          }}
        />
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={accent} stopOpacity={0.25} />
              <stop offset="95%" stopColor={accent} stopOpacity={0} />
            </linearGradient>
          </defs>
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
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={accent}
            strokeWidth={theme.chartStyle.lineThickness}
            fill={`url(#${gradId})`}
            dot={{ fill: accent, r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: accent, strokeWidth: 2, stroke: theme.colors.cardBackground }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
