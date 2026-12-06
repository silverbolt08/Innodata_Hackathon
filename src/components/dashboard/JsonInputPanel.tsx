import { useState, type CSSProperties } from 'react';
import type { ChartConfig } from '../../types';
import { parseChartJson } from '../../utils/helpers';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  onLoad: (charts: ChartConfig[]) => void;
}

const PLACEHOLDER = `[
  {
    "type": "bar",
    "title": "Sales Data",
    "data": [
      { "label": "Food", "value": 80 },
      { "label": "Bottle", "value": 45 },
      { "label": "Mouse", "value": 50 },
      { "label": "Keyboard", "value": 97 }
    ]
  },
  {
    "type": "pie",
    "title": "Category Split",
    "data": [
      { "label": "Food", "value": 20 },
      { "label": "Bottle", "value": 40 },
      { "label": "Mouse", "value": 30 },
      { "label": "Keyboard", "value": 10 }
    ]
  }
]`;

export default function JsonInputPanel({ onLoad }: Props) {
  const { theme } = useTheme();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const handleLoad = () => {
    const parsed = parseChartJson(value.trim());
    if (!parsed) {
      setError('Invalid JSON. Ensure it is an array of chart objects with type, title, and data.');
      return;
    }
    setError(null);
    onLoad(parsed);
    setOpen(false);
    setValue('');
  };

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold cursor-pointer"
        style={{
          borderRadius: theme.cardStyle.borderRadius,
          border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
          backgroundColor: theme.colors.cardBackground,
          color: theme.colors.textSecondary,
          transition: `all ${theme.motion.transitionSpeed} ease`,
          fontFamily: theme.typography.bodyFont,
        }}
      >
        <span className="text-base leading-none">{ open ? '✕' : '{ }'}</span>
        {open ? 'Close' : 'Load JSON'}
      </button>

      {open && (
        <div
          className="mt-3 space-y-3"
          style={{
            borderRadius: theme.cardStyle.borderRadius,
            border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
            padding: theme.spacing.cardPadding,
            backgroundColor: theme.colors.surface,
          }}
        >
          <p className="text-xs" style={{ color: theme.colors.textMuted }}>
            Paste a JSON array of chart configs. Supports{' '}
            <code style={{ color: theme.chartStyle.chartAccents.bar }}>"bar"</code>,{' '}
            <code style={{ color: theme.chartStyle.chartAccents.pie }}>"pie"</code>, and{' '}
            <code style={{ color: theme.chartStyle.chartAccents.line }}>"line"</code> types.
          </p>

          <textarea
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(null); }}
            placeholder={PLACEHOLDER}
            rows={10}
            spellCheck={false}
            className="w-full font-mono text-xs focus:outline-none resize-y"
            style={{
              backgroundColor: theme.colors.cardBackground,
              border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
              borderRadius: theme.cardStyle.borderRadius,
              padding: '0.75rem',
              color: theme.colors.textSecondary,
              transition: `border-color ${theme.motion.transitionSpeed} ease`,
              '--placeholder-color': theme.colors.textMuted,
            } as CSSProperties}
          />

          {error && (
            <p
              className="text-xs rounded-lg px-3 py-2"
              style={{
                color: theme.colors.danger,
                backgroundColor: `${theme.colors.danger}1A`,
              }}
            >
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              onClick={handleLoad}
              disabled={!value.trim()}
              className="px-4 py-2 text-xs font-bold cursor-pointer
                         disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                borderRadius: theme.cardStyle.borderRadius,
                backgroundColor: theme.colors.accentPrimary,
                color: theme.colors.background,
                transition: `all ${theme.motion.transitionSpeed} ease`,
                fontFamily: theme.typography.bodyFont,
              }}
            >
              Render Dashboard →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
