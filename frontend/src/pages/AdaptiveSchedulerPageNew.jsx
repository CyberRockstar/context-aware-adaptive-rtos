import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, } from 'recharts';
import { ArrowRight } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import StatusBadge from '../components/ui/StatusBadge';

export default function AdaptiveSchedulerPageNew() {
  const { simState } = useSimulation();
  const tasks = simState?.tasks || [];
  const transitions = simState?.priority_transitions || [];
  const machine = simState?.machine || {};
  const runningTask = tasks.find((t) => t.state === 'RUNNING');
  const readyQueue = tasks.filter((t) => t.state === 'READY');

  const chartData = tasks.slice(0, 8).map((t) => ({
    name: t.task_id,
    Base: 11 - t.base_priority,
    Dynamic: t.dynamic_priority,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Adaptive Priority Adaptation</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Dynamic priority re-evaluation driven by machine telemetry, urgency, and deadline slack
          </p>
        </div>
        <StatusBadge status={machine.status || 'Normal'} />
      </div>

      {/* Priority Ranking Graph */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
        <h3 className="font-semibold mb-3">Base Priority vs Dynamic Adaptive Score</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Base" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Dynamic" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority Transitions & Explanations */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
        <h3 className="font-semibold mb-3">Priority Transitions</h3>
        <div className="space-y-2">
          {transitions.map((tr) => (
            <div key={tr.tick} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">Tick {tr.tick}: <span className="text-electric-600">{tr.task_id}</span> ({tr.task_name})</p>
                <p className="text-xs text-slate-500 mt-0.5">{tr.reason}</p>
              </div>
              <div className="flex items-center gap-2 font-mono text-sm font-bold text-navy-900 dark:text-white">
                <span className="text-slate-400">{tr.old_priority}</span>
                <ArrowRight className="w-3 h-3 text-electric-500 ml-1 mr-1" />
                <span className="text-electric-600">{tr.new_priority}</span>
                <StatusBadge status={tr.machine_status} />
              </div>
            </div>
          ))}
          {transitions.length === 0 && (
            <p className="text-sm text-slate-400 text-center p-2">Start simulation and trigger machine events to observe priority shifts.</p>
          )}
        </div>
      </div>

      {/* Side-by-side: Normal vs Abnormal Conditions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
        <div>
          <h4 className="font-semibold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Normal Conditions</h4>
          <div className="space-y-3 text-sm">
            <p className="flex justify-between">
              <span>T1 — {runningTask?.task_id === 'T1' && runningTask?.name}</span>
              <span className="text-electric-600 font-mono">{runningTask?.dynamic_priority ?? '-'}</span>
            </p>
            {readyQueue.map((t) => (
              <p key={t.task_id} className="flex justify-between">
                <span>{t.task_id}</span>
                <span className="text-electric-600 font-mono">{t.dynamic_priority}</span>
              </p>
            ))}
            {readyQueue.length === 0 && <p className="text-xs text-slate-400 italic">No tasks ready.</p>}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Current Ranking</h4>
          <div className="space-y-3 text-sm">
            {[...readyQueue].sort((a, b) => b.dynamic_priority - a.dynamic_priority).map((t, i) => (
              <p key={t.task_id} className="flex justify-between">
                <span>{t.task_id}</span>
                <span className={`font-mono font-bold ${i === 0 ? 'text-emerald-600' : 'text-electric-600'}`}>{t.dynamic_priority}</span>
              </p>
            ))}
            {readyQueue.length === 0 && <p className="text-xs text-slate-400 italic">No tasks ready.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
