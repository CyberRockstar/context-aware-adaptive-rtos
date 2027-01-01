import React from 'react';
import {
  CheckCircle2,
  Cpu,
  AlertTriangle,
  Clock,
  Activity,
  Layers,
  Zap,
  PlayCircle,
  PauseCircle,
  RotateCcw,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';

export default function OverviewPage({ onNavigate }) {
  const { simState, refreshState } = useSimulation();
  const metrics = simState?.metrics || {};
  const machine = simState?.machine || {};
  const cpu = simState?.cpu || {};
  const decision = simState?.scheduler_decision || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Control Room Overview</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Context-Aware Adaptive RTOS — Real-time industrial scheduling & telemetry
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refreshState(api.startSim())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm"
          >
            <PlayCircle className="w-4 h-4" /> Start
          </button>
          <button
            onClick={() => refreshState(api.pauseSim())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium shadow-sm"
          >
            <PauseCircle className="w-4 h-4" /> Pause
          </button>
          <button
            onClick={() => refreshState(api.resetSim())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>

      {/* 8 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Tasks" value={metrics.total_tasks ?? 0} icon={Layers} accent="blue" />
        <KpiCard title="Completed Tasks" value={metrics.completed_tasks ?? 0} icon={CheckCircle2} accent="green" />
        <KpiCard title="Running Tasks" value={metrics.running_tasks ?? 0} icon={Activity} accent="blue" />
        <KpiCard title="Pending Tasks" value={metrics.pending_tasks ?? 0} icon={Clock} accent="orange" />
        <KpiCard
          title="Deadline Misses"
          value={metrics.deadline_misses ?? 0}
          icon={AlertTriangle}
          accent={(metrics.deadline_misses ?? 0) > 0 ? 'red' : 'green'}
        />
        <KpiCard title="CPU Utilization" value={`${metrics.cpu_utilization ?? 0}%`} icon={Cpu} accent="blue" />
        <KpiCard title="Avg Response Time" value={`${metrics.avg_response_time ?? 0} t`} icon={Zap} accent="orange" />
        <KpiCard title="System Efficiency" value={`${metrics.system_efficiency ?? 100}%`} icon={CheckCircle2} accent="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CPU Utilization Chart */}
        <div className="lg:col-span-2 glass-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-navy-900 dark:text-white">Real-Time CPU Utilization</h3>
            <button onClick={() => onNavigate('cpu')} className="text-xs text-blue-600 hover:underline font-medium">
              View CPU Monitor →
            </button>
          </div>
          <div className="h-64">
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
        <div className="glass-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-navy-900 dark:text-white">Machine & Scheduler</h3>
            <StatusBadge status={machine.status || 'Normal'} />
          </div>
          <div className="space-y-2.5 text-sm">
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
              <p className="font-mono font-bold text-blue-600 mt-0.5">
                {decision.selected_task_id ? `${decision.selected_task_id} — ${decision.task_name}` : 'IDLE'}
              </p>
              <p className="text-xs text-slate-500 mt-1">{decision.reason}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
