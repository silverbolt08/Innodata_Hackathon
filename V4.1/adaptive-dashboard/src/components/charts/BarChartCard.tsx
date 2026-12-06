import { useState } from 'react';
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
  name: string;
  payload: { label: string; value: number };
}

export default function BarChartCard({ config, hero = false }: Props) {
  const { theme } = useTheme();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chartData = config.data.map((d) => ({ label: d.label, value: d.value }));
  const height = hero ? 340 : 250;
  const accent = theme.chartStyle.chartAccents.bar;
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
        <BarChart 
          data={chartData} 
          barCategoryGap="28%"
          margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
        >
          <defs>
            {chartData.map((_, i) => {
              const color = theme.colors.chartPalette[i % theme.colors.chartPalette.length];
              const gradId = `bar-grad-${config.title.replace(/\s+/g, '-').toLowerCase()}-${i}`;
              return (
                <linearGradient id={gradId} key={i} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={isLight ? 0.85 : 0.95} />
                  <stop offset="100%" stopColor={color} stopOpacity={isLight ? 0.45 : 0.3} />
                </linearGradient>
              );
            })}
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
            cursor={false}
          />
          <Bar 
            dataKey="value" 
            radius={[themeTokens.radius.chartBar, themeTokens.radius.chartBar, 0, 0]}
            onMouseLeave={() => setHoveredIndex(null)}
            isAnimationActive={true}
            animationDuration={1000}
            animationEasing="ease-out"
          >
            {chartData.map((_, i) => {
              const gradId = `bar-grad-${config.title.replace(/\s+/g, '-').toLowerCase()}-${i}`;
              const isHoveredCell = hoveredIndex === i;
              const isDimmed = hoveredIndex !== null && hoveredIndex !== i;
              
              return (
                <Cell
                  key={i}
                  fill={`url(#${gradId})`}
                  fillOpacity={isDimmed ? 0.3 : 1.0}
                  onMouseEnter={() => setHoveredIndex(i)}
                  style={{
                    transition: 'all 250ms cubic-bezier(0.16, 1, 0.3, 1)',
                    cursor: 'pointer',
                    filter: isHoveredCell ? 'brightness(1.15) saturate(1.1)' : 'none',
                  }}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
