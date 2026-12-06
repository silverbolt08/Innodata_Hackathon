import { useTheme } from '../../theme/ThemeProvider';
import { getSemanticDimensions, getSemanticSubDimensions } from '../../semantic/semanticDebug';
import { semanticToTheme } from '../../semantic/semanticToTheme';
import type { SemanticStyleProfile } from '../../semantic/semanticTypes';

/**
 * SemanticDebugCard
 * Explainability panel for AI-generated themes.
 * Shows the full semantic profile as visual dimension bars + sub-dimensions.
 */
export default function SemanticDebugCard({ profile }: { profile: SemanticStyleProfile | null }) {
  const { theme, source } = useTheme();

  if (!profile) {
    return (
      <div
        className="text-center py-8 text-[11px]"
        style={{
          borderRadius: theme.cardStyle.borderRadius,
          border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
          color: theme.colors.textMuted,
          backgroundColor: theme.colors.surface,
          fontFamily: theme.typography.bodyFont,
        }}
      >
        Generate an AI theme to see semantic analysis
      </div>
    );
  }

  const dims = getSemanticDimensions(profile);
  const subDims = getSemanticSubDimensions(profile);
  const { rationale } = semanticToTheme(profile);

  const sourceLabel = source.type === 'semantic'
    ? `AI: "${source.prompt}"`
    : source.type === 'preset'
    ? `Preset: ${source.presetName}`
    : 'Semantic Profile';

  return (
    <div
      className="space-y-4"
      style={{
        borderRadius: theme.cardStyle.borderRadius,
        border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
        padding: theme.spacing.cardPadding,
        backgroundColor: theme.colors.surface,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <p
            className="text-[10px] font-bold uppercase tracking-[0.18em]"
            style={{ color: theme.colors.textMuted, fontFamily: theme.typography.bodyFont }}
          >
            Semantic Analysis
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
            {sourceLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: `${theme.colors.accentPrimary}15`,
              color: theme.colors.accentPrimary,
              border: `1px solid ${theme.colors.accentPrimary}30`,
            }}
          >
            {profile.appearance}
          </span>
          {/* Mood tags */}
          {profile.mood.slice(0, 4).map(m => (
            <span
              key={m}
              className="text-[9px] px-1.5 py-0.5 rounded-full"
              style={{
                backgroundColor: `${theme.colors.accentSecondary}12`,
                color: theme.colors.accentSecondary,
              }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* Main dimension bars */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: theme.colors.textMuted }}>
          Emotional Dimensions
        </p>
        <div className="space-y-1.5">
          {dims.map(dim => (
            <div key={dim.key} className="flex items-center gap-3" title={dim.description}>
              <span
                className="text-[10px] w-28 flex-shrink-0"
                style={{ color: theme.colors.textMuted, fontFamily: theme.typography.bodyFont }}
              >
                {dim.label}
              </span>
              <div
                className="flex-1 rounded-full overflow-hidden"
                style={{ height: '5px', backgroundColor: `${theme.colors.border}` }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${dim.displayValue}%`,
                    backgroundColor:
                      dim.displayValue >= 75 ? theme.colors.accentPrimary :
                      dim.displayValue >= 45 ? `${theme.colors.accentPrimary}99` :
                      `${theme.colors.accentPrimary}44`,
                    transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                  }}
                />
              </div>
              <span
                className="text-[10px] w-8 text-right flex-shrink-0 font-mono font-bold"
                style={{
                  color: dim.displayValue >= 75 ? theme.colors.accentPrimary : theme.colors.textSecondary,
                }}
              >
                {dim.displayValue}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-dimension bars */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: theme.colors.textMuted }}>
          Visual Language
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
          {subDims.map(dim => (
            <div key={dim.key} className="flex items-center gap-2" title={dim.description}>
              <span
                className="text-[10px] flex-1"
                style={{ color: theme.colors.textMuted, fontFamily: theme.typography.bodyFont }}
              >
                {dim.label}
              </span>
              <div
                className="rounded-full overflow-hidden"
                style={{ width: '64px', height: '4px', backgroundColor: `${theme.colors.border}` }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${dim.displayValue}%`,
                    backgroundColor:
                      dim.displayValue >= 70 ? theme.colors.accentSecondary :
                      `${theme.colors.accentSecondary}66`,
                    transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                  }}
                />
              </div>
              <span
                className="text-[10px] w-7 text-right font-mono"
                style={{ color: theme.colors.textMuted }}
              >
                {dim.displayValue}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Typography decision */}
      <div
        className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]"
        style={{ fontFamily: theme.typography.bodyFont }}
      >
        {[
          ['Typography Style', profile.typography.style],
          ['Typography Weight', profile.typography.weight],
          ['Motion Intensity', String(profile.motion.intensity)],
          ['Motion Smoothness', String(profile.motion.smoothness)],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between">
            <span style={{ color: theme.colors.textMuted }}>{k}</span>
            <span style={{ color: theme.colors.accentPrimary, fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Key compiler decisions */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: theme.colors.textMuted }}>
          Compiler Decisions
        </p>
        <div className="space-y-1">
          {[
            ['Colors', rationale.colors],
            ['Palette', rationale.palette],
            ['Spacing', rationale.spacing],
            ['Shadow', rationale.shadow],
          ].map(([key, val]) => (
            <div key={key} className="space-y-0.5">
              <span
                className="text-[9px] font-bold uppercase tracking-wider"
                style={{ color: theme.colors.accentPrimary }}
              >
                {key}
              </span>
              <p className="text-[10px]" style={{ color: theme.colors.textSecondary }}>
                {val}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
