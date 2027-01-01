import React, { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';

export default function SimulationHistoryPageNew() {
  const [logs, setLogs] = useState([]);
  const [severity, setSeverity] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getLogs(150, severity, search);
      setLogs(res.logs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [severity, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Event Logs</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Persisted scheduling decisions, machine faults, preemptions, and deadline events
          </p>
        </div>
        <a href={api.exportCsvUrl()} download className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-electric-600 hover:bg-electric-700 text-white text-sm font-medium shadow-sm">
          <Download className="w-4 h-4" /> Download CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-4 items-center rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" type="text" placeholder="Search events, task IDs, descriptions..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="select w-auto" value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="ALL">All Severities</option>
          <option value="INFO">INFO</option>
          <option value="WARNING">WARNING</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 overflow-hidden shadow-card">
        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 dark:bg-slate-800/50 text-xs uppercase text-slate-500 dark:text-slate-400 sticky top-0 z-10">
              <tr>
                <th className="th">Timestamp</th>
                <th className="th">Tick</th>
                <th className="th">Event</th>
                <th className="th">Task ID</th>
                <th className="th">Severity</th>
                <th className="th">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {loading && (
                <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-400">Loading logs...</td></tr>
              )}
              {!loading && logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="td font-mono text-xs">{log.timestamp}</td>
                  <td className="td font-mono text-xs">{log.sim_tick}</td>
                  <td className="td font-semibold text-xs">{log.event_type}</td>
                  <td className="td font-mono text-xs">{log.task_id || '-'}</td>
                  <td className="td"><StatusBadge status={log.severity} /></td>
                  <td className="td text-xs text-slate-600 dark:text-slate-400">{log.description}</td>
                </tr>
              ))}
              {!loading && logs.length === 0 && (
                <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-400">No event logs recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
