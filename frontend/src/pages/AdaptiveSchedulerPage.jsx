import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { ArrowRight } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import StatusBadge from '../components/StatusBadge';

export default function AdaptiveSchedulerPage() {
  const { simState } = useSimulation();
  const tasks = simState?.tasks || [];
  const transitions = simState?.priority_transitions || [];
  const machine = simState?.machine || {};

  const chartData = tasks.slice(0, 8).map((t) => ({
    name: t.task_id,
    Base: 11 - t.base_priority,
    Dynamic: t.dynamic_priority,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Adaptive Priority Adaptation</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Dynamic priority re-evaluation driven by machine telemetry, urgency, and deadline slack
          </p>
        </div>
        <StatusBadge status={machine.status || 'Normal'} />
      </div>

      {/* Priority Ranking Graph */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="font-semibold mb-4">Base Priority vs Dynamic Adaptive Score</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Base" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Dynamic" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority Transitions & Explanations */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="font-semibold mb-4">Recent Priority Transitions</h3>
        <div className="space-y-3">
          {transitions.map((tr, idx) => (
            <div key={idx} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">
                  Tick {tr.tick}: <span className="text-blue-600">{tr.task_id}</span> ({tr.task_name})
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{tr.reason}</p>
              </div>
              <div className="flex items-center gap-2 font-mono text-sm font-bold">
                <span className="text-slate-500">{tr.old_priority}</span>
                <ArrowRight className="w-4 h-4 text-blue-600" />
                <span className="text-blue-600">{tr.new_priority}</span>
                <StatusBadge status={tr.machine_status} />
              </div>
            </div>
          ))}
          {transitions.length === 0 && (
            <p className="text-sm text-slate-400">Trigger a machine event (e.g. High Vibration or Overheating) and run the simulation to observe dynamic priority shifts.</p>
          )}
        </div>
      </div>
    </div>
  );
}
