import React, { useState } from 'react';
import { SimulationProvider } from './context/SimulationContext';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 max-w-2xl mx-auto mt-12 bg-red-50 border border-red-200 rounded-xl text-red-900">
          <h2 className="text-lg font-bold mb-2">Dashboard Render Error</h2>
          <pre className="text-xs whitespace-pre-wrap font-mono">{String(this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}
import DashboardLayout from './layouts/DashboardLayout';
import OverviewPage from './pages/OverviewPage';
import LiveSimulationPage from './pages/LiveSimulationPage';
import TaskManagementPage from './pages/TaskManagementPage';
import AdaptiveSchedulerPage from './pages/AdaptiveSchedulerPage';
import MachineMonitoringPage from './pages/MachineMonitoringPage';
import CpuMonitoringPage from './pages/CpuMonitoringPage';
import ExecutionTimelinePage from './pages/ExecutionTimelinePage';
import PerformanceAnalyticsPage from './pages/PerformanceAnalyticsPage';
import SimulationHistoryPage from './pages/SimulationHistoryPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState('overview');

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return <OverviewPage onNavigate={setActivePage} />;
      case 'live':
        return <LiveSimulationPage />;
      case 'tasks':
        return <TaskManagementPage />;
      case 'scheduler':
        return <AdaptiveSchedulerPage />;
      case 'machine':
        return <MachineMonitoringPage />;
      case 'cpu':
        return <CpuMonitoringPage />;
      case 'timeline':
        return <ExecutionTimelinePage />;
      case 'analytics':
        return <PerformanceAnalyticsPage />;
      case 'history':
        return <SimulationHistoryPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewPage onNavigate={setActivePage} />;
    }
  };

  return (
    <ErrorBoundary>
      <SimulationProvider>
        <DashboardLayout activePage={activePage} setActivePage={setActivePage}>
          {renderPage()}
        </DashboardLayout>
      </SimulationProvider>
    </ErrorBoundary>
  );
}
