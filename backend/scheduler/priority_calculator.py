"""Configurable Adaptive Priority Calculator using NumPy."""
import numpy as np
from typing import Tuple
from database.models import SchedulerWeights
from simulation.task_generator import RTOSTask
from simulation.machine_simulator import MachineSimulator


class PriorityCalculator:
    """Computes dynamic priority scores based on urgency, fault severity, deadline, criticality, and aging."""

    def __init__(self, weights: SchedulerWeights | None = None) -> None:
        self.weights = weights or SchedulerWeights()

    def calculate(self, task: RTOSTask, machine: MachineSimulator, current_tick: int) -> Tuple[float, str]:
        slack = max(0, task.slack(current_tick))
        # Urgency increases sharply as slack approaches 0
        urgency_score = float(np.clip(1.0 / (1.0 + 0.25 * slack), 0.05, 1.0))

        # Deadline criticality: ratio of remaining time to remaining window
        window = max(1, task.deadline - current_tick)
        deadline_crit = float(np.clip(task.remaining_time / window, 0.05, 1.0))

        # Context-aware fault severity boost per task category
        fault_sev = machine.fault_severity
        category_boost = 0.0
        reason_parts = []

        if task.category == "fault" and fault_sev > 0.3:
            category_boost = 0.25 * fault_sev
            reason_parts.append("Fault detection boosted by active anomaly")
        elif task.category == "temperature" and machine.temperature >= machine.thresholds.temp_warning:
            category_boost = 0.28 * float(np.clip((machine.temperature - 50.0) / 50.0, 0.2, 1.0))
            reason_parts.append(f"Temp {machine.temperature:.1f}°C")
        elif task.category == "vibration" and machine.vibration_mm_s >= machine.thresholds.vibration_warning:
            category_boost = 0.32 * float(np.clip(machine.vibration_mm_s / 10.0, 0.2, 1.0))
            reason_parts.append(f"Vibration {machine.vibration_mm_s:.1f} mm/s")
        elif task.category == "energy" and machine.motor_current_amp >= machine.thresholds.current_warning:
            category_boost = 0.26 * float(np.clip(machine.motor_current_amp / 28.0, 0.2, 1.0))
            reason_parts.append(f"Motor current {machine.motor_current_amp:.1f} A")

        # Aging mechanism to prevent starvation
        if task.waiting_time >= self.weights.starvation_threshold:
            task.aging_boost = min(0.5, (task.waiting_time - self.weights.starvation_threshold + 1) * self.weights.aging_factor)
            reason_parts.append(f"Aging +{task.aging_boost:.2f}")
        else:
            task.aging_boost = 0.0

        score = (
            self.weights.w1_urgency * urgency_score
            + self.weights.w2_fault_severity * (fault_sev + category_boost)
            + self.weights.w3_deadline_criticality * deadline_crit
            + self.weights.w4_task_criticality * task.criticality
            + task.aging_boost
        ) * 10.0

        if not reason_parts:
            reason_parts.append(f"Urgency={urgency_score:.2f}, Slack={slack}")

        return round(float(score), 3), " | ".join(reason_parts)
