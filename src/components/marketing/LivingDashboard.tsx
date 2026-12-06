import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import AdaptiveCardShell from '../rendering/AdaptiveCardShell';
import AdaptiveGrid from '../rendering/AdaptiveGrid';
import { ALL_SCENARIOS, SCENARIO_LABELS, scenarioCharts } from '../../data/scenarioPlan';
import type { DashboardPlan } from '../../composer/composerTypes';

const CYCLE_INTERVAL = 6000; // ms between morphs

interface LivingDashboardProps {
  /** Override the auto-cycle with a specific plan (from live orchestration) */
  overridePlan?: DashboardPlan | null;
  /** External charts data to render (from live orchestration) */
  externalCharts?: typeof scenarioCharts;
}

export default function LivingDashboard({ overridePlan, externalCharts }: LivingDashboardProps) {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activePlan = overridePlan ?? ALL_SCENARIOS[scenarioIndex];
  const activeCharts = externalCharts ?? scenarioCharts;
  const activeLabel = overridePlan ? null : SCENARIO_LABELS[scenarioIndex];

  // Auto-cycle scenarios when not overridden
  useEffect(() => {
    if (overridePlan) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setScenarioIndex(i => (i + 1) % ALL_SCENARIOS.length);
    }, CYCLE_INTERVAL);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [overridePlan]);

  return (
    <div className="relative w-full">
      {/* Ambient orchestration glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ opacity: [0.03, 0.07, 0.03], scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
          className="absolute top-1/4 left-1/4 w-1/2 h-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)' }}
        />
      </div>

      {/* Scenario label — whisper UI */}
      <AnimatePresence mode="wait">
        {activeLabel && (
          <motion.div
            key={scenarioIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute top-0 right-0 z-20 flex flex-col items-end gap-1 pointer-events-none"
          >
            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/25">
              Orchestrated for
            </span>
            <span className="text-[11px] font-medium text-white/50">
              "{activeLabel.intent}"
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress indicator dots */}
      {!overridePlan && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 pb-2">
          {ALL_SCENARIOS.map((_, i) => (
            <button
              key={i}
              onClick={() => setScenarioIndex(i)}
              className="w-1 h-1 rounded-full transition-all duration-500 cursor-pointer"
              style={{
                backgroundColor: i === scenarioIndex ? 'rgba(16,185,129,0.8)' : 'rgba(255,255,255,0.15)',
                width: i === scenarioIndex ? '20px' : '4px',
              }}
            />
          ))}
        </div>
      )}

      {/* The living, morphing dashboard */}
      <LayoutGroup id="living-dashboard">
        <AdaptiveGrid>
          {activePlan.charts.map(composedChart => {
            const rawChart = activeCharts.find(c => c.id === composedChart.chartId);
            if (!rawChart) return null;
            return (
              <AdaptiveCardShell
                key={composedChart.chartId}
                composed={composedChart}
                chart={rawChart}
              />
            );
          })}
        </AdaptiveGrid>
      </LayoutGroup>
    </div>
  );
}
