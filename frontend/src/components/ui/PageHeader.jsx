import React from 'react';

export default function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 lg:gap-4 pb-2">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white tracking-tight">{title}</h2>
        {description && <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}
