import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, RotateCcw, StepForward, Cpu } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function LiveSimulationPage() {
  const { simState, refreshState } = useSimulation();
  const tasks = simState?.tasks || [];
  const decision = simState?.scheduler_decision || {};
  const speed = simState?.settings?.speed ?? 1.0;

  const runningTask = tasks.find((t) => t.state === 'RUNNING');
  const readyQueue = tasks.filter((t) => t.state === 'READY').sort((a, b) => b.dynamic_priority - a.dynamic_priority);
  const blockedQueue = tasks.filter((t) => t.state === 'BLOCKED');
  const completedTasks = tasks.filter((t) => t.state === 'COMPLETED' || t.state === 'DEADLINE MISSED');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Live Scheduling Visualization</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time CPU execution, ready queue, and adaptive scheduler decisions
          </p>
        </div>

        {/* Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => refreshState(api.startSim())} className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5" /> START
          </button>
          <button onClick={() => refreshState(api.pauseSim())} className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Pause className="w-3.5 h-3.5" /> PAUSE
          </button>
          <button onClick={() => refreshState(api.resumeSim())} className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5" /> RESUME
          </button>
          <button onClick={() => refreshState(api.stopSim())} className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Square className="w-3.5 h-3.5" /> STOP
          </button>
          <button onClick={() => refreshState(api.stepSim())} className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <StepForward className="w-3.5 h-3.5" /> STEP
          </button>
          <button onClick={() => refreshState(api.resetSim())} className="px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> RESET
          </button>
          <div className="flex items-center gap-1 ml-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1">
            {[0.5, 1, 2, 5].map((s) => (
              <button
                key={s}
                onClick={() => refreshState(api.setSpeed(s))}
                className={`px-2 py-1 rounded text-xs font-mono font-semibold ${
                  speed === s ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Animated CPU Execution Panel */}
      <div className="glass-card rounded-xl p-6 border-l-4 border-l-blue-600">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ scale: runningTask ? [1, 1.06, 1] : 1 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-14 h-14 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center"
            >
              <Cpu className="w-8 h-8" />
            </motion.div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current CPU Execution</p>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">
                {runningTask ? `${runningTask.task_id} — ${runningTask.name}` : 'CPU IDLE'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Reason: <span className="font-medium text-blue-600 dark:text-blue-400">{decision.reason || 'Waiting'}</span>
              </p>
            </div>
          </div>

          {runningTask && (
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs text-slate-500">Dynamic Priority</p>
                <p className="text-lg font-mono font-bold text-blue-600">{runningTask.dynamic_priority}</p>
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-xl p-5">
          <h4 className="font-semibold mb-3 flex items-center justify-between">
            <span>Ready Queue ({readyQueue.length})</span>
            <StatusBadge status="READY" />
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {readyQueue.map((t) => (
              <motion.div layout key={t.task_id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <div>
                  <p className="text-sm font-semibold">{t.task_id} — {t.name}</p>
                  <p className="text-xs text-slate-500">Rem: {t.remaining_time}t | Slack: {t.deadline_slack}t</p>
                </div>
                <span className="font-mono text-sm font-bold text-blue-600">{t.dynamic_priority}</span>
              </motion.div>
            ))}
            {readyQueue.length === 0 && <p className="text-xs text-slate-400">No tasks in ready queue.</p>}
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <h4 className="font-semibold mb-3 flex items-center justify-between">
            <span>Blocked Queue ({blockedQueue.length})</span>
            <StatusBadge status="BLOCKED" />
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {blockedQueue.map((t) => (
              <div key={t.task_id} className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <p className="text-sm font-semibold">{t.task_id} — {t.name}</p>
                <p className="text-xs text-slate-500">Waiting on I/O or resource</p>
              </div>
            ))}
            {blockedQueue.length === 0 && <p className="text-xs text-slate-400">No blocked tasks.</p>}
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <h4 className="font-semibold mb-3 flex items-center justify-between">
            <span>Completed / Missed ({completedTasks.length})</span>
            <StatusBadge status="COMPLETED" />
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {completedTasks.slice(-10).reverse().map((t) => (
              <div key={t.task_id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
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
