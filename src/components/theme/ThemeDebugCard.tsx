import { useTheme } from '../../theme/ThemeProvider';

/**
 * ThemeDebugCard
 * Dev/inspection panel showing resolved token metadata.
 * Useful for AI debugging — shows exactly what the renderer sees.
 */
export default function ThemeDebugCard() {
  const { theme, source, mode } = useTheme();

  const tokenSections = [
    { label: 'Colors', count: Object.keys(theme.colors).length },
    { label: 'Typography', count: Object.keys(theme.typography).length },
    { label: 'Spacing', count: Object.keys(theme.spacing).length },
    { label: 'Card Style', count: Object.keys(theme.cardStyle).length },
    { label: 'Chart Style', count: Object.keys(theme.chartStyle).length },
    { label: 'Motion', count: Object.keys(theme.motion).length },
    { label: 'Meta', count: Object.keys(theme.meta).length },
  ];
  const totalTokens = tokenSections.reduce((sum, s) => sum + s.count, 0);

  const sourceLabel =
    source.type === 'builtin' ? `Built-in (${source.mode})`
    : source.type === 'preset' ? `Preset: ${source.presetName}`
    : 'Custom JSON';

  return (
    <div
      className="space-y-3"
      style={{
        borderRadius: theme.cardStyle.borderRadius,
        border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
        padding: theme.spacing.cardPadding,
        backgroundColor: theme.colors.surface,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <p
          className="text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: theme.colors.textMuted, fontFamily: theme.typography.bodyFont }}
        >
          Theme Inspector
        </p>
        <span
          className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: `${theme.colors.accentPrimary}1A`,
            color: theme.colors.accentPrimary,
            border: `1px solid ${theme.colors.accentPrimary}33`,
          }}
        >
          {mode}
        </span>
      </div>

      {/* Theme name + source */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span
            className="text-sm"
            style={{
              fontFamily: theme.typography.headingFont,
              fontWeight: theme.typography.fontWeightHeading,
              color: theme.colors.textPrimary,
            }}
          >
            {theme.meta.themeName}
          </span>
        </div>
        <p className="text-[10px]" style={{ color: theme.colors.textMuted }}>
          Source: {sourceLabel} · {totalTokens} resolved tokens
        </p>
      </div>

      {/* Mood tags */}
      <div className="flex flex-wrap gap-1.5">
        {theme.meta.mood.map((tag) => (
          <span
            key={tag}
            className="text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: `${theme.colors.accentSecondary}15`,
              color: theme.colors.accentSecondary,
              border: `1px solid ${theme.colors.accentSecondary}25`,
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Token section breakdown */}
      <div
        className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]"
        style={{ fontFamily: theme.typography.bodyFont }}
      >
        {tokenSections.map((s) => (
          <div key={s.label} className="flex items-center justify-between">
            <span style={{ color: theme.colors.textMuted }}>{s.label}</span>
            <span style={{ color: theme.colors.textSecondary, fontWeight: 600 }}>{s.count}</span>
          </div>
        ))}
      </div>

      {/* Typography preview */}
      <DetailRow label="Heading Font" value={theme.typography.headingFont} theme={theme} />
      <DetailRow label="Body Font" value={theme.typography.bodyFont} theme={theme} />
      <DetailRow label="Border Radius" value={theme.cardStyle.borderRadius} theme={theme} />
      <DetailRow label="Shadow" value={theme.cardStyle.shadow === 'none' ? 'none' : '✓ active'} theme={theme} />
      <DetailRow label="Transition" value={theme.motion.transitionSpeed} theme={theme} />
      <DetailRow label="Hover Scale" value={String(theme.motion.hoverScale)} theme={theme} />

      {/* Chart palette preview */}
      <div className="space-y-1">
        <p className="text-[10px]" style={{ color: theme.colors.textMuted }}>
          Chart Palette
        </p>
        <div className="flex gap-1">
          {theme.colors.chartPalette.map((color, i) => (
            <span
              key={i}
              className="h-4 flex-1 rounded-sm"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Accent preview */}
      <div className="space-y-1">
        <p className="text-[10px]" style={{ color: theme.colors.textMuted }}>
          Chart Accents
        </p>
        <div className="flex gap-2 text-[10px]">
          {(['bar', 'pie', 'line'] as const).map((type) => (
            <div key={type} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: theme.chartStyle.chartAccents[type] }}
              />
              <span style={{ color: theme.colors.textSecondary }}>{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: { colors: { textMuted: string; textSecondary: string }; typography: { bodyFont: string } };
}) {
  return (
    <div
      className="flex items-center justify-between text-[10px]"
      style={{ fontFamily: theme.typography.bodyFont }}
    >
      <span style={{ color: theme.colors.textMuted }}>{label}</span>
      <span
        className="font-mono truncate max-w-[200px]"
        style={{ color: theme.colors.textSecondary }}
      >
        {value}
      </span>
    </div>
  );
}
