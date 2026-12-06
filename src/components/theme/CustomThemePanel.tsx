import { useState } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { validateThemeTokens, type ValidationResult } from '../../theme/themeValidator';
import { resolveTheme } from '../../theme/resolveTheme';
import type { PartialThemeTokens } from '../../theme/themeTypes';

const EXAMPLE_JSON = `{
  "colors": {
    "accentPrimary": "#ff6600",
    "accentSecondary": "#9933ff",
    "chartPalette": ["#ff6600", "#9933ff", "#33ccff", "#ff3366"]
  },
  "cardStyle": {
    "borderRadius": "0.5rem",
    "shadow": "0 4px 20px rgba(0,0,0,0.3)"
  },
  "meta": {
    "themeName": "My Custom Theme",
    "mood": ["dark", "custom"],
    "appearance": "dark"
  }
}`;

type ParseResult =
  | { success: true; tokens: PartialThemeTokens }
  | { success: false; error: string };

function tryParseJson(raw: string): ParseResult {
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { success: false, error: 'Input must be a JSON object (not an array or primitive).' };
    }
    return { success: true, tokens: parsed as PartialThemeTokens };
  } catch (e) {
    return { success: false, error: `JSON parse error: ${(e as Error).message}` };
  }
}

/**
 * CustomThemePanel
 * Developer panel for pasting PartialThemeTokens JSON and applying it live.
 * Shows validation results, resolved token count, and allows reverting.
 */
export default function CustomThemePanel() {
  const { theme, setCustomTheme, setMode } = useTheme();
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [lastApplied, setLastApplied] = useState(false);

  const handleApply = () => {
    setParseError(null);
    setValidation(null);
    setLastApplied(false);

    const result = tryParseJson(value.trim());
    if (!result.success) {
      setParseError(result.error);
      return;
    }

    // Validate the resolved output (not the partial input)
    const resolved = resolveTheme(result.tokens);
    const validationResult = validateThemeTokens(resolved);
    setValidation(validationResult);

    // Apply even if there are warnings — the resolver guarantees safety
    setCustomTheme(result.tokens);
    setLastApplied(true);
  };

  const handleReset = () => {
    setMode('dark');
    setValidation(null);
    setParseError(null);
    setLastApplied(false);
  };

  const handleLoadExample = () => {
    setValue(EXAMPLE_JSON);
    setParseError(null);
    setValidation(null);
    setLastApplied(false);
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
        <span className="text-base leading-none">{open ? '✕' : '🎨'}</span>
        {open ? 'Close' : 'Custom Theme'}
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
          {/* Header */}
          <div className="flex items-center justify-between">
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: theme.colors.textSecondary }}
            >
              Custom Theme JSON
            </p>
            <button
              onClick={handleLoadExample}
              className="text-[10px] px-2 py-0.5 cursor-pointer font-semibold uppercase tracking-wider"
              style={{
                borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                backgroundColor: 'transparent',
                color: theme.colors.textMuted,
                transition: `all ${theme.motion.transitionSpeed} ease`,
              }}
            >
              Load Example
            </button>
          </div>

          {/* Description */}
          <p className="text-[11px]" style={{ color: theme.colors.textMuted }}>
            Paste a <code style={{ color: theme.colors.accentPrimary }}>PartialThemeTokens</code> JSON object.
            Missing tokens are filled from the active base theme.
          </p>

          {/* Code editor */}
          <textarea
            value={value}
            onChange={(e) => { setValue(e.target.value); setParseError(null); setLastApplied(false); }}
            placeholder={EXAMPLE_JSON}
            rows={14}
            spellCheck={false}
            className="w-full font-mono text-xs focus:outline-none resize-y"
            style={{
              backgroundColor: theme.colors.cardBackground,
              border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
              borderRadius: theme.cardStyle.borderRadius,
              padding: '0.75rem',
              color: theme.colors.textSecondary,
              transition: `border-color ${theme.motion.transitionSpeed} ease`,
            }}
          />

          {/* Parse error */}
          {parseError && (
            <div
              className="text-xs px-3 py-2"
              style={{
                borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                color: theme.colors.danger,
                backgroundColor: `${theme.colors.danger}15`,
                border: `1px solid ${theme.colors.danger}30`,
              }}
            >
              ✕ {parseError}
            </div>
          )}

          {/* Validation result */}
          {validation && (
            <div
              className="text-[11px] space-y-1.5 px-3 py-2"
              style={{
                borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                backgroundColor: validation.valid
                  ? `${theme.colors.success}10`
                  : `${theme.colors.warning}10`,
                border: `1px solid ${validation.valid
                  ? `${theme.colors.success}30`
                  : `${theme.colors.warning}30`}`,
              }}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: validation.valid ? theme.colors.success : theme.colors.warning }}>
                  {validation.valid ? '✓ Valid' : `⚠ ${validation.warnings.length} warning(s)`}
                </span>
                {lastApplied && (
                  <span
                    className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${theme.colors.success}20`,
                      color: theme.colors.success,
                    }}
                  >
                    Applied
                  </span>
                )}
              </div>
              {validation.warnings.length > 0 && (
                <ul className="space-y-0.5">
                  {validation.warnings.map((w, i) => (
                    <li key={i} style={{ color: theme.colors.warning }}>⚠ {w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleApply}
              disabled={!value.trim()}
              className="px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                borderRadius: theme.cardStyle.borderRadius,
                backgroundColor: theme.colors.accentPrimary,
                color: theme.colors.background,
                transition: `all ${theme.motion.transitionSpeed} ease`,
                fontFamily: theme.typography.bodyFont,
              }}
            >
              Apply Theme →
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 text-xs font-semibold cursor-pointer"
              style={{
                borderRadius: theme.cardStyle.borderRadius,
                border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                backgroundColor: 'transparent',
                color: theme.colors.textSecondary,
                transition: `all ${theme.motion.transitionSpeed} ease`,
                fontFamily: theme.typography.bodyFont,
              }}
            >
              Reset to Default
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
