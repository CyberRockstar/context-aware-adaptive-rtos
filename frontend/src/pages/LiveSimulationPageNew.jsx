import React from 'react';
import { motion } from 'framer-motion';
import {
  Play, Pause, Square, RotateCcw, StepForward, Cpu } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';

export default function LiveSimulationPageNew() {
  const { simState, refreshState } = useSimulation();
  const tasks = simState?.tasks || [];
  const decision = simState?.scheduler_decision || {};
  const speed = simState?.settings?.speed ?? 1.0;

  const runningTask = tasks.find((t) => t.state === 'RUNNING');
  const readyQueue = tasks.filter((t) => t.state === 'READY').sort((a, b) => b.dynamic_priority - a.dynamic_priority);
  const blockedQueue = tasks.filter((t) => t.state === 'BLOCKED');
  const completedTasks = tasks.filter((t) => t.state === 'COMPLETED' || t.state === 'DEADLINE MISSED');

  const simControls = [
    { label: 'START', icon: <Play className="w-4 h-4" />, onClick: () => refreshState(api.startSim()), cls: 'bg-electric-600 text-white border-electric-600 hover:bg-electric-700 dark:text-electric-300 dark:border-electric-400', },
    { label: 'PAUSE', icon: <Pause className="w-4 h-4" />, onClick: () => refreshState(api.pauseSim()), cls: 'bg-amber-600 text-white border-amber-600 hover:bg-amber-700 dark:text-amber-200 dark:border-amber-500', },
    { label: 'RESUME', icon: <Play className="w-4 h-4" />, onClick: () => refreshState(api.resumeSim()), cls: 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 dark:text-emerald-200 dark:border-emerald-500', },
    { label: 'STOP', icon: <Square className="w-4 h-4" />, onClick: () => refreshState(api.stopSim()), cls: 'bg-red-600 text-white border-red-600 hover:bg-red-700 dark:text-red-200 dark:border-red-500', },
    { label: 'STEP', icon: <StepForward className="w-4 h-4" />, onClick: () => refreshState(api.stepSim()), cls: 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 dark:text-indigo-200 dark:border-indigo-500', },
    { label: 'RESET', icon: <RotateCcw className="w-4 h-4" />, onClick: () => refreshState(api.resetSim()), cls: 'bg-slate-200 dark:bg-slate-800 text-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-300 dark:hover:bg-slate-700', },
  ];

  const speedBtns = [0.5, 1, 2, 5];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Live Scheduling</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time CPU execution, ready queue, and adaptive scheduler decisions
          </p>
        </div>

        {/* Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {simControls.map((c) => (
            <button key={c.label} onClick={c.onClick} className={`px-4 py-2 rounded-lg border text-xs font-bold uppercase inline-flex items-center gap-1.5 transition-colors ${c.cls}`}>{c.icon}{c.label}</button>
          ))}
          <div className="flex items-center gap-1 ml-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            {speedBtns.map((s) => (
              <button key={s} onClick={() => refreshState(api.setSpeed(s))} className={`px-2 py-1 rounded text-xs font-mono font-semibold ${
                speed === s ? 'bg-electric-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}>{s}x</button>
            ))}
          </div>
        </div>
      </div>

      {/* Manual Controls */}
      <div className="flex flex-col lg:flex-row gap-3 pt-3">
        <button className="flex-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-electric-600 hover:bg-electric-700 text-white text-sm font-medium shadow-sm">
          <Play className="w-4 h-4" /> Start
        </button>
        <button className="flex-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium shadow-sm">
          <Pause className="w-4 h-4" /> Pause
        </button>
        <button className="flex-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium">
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>

      {/* Animated CPU Execution Panel */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-6 border-l-4 border-l-electric-600 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ scale: runningTask ? [1, 1.06, 1] : 1 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-14 h-14 rounded-xl bg-electric-600/10 text-electric-600 flex items-center justify-center shadow-lg shadow-electric-500/20"
            >
              <Cpu className="w-8 h-8" />
            </motion.div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current CPU Execution</p>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">
                {runningTask ? `${runningTask.task_id} — {runningTask.name}` : 'CPU IDLE'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Reason: <span className="font-medium text-electric-600 dark:text-electric-400">{decision.reason || 'Waiting'}</span>
              </p>
            </div>
          </div>

          {runningTask && (
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs text-slate-500">Dynamic Priority</p>
                <p className="text-lg font-mono font-bold text-electric-600">{runningTask.dynamic_priority}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Remaining</p>
                <p className="text-lg font-mono font-bold">{runningTask.remaining_time} / {runningTask.execution_time} t</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Queues */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
          <h4 className="font-semibold mb-3 flex items-center justify-between gap-2">
            <span>Ready Queue ({readyQueue.length})</span>
            <StatusBadge status="READY" />
          </h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {readyQueue.map((t) => (
              <motion.div layout key={t.task_id} whileTap={{ scale: 1.01 }}
                className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex justify-between items-center shadow-sm"
              >
                <div>
                  <p className="text-sm font-semibold">{t.task_id} — {t.name}</p>
                  <p className="text-xs text-slate-500">Rem: {t.remaining_time}t | Slack: {t.deadline_slack}t</p>
                </div>
                <span className="font-mono text-sm font-bold text-electric-600">{t.dynamic_priority}</span>
              </motion.div>
            ))}
            {readyQueue.length === 0 && <p className="text-xs text-slate-400">No tasks in ready queue.</p>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
          <h4 className="font-semibold mb-3 flex items-center justify-between gap-2">
            <span>Blocked Queue ({blockedQueue.length})</span>
            <StatusBadge status="BLOCKED" />
          </h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {blockedQueue.map((t) => (
              <div key={t.task_id} className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                <p className="text-sm font-semibold">{t.task_id} — {t.name}</p>
                <p className="text-xs text-slate-500">Waiting on I/O or resource</p>
              </div>
            ))}
            {blockedQueue.length === 0 && <p className="text-xs text-slate-400">No blocked tasks.</p>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
          <h4 className="font-semibold mb-3 flex items-center justify-between gap-2">
            <span>Completed / Missed ({completedTasks.length})</span>
            <StatusBadge status="COMPLETED" />
          </h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {completedTasks.slice(-10).reverse().map((t) => (
              <div key={t.task_id} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex justify-between items-center shadow-sm">
                <div>
                  <p className="text-sm font-semibold">{t.task_id} — {t.name}</p>
                  <p className="text-xs text-slate-500">Finish: {t.completion_time ?? '-'}</p>
                </div>
                <StatusBadge status={t.state} />
              </div>
            ))}
            {completedTasks.length === 0 && <p className="text-xs text-slate-400">No completed tasks yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

