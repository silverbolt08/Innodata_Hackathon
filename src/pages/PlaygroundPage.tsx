import { useState, useMemo } from 'react';
import type { ChartConfig } from '../types';
import { defaultDashboardData } from '../data/mockData';
import { ensureChartIds } from '../utils/helpers';
import { useTheme } from '../theme/ThemeProvider';
import { getDensityDebugMeta } from '../utils/densityEngine';
import { composeDashboardPlan, buildComposerInput } from '../composer/dashboardComposer';

import Header from '../components/layout/Header';
import AdaptiveDashboardRenderer from '../components/rendering/AdaptiveDashboardRenderer';
import PresetSelector from '../components/dashboard/PresetSelector';
import JsonInputPanel from '../components/dashboard/JsonInputPanel';
import ThemeSwitcher from '../components/theme/ThemeSwitcher';
import CustomThemePanel from '../components/theme/CustomThemePanel';
import ThemeDebugCard from '../components/theme/ThemeDebugCard';
import SemanticDebugCard from '../components/ai/SemanticDebugCard';
import PriorityPanel from '../components/priority/PriorityPanel';
import PriorityDebugCard from '../components/priority/PriorityDebugCard';

import ComposerDebugPanel from '../components/composer/ComposerDebugPanel';

import type { SemanticStyleProfile } from '../semantic/semanticTypes';
import type { PriorityBatchResult } from '../priority/priorityTypes';
import type { DashboardPlan } from '../composer/composerTypes';

// Import connected AI panel
import AIPromptPanelConnected from '../components/ai/AIPromptPanelConnected';

export default function HomePage() {
  const { theme, source } = useTheme();

  // ── Chart state ─────────────────────────────────────────────────────────────
  const [charts, setCharts] = useState<ChartConfig[]>(() =>
    ensureChartIds(defaultDashboardData)
  );

  // ── Debug panel visibility ───────────────────────────────────────────────────
  const [showThemeDebug, setShowThemeDebug] = useState(false);
  const [showSemanticDebug, setShowSemanticDebug] = useState(false);
  const [showPriorityDebug, setShowPriorityDebug] = useState(false);

  // ── AI Theme state ───────────────────────────────────────────────────────────
  const [lastSemanticProfile, setLastSemanticProfile] = useState<SemanticStyleProfile | null>(null);

  // ── Priority Engine state ────────────────────────────────────────────────────
  const [priorityResult, setPriorityResult] = useState<PriorityBatchResult | null>(null);
  const [priorityDuration, setPriorityDuration] = useState<number>(0);

  // ── Composer state ───────────────────────────────────────────────────────────
  const [composerPlan, setComposerPlan] = useState<DashboardPlan | null>(null);

  // ── Auto-generate default plan if none exists ──────────────────────────────
  const activePlan = useMemo(() => {
    if (composerPlan) return composerPlan;
    // Fallback: density-only or priority-integrated plan
    const densityMetas = charts.map(c => {
      const meta = getDensityDebugMeta(c);
      return { title: c.title, densityScore: meta.densityScore, preferredSpan: meta.preferredSpan };
    });
    return composeDashboardPlan(buildComposerInput(charts, densityMetas, priorityResult ?? undefined));
  }, [charts, composerPlan, priorityResult]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleLoadCharts = (incoming: ChartConfig[]) => {
    const withIds = ensureChartIds(incoming);
    setCharts(withIds);
    // Clear priority scores and composer plan when charts change (stale data)
    setPriorityResult(null);
    setShowPriorityDebug(false);
    setComposerPlan(null);
  };

  const handleSemanticProfileChange = (profile: SemanticStyleProfile) => {
    setLastSemanticProfile(profile);
    setShowSemanticDebug(true);
  };

  const handlePriorityResult = (result: PriorityBatchResult, durationMs: number) => {
    setPriorityResult(result);
    setPriorityDuration(durationMs);
    setShowPriorityDebug(true);
  };

  // Chart titles only — NEVER data passed to the Priority Engine
  const chartTitles = charts.map(c => c.title);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.textPrimary,
        fontFamily: theme.typography.bodyFont,
        transition: `background-color ${theme.motion.transitionSpeed} ease, color ${theme.motion.transitionSpeed} ease`,
      }}
    >
      <Header />

      <main
        className="mx-auto max-w-screen-2xl"
        style={{ padding: `${theme.spacing.pagePadding} ${theme.spacing.pagePadding}` }}
      >
        <div className="flex flex-col" style={{ gap: theme.spacing.sectionGap }}>

          {/* ── Control Panel ──────────────────────────────────────────────── */}
          <section
            style={{
              borderRadius: theme.cardStyle.borderRadius,
              border: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
              padding: theme.spacing.cardPadding,
              backgroundColor: theme.colors.surface,
              boxShadow: theme.cardStyle.shadow,
              transition: `all ${theme.motion.transitionSpeed} ease`,
            }}
          >
            <div className="flex flex-col" style={{ gap: theme.spacing.cardPadding }}>

              {/* Row 1: Visual Theme */}
              <div className="space-y-1.5">
                <SectionLabel theme={theme}>Visual Theme</SectionLabel>
                <ThemeSwitcher />
              </div>

              {/* Row 2: AI Tools */}
              <div className="flex flex-wrap items-start gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <SectionLabel theme={theme}>AI Theme Generator</SectionLabel>
                  <AIPromptPanelConnected onProfile={handleSemanticProfileChange} />
                </div>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <SectionLabel theme={theme}>Priority Engine</SectionLabel>
                  <PriorityPanel
                    chartTitles={chartTitles}
                    onResult={handlePriorityResult}
                  />
                </div>
                <div className="space-y-1.5">
                  <SectionLabel theme={theme}>Manual JSON Override</SectionLabel>
                  <CustomThemePanel />
                </div>
              </div>

              {/* Row 2b: Dashboard Composer */}
              <div className="space-y-1.5">
                <SectionLabel theme={theme}>Dashboard Composer</SectionLabel>
                <ComposerDebugPanel
                  charts={charts}
                  priorityBatch={priorityResult ?? undefined}
                  onPipelineComplete={setComposerPlan}
                />
              </div>

              {/* Row 3: Data Presets + JSON input */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <SectionLabel theme={theme}>Data Presets</SectionLabel>
                  <PresetSelector onSelect={handleLoadCharts} activeCount={charts.length} />
                </div>
                <JsonInputPanel onLoad={handleLoadCharts} />
              </div>

              {/* Row 4: Debug toggles */}
              <div className="flex items-center gap-2 flex-wrap">
                <DebugToggle
                  active={showThemeDebug}
                  onClick={() => setShowThemeDebug(s => !s)}
                  label="Theme Inspector"
                  theme={theme}
                />
                {(source.type === 'semantic' || lastSemanticProfile) && (
                  <DebugToggle
                    active={showSemanticDebug}
                    onClick={() => setShowSemanticDebug(s => !s)}
                    label="Semantic Analysis"
                    theme={theme}
                    accentColor={theme.colors.accentPrimary}
                  />
                )}
                {priorityResult && (
                  <DebugToggle
                    active={showPriorityDebug}
                    onClick={() => setShowPriorityDebug(s => !s)}
                    label={`Priority Rankings · ${priorityResult.topCharts.length} high`}
                    theme={theme}
                    accentColor={theme.colors.accentSecondary}
                  />
                )}
              </div>
            </div>
          </section>

          {/* ── Theme Debug ────────────────────────────────────────────────── */}
          {showThemeDebug && (
            <section><ThemeDebugCard /></section>
          )}

          {/* ── Semantic Debug ─────────────────────────────────────────────── */}
          {showSemanticDebug && lastSemanticProfile && (
            <section>
              <SemanticDebugCard profile={lastSemanticProfile} />
            </section>
          )}

          {/* ── Priority Debug ─────────────────────────────────────────────── */}
          {showPriorityDebug && priorityResult && (
            <section>
              <PriorityDebugCard
                batch={priorityResult}
                durationMs={priorityDuration}
              />
            </section>
          )}

          {/* ── Dashboard Canvas ───────────────────────────────────────────── */}
          <section>
            <AdaptiveDashboardRenderer plan={activePlan} charts={charts} />
          </section>

          {/* ── Footer ────────────────────────────────────────────────────── */}
          <footer
            className="text-center text-[11px] pb-6 pt-2"
            style={{ color: theme.colors.textMuted, fontFamily: theme.typography.bodyFont }}
          >
            {source.type === 'semantic'
              ? `AI-compiled: "${source.prompt}" → ${source.themeName}`
              : `Token-driven rendering · ${theme.meta.themeName} theme`}
            {priorityResult && ` · Priority: "${priorityResult.userIntent.slice(0, 40)}…"`}
            {composerPlan && ` · Composed: ${composerPlan.charts.length} charts`}
            {' · '}Picasso Visual Engine
          </footer>
        </div>
      </main>
    </div>
  );
}

// ─── Utility components ───────────────────────────────────────────────────────

function SectionLabel({
  children, theme,
}: {
  children: React.ReactNode;
  theme: import('../theme/themeTypes').ThemeTokens;
}) {
  return (
    <label
      className="font-bold uppercase"
      style={{
        color: theme.colors.textMuted,
        fontSize: '10px',
        letterSpacing: '0.18em',
        fontFamily: theme.typography.bodyFont,
      }}
    >
      {children}
    </label>
  );
}

function DebugToggle({
  active, onClick, label, theme, accentColor,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  theme: import('../theme/themeTypes').ThemeTokens;
  accentColor?: string;
}) {
  const color = accentColor ?? theme.colors.accentSecondary;
  return (
    <button
      onClick={onClick}
      className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 cursor-pointer"
      style={{
        borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
        border: `${theme.cardStyle.borderWidth} solid ${active ? `${color}40` : theme.colors.border}`,
        backgroundColor: active ? `${color}15` : 'transparent',
        color: active ? color : theme.colors.textMuted,
        transition: `all ${theme.motion.transitionSpeed} ease`,
        fontFamily: theme.typography.bodyFont,
      }}
    >
      {active ? '✕ Hide' : '⚙'} {label}
    </button>
  );
}
