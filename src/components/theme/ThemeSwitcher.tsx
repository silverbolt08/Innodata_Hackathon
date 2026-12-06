import { useTheme } from '../../theme/ThemeProvider';
import { THEME_PRESETS } from '../../theme/presets';

/**
 * ThemeSwitcher
 * Segmented pill selector for built-in themes (Dark/Light),
 * preset themes, and a "Custom" indicator when arbitrary JSON is active.
 */
export default function ThemeSwitcher() {
  const { theme, mode, source, setMode, applyPreset } = useTheme();

  const activeId =
    source.type === 'builtin' ? source.mode
    : source.type === 'preset' ? source.presetId
    : 'custom';

  function pillStyle(isActive: boolean) {
    return {
      borderRadius: `calc(${theme.cardStyle.borderRadius} - 4px)`,
      backgroundColor: isActive ? theme.colors.background : 'transparent',
      color: isActive ? theme.colors.textPrimary : theme.colors.textMuted,
      transition: `all ${theme.motion.transitionSpeed} ease`,
      fontFamily: theme.typography.bodyFont,
    };
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Built-in row */}
      <div
        className="flex items-center gap-1 p-1 flex-wrap"
        style={{
          borderRadius: theme.cardStyle.borderRadius,
          border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
          backgroundColor: theme.colors.cardBackground,
        }}
      >
        {/* Built-in Dark */}
        <button
          onClick={() => setMode('dark')}
          className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
          style={pillStyle(activeId === 'dark')}
        >
          Dark
        </button>

        {/* Built-in Light */}
        <button
          onClick={() => setMode('light')}
          className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
          style={pillStyle(activeId === 'light')}
        >
          Light
        </button>

        {/* Divider */}
        <span
          className="w-px h-4 mx-0.5"
          style={{ backgroundColor: theme.colors.divider }}
        />

        {/* Preset pills */}
        {THEME_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => applyPreset(preset.id, preset.name, preset.tokens)}
            title={preset.description}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
            style={pillStyle(activeId === preset.id)}
          >
            <span
              className="inline-block h-2 w-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: preset.swatch }}
            />
            {preset.name}
          </button>
        ))}

        {/* Custom indicator */}
        {source.type === 'custom' && (
          <>
            <span
              className="w-px h-4 mx-0.5"
              style={{ backgroundColor: theme.colors.divider }}
            />
            <span
              className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
              style={{
                borderRadius: `calc(${theme.cardStyle.borderRadius} - 4px)`,
                backgroundColor: theme.colors.accentPrimary,
                color: theme.colors.background,
              }}
            >
              Custom
            </span>
          </>
        )}
      </div>

      {/* Active theme name */}
      <div
        className="flex items-center gap-2 text-[10px]"
        style={{ fontFamily: theme.typography.bodyFont }}
      >
        <span style={{ color: theme.colors.textMuted }}>Active:</span>
        <span
          style={{
            color: theme.colors.accentPrimary,
            fontWeight: theme.typography.fontWeightHeading,
          }}
        >
          {theme.meta.themeName}
        </span>
        <span style={{ color: theme.colors.textMuted }}>·</span>
        <span style={{ color: theme.colors.textMuted }}>
          {mode}
        </span>
      </div>
    </div>
  );
}
