import { motion } from 'framer-motion';

const NODES = [
  { id: 'intent', label: 'Intent', sub: 'Natural language', color: '#a78bfa' },
  { id: 'priority', label: 'Priority', sub: 'Semantic scoring', color: '#60a5fa' },
  { id: 'density', label: 'Density', sub: 'Spatial pressure', color: '#34d399' },
  { id: 'theme', label: 'Theme', sub: 'Aesthetic tokens', color: '#f472b6' },
  { id: 'composer', label: 'Composer', sub: 'Fusion engine', color: '#fbbf24' },
  { id: 'render', label: 'Render', sub: 'Adaptive output', color: '#10b981' },
];

interface PipelineVisualizationProps {
  /** Which node is currently "active" (receiving the pulse) */
  activeNodeIndex?: number;
  /** Whether the pipeline is processing */
  isProcessing?: boolean;
}

export default function PipelineVisualization({ activeNodeIndex, isProcessing = false }: PipelineVisualizationProps) {
  return (
    <div className="w-full max-w-screen-lg mx-auto px-6 py-16">
      {/* Pipeline label */}
      <p className="text-center text-[10px] uppercase tracking-[0.3em] font-bold text-white/20 mb-12">
        Orchestration Pipeline
      </p>

      {/* Nodes + connectors */}
      <div className="flex items-center justify-between gap-0 relative">
        {NODES.map((node, i) => {
          const isActive = activeNodeIndex === i;
          const isPast = activeNodeIndex !== undefined && i < activeNodeIndex;
          const isIdle = !isProcessing && activeNodeIndex === undefined;

          return (
            <div key={node.id} className="flex items-center flex-1 last:flex-none">
              {/* Node */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <motion.div
                  animate={
                    isActive
                      ? { scale: [1, 1.35, 1], opacity: 1 }
                      : isIdle
                      ? { scale: [1, 1.08, 1], opacity: [0.4, 0.6, 0.4] }
                      : { scale: 1, opacity: isPast ? 0.9 : 0.3 }
                  }
                  transition={
                    isActive
                      ? { duration: 0.4, ease: 'easeOut' }
                      : isIdle
                      ? { repeat: Infinity, duration: 3 + i * 0.4, ease: 'easeInOut' }
                      : { duration: 0.3 }
                  }
                  className="w-10 h-10 rounded-full border flex items-center justify-center"
                  style={{
                    borderColor: isActive || isPast ? node.color : 'rgba(255,255,255,0.1)',
                    backgroundColor: isActive
                      ? `${node.color}25`
                      : isPast
                      ? `${node.color}10`
                      : 'rgba(255,255,255,0.02)',
                    boxShadow: isActive ? `0 0 20px ${node.color}60` : 'none',
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: isActive || isPast ? node.color : 'rgba(255,255,255,0.2)' }}
                  />
                </motion.div>

                <div className="text-center">
                  <p
                    className="text-[11px] font-semibold tracking-wide"
                    style={{ color: isActive || isPast ? node.color : 'rgba(255,255,255,0.3)' }}
                  >
                    {node.label}
                  </p>
                  <p className="text-[9px] text-white/20 mt-0.5 hidden md:block">{node.sub}</p>
                </div>
              </div>

              {/* Connector line */}
              {i < NODES.length - 1 && (
                <div className="flex-1 relative h-px mx-2" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
                  {/* Traveling pulse */}
                  {(isProcessing || isIdle) && (
                    <motion.div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-[2px] rounded-full"
                      style={{ backgroundColor: isActive ? NODES[i].color : 'rgba(255,255,255,0.3)' }}
                      animate={{ left: ['-10%', '110%'] }}
                      transition={{
                        repeat: Infinity,
                        duration: isProcessing ? 0.8 : 3,
                        delay: i * (isProcessing ? 0.15 : 0.5),
                        ease: 'easeInOut',
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { NODES };
