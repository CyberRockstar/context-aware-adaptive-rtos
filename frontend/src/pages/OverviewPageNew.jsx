import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, } from 'recharts';
import { CheckCircle2, Cpu, AlertTriangle, Clock, Activity, Layers, Zap, RotateCcw, PlayCircle, PauseCircle } from 'lucide-react';
import KpiCard from '../components/ui/KpiCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useSimulation } from '../context/SimulationContext';

export default function OverviewPageNew({ onNavigate }) {
  const { simState } = useSimulation();
  const metrics = simState?.metrics || {};
  const machine = simState?.machine || {};
  const cpu = simState?.cpu || {};
  const decision = simState?.scheduler_decision || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start lg:flex-row items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Control Room Overview</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Context-Aware Adaptive RTOS — Real-time industrial scheduling & telemetry
        </p>
      </div>

      {/* 8 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Total Tasks" value={metrics.total_tasks ?? 0} icon={Layers} accent="electric" />
        <KpiCard title="Completed Tasks" value={metrics.completed_tasks ?? 0} icon={CheckCircle2} accent="green" />
        <KpiCard title="Running Tasks" value={metrics.running_tasks ?? 0} icon={Activity} accent="electric" />
        <KpiCard title="Pending Tasks" value={metrics.pending_tasks ?? 0} icon={Clock} accent="amber" />
        <KpiCard title="Deadline Misses" value={metrics.deadline_misses ?? 0} icon={AlertTriangle} accent={(metrics.deadline_misses ?? 0) > 0 ? 'red' : 'green'} />
        <KpiCard title="CPU Utilization" value={`${metrics.cpu_utilization ?? 0}%`} icon={Cpu} accent="electric" />
        <KpiCard title="Avg Response Time" value={`${metrics.avg_response_time ?? 0} t`} icon={Zap} accent="amber" />
        <KpiCard title="System Efficiency" value={`${metrics.system_efficiency ?? 100}%`} icon={CheckCircle2} accent="green" />
      </div>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* CPU Utilization Chart */}
        <div>
          <h3 className="text-semibold text-navy-900 dark:text-white mb-4">Real-Time CPU Utilization</h3>
          <div className="h-64 rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cpu.utilization_history || []}>
                <defs>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="tick" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="utilization" stroke="#2563eb" fill="url(#cpuGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Machine & Scheduler Snapshot */}
        <div>
          <h3 className="text-semibold text-navy-900 dark:text-white mb-4">Machine & Scheduler</h3>
          <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-navy-900 dark:text-white">Machine</h3>
              <StatusBadge status={machine.status || 'Normal'} />
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Temperature</span>
                <span className="font-mono font-semibold">{machine.temperature ?? 42.5} °C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vibration</span>
                <span className="font-mono font-semibold">{machine.vibration_mm_s ?? 2.1} mm/s ({machine.vibration_level})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Motor Current</span>
                <span className="font-mono font-semibold">{machine.motor_current_amp ?? 9.8} A</span>
              </div>
              <hr className="border-slate-200 dark:border-slate-700" />
              <div>
                <p className="text-xs uppercase text-slate-500 font-semibold">Active CPU Task</p>
                <p className="font-mono font-bold text-electric-600 mt-0.5">
                  {decision.selected_task_id ? `${decision.selected_task_id} — ${decision.task_name}` : 'IDLE'}
                </p>
                <p className="text-xs text-slate-500 mt-1">{decision.reason}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Start Controls */}
      <div className="flex flex-col lg:flex-row gap-3">
        <button className="flex-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-electric-600 hover:bg-electric-700 text-white text-sm font-medium shadow-sm">
          <PlayCircle className="w-4 h-4" /> Start
        </button>
        <button className="flex-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium shadow-sm">
          <PauseCircle className="w-4 h-4" /> Pause
        </button>
        <button className="flex-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium">
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>
    </div>
  );
}
