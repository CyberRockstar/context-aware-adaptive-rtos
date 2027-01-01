import React from 'react';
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
  Bell,
  Sun,
  Moon,
  Clock,
  Gauge,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import StatusBadge from '../components/StatusBadge';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live', label: 'Live Simulation', icon: Activity },
  { id: 'tasks', label: 'Task Management', icon: ListChecks },
  { id: 'scheduler', label: 'Adaptive Scheduler', icon: Sliders },
  { id: 'machine', label: 'Machine Monitoring', icon: Factory },
  { id: 'cpu', label: 'CPU Monitoring', icon: Cpu },
  { id: 'timeline', label: 'Execution Timeline', icon: GanttChart },
  { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
  { id: 'history', label: 'Simulation History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout({ activePage, setActivePage, children }) {
  const { simState, connected, darkMode, setDarkMode } = useSimulation();
  const status = simState?.status || 'STOPPED';
  const tick = simState?.tick ?? 0;
  const speed = simState?.settings?.speed ?? 1.0;
  const criticalCount = (simState?.recent_events || []).filter((e) => e.severity === 'CRITICAL').length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-navy-900 dark:text-slate-100 transition-colors">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
            RT
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-navy-900 dark:text-white">Adaptive RTOS</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Industrial Control</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span>Backend Link</span>
            <span className={`font-semibold ${connected ? 'text-emerald-600' : 'text-red-500'}`}>
              {connected ? '● Connected' : '○ Offline'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <span className="text-base font-bold text-navy-900 dark:text-white">Adaptive RTOS</span>
            <StatusBadge status={status} />
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-1.5 text-sm font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Tick: {tick}</span>
            </div>

            <div className="flex items-center gap-1.5 text-sm font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">
              <Gauge className="w-4 h-4 text-blue-600" />
              <span>{speed}x</span>
            </div>

            <button
              onClick={() => setActivePage('history')}
              className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Notifications & Event Logs"
            >
              <Bell className="w-5 h-5" />
              {criticalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {criticalCount > 9 ? '9+' : criticalCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Toggle Dark/Light Mode"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
