import React from 'react';

const STROKE = {
  electric: '#2563eb',
  green: '#10b981',
  amber: '#f59e0b',
  red: '#ef4444',
};

export default function GaugeCard({
  title,
  value,
  unit = '',
  suffix = '',
  min = 0,
  max = 100,
  color = 'electric',
  subtitle,
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
  const r = 15.9155; // radius for a 100-unit circumference
  const c = 2 * Math.PI * r;

  return (
    <div className="flex flex-col items-center">
      {title && (
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          {title}
        </p>
      )}
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.2" className="stroke-slate-200 dark:stroke-slate-700" />
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            strokeWidth="3.2"
            strokeLinecap="round"
            stroke={STROKE[color] || STROKE.electric}
            strokeDasharray={`${(pct * c).toFixed(2)} ${c.toFixed(2)}`}
            style={{ transition: 'stroke-dasharray 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-bold text-navy-900 dark:text-white leading-none">
            {value}
            <span className="text-[11px] font-medium text-slate-400 ml-0.5">{unit || suffix}</span>
          </span>
        </div>
      </div>
      {subtitle && <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
  );
}
