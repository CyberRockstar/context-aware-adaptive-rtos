import React, { useState } from 'react';
import { Plus, Trash2, Shuffle } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function TaskManagementPage() {
  const { simState, refreshState } = useSimulation();
  const tasks = simState?.tasks || [];

  const [form, setForm] = useState({
    name: 'Pressure Sensor Check',
    execution_time: 3,
    deadline: 14,
    base_priority: 3,
    criticality: 0.75,
    category: 'general',
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    await refreshState(api.addTask(form));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Task Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, modify, delete, and inspect real-time industrial tasks
          </p>
        </div>
        <button
          onClick={() => refreshState(api.generateRandomTasks(3))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm"
        >
          <Shuffle className="w-4 h-4" /> Generate Random Workload
        </button>
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleAdd} className="glass-card rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 mb-1">Task Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Exec Time</label>
          <input
            type="number"
            min="1"
            max="50"
            value={form.execution_time}
            onChange={(e) => setForm({ ...form, execution_time: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Deadline Offset</label>
          <input
            type="number"
            min="2"
            max="200"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Base Priority (1-10)</label>
          <input
            type="number"
            min="1"
            max="10"
            value={form.base_priority}
            onChange={(e) => setForm({ ...form, base_priority: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </form>

      {/* Interactive Task Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Task Name</th>
                <th className="px-4 py-3">Arrival</th>
                <th className="px-4 py-3">Exec / Rem</th>
                <th className="px-4 py-3">Deadline (Slack)</th>
                <th className="px-4 py-3">Base Prio</th>
                <th className="px-4 py-3">Dynamic Prio</th>
                <th className="px-4 py-3">Criticality</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {tasks.map((t) => (
                <tr key={t.task_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono font-semibold">{t.task_id}</td>
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 font-mono">{t.arrival_time}</td>
                  <td className="px-4 py-3 font-mono">{t.execution_time} / {t.remaining_time}</td>
                  <td className="px-4 py-3 font-mono">
                    {t.deadline} <span className={t.deadline_slack < 2 ? 'text-red-600 font-bold' : 'text-slate-500'}>({t.deadline_slack})</span>
                  </td>
                  <td className="px-4 py-3 font-mono">{t.base_priority}</td>
                  <td className="px-4 py-3 font-mono font-bold text-blue-600">{t.dynamic_priority}</td>
                  <td className="px-4 py-3 font-mono">{t.criticality}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.state} /></td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => refreshState(api.deleteTask(t.task_id))}
                      className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"
                      title="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
