import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Activity,
  ListChecks,
  Sliders,
  Factory,
  Cpu,
  GanttChart,
  BarChart3,
  History,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live', label: 'Live Simulation', icon: Activity },
  { id: 'tasks', label: 'Task Management', icon: ListChecks },
  { id: 'scheduler', label: 'Adaptive Scheduler', icon: Sliders },
  { id: 'machine', label: 'Machine Monitoring', icon: Factory },
  { id: 'cpu', label: 'CPU Monitoring', icon: Cpu },
  { id: 'timeline', label: 'Execution Timeline', icon: GanttChart },
  { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
  { id: 'history', label: 'Event Logs', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, setActivePage }) {
  const { connected } = useSimulation();

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 dark:border-slate-800 dark:bg-slate-900 flex flex-col">
      <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-electric-600 flex items-center justify-center text-white font-bold shadow-lg shadow-electric-500/30">
          RT
        </div>
        <div className="overflow-hidden">
          <h1 className="text-sm font-bold text-navy-900 dark:text-white tracking-tight leading-none">Adaptive RTOS</h1>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none mt-1">Industrial Control</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-electric-600 text-white shadow-md shadow-electric-500/25'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {active && <ChevronRight className="w-3 h-3 ml-auto text-white opacity-60" />}
            </motion.button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Backend Link</span>
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500 animate-pulse-dot' : 'bg-slate-400 dark:bg-slate-600'}`} />
            <span className={`text-[11px] font-semibold ${connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
              {connected ? 'Connected' : 'Offline'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
