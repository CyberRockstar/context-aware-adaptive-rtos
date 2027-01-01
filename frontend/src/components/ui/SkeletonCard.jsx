import React from 'react';

export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      <div className="animate-pulse rounded bg-slate-200 dark:bg-slate-700 h-4 w-2/3 mb-3" />
      <div className="animate-pulse rounded bg-slate-200 dark:bg-slate-700 h-8 w-1/3 mb-2" />
      <div className="animate-pulse rounded bg-slate-200 dark:bg-slate-700 h-4 w-full" />
    </div>
  );
}
