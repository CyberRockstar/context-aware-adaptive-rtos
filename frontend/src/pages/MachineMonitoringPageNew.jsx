import React from 'react';
import { Flame, Activity, Zap, AlertOctagon, Shuffle, RotateCcw } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';
import GaugeCard from '../components/ui/GaugeCard';

export default function MachineMonitoringPageNew() {
  const { simState, refreshState } = useSimulation();
  const machine = simState?.machine || {};
  const thresholds = simState?.settings?.thresholds || {};

  const handleSlider = (field, value) => {
    refreshState(api.updateMachineConditions({ [field]: Number(value) }));
  };

  const triggerBtns = [
    { label: 'Random Event', icon: <Shuffle className="w-4 h-4" />, event: 'random', cls: 'bg-electric-600 hover:bg-electric-700 text-white' },
    { label: 'Overheating', icon: <Flame className="w-4 h-4" />, event: 'overheating', cls: 'bg-orange-600 hover:bg-orange-700 text-white' },
    { label: 'High Vibration', icon: <Activity className="w-4 h-4" />, event: 'vibration', cls: 'bg-amber-600 hover:bg-amber-700 text-white' },
    { label: 'Overcurrent', icon: <Zap className="w-4 h-4" />, event: 'overcurrent', cls: 'bg-red-600 hover:bg-red-700 text-white' },
    { label: 'Critical Fault', icon: <AlertOctagon className="w-4 h-4" />, event: 'critical', cls: 'bg-rose-700 hover:bg-rose-800 text-white' },
    { label: 'Reset', icon: <RotateCcw className="w-4 h-4" />, event: 'reset', cls: 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100' },
  ];

  const gaugeColor = (value, warning, critical) => {
    if (value >= critical) return 'red';
    if (value >= warning) return 'amber';
    return 'green';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Industrial Environment Simulator</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Simulate machine conditions and fault events that directly influence RTOS task priorities
          </p>
        </div>
        <StatusBadge status={machine.status || 'Normal'} />
      </div>

      {/* Machine gauges */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-6 shadow-card">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <GaugeCard
            title="Temperature"
            value={machine.temperature ?? 42.5}
            unit="°C"
            min={0}
            max={110}
            color={gaugeColor(machine.temperature ?? 42.5, thresholds.temp_warning ?? 60, thresholds.temp_critical ?? 80)}
            subtitle={machine.temperature >= (thresholds.temp_critical ?? 80) ? 'Critical' : machine.temperature >= (thresholds.temp_warning ?? 60) ? 'Warning' : 'Normal'}
          />
          <GaugeCard
            title="Vibration"
            value={machine.vibration_mm_s ?? 2.1}
            unit="mm/s"
            min={0}
            max={14}
            color={gaugeColor(machine.vibration_mm_s ?? 2.1, thresholds.vibration_warning ?? 4.5, thresholds.vibration_critical ?? 8)}
            subtitle={machine.vibration_level || 'Normal'}
          />
          <GaugeCard
            title="Motor Current"
            value={machine.motor_current_amp ?? 9.8}
            unit="A"
            min={0}
            max={35}
            color={gaugeColor(machine.motor_current_amp ?? 9.8, thresholds.current_warning ?? 15, thresholds.current_critical ?? 22)}
            subtitle={machine.current_status || 'Normal'}
          />
        </div>
        {machine.active_faults?.length > 0 && (
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase text-slate-500">Active faults:</span>
            {machine.active_faults.map((f) => (
              <span key={f} className="text-xs rounded-full bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 font-semibold dark:bg-red-950/40 dark:text-red-300 dark:border-red-800">
                {f}
              </span>
            ))}
          </div>
        )}
        {machine.last_event_reason && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Last event: {machine.last_event_reason}</p>
        )}
      </div>

      {/* Trigger buttons */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card flex flex-wrap gap-3">
        {triggerBtns.map((b) => (
          <button key={b.event} onClick={() => refreshState(api.triggerMachineEvent(b.event))} className={`px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors ${b.cls}`}>
            {b.icon} {b.label}
          </button>
        ))}
      </div>

      {/* Adjustable Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-sm">Temperature</span>
            <span className="font-mono font-bold text-lg text-navy-900 dark:text-white">{machine.temperature ?? 42.5} °C</span>
          </div>
          <input type="range" min="25" max="110" step="0.5" value={machine.temperature ?? 42.5} onChange={(e) => handleSlider('temperature', e.target.value)} />
          <p className="text-xs text-slate-500">Normal: 30&#8211;60&#176;C | Warning: 60&#8211;80&#176;C | Critical: &gt;80&#176;C</p>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-sm">Vibration</span>
            <span className="font-mono font-bold text-lg text-navy-900 dark:text-white">{machine.vibration_mm_s ?? 2.1} mm/s</span>
          </div>
          <input type="range" min="0.5" max="14" step="0.2" value={machine.vibration_mm_s ?? 2.1} onChange={(e) => handleSlider('vibration_mm_s', e.target.value)} />
          <p className="text-xs text-slate-500">Normal &lt; 4.5 | Moderate 4.5&#8211;6.3 | High 6.3&#8211;8.0 | Critical &gt; 8.0</p>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 dark:bg-slate-950 p-5 shadow-card space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-sm">Motor Current</span>
            <span className="font-mono font-bold text-lg text-navy-900 dark:text-white">{machine.motor_current_amp ?? 9.8} A</span>
          </div>
          <input type="range" min="3" max="35" step="0.5" value={machine.motor_current_amp ?? 9.8} onChange={(e) => handleSlider('motor_current_amp', e.target.value)} />
          <p className="text-xs text-slate-500">Normal under 15A | Fluctuation 15–22A | Overcurrent over 22A</p>
        </div>
      </div>
    </div>
  );
}
