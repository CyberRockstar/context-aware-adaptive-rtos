import React, { useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

export default function ExecutionTimelinePageNew() {
  const { simState } = useSimulation();
  const timeline = simState?.timeline || [];
  const [zoom, setZoom] = useState(28);

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Execution Timeline</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Interactive Gantt chart showing task execution intervals, task switching, preemptions, and idle periods
        </p>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => setZoom((z) => Math.max(14, z - 6))} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono transition-colors">
          <ZoomOut className="w-3 h-3" />
        </button>
        <span className="text-xs font-mono px-2">Zoom: {zoom}px/tick</span>
        <button onClick={() => setZoom((z) => Math.min(60, z + 6))} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono transition-colors">
          <ZoomIn className="w-3 h-3" />
        </button>
      </div>

      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card overflow-x-auto">
        {timeline.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">Start or step the simulation to populate the Gantt chart.</p>
        ) : (
          <div className="min-w-[600px] space-y-3">
            <div className="flex items-center gap-1">
              {timeline.map((seg, idx) => {
                const taskId = seg.task_id || 'IDLE';
                const isRunning = seg.state === 'RUNNING';
                const colorClasses = {
                  T1: 'bg-red-500 dark:bg-red-400',
                  T2: 'bg-orange-500 dark:bg-orange-400',
                  T3: 'bg-blue-600 dark:bg-blue-400',
                  T4: 'bg-emerald-600 dark:bg-emerald-400',
                  T5: 'bg-indigo-500 dark:bg-indigo-400',
                  IDLE: 'bg-slate-300 dark:bg-slate-700',
                };
                const color = colorClasses[taskId] || 'bg-cyan-600';

                const width = Math.max(1, seg.end_tick - seg.start_tick) * zoom;

                return (
                  <div
                    key={idx}
                    style={{ width: `${width}px` }}
                    title={`${seg.task_id} (${seg.task_name}) | Ticks ${seg.start_tick}–${seg.end_tick} | ${seg.state}`}
                    className={`h-12 rounded-md ${color} text-white flex flex-col items-center justify-center text-[10px] font-mono font-bold shadow-sm shrink-0 relative`}
                  >
                    <span>{seg.task_id}</span>
                    <span className="text-[8px] opacity-80">{seg.start_tick}-{seg.end_tick}</span>
                    {seg.preempted && (
                      <span className="absolute -top-1.5 -right-1 w-3 h-3 rounded-full bg-amber-400 border border-white" title="Preempted" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
