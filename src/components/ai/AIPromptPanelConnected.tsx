import { useState } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { extractSemanticProfile } from '../../ai/semanticExtractor';
import { semanticToTheme } from '../../semantic/semanticToTheme';
import type { SemanticStyleProfile } from '../../semantic/semanticTypes';
import type { SemanticCompilationResult } from '../../semantic/semanticTypes';

const EXAMPLE_PROMPTS = [
  'Cyberpunk trading terminal with neon accents',
  'Luxury fintech wealth management dashboard',
  'Military command center tactical display',
  'Apple keynote clean minimal presentation',
  'Playful colorful startup analytics',
  'Retro 80s arcade game UI',
];

type PipelineStage = 'idle' | 'extracting' | 'compiling' | 'applying' | 'done' | 'error';

interface PipelineState {
  stage: PipelineStage;
  prompt: string;
  semanticProfile: SemanticStyleProfile | null;
  compilationResult: SemanticCompilationResult | null;
  rawLLMOutput: string;
  validationWarnings: string[];
  error: string | null;
  wasNormalized: boolean;
}

const INITIAL_STATE: PipelineState = {
  stage: 'idle',
  prompt: '',
  semanticProfile: null,
  compilationResult: null,
  rawLLMOutput: '',
  validationWarnings: [],
  error: null,
  wasNormalized: false,
};

type ExpandedSection = 'semantic' | 'tokens' | 'rationale' | null;

/**
 * AIPromptPanelConnected
 * Like AIPromptPanel but accepts an onProfile callback for
 * lifting the semantic profile to a parent (e.g. HomePage → SemanticDebugCard).
 */
export default function AIPromptPanelConnected({
  onProfile,
}: {
  onProfile?: (profile: SemanticStyleProfile) => void;
}) {
  const { theme, applySemanticTheme, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<PipelineState>(INITIAL_STATE);
  const [expanded, setExpanded] = useState<ExpandedSection>(null);

  const toggleExpanded = (section: ExpandedSection) => {
    setExpanded(e => e === section ? null : section);
  };

  const handleGenerate = async () => {
    if (!state.prompt.trim()) return;

    setState(s => ({ ...s, stage: 'extracting', error: null, semanticProfile: null, compilationResult: null }));

    const extraction = await extractSemanticProfile(state.prompt);

    if (extraction.error) {
      setState(s => ({
        ...s,
        stage: 'error',
        error: extraction.error ?? null,
        rawLLMOutput: extraction.rawLLMOutput,
      }));
      return;
    }

    setState(s => ({
      ...s,
      stage: 'compiling',
      semanticProfile: extraction.profile,
      rawLLMOutput: extraction.rawLLMOutput,
      validationWarnings: extraction.validationWarnings,
      wasNormalized: extraction.wasNormalized,
    }));

    await new Promise(r => setTimeout(r, 200));
    const compiled = semanticToTheme(extraction.profile);

    setState(s => ({ ...s, stage: 'applying', compilationResult: compiled }));

    await new Promise(r => setTimeout(r, 200));
    applySemanticTheme(extraction.profile, state.prompt);
    onProfile?.(extraction.profile);

    setState(s => ({ ...s, stage: 'done' }));
    setExpanded('semantic');
  };

  const handleReset = () => {
    setMode('dark');
    setState(INITIAL_STATE);
    setExpanded(null);
  };

  const stageLabel: Record<PipelineStage, string> = {
    idle: 'Ready',
    extracting: '⟳ Extracting semantic intent...',
    compiling: '⟳ Compiling visual tokens...',
    applying: '⟳ Applying theme...',
    done: '✓ Done',
    error: '✕ Error',
  };

  const isLoading = ['extracting', 'compiling', 'applying'].includes(state.stage);

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold cursor-pointer"
        style={{
          borderRadius: theme.cardStyle.borderRadius,
          border: `${theme.cardStyle.borderWidth} solid ${open
            ? `${theme.colors.accentPrimary}50`
            : theme.colors.border}`,
          backgroundColor: open ? `${theme.colors.accentPrimary}12` : theme.colors.cardBackground,
          color: open ? theme.colors.accentPrimary : theme.colors.textSecondary,
          transition: `all ${theme.motion.transitionSpeed} ease`,
          fontFamily: theme.typography.bodyFont,
        }}
      >
        <span className="text-base leading-none">✦</span>
        AI Theme
        {state.stage === 'done' && (
          <span
            className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ml-1"
            style={{ backgroundColor: `${theme.colors.success}20`, color: theme.colors.success }}
          >
            Active
          </span>
        )}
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
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textSecondary }}>
              AI Visual Generator
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: theme.colors.textMuted }}>
              Describe an aesthetic → Gemini extracts semantics → Compiler generates theme
            </p>
          </div>

          {/* Pipeline indicator */}
          <div
            className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider flex-wrap"
            style={{ color: theme.colors.textMuted }}
          >
            {['Prompt', '→', 'Gemini', '→', 'Semantics', '→', 'Compiler', '→', 'Dashboard'].map((s, i) => (
              <span
                key={i}
                style={{
                  color: s === '→' ? theme.colors.divider :
                    (state.stage === 'extracting' && s === 'Gemini') ? theme.colors.accentPrimary :
                    (state.stage === 'compiling' && s === 'Compiler') ? theme.colors.accentPrimary :
                    (state.stage === 'applying' && s === 'Dashboard') ? theme.colors.accentPrimary :
                    (state.stage === 'done') ? theme.colors.success :
                    theme.colors.textMuted,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* Prompt input */}
          <div className="space-y-2">
            <textarea
              value={state.prompt}
              onChange={e => setState(s => ({ ...s, prompt: e.target.value, stage: 'idle' }))}
              placeholder="Describe an aesthetic… e.g. 'luxury fintech dashboard with gold and glass'"
              rows={2}
              className="w-full text-xs focus:outline-none resize-none"
              style={{
                backgroundColor: theme.colors.cardBackground,
                border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                borderRadius: theme.cardStyle.borderRadius,
                padding: '0.625rem 0.75rem',
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.bodyFont,
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map(p => (
                <button
                  key={p}
                  onClick={() => setState(s => ({ ...s, prompt: p, stage: 'idle' }))}
                  className="text-[10px] px-2 py-0.5 cursor-pointer"
                  style={{
                    borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                    border: `1px solid ${theme.colors.border}`,
                    backgroundColor: 'transparent',
                    color: theme.colors.textMuted,
                    fontFamily: theme.typography.bodyFont,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Stage status */}
          {state.stage !== 'idle' && (
            <div className="flex items-center gap-2">
              {isLoading && (
                <span
                  className="inline-block h-3 w-3 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                />
              )}
              <span
                className="text-[11px]"
                style={{
                  color: state.stage === 'error' ? theme.colors.danger :
                    state.stage === 'done' ? theme.colors.success :
                    theme.colors.accentPrimary,
                  fontFamily: theme.typography.bodyFont,
                }}
              >
                {stageLabel[state.stage]}
              </span>
              {state.wasNormalized && state.stage === 'done' && (
                <span
                  className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: `${theme.colors.warning}20`, color: theme.colors.warning }}
                >
                  {state.validationWarnings.length} normalized
                </span>
              )}
            </div>
          )}

          {/* Error */}
          {state.stage === 'error' && state.error && (
            <div
              className="text-xs px-3 py-2"
              style={{
                borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
                color: theme.colors.danger,
                backgroundColor: `${theme.colors.danger}12`,
                border: `1px solid ${theme.colors.danger}25`,
              }}
            >
              {state.error}
            </div>
          )}

          {/* Expandable: Semantic Profile */}
          {state.semanticProfile && (
            <ExpandableSection
              label="Semantic Profile"
              badge="LLM → Structured Intent"
              expanded={expanded === 'semantic'}
              onToggle={() => toggleExpanded('semantic')}
              theme={theme}
            >
              <ProfileBars profile={state.semanticProfile} theme={theme} />
            </ExpandableSection>
          )}

          {/* Expandable: Rationale */}
          {state.compilationResult && (
            <ExpandableSection
              label="Compiler Rationale"
              badge="Deterministic Decisions"
              expanded={expanded === 'rationale'}
              onToggle={() => toggleExpanded('rationale')}
              theme={theme}
            >
              <div className="space-y-1.5">
                {(Object.entries(state.compilationResult.rationale) as [string, string][]).map(([k, v]) => (
                  <div key={k} className="space-y-0.5">
                    <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.colors.accentPrimary }}>{k}</span>
                    <p className="text-[10px]" style={{ color: theme.colors.textSecondary }}>{v}</p>
                  </div>
                ))}
              </div>
            </ExpandableSection>
          )}

          {/* Expandable: Raw tokens */}
          {state.compilationResult && (
            <ExpandableSection
              label="Generated Tokens"
              badge="PartialThemeTokens"
              expanded={expanded === 'tokens'}
              onToggle={() => toggleExpanded('tokens')}
              theme={theme}
            >
              <pre
                className="text-[10px] overflow-x-auto"
                style={{ color: theme.colors.textSecondary, fontFamily: 'monospace', maxHeight: '180px', overflowY: 'auto' }}
              >
                {JSON.stringify(state.compilationResult.tokens, null, 2)}
              </pre>
            </ExpandableSection>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerate}
              disabled={!state.prompt.trim() || isLoading}
              className="px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                borderRadius: theme.cardStyle.borderRadius,
                backgroundColor: theme.colors.accentPrimary,
                color: theme.colors.background,
                transition: `all ${theme.motion.transitionSpeed} ease`,
                fontFamily: theme.typography.bodyFont,
              }}
            >
              {isLoading ? 'Generating...' : '✦ Generate Theme'}
            </button>
            {state.stage !== 'idle' && (
              <button
                onClick={handleReset}
                className="px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{
                  borderRadius: theme.cardStyle.borderRadius,
                  border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
                  backgroundColor: 'transparent',
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.bodyFont,
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function ExpandableSection({
  label, badge, expanded, onToggle, children, theme,
}: {
  label: string; badge: string; expanded: boolean;
  onToggle: () => void; children: React.ReactNode;
  theme: import('../../theme/themeTypes').ThemeTokens;
}) {
  return (
    <div style={{ borderRadius: `calc(${theme.cardStyle.borderRadius} / 1.5)`, border: `1px solid ${theme.colors.border}`, overflow: 'hidden' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 text-left cursor-pointer"
        style={{ backgroundColor: theme.colors.cardBackground, fontFamily: theme.typography.bodyFont }}
      >
        <span className="text-[11px] font-semibold" style={{ color: theme.colors.textSecondary }}>{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: `${theme.colors.accentPrimary}15`, color: theme.colors.accentPrimary }}>
            {badge}
          </span>
          <span style={{ color: theme.colors.textMuted }}>{expanded ? '▲' : '▼'}</span>
        </div>
      </button>
      {expanded && (
        <div className="px-3 py-2.5" style={{ backgroundColor: theme.colors.surface }}>
          {children}
        </div>
      )}
    </div>
  );
}

function ProfileBars({ profile, theme }: {
  profile: SemanticStyleProfile;
  theme: import('../../theme/themeTypes').ThemeTokens;
}) {
  const dims = [
    ['Energy', profile.energy], ['Softness', profile.softness], ['Futurism', profile.futurism],
    ['Luxury', profile.luxury], ['Playfulness', profile.playfulness], ['Minimalism', profile.minimalism],
    ['Expressiveness', profile.expressiveness], ['Professionalism', profile.professionalism], ['Density', profile.density],
  ] as [string, number][];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
          style={{ backgroundColor: `${theme.colors.accentSecondary}20`, color: theme.colors.accentSecondary }}>
          {profile.appearance}
        </span>
        {profile.mood.slice(0, 5).map(m => (
          <span key={m} className="text-[9px] px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: `${theme.colors.accentPrimary}12`, color: theme.colors.accentPrimary }}>
            {m}
          </span>
        ))}
      </div>
      {dims.map(([label, value]) => (
        <div key={label} className="flex items-center gap-2">
          <span className="text-[10px] w-24 flex-shrink-0" style={{ color: theme.colors.textMuted }}>{label}</span>
          <div className="flex-1 rounded-full overflow-hidden" style={{ height: '4px', backgroundColor: `${theme.colors.border}` }}>
            <div className="h-full rounded-full"
              style={{
                width: `${value}%`,
                backgroundColor: value > 70 ? theme.colors.accentPrimary : value > 40 ? `${theme.colors.accentPrimary}99` : `${theme.colors.accentPrimary}44`,
                transition: 'width 0.5s ease',
              }} />
          </div>
          <span className="text-[10px] w-7 text-right font-mono flex-shrink-0" style={{ color: theme.colors.textSecondary }}>{value}</span>
        </div>
      ))}
    </div>
  );
}
