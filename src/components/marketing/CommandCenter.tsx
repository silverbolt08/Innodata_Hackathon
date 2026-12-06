import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Editor from '@monaco-editor/react';
import { useTheme } from '../../theme/ThemeProvider';
import { scenarioCharts } from '../../data/scenarioPlan';
import type { DashboardPlan } from '../../composer/composerTypes';
import type { ChartConfig } from '../../types';

const DEFAULT_JSON = JSON.stringify(scenarioCharts, null, 2);

const INTENT_SUGGESTIONS = [
  'Focus on revenue growth',
  'Prioritize user retention analytics',
  'Executive operational overview',
  'Highlight customer segment trends',
];

const THEME_SUGGESTIONS = [
  'Cyberpunk neon trading terminal',
  'Luxury fintech — dark gold',
  'Military command center UI',
  'Apple-style minimalist dashboard',
];

interface CommandCenterProps {
  onOrchestrationStart: () => void;
  onOrchestrationComplete: (plan: DashboardPlan, charts: ChartConfig[]) => void;
  onOrchestrationError: (msg: string) => void;
  isProcessing: boolean;
}

export default function CommandCenter({
  onOrchestrationStart,
  onOrchestrationComplete,
  onOrchestrationError,
  isProcessing,
}: CommandCenterProps) {
  const { mode, applyPipelineTheme } = useTheme();
  const [jsonValue, setJsonValue] = useState(DEFAULT_JSON);
  const [intent, setIntent] = useState('Focus on revenue growth');
  const [themePrompt, setThemePrompt] = useState('Cyberpunk neon trading terminal');
  const [error, setError] = useState<string | null>(null);

  const handleOrchestrate = useCallback(async () => {
    setError(null);
    let charts: ChartConfig[];
    try {
      const parsed = JSON.parse(jsonValue);
      if (!Array.isArray(parsed)) throw new Error('JSON must be an array of chart configs');
      charts = parsed;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Invalid JSON';
      setError(msg);
      onOrchestrationError(msg);
      return;
    }

    onOrchestrationStart();
    try {
      const { runPicassoPipeline } = await import('../../langchain/pipeline');
      const result = await runPicassoPipeline({ charts, themePrompt, userIntent: intent });
      if (Object.keys(result.themeTokens).length > 0) {
        applyPipelineTheme(result.themeTokens, themePrompt);
      }
      onOrchestrationComplete(result.dashboardPlan, charts);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Pipeline failed';
      setError(msg);
      onOrchestrationError(msg);
    }
  }, [jsonValue, intent, themePrompt, onOrchestrationStart, onOrchestrationComplete, onOrchestrationError, applyPipelineTheme]);

  return (
    <div className="w-full max-w-screen-xl mx-auto px-6">
      {/* Section label */}
      <div className="text-center mb-16">
        <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/20 mb-4">
          Orchestration Command Center
        </p>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white/90 leading-tight">
          Define your intelligence.
        </h2>
        <p className="text-white/40 text-sm mt-3 max-w-md mx-auto">
          Supply raw data, intent, and aesthetics. The engine handles everything else.
        </p>
      </div>

      {/* 3-panel command grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Panel 1: Data Source */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex flex-col"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30">
              01 · Data Source
            </span>
          </div>
          <div className="flex-1 rounded-2xl overflow-hidden border border-white/[0.07] bg-[#09090b] shadow-2xl"
            style={{ minHeight: 280, boxShadow: '0 0 60px -20px rgba(16,185,129,0.15)' }}
          >
            <Editor
              height="280px"
              defaultLanguage="json"
              theme={mode === 'dark' ? 'vs-dark' : 'light'}
              value={jsonValue}
              onChange={v => setJsonValue(v ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 11,
                fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                padding: { top: 16 },
                scrollBeyondLastLine: false,
                overviewRulerLanes: 0,
                scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
                lineNumbers: 'off',
                folding: false,
                renderLineHighlight: 'none',
              }}
            />
          </div>
          <p className="text-[9px] text-white/20 mt-2 ml-1">
            AI reads chart titles only. Data never leaves the density engine.
          </p>
        </motion.div>

        {/* Panel 2 + 3: Prompts */}
        <div className="lg:col-span-7 flex flex-col gap-4">

          {/* Panel 2: Intent */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30">
                02 · Orchestration Intent
              </span>
            </div>
            <div
              className="rounded-2xl border border-white/[0.07] overflow-hidden"
              style={{ boxShadow: '0 0 40px -20px rgba(167,139,250,0.2)' }}
            >
              <textarea
                value={intent}
                onChange={e => setIntent(e.target.value)}
                className="w-full bg-white/[0.02] px-5 py-4 text-sm text-white/80 placeholder:text-white/20 focus:outline-none resize-none font-light"
                style={{ minHeight: 80 }}
                placeholder="Describe the business goal of this dashboard..."
              />
              <div className="flex gap-2 flex-wrap px-4 pb-3">
                {INTENT_SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => setIntent(s)}
                    className="text-[9px] px-2.5 py-1 rounded-full border border-white/[0.08] text-white/30 hover:text-white/60 hover:border-violet-500/40 transition-all cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Panel 3: Aesthetic */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30">
                03 · Aesthetic Generation
              </span>
            </div>
            <div
              className="rounded-2xl border border-white/[0.07] overflow-hidden"
              style={{ boxShadow: '0 0 40px -20px rgba(244,114,182,0.2)' }}
            >
              <input
                type="text"
                value={themePrompt}
                onChange={e => setThemePrompt(e.target.value)}
                className="w-full bg-white/[0.02] px-5 py-4 text-sm text-white/80 placeholder:text-white/20 focus:outline-none font-light"
                placeholder="Describe the visual atmosphere..."
              />
              <div className="flex gap-2 flex-wrap px-4 pb-3">
                {THEME_SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => setThemePrompt(s)}
                    className="text-[9px] px-2.5 py-1 rounded-full border border-white/[0.08] text-white/30 hover:text-white/60 hover:border-pink-500/40 transition-all cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Trigger */}
          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={handleOrchestrate}
              disabled={isProcessing}
              className="relative overflow-hidden px-8 py-3.5 rounded-xl font-semibold text-sm tracking-wide disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: isProcessing
                  ? 'rgba(255,255,255,0.05)'
                  : 'rgba(255,255,255,0.95)',
                color: '#09090b',
                boxShadow: isProcessing ? 'none' : '0 0 40px -10px rgba(255,255,255,0.4)',
              }}
            >
              {isProcessing ? (
                <span className="flex items-center gap-2 text-white/50">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white/60 rounded-full"
                  />
                  Orchestrating...
                </span>
              ) : (
                'Run Intelligence Pipeline'
              )}
            </button>

            <AnimatePresence>
              {error && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-red-400/80 bg-red-400/10 px-3 py-1.5 rounded-lg border border-red-400/20"
                >
                  {error}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
