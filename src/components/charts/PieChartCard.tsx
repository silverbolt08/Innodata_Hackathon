import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { ChartConfig, ThemeTokens } from '../../types';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  config: ChartConfig;
  hero?: boolean;
}

interface TooltipPayload {
  name: string;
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
        {value}%
      </p>
    </div>
  );
}

function renderLegend(
  theme: ThemeTokens,
  { payload }: { payload?: readonly { value: string; color?: string }[] },
) {
  if (!payload) return null;
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
      {payload.map((entry, i: number) => (
        <li
          key={i}
          className="flex items-center gap-1.5"
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.captionSize,
            fontFamily: theme.typography.bodyFont,
          }}
        >
          <span
            className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.value}
        </li>
      ))}
    </ul>
  );
}

export default function PieChartCard({ config, hero = false }: Props) {
  const { theme } = useTheme();
  const chartData = config.data.map((d) => ({ label: d.label, value: d.value, name: d.label }));
  const outerRadius = hero ? 130 : 90;
  const innerRadius = hero ? 70 : 48;
  const height = hero ? 320 : 260;
  const accent = theme.chartStyle.chartAccents.pie;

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
      <div className="mb-2 flex items-center justify-between">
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
            Pie Chart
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
            strokeWidth={0}
          >
            {chartData.map((_: unknown, i: number) => (
              <Cell
                key={i}
                fill={theme.colors.chartPalette[i % theme.colors.chartPalette.length]}
                fillOpacity={0.9}
              />
            ))}
          </Pie>
          <Tooltip
            content={(props) => renderTooltipContent(theme, accent, props as unknown as { active?: boolean; payload?: TooltipPayload[] })}
          />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <Legend content={(props: any) => renderLegend(theme, props)} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
