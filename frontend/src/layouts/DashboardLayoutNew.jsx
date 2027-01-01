import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from '../components/layout/Sidebar';
import TopNav from '../components/layout/TopNav';

export default function DashboardLayoutNew({ activePage, setActivePage, setDarkMode, children }) {
  return (
    <div className="min-h-screen flex bg-surface-light dark:bg-surface-dark text-navy-900 dark:text-slate-100 transition-colors duration-300">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopNav setDarkMode={setDarkMode} />
        <main className="flex-1 overflow-y-auto bg-surface-light dark:bg-surface-dark p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-8 max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
