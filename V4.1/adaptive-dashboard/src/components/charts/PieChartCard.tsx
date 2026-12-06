import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { ChartConfig } from '../../types';
import { useTheme } from '../../theme/ThemeProvider';
import { themeTokens } from '../../design-system/tokens/themeTokens';
import { getPremiumTooltipStyle } from '../../design-system/effects/effects';

interface Props {
  config: ChartConfig;
  hero?: boolean;
}

interface TooltipPayload {
  name: string;
  value: number;
  payload: { label: string; value: number };
}

export default function PieChartCard({ config, hero = false }: Props) {
  const { theme } = useTheme();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chartData = config.data.map((d) => ({ label: d.label, value: d.value, name: d.label }));
  
  // Sleek premium donut ratio
  const outerRadius = hero ? '88%' : '84%';
  const innerRadius = hero ? '76%' : '72%';
  const height = hero ? 340 : 280;
  const accent = theme.chartStyle.chartAccents.pie;
  const isLight = theme.meta.appearance === 'light';

  // Maximum slice for fallback state
  const maxSegment = chartData.reduce(
    (max, item) => (item.value > max.value ? item : max),
    chartData[0]
  );

  // Active segment coordinates with hover states
  const activeSegment = hoveredIndex !== null ? chartData[hoveredIndex] : maxSegment;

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
          {value}%
        </p>
      </div>
    );
  };

  const renderLegend = ({ payload }: { payload?: readonly { value: string; color?: string }[] }) => {
    if (!payload) return null;
    return (
      <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 max-w-md mx-auto">
        {payload.map((entry, i: number) => {
          const isDimmed = hoveredIndex !== null && hoveredIndex !== i;
          return (
            <li
              key={i}
              className="flex items-center gap-2"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                color: theme.colors.textSecondary,
                fontSize: '11px',
                fontFamily: themeTokens.typography.fonts.body,
                fontWeight: 500,
                cursor: 'pointer',
                opacity: isDimmed ? 0.35 : 1,
                transition: 'opacity 180ms ease',
              }}
            >
              <span
                className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span>{entry.value}</span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div style={{ height, width: '100%' }} className="relative flex flex-col justify-center">
      {/* Center Donut Hole KPI Statistic (Dynamic scale and color shift) */}
      <div 
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" 
        style={{ 
          transform: 'translateY(-22px)' 
        }}
      >
        <span 
          style={{ 
            fontSize: '9px', 
            color: theme.colors.textMuted, 
            fontFamily: themeTokens.typography.fonts.body,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: themeTokens.typography.tracking.widest,
            transition: 'color 200ms ease, opacity 200ms ease',
            opacity: hoveredIndex !== null ? 1.0 : (isLight ? 0.85 : 0.7),
          }}
        >
          {activeSegment.label}
        </span>
        <span 
          style={{ 
            fontSize: hero ? '32px' : '26px', 
            color: hoveredIndex !== null ? theme.colors.accentPrimary : theme.colors.textPrimary, 
            fontFamily: themeTokens.typography.fonts.mono,
            fontWeight: 700,
            letterSpacing: themeTokens.typography.tracking.tightest,
            marginTop: '2px',
            transition: 'color 200ms ease, transform 200ms ease',
            transform: hoveredIndex !== null ? 'scale(1.05)' : 'scale(1)',
            display: 'inline-block',
          }}
        >
          {activeSegment.value}%
        </span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={3}
            stroke={isLight ? theme.colors.cardBackground : 'none'}
            strokeWidth={isLight ? 2 : 0}
            onMouseLeave={() => setHoveredIndex(null)}
            isAnimationActive={true}
            animationDuration={1000}
          >
            {chartData.map((_, i: number) => {
              const isHoveredCell = hoveredIndex === i;
              const isDimmed = hoveredIndex !== null && hoveredIndex !== i;
              return (
                <Cell
                  key={i}
                  fill={theme.colors.chartPalette[i % theme.colors.chartPalette.length]}
                  fillOpacity={isDimmed ? 0.3 : 0.9}
                  onMouseEnter={() => setHoveredIndex(i)}
                  style={{
                    outline: 'none',
                    transition: 'all 250ms cubic-bezier(0.16, 1, 0.3, 1)',
                    cursor: 'pointer',
                    filter: isHoveredCell ? 'brightness(1.12) saturate(1.05)' : 'none',
                  }}
                />
              );
            })}
          </Pie>
          <Tooltip
            content={(props) => renderTooltipContent(props as unknown as { active?: boolean; payload?: TooltipPayload[] })}
          />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <Legend content={(props: any) => renderLegend(props)} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
