import React, { useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const COLORS = {
  T1: 'bg-red-500',
  T2: 'bg-orange-500',
  T3: 'bg-blue-600',
  T4: 'bg-emerald-600',
  T5: 'bg-indigo-500',
  IDLE: 'bg-slate-300 dark:bg-slate-700',
};

export default function ExecutionTimelinePage() {
  const { simState } = useSimulation();
  const timeline = simState?.timeline || [];
  const [zoom, setZoom] = useState(28);

  const getColor = (taskId) => {
    const prefix = taskId.split('-')[0];
    return COLORS[prefix] || 'bg-cyan-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Execution Timeline (Gantt Chart)</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Interactive CPU execution intervals, task switching, preemptions, and idle periods
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setZoom((z) => Math.max(14, z - 6))} className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono px-2">Zoom: {zoom}px/tick</span>
          <button onClick={() => setZoom((z) => Math.min(60, z + 6))} className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5 overflow-x-auto">
        {timeline.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">Start or step the simulation to populate the Gantt chart.</p>
        ) : (
          <div className="min-w-[600px] space-y-3">
            <div className="flex items-center gap-1">
              {timeline.map((seg, idx) => {
                const width = Math.max(1, seg.end_tick - seg.start_tick) * zoom;
                return (
                  <div
                    key={idx}
                    style={{ width: `${width}px` }}
                    title={`${seg.task_id} (${seg.task_name}) | Ticks ${seg.start_tick}–${seg.end_tick} | ${seg.state}`}
                    className={`h-12 rounded-md ${getColor(seg.task_id)} text-white flex flex-col items-center justify-center text-[11px] font-mono font-bold shadow-sm shrink-0 relative`}
                  >
                    <span>{seg.task_id}</span>
                    <span className="text-[9px] opacity-80">{seg.start_tick}-{seg.end_tick}</span>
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
