import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Play } from 'lucide-react';
import { api } from '../services/api';

export default function PerformanceAnalyticsPage() {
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
    { metric: 'Avg Response (t)', Adaptive: adaptive.avg_response_time ?? 0, Fixed: fixed.avg_response_time ?? 0 },
    { metric: 'Deadline Miss (%)', Adaptive: adaptive.deadline_miss_ratio ?? 0, Fixed: fixed.deadline_miss_ratio ?? 0 },
    { metric: 'CPU Util (%)', Adaptive: adaptive.cpu_utilization ?? 0, Fixed: fixed.cpu_utilization ?? 0 },
    { metric: 'Efficiency (%)', Adaptive: adaptive.system_efficiency ?? 0, Fixed: fixed.system_efficiency ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Performance Analytics & Comparison</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Side-by-side benchmark: Context-Aware Adaptive Scheduling vs Conventional Fixed-Priority Scheduling
          </p>
        </div>
        <button
          onClick={runBenchmark}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm disabled:opacity-50"
        >
          <Play className="w-4 h-4" /> {loading ? 'Running...' : 'Run Identical Workload Benchmark'}
        </button>
      </div>

      {/* Improvement Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-500 font-semibold">Response Time Improvement</p>
          <p className="text-2xl font-bold font-mono text-blue-600 mt-1">{imp.response_time_pct ?? 0}%</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-500 font-semibold">Deadline Miss Reduction</p>
          <p className="text-2xl font-bold font-mono text-emerald-600 mt-1">{imp.deadline_miss_pct ?? 0}%</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-500 font-semibold">Efficiency Gain</p>
          <p className="text-2xl font-bold font-mono text-indigo-600 mt-1">{imp.efficiency_pct ?? 0}%</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-xs uppercase text-slate-500 font-semibold">Workload / Faults</p>
          <p className="text-2xl font-bold font-mono mt-1">{data?.workload_size ?? 12} tasks / {data?.fault_events_injected ?? 3} faults</p>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="font-semibold mb-4">Adaptive vs Fixed-Priority Metrics</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="metric" />
              <YAxis />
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
