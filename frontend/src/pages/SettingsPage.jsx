import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';

export default function SettingsPage() {
  const { simState, refreshState } = useSimulation();
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (simState?.settings && !settings) {
      setSettings(simState.settings);
    }
  }, [simState, settings]);

  if (!settings) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    await refreshState(api.updateSettings(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">System Settings</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Configure scheduling algorithm, priority weights, and machine thresholds</p>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
          <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save Configuration'}
        </button>
      </div>

      <div className="glass-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Scheduling Algorithm</label>
          <select
            value={settings.algorithm}
            onChange={(e) => setSettings({ ...settings, algorithm: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          >
            <option value="ADAPTIVE">Context-Aware Adaptive Scheduler</option>
            <option value="FIXED">Conventional Fixed-Priority Scheduler</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Task Arrival Interval (ticks)</label>
          <input
            type="number"
            min="1"
            max="20"
            value={settings.task_arrival_interval}
            onChange={(e) => setSettings({ ...settings, task_arrival_interval: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
      </div>

      <div className="glass-card rounded-xl p-5 space-y-4">
        <h3 className="font-semibold">Adaptive Priority Weights</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['w1_urgency', 'W1: Urgency Weight'],
            ['w2_fault_severity', 'W2: Fault Severity Weight'],
            ['w3_deadline_criticality', 'W3: Deadline Criticality'],
            ['w4_task_criticality', 'W4: Task Criticality'],
            ['aging_factor', 'Aging Factor (Starvation)'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                value={settings.weights[key]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    weights: { ...settings.weights, [key]: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
