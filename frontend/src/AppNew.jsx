import React, { useState } from 'react';
import { SimulationProvider, useSimulation } from './context/SimulationContext';
import DashboardLayoutNew from './layouts/DashboardLayoutNew';
import OverviewPageNew from './pages/OverviewPageNew';
import LiveSimulationPageNew from './pages/LiveSimulationPageNew';
import TaskManagementPageNew from './pages/TaskManagementPageNew';
import AdaptiveSchedulerPageNew from './pages/AdaptiveSchedulerPageNew';
import MachineMonitoringPageNew from './pages/MachineMonitoringPageNew';
import CpuMonitoringPageNew from './pages/CpuMonitoringPageNew';
import ExecutionTimelinePageNew from './pages/ExecutionTimelinePageNew';
import PerformanceAnalyticsPageNew from './pages/PerformanceAnalyticsPageNew';
import SimulationHistoryPageNew from './pages/SimulationHistoryPageNew';
import SettingsPageNew from './pages/SettingsPageNew';

function AppInner() {
  const { setDarkMode } = useSimulation();
  const [activePage, setActivePage] = useState('overview');

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <OverviewPageNew onNavigate={setActivePage} />;
      case 'live': return <LiveSimulationPageNew />;
      case 'tasks': return <TaskManagementPageNew />;
      case 'scheduler': return <AdaptiveSchedulerPageNew />;
      case 'machine': return <MachineMonitoringPageNew />;
      case 'cpu': return <CpuMonitoringPageNew />;
      case 'timeline': return <ExecutionTimelinePageNew />;
      case 'analytics': return <PerformanceAnalyticsPageNew />;
      case 'history': return <SimulationHistoryPageNew />;
      case 'settings': return <SettingsPageNew />;
      default: return <OverviewPageNew onNavigate={setActivePage} />;
    }
  };

  return (
    <DashboardLayoutNew activePage={activePage} setActivePage={setActivePage} setDarkMode={setDarkMode}>
      {renderPage()}
    </DashboardLayoutNew>
  );
}

export default function AppNew() {
  return (
    <SimulationProvider>
      <AppInner />
    </SimulationProvider>
  );
}
