import React from 'react';

export default function TooltipContent({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <p className="mb-1 text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-electric-600 font-mono font-bold dark:text-electric-400">{payload[0].value}</p>
      </div>
    );
  }
  return null;
}
