import React, { useState } from 'react';
import { Plus, Trash2, Shuffle, Pencil, Search, Filter } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';

export default function TaskManagementPageNew() {
  const { simState, refreshState } = useSimulation();
  const tasks = simState?.tasks || [];

  const [form, setForm] = useState({
    task_id: '',
    name: 'Pressure Sensor Check',
    execution_time: 3,
    deadline: 14,
    base_priority: 3,
    criticality: 0.75,
    category: 'general',
  });
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');

  const filtered = tasks.filter((t) => {
    const matchSearch = t.task_id.toLowerCase().includes(search.toLowerCase()) || t.name.toLowerCase().includes(search.toLowerCase());
    const matchPrio = priorityFilter === 'ALL' || String(t.base_priority) === priorityFilter;
    const matchState = stateFilter === 'ALL' || t.state === stateFilter;
    return matchSearch && matchPrio && matchState;
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    await refreshState(api.addTask(form));
  };

  const handleEdit = async (t) => {
    await refreshState(api.updateTask(t.task_id, {
      name: t.name,
      execution_time: t.execution_time,
      deadline: t.deadline,
      base_priority: t.base_priority,
      criticality: t.criticality,
    }));
  };

  const handleDelete = async (id) => {
    await refreshState(api.deleteTask(id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Task Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, modify, delete, and inspect real-time industrial tasks
          </p>
        </div>
        <button onClick={() => refreshState(api.generateRandomTasks(3))} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-electric-600 hover:bg-electric-700 text-white text-sm font-medium shadow-sm">
          <Shuffle className="w-4 h-4" /> Generate Workload
        </button>
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div className="lg:col-span-2">
          <label className="label">Task ID</label>
          <input className="input" type="text" value={form.task_id} onChange={(e) => setForm({ ...form, task_id: e.target.value })} placeholder="e.g. T6" />
        </div>
        <div className="lg:col-span-2">
          <label className="label">Task Name</label>
          <input className="input" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div>
          <label className="label">Exec Time</label>
          <input className="input" type="number" min="1" max="50" value={form.execution_time} onChange={(e) => setForm({ ...form, execution_time: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label">Deadline</label>
          <input className="input" type="number" min="2" max="200" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label">Base Priority</label>
          <input className="input" type="number" min="1" max="10" value={form.base_priority} onChange={(e) => setForm({ ...form, base_priority: Number(e.target.value) })} />
        </div>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </form>

      {/* Filters */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-3 shadow-card">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="input pl-9" type="text" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="select w-auto" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="ALL">Priority</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="select w-auto" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
          <option value="ALL">State</option>
          <option value="READY">Ready</option>
          <option value="RUNNING">Running</option>
          <option value="BLOCKED">Blocked</option>
          <option value="COMPLETED">Completed</option>
          <option value="DEADLINE MISSED">Missed</option>
        </select>
      </div>

      {/* Interactive Task Table */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 dark:bg-slate-800/50 text-xs uppercase text-slate-500 dark:text-slate-400 sticky top-0 z-10">
              <tr>
                <th className="th">ID</th>
                <th className="th">Task Name</th>
                <th className="th">Arrival</th>
                <th className="th">Exec / Rem</th>
                <th className="th">Deadline</th>
                <th className="th">Slack</th>
                <th className="th">Base</th>
                <th className="th">Dynamic</th>
                <th className="th">Criticality</th>
                <th className="th">State</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filtered.map((t) => (
                <tr key={t.task_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="td font-mono font-semibold">{t.task_id}</td>
                  <td className="td font-medium">{t.name}</td>
                  <td className="td font-mono text-slate-500">{t.arrival_time}</td>
                  <td className="td font-mono">{t.execution_time} / {t.remaining_time}</td>
                  <td className="td font-mono">{t.deadline}</td>
                  <td className="td font-mono font-bold">
                    <span className={`text-xs rounded-full px-2 py-0.5 ${t.deadline_slack < 2 ? 'bg-red-500/10 text-red-600 dark:text-red-400 dark:bg-red-950/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                      {t.deadline_slack}
                    </span>
                  </td>
                  <td className="td font-mono">{t.base_priority}</td>
                  <td className="td font-mono font-bold text-electric-600 dark:text-electric-400">{t.dynamic_priority}</td>
                  <td className="td font-mono">{t.criticality}</td>
                  <td className="td"><StatusBadge status={t.state} /></td>
                  <td className="td text-right flex gap-1 justify-end">
                    <button onClick={() => handleEdit(t)} className="p-1.5 text-electric-600 hover:bg-electric-50 dark:hover:bg-electric-950/20 rounded-lg" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(t.task_id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="11" className="px-4 py-8 text-center text-slate-400">No tasks found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
