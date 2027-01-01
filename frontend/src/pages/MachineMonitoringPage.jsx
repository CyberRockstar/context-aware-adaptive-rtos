import React from 'react';
import { Flame, Activity, Zap, AlertOctagon, Shuffle, RotateCcw } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function MachineMonitoringPage() {
  const { simState, refreshState } = useSimulation();
  const machine = simState?.machine || {};

  const handleSlider = (field, value) => {
    refreshState(api.updateMachineConditions({ [field]: Number(value) }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Industrial Environment Simulator</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Simulate machine conditions and fault events that directly influence RTOS task priorities
          </p>
        </div>
        <StatusBadge status={machine.status || 'Normal'} />
      </div>

      {/* Trigger Buttons */}
      <div className="glass-card rounded-xl p-5 flex flex-wrap gap-3">
        <button onClick={() => refreshState(api.triggerMachineEvent('random'))} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-2">
          <Shuffle className="w-4 h-4" /> Generate Random Event
        </button>
        <button onClick={() => refreshState(api.triggerMachineEvent('overheating'))} className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium inline-flex items-center gap-2">
          <Flame className="w-4 h-4" /> Trigger Overheating
        </button>
        <button onClick={() => refreshState(api.triggerMachineEvent('vibration'))} className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium inline-flex items-center gap-2">
          <Activity className="w-4 h-4" /> Trigger High Vibration
        </button>
        <button onClick={() => refreshState(api.triggerMachineEvent('overcurrent'))} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium inline-flex items-center gap-2">
          <Zap className="w-4 h-4" /> Trigger Overcurrent
        </button>
        <button onClick={() => refreshState(api.triggerMachineEvent('critical'))} className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium inline-flex items-center gap-2">
          <AlertOctagon className="w-4 h-4" /> Trigger Critical Fault
        </button>
        <button onClick={() => refreshState(api.triggerMachineEvent('reset'))} className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 text-sm font-medium inline-flex items-center gap-2">
          <RotateCcw className="w-4 h-4" /> Reset Machine Conditions
        </button>
      </div>

      {/* Adjustable Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Temperature</span>
            <span className="font-mono font-bold text-lg">{machine.temperature ?? 42.5} °C</span>
          </div>
          <input
            type="range"
            min="25"
            max="110"
            step="0.5"
            value={machine.temperature ?? 42.5}
            onChange={(e) => handleSlider('temperature', e.target.value)}
            className="w-full accent-blue-600"
          />
          <p className="text-xs text-slate-500">Normal: 30–60°C | Warning: 60–80°C | Critical: &gt;80°C</p>
        </div>

        <div className="glass-card rounded-xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Vibration ({machine.vibration_level})</span>
            <span className="font-mono font-bold text-lg">{machine.vibration_mm_s ?? 2.1} mm/s</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="14"
            step="0.2"
            value={machine.vibration_mm_s ?? 2.1}
            onChange={(e) => handleSlider('vibration_mm_s', e.target.value)}
            className="w-full accent-blue-600"
          />
          <p className="text-xs text-slate-500">Normal &lt; 4.5 | Moderate 4.5–6.3 | High 6.3–8.0 | Critical &gt; 8.0</p>
        </div>

        <div className="glass-card rounded-xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Motor Current ({machine.current_status})</span>
            <span className="font-mono font-bold text-lg">{machine.motor_current_amp ?? 9.8} A</span>
          </div>
          <input
            type="range"
            min="3"
            max="35"
            step="0.5"
            value={machine.motor_current_amp ?? 9.8}
            onChange={(e) => handleSlider('motor_current_amp', e.target.value)}
            className="w-full accent-blue-600"
          />
          <p className="text-xs text-slate-500">Normal &lt; 15A | Fluctuation 15–22A | Overcurrent &gt; 22A</p>
        </div>
      </div>
    </div>
  );
}
