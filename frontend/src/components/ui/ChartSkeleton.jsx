import React from 'react';

export default function ChartSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="animate-pulse rounded bg-slate-200 dark:bg-slate-700 h-4 w-2/5 mb-5" />
      <div className="animate-pulse rounded bg-slate-200 dark:bg-slate-700 h-[300px] w-full" />
    </div>
  );
}
