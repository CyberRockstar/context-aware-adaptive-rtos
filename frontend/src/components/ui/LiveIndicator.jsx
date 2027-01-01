import React from 'react';

export default function LiveIndicator({ label = 'System Live', active = true }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm ${
      active
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-950/20'
        : 'border-slate-400/30 bg-slate-200/60 text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot`} />
      {label}
    </span>
  );
}
