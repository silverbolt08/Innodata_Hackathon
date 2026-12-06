import { DATA_PRESETS } from '../../data/mockData';
import type { ChartConfig } from '../../types';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  onSelect: (charts: ChartConfig[]) => void;
  activeCount: number;
}

/**
 * PresetSelector
 * Renders quick-load buttons for the built-in data presets.
 * Highlights the preset whose chart count matches the current dashboard.
 */
export default function PresetSelector({ onSelect, activeCount }: Props) {
  const { theme } = useTheme();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {DATA_PRESETS.map((preset) => {
        const isActive = preset.data.length === activeCount;
        return (
          <button
            key={preset.label}
            onClick={() => onSelect([...preset.data])}
            className="px-3 py-1.5 text-xs font-semibold cursor-pointer"
            style={{
              borderRadius: theme.cardStyle.borderRadius,
              border: `${theme.cardStyle.borderWidth} solid ${
                isActive ? theme.colors.border : theme.colors.border
              }`,
              backgroundColor: isActive ? theme.colors.surfaceSecondary : theme.colors.cardBackground,
              color: isActive ? theme.colors.accentSecondary : theme.colors.textSecondary,
              boxShadow: isActive ? theme.cardStyle.shadow : 'none',
              transition: `all ${theme.motion.transitionSpeed} ease`,
              fontFamily: theme.typography.bodyFont,
            }}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}
