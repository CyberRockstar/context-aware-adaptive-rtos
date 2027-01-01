import React from 'react';

export default function KpiCard({ title, value, subtitle, icon: Icon, accent = 'electric', delta }) {
  const accentMap = {
    electric: 'bg-electric-50 text-electric-600 border border-electric-100 dark:bg-electric-950/15 dark:text-electric-400 dark:border-electric-900',
    green: 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/15 dark:text-emerald-400 dark:border-emerald-900',
    orange: 'bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/15 dark:text-amber-400 dark:border-amber-900',
    red: 'bg-red-50 text-red-600 border border-red-100 dark:bg-red-950/15 dark:text-red-400 dark:border-red-900',
    indigo: 'bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/15 dark:text-indigo-400 dark:border-indigo-900',
  };

  const deltaColor = delta && delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="card card-hover p-5">
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-navy-900 dark:text-white font-mono leading-none">{value}</p>
          {delta && (
            <p className={`text-xs font-bold ${deltaColor} mt-0.5`}>
              {delta >= 0 ? '+' : ''}{delta}
            </p>
          )}
        </div>
        <div className={`w-10 h-10 flex items-center justify-center rounded-lg shadow-sm ${accentMap[accent]}`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>
      {subtitle && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}
