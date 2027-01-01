import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, } from 'recharts';
import { Play } from 'lucide-react';
import { api } from '../services/api';

export default function PerformanceAnalyticsPageNew() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const runBenchmark = async () => {
    setLoading(true);
    try {
      const res = await api.compareAlgorithms(12, 60);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runBenchmark();
  }, []);

  const adaptive = data?.adaptive || {};
  const fixed = data?.fixed_priority || {};
  const imp = data?.improvements || {};

  const chartData = [
    { metric: 'Avg Response', Adaptive: adaptive.avg_response_time ?? 0, Fixed: fixed.avg_response_time ?? 0 },
    { metric: 'Avg Waiting', Adaptive: adaptive.avg_waiting_time ?? 0, Fixed: fixed.avg_waiting_time ?? 0 },
    { metric: 'Deadline Miss %', Adaptive: adaptive.deadline_miss_ratio ?? 0, Fixed: fixed.deadline_miss_ratio ?? 0 },
    { metric: 'CPU Util %', Adaptive: adaptive.cpu_utilization ?? 0, Fixed: fixed.cpu_utilization ?? 0 },
    { metric: 'Efficiency %', Adaptive: adaptive.system_efficiency ?? 0, Fixed: fixed.system_efficiency ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Performance Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Side-by-side benchmark: Context-Aware Adaptive vs Fixed-Priority scheduling
          </p>
        </div>
        <button onClick={runBenchmark} disabled={loading} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-electric-600 hover:bg-electric-700 text-white text-sm font-medium shadow-sm disabled:opacity-50">
          <Play className="w-4 h-4" /> {loading ? 'Running...' : 'Run Benchmark'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <h3 className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">Response Time Improvement</h3>
          <p className="text-2xl font-bold font-mono text-electric-600 dark:text-electric-400 mt-1">{imp.response_time_pct ?? 0}%</p>
        </div>
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <h3 className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">Deadline Miss Reduction</h3>
          <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">{imp.deadline_miss_pct ?? 0}%</p>
        </div>
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <h3 className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">Efficiency Gain</h3>
          <p className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-1">{imp.efficiency_pct ?? 0}%</p>
        </div>
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-4 shadow-card">
          <h3 className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">Workload / Faults</h3>
          <p className="text-2xl font-bold font-mono text-navy-900 dark:text-white mt-1">{data?.workload_size ?? 12} / {data?.fault_events_injected ?? 3}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card">
        <h3 className="font-semibold mb-4">Adaptive vs Fixed-Priority Metrics</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Adaptive" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Fixed" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
