import React from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import { Cpu, Activity, RefreshCw, Zap } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

export default function CpuMonitoringPageNew() {
  const { simState } = useSimulation();
  const cpu = simState?.cpu || {};
  const tasks = simState?.tasks || [];

  const pieData = [
    { name: 'Busy', value: cpu.busy_ticks || 0 },
    { name: 'Idle', value: cpu.idle_ticks || 0 },
  ];

  const taskDist = tasks.slice(0, 6).map((t) => ({
    name: t.task_id,
    executed: Math.max(0, t.execution_time - t.remaining_time),
  }));

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">CPU Monitoring</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Real-time CPU utilization, context switches, and execution distribution</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-4 h-4 text-electric-600" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">CPU Utilization</h3>
          </div>
          <p className="text-2xl font-bold text-navy-900 dark:text-white font-mono">{cpu.utilization ?? 0}%</p>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Busy / Idle Ticks</h3>
          </div>
          <p className="text-2xl font-mono text-navy-900 dark:text-white">{cpu.busy_ticks ?? 0} / {cpu.idle_ticks ?? 0}</p>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <RefreshCw className="w-4 h-4 text-amber-600" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Context Switches</h3>
          </div>
          <p className="text-2xl font-bold text-amber-600 font-mono dark:text-amber-400">{cpu.context_switches ?? 0}</p>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-red-600" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Preemptions</h3>
          </div>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 font-mono">{cpu.preemptions ?? 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
          <h3 className="font-semibold mb-4">CPU Utilization Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cpu.utilization_history || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="tick" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="utilization" stroke="#2563eb" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
          <h3 className="font-semibold mb-4">Busy vs Idle</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label>
                  <Cell fill="#2563eb" />
                  <Cell fill="#cbd5e1" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
        <h3 className="font-semibold mb-3">Task Execution Progress (Ticks Executed)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {taskDist.map((item) => (
            <div key={item.name} className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 text-center">
              <p className="font-mono font-bold text-electric-600 dark:text-electric-400">{item.name}</p>
              <p className="text-lg font-bold mt-1">{item.executed} t</p>
            </div>
          ))}
          {taskDist.length === 0 && <p className="text-sm text-slate-400 col-span-6 text-center py-4">No tasks yet.</p>}
        </div>
      </div>
    </div>
  );
}
