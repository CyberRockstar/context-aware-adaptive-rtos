import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
      </AnimatePresence>
      <div className="relative w-full max-w-lg p-4 z-10">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-6 shadow-pop"
          >
            <div className="flex items-center gap-2 mb-4">
              <h3 className="font-semibold text-navy-900 dark:text-white">{title}</h3>
              <button onClick={onClose} className="ml-auto p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
