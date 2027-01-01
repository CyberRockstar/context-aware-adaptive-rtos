"""Industrial machine condition simulator (temperature, vibration, motor current, faults)."""
import numpy as np
from typing import Dict, Any, List, Optional
from database.models import MachineStatus, VibrationLevel, CurrentStatus, MachineThresholds


class MachineSimulator:
    """Simulates industrial machine telemetry and fault events."""

    def __init__(self, thresholds: Optional[MachineThresholds] = None) -> None:
        self.thresholds = thresholds or MachineThresholds()
        self.rng = np.random.default_rng()
        self.reset()

    def reset(self) -> None:
        self.temperature: float = 42.5
        self.vibration_mm_s: float = 2.1
        self.vibration_level: VibrationLevel = VibrationLevel.NORMAL
        self.motor_current_amp: float = 9.8
        self.current_status: CurrentStatus = CurrentStatus.NORMAL
        self.status: MachineStatus = MachineStatus.NORMAL
        self.fault_severity: float = 0.0  # 0.0 to 1.0
        self.active_faults: List[str] = []
        self.last_event_reason: str = "System operating within nominal parameters."

    def step(self) -> Optional[Dict[str, Any]]:
        """Advance machine physics by one tick with subtle natural drift."""
        temp_noise = float(self.rng.normal(0.0, 0.45))
        vib_noise = float(self.rng.normal(0.0, 0.15))
        curr_noise = float(self.rng.normal(0.0, 0.25))

        # Slight mean-reversion toward nominal if no active fault
        if not self.active_faults:
            self.temperature += (44.0 - self.temperature) * 0.05 + temp_noise
            self.vibration_mm_s = max(0.5, self.vibration_mm_s + (2.2 - self.vibration_mm_s) * 0.08 + vib_noise)
            self.motor_current_amp = max(3.0, self.motor_current_amp + (10.0 - self.motor_current_amp) * 0.08 + curr_noise)
        else:
            self.temperature = max(25.0, self.temperature + temp_noise * 0.8)
            self.vibration_mm_s = max(0.5, self.vibration_mm_s + vib_noise * 0.8)
            self.motor_current_amp = max(3.0, self.motor_current_amp + curr_noise * 0.8)

        return self._evaluate_state()

    def _evaluate_state(self) -> Optional[Dict[str, Any]]:
        prev_status = self.status
        faults: List[str] = []
        severity_scores: List[float] = []

        # Temperature evaluation
        if self.temperature >= self.thresholds.temp_critical:
            faults.append("CRITICAL_OVERHEATING")
            severity_scores.append(0.95)
        elif self.temperature >= self.thresholds.temp_warning:
            faults.append("HIGH_TEMPERATURE")
            severity_scores.append(0.55)

        # Vibration evaluation
        if self.vibration_mm_s >= self.thresholds.vibration_critical:
            self.vibration_level = VibrationLevel.CRITICAL
            faults.append("CRITICAL_VIBRATION")
            severity_scores.append(0.92)
        elif self.vibration_mm_s >= self.thresholds.vibration_warning + 1.8:
            self.vibration_level = VibrationLevel.HIGH
            faults.append("HIGH_VIBRATION")
            severity_scores.append(0.68)
        elif self.vibration_mm_s >= self.thresholds.vibration_warning:
            self.vibration_level = VibrationLevel.MODERATE
            severity_scores.append(0.35)
        else:
            self.vibration_level = VibrationLevel.NORMAL

        # Motor current evaluation
        if self.motor_current_amp >= self.thresholds.current_critical:
            self.current_status = CurrentStatus.OVERCURRENT
            faults.append("MOTOR_OVERCURRENT")
            severity_scores.append(0.90)
        elif self.motor_current_amp >= self.thresholds.current_warning:
            self.current_status = CurrentStatus.ABNORMAL_FLUCTUATION
            faults.append("CURRENT_FLUCTUATION")
            severity_scores.append(0.52)
        else:
            self.current_status = CurrentStatus.NORMAL

        self.active_faults = faults
        self.fault_severity = float(np.clip(max(severity_scores, default=0.05), 0.0, 1.0))

        if self.fault_severity >= 0.85:
            self.status = MachineStatus.EMERGENCY
        elif self.fault_severity >= 0.60:
            self.status = MachineStatus.FAULT_DETECTED
        elif self.fault_severity >= 0.30:
            self.status = MachineStatus.WARNING
        else:
            self.status = MachineStatus.NORMAL

        if self.status != prev_status:
            return {
                "event_type": "MACHINE_STATE_CHANGE",
                "severity": "CRITICAL" if self.status in (MachineStatus.EMERGENCY, MachineStatus.FAULT_DETECTED) else ("WARNING" if self.status == MachineStatus.WARNING else "INFO"),
                "description": f"Machine status changed from {prev_status.value} to {self.status.value} (Temp: {self.temperature:.1f}°C, Vib: {self.vibration_mm_s:.1f} mm/s, Curr: {self.motor_current_amp:.1f} A)",
            }
        return None

    def trigger_overheating(self) -> Dict[str, Any]:
        self.temperature = float(self.rng.uniform(84.0, 96.0))
        self.last_event_reason = f"Overheating triggered: {self.temperature:.1f}°C"
        self._evaluate_state()
        return {"event_type": "OVERHEATING_TRIGGERED", "severity": "CRITICAL", "description": self.last_event_reason}

    def trigger_high_vibration(self) -> Dict[str, Any]:
        self.vibration_mm_s = float(self.rng.uniform(7.2, 10.5))
        self.last_event_reason = f"High vibration triggered: {self.vibration_mm_s:.1f} mm/s"
        self._evaluate_state()
        return {"event_type": "HIGH_VIBRATION_TRIGGERED", "severity": "CRITICAL", "description": self.last_event_reason}

    def trigger_overcurrent(self) -> Dict[str, Any]:
        self.motor_current_amp = float(self.rng.uniform(22.5, 29.0))
        self.last_event_reason = f"Motor overcurrent triggered: {self.motor_current_amp:.1f} A"
        self._evaluate_state()
        return {"event_type": "OVERCURRENT_TRIGGERED", "severity": "CRITICAL", "description": self.last_event_reason}

    def trigger_critical_fault(self) -> Dict[str, Any]:
        self.temperature = float(self.rng.uniform(88.0, 99.0))
        self.vibration_mm_s = float(self.rng.uniform(8.8, 12.0))
        self.motor_current_amp = float(self.rng.uniform(24.0, 31.0))
        self.last_event_reason = "Multi-sensor critical industrial fault triggered!"
        self._evaluate_state()
        return {"event_type": "CRITICAL_FAULT_TRIGGERED", "severity": "CRITICAL", "description": self.last_event_reason}

    def trigger_random_event(self) -> Dict[str, Any]:
        choice = int(self.rng.integers(0, 4))
        if choice == 0:
            return self.trigger_overheating()
        elif choice == 1:
            return self.trigger_high_vibration()
        elif choice == 2:
            return self.trigger_overcurrent()
        else:
            # Moderate warning
            self.temperature = float(self.rng.uniform(63.0, 74.0))
            self.vibration_mm_s = float(self.rng.uniform(4.8, 6.2))
            self.last_event_reason = f"Random warning event: Temp {self.temperature:.1f}°C, Vib {self.vibration_mm_s:.1f} mm/s"
            self._evaluate_state()
            return {"event_type": "RANDOM_WARNING_EVENT", "severity": "WARNING", "description": self.last_event_reason}

    def update_conditions(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        if payload.get("temperature") is not None:
            self.temperature = float(payload["temperature"])
        if payload.get("vibration_mm_s") is not None:
            self.vibration_mm_s = float(payload["vibration_mm_s"])
        if payload.get("motor_current_amp") is not None:
            self.motor_current_amp = float(payload["motor_current_amp"])
        self.last_event_reason = "Manual machine condition adjustment"
        self._evaluate_state()
        return {"event_type": "MANUAL_CONDITION_UPDATE", "severity": "INFO", "description": self.last_event_reason}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "temperature": round(self.temperature, 2),
            "vibration_mm_s": round(self.vibration_mm_s, 2),
            "vibration_level": self.vibration_level.value,
            "motor_current_amp": round(self.motor_current_amp, 2),
            "current_status": self.current_status.value,
            "status": self.status.value,
            "fault_severity": round(self.fault_severity, 3),
            "active_faults": list(self.active_faults),
            "last_event_reason": self.last_event_reason,
        }
