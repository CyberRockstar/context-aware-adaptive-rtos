import React, { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function SimulationHistoryPage() {
  const [logs, setLogs] = useState([]);
  const [severity, setSeverity] = useState('ALL');
  const [search, setSearch] = useState('');

  const loadLogs = async () => {
    const res = await api.getLogs(150, severity, search);
    setLogs(res.logs || []);
  };

  useEffect(() => {
    loadLogs();
  }, [severity, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Simulation History & Event Logs</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            SQLite-persisted scheduling decisions, machine faults, preemptions, and deadline events
          </p>
        </div>
        <a
          href={api.exportCsvUrl()}
          download
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm"
        >
          <Download className="w-4 h-4" /> Download CSV
        </a>
      </div>

      <div className="glass-card rounded-xl p-4 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search events, task IDs, descriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
        >
          <option value="ALL">All Severities</option>
          <option value="INFO">INFO</option>
          <option value="WARNING">WARNING</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300 sticky top-0">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Tick</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Task ID</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-2.5 font-mono text-xs">{log.timestamp}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{log.sim_tick}</td>
                  <td className="px-4 py-2.5 font-semibold text-xs">{log.event_type}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{log.task_id || '-'}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={log.severity} /></td>
                  <td className="px-4 py-2.5 text-xs">{log.description}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-slate-400">No event logs recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
