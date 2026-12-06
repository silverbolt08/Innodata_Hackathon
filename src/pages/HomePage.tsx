import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import LivingDashboard from '../components/marketing/LivingDashboard';
import PipelineVisualization from '../components/marketing/PipelineVisualization';
import CommandCenter from '../components/marketing/CommandCenter';

import type { DashboardPlan } from '../composer/composerTypes';
import type { ChartConfig } from '../types';

export default function HomePage() {
  // Orchestration state — lifted here so all scenes can react
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeNodeIndex, setActiveNodeIndex] = useState<number | undefined>(undefined);
  const [orchestratedPlan, setOrchestratedPlan] = useState<DashboardPlan | null>(null);
  const [orchestratedCharts, setOrchestratedCharts] = useState<ChartConfig[] | null>(null);

  const handleStart = useCallback(() => {
    setIsProcessing(true);
    setActiveNodeIndex(0);
    // Simulate node progression
    let idx = 0;
    const tick = () => {
      idx++;
      if (idx <= 5) {
        setActiveNodeIndex(idx);
        setTimeout(tick, 600);
      }
    };
    setTimeout(tick, 600);
  }, []);

  const handleComplete = useCallback((plan: DashboardPlan, charts: ChartConfig[]) => {
    setIsProcessing(false);
    setActiveNodeIndex(undefined);
    setOrchestratedPlan(plan);
    setOrchestratedCharts(charts);
    // Scroll the hero into view to show the morphed dashboard
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleError = useCallback(() => {
    setIsProcessing(false);
    setActiveNodeIndex(undefined);
  }, []);

  return (
    <div className="min-h-screen bg-[#09090b] text-[#ededed] overflow-x-hidden">

      {/* ═══════════════════════════════════════════════════════════════
          NAV — minimal, floating
      ═══════════════════════════════════════════════════════════════ */}
      <header className="fixed top-0 inset-x-0 h-14 z-50 flex items-center px-6 lg:px-10">
        <div className="flex items-center gap-2.5">
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="w-5 h-5 rounded-sm bg-emerald-500 flex items-center justify-center text-[#09090b] font-bold text-[10px]"
          >
            P
          </motion.div>
          <span className="text-sm font-semibold tracking-tight text-white/80">Picasso</span>
        </div>
        <div className="ml-auto flex items-center gap-6">
          <Link to="/factory" className="text-sm font-medium text-emerald-300 hover:text-white">
            Visual Task Factory
          </Link>
          <Link
            to="/playground"
            className="text-[11px] font-medium text-white/30 hover:text-emerald-400 transition-colors tracking-wide"
          >
            Playground ↗
          </Link>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════
          SCENE 1 — THE LIVING DASHBOARD (Fullscreen Hero)
          No headline. No subtitle. Just the product, already alive.
      ═══════════════════════════════════════════════════════════════ */}
      <section className="min-h-screen relative flex flex-col justify-center pt-14">
        {/* Dot grid background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Deep radial vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 50%, transparent 40%, #09090b 100%)',
          }}
        />

        {/* Headline — arrives late, whisper-soft */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1.5 }}
          className="relative z-10 text-center mb-12 px-6"
        >
          <h1 className="text-4xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.1] text-white/90">
            Dashboard intelligence,<br />
            <span className="text-white/40">orchestrated.</span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2, duration: 1 }}
            className="text-white/35 text-sm mt-4 font-light tracking-wide"
          >
            Watch the layout adapt as semantic intent changes below.
          </motion.p>
        </motion.div>

        {/* The living dashboard — takes center stage */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-screen-xl mx-auto px-6"
        >
          <LivingDashboard
            overridePlan={orchestratedPlan}
            externalCharts={orchestratedCharts ?? undefined}
          />
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 1 }}
          className="relative z-10 flex justify-center mt-16 pb-8"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="flex flex-col items-center gap-2 text-white/20 cursor-pointer"
            onClick={() => window.scrollBy({ top: window.innerHeight, behavior: 'smooth' })}
          >
            <span className="text-[9px] uppercase tracking-[0.3em]">See how it works</span>
            <span className="text-base">↓</span>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SCENE 2 — PIPELINE VISUALIZATION
          The orchestration graph that powers the dashboard above.
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24 border-t border-white/[0.04] relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 80% at 50% 50%, rgba(16,185,129,0.03) 0%, transparent 70%)',
          }}
        />

        {/* Status indicator during processing */}
        <AnimatePresence>
          {isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-6 inset-x-0 flex justify-center"
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] font-semibold tracking-widest uppercase text-emerald-400">
                  LangChain Pipeline Running
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <PipelineVisualization
          activeNodeIndex={activeNodeIndex}
          isProcessing={isProcessing}
        />

        {/* Explanatory whisper */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="text-center text-[11px] text-white/20 max-w-sm mx-auto px-6 leading-relaxed"
        >
          Three engines execute in parallel. One deterministic composer fuses the results. Zero layout hallucinations.
        </motion.p>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SCENE 3 — COMMAND CENTER
          The interactive interface. Appears only after the visual story.
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24 border-t border-white/[0.04] relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 50% 60% at 30% 50%, rgba(167,139,250,0.04) 0%, transparent 60%)',
          }}
        />
        <CommandCenter
          onOrchestrationStart={handleStart}
          onOrchestrationComplete={handleComplete}
          onOrchestrationError={handleError}
          isProcessing={isProcessing}
        />
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SCENE 4 — THE WHISPER
          Minimal. Elegant. Final.
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-40 border-t border-white/[0.04] flex flex-col items-center justify-center text-center px-6">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-2xl md:text-3xl font-light tracking-tight text-white/50 max-w-lg leading-relaxed"
        >
          Adaptive intelligence<br />for information architecture.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-12"
        >
          <Link
            to="/playground"
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/30 hover:text-emerald-400 transition-colors"
          >
            Open Orchestration Playground →
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-8 text-center">
        <p className="text-[10px] text-white/15 tracking-wide">
          Picasso Visual Engine · AI-native dashboard orchestration
        </p>
      </footer>
    </div>
  );
}
