import React from 'react';
import { Clock, Sun, Moon, Bell, User, Gauge } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export default function TopNav({ setDarkMode }) {
  const { simState, darkMode } = useSimulation();
  const tick = simState?.tick ?? 0;
  const speed = simState?.settings?.speed ?? 1.0;

  return (
    <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 py-3 px-6 shrink-0 bg-white dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-electric-600 flex items-center justify-center text-white font-bold">
          RT
        </div>
        <div className="text-sm font-semibold text-navy-900 dark:text-white">Adaptive RTOS</div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">Industrial Control</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800">
          <Clock className="w-4 h-4 text-electric-600" />
          <span>Tick: {tick}</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800">
          <Gauge className="w-4 h-4 text-electric-600" />
          <span>{speed}x</span>
        </div>

        <button onClick={() => setDarkMode(!darkMode)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Toggle Theme">
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        <button className="relative flex items-center gap-1.5 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Notifications">
          <Bell className="w-5 h-5" />
        </button>

        <button className="flex items-center gap-1.5 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="User Profile">
          <User className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
