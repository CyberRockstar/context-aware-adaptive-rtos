import React from 'react';
import { motion } from 'framer-motion';

export default function KpiCard({ title, value, subtitle, icon: Icon, accent = 'blue' }) {
  const accentMap = {
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400',
    green: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400',
    orange: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400',
    red: 'text-red-600 bg-red-50 dark:bg-red-950/50 dark:text-red-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="glass-card rounded-xl p-4 flex items-start justify-between"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <p className="mt-1.5 text-2xl font-bold text-navy-900 dark:text-white font-mono">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-lg ${accentMap[accent] || accentMap.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </motion.div>
  );
}
