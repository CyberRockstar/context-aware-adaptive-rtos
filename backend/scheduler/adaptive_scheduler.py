"""Context-Aware Adaptive RTOS Scheduler."""
from typing import List, Optional, Dict, Any
from database.models import TaskState, SchedulerWeights
from simulation.task_generator import RTOSTask
from simulation.machine_simulator import MachineSimulator
from scheduler.priority_calculator import PriorityCalculator


class AdaptiveScheduler:
    """Preemptive context-aware adaptive priority scheduler."""

    def __init__(self, weights: Optional[SchedulerWeights] = None) -> None:
        self.calculator = PriorityCalculator(weights)
        self.last_decision: Dict[str, Any] = {
            "selected_task_id": None,
            "score": 0.0,
            "reason": "Waiting for tasks",
        }

    def update_weights(self, weights: SchedulerWeights) -> None:
        self.calculator.weights = weights

    def select_task(
        self,
        tasks: List[RTOSTask],
        machine: MachineSimulator,
        current_tick: int,
    ) -> Optional[RTOSTask]:
        eligible = [t for t in tasks if t.state in (TaskState.READY, TaskState.RUNNING) and t.remaining_time > 0]
        if not eligible:
            self.last_decision = {"selected_task_id": None, "score": 0.0, "reason": "No eligible tasks in ready queue"}
            return None

        for task in eligible:
            score, reason = self.calculator.calculate(task, machine, current_tick)
            task.dynamic_priority = score
            task.priority_reason = reason

        # Highest dynamic_priority wins; tie-breaker: earlier deadline, then lower base_priority
        selected = max(eligible, key=lambda t: (t.dynamic_priority, -t.deadline, -t.base_priority))
        self.last_decision = {
            "selected_task_id": selected.task_id,
            "task_name": selected.name,
            "score": selected.dynamic_priority,
            "reason": selected.priority_reason,
        }
        return selected
