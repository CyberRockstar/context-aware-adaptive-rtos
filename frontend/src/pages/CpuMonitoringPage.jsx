import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Cpu, Activity, RefreshCw, Zap } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import KpiCard from '../components/KpiCard';

export default function CpuMonitoringPage() {
  const { simState } = useSimulation();
  const cpu = simState?.cpu || {};
  const tasks = simState?.tasks || [];

  const pieData = [
    { name: 'Busy Ticks', value: cpu.busy_ticks || 0 },
    { name: 'Idle Ticks', value: cpu.idle_ticks || 0 },
  ];

  const taskDist = tasks.slice(0, 6).map((t) => ({
    name: t.task_id,
    executed: t.execution_time - t.remaining_time,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">CPU Monitoring</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Real-time CPU utilization, context switches, and execution distribution</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="CPU Utilization" value={`${cpu.utilization ?? 0}%`} icon={Cpu} accent="blue" />
        <KpiCard title="Busy / Idle Ticks" value={`${cpu.busy_ticks ?? 0} / ${cpu.idle_ticks ?? 0}`} icon={Activity} accent="green" />
        <KpiCard title="Context Switches" value={cpu.context_switches ?? 0} icon={RefreshCw} accent="orange" />
        <KpiCard title="Preemptions" value={cpu.preemptions ?? 0} icon={Zap} accent="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-xl p-5">
          <h3 className="font-semibold mb-4">CPU Utilization Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cpu.utilization_history || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="tick" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="utilization" stroke="#2563eb" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <h3 className="font-semibold mb-4">CPU Busy vs Idle</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label>
                  <Cell fill="#2563eb" />
                  <Cell fill="#cbd5e1" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <h3 className="font-semibold mb-3">Task Execution Progress (Ticks Executed)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {taskDist.map((item) => (
            <div key={item.name} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <p className="font-mono font-bold text-blue-600">{item.name}</p>
              <p className="text-lg font-bold mt-1">{item.executed} t</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
