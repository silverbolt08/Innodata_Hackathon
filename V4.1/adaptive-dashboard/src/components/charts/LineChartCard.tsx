import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { ChartConfig } from '../../types';
import { formatNumber } from '../../utils/helpers';
import { useTheme } from '../../theme/ThemeProvider';
import { themeTokens } from '../../design-system/tokens/themeTokens';
import { getPremiumTooltipStyle } from '../../design-system/effects/effects';

interface Props {
  config: ChartConfig;
  hero?: boolean;
}

interface TooltipPayload {
  value: number;
  payload: { label: string; value: number };
}

export default function LineChartCard({ config, hero = false }: Props) {
  const { theme } = useTheme();
  const chartData = config.data.map((d) => ({ label: d.label, value: d.value }));
  const height = hero ? 340 : 250;
  const gradId = `line-grad-${config.title.replace(/\s+/g, '-').toLowerCase()}`;
  const glowId = `glow-${config.title.replace(/\s+/g, '-').toLowerCase()}`;
  const accent = theme.chartStyle.chartAccents.line;
  const isLight = theme.meta.appearance === 'light';

  const renderTooltipContent = ({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) => {
    if (!active || !payload?.length) return null;
    const { label, value } = payload[0].payload;
    const tooltipStyle = getPremiumTooltipStyle(theme, accent);
    
    return (
      <div style={tooltipStyle}>
        <p style={{ color: theme.colors.textSecondary, fontSize: '11px', margin: 0, fontWeight: 500 }}>
          {label}
        </p>
        <p style={{ color: theme.colors.textPrimary, fontSize: '15px', fontWeight: 600, margin: '4px 0 0 0' }}>
          {formatNumber(value)}
        </p>
      </div>
    );
  };

  return (
    <div style={{ height, width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart 
          data={chartData}
          margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
        >
          <defs>
            {/* Volumetric Glow Filter */}
            <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComponentTransfer in="blur" result="boost">
                <feFuncA type="linear" slope="1.8"/>
              </feComponentTransfer>
              <feMerge>
                <feMergeNode in="boost" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Smooth Fill Gradient */}
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={accent} stopOpacity={isLight ? 0.12 : 0.25} />
              <stop offset="95%" stopColor={accent} stopOpacity={0.00} />
            </linearGradient>
          </defs>

          <CartesianGrid 
            vertical={false} 
            stroke={theme.colors.grid} 
            strokeDasharray="5 5"
            strokeOpacity={theme.chartStyle.gridOpacity} 
          />

          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            dy={10}
            tick={{
              fill: theme.colors.textSecondary,
              fontSize: 10,
              fontFamily: themeTokens.typography.fonts.mono,
              fontWeight: 400,
            }}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={formatNumber}
            dx={-8}
            tick={{
              fill: theme.colors.textSecondary,
              fontSize: 10,
              fontFamily: themeTokens.typography.fonts.mono,
              fontWeight: 400,
            }}
            width={50}
          />

          <Tooltip
            content={(props) => renderTooltipContent(props as unknown as { active?: boolean; payload?: TooltipPayload[] })}
          />

          {/* Background Volumetric Glow Trail (Thicker & Filtered) - Suppressed in Light mode */}
          {!isLight && (
            <Area
              type="monotone"
              dataKey="value"
              stroke={accent}
              strokeWidth={theme.chartStyle.lineThickness + 4}
              strokeOpacity={0.4}
              fill="none"
              filter={`url(#${glowId})`}
              activeDot={false}
              dot={false}
              legendType="none"
              isAnimationActive={true}
              animationDuration={1500}
              animationEasing="ease-out"
            />
          )}

          {/* Crisp Foreground Line & Gradient Area */}
          <Area
            type="monotone"
            dataKey="value"
            stroke={accent}
            strokeWidth={theme.chartStyle.lineThickness}
            fill={`url(#${gradId})`}
            dot={{ fill: theme.colors.surface, stroke: accent, strokeWidth: 2, r: 4 }}
            activeDot={{ fill: accent, stroke: theme.colors.surface, strokeWidth: 3, r: 7 }}
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
