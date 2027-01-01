"""Conventional Fixed-Priority RTOS Scheduler (Baseline)."""
from typing import List, Optional, Dict, Any
from database.models import TaskState
from simulation.task_generator import RTOSTask
from simulation.machine_simulator import MachineSimulator


class FixedPriorityScheduler:
    """Preemptive fixed-priority scheduler using static base_priority (1 = highest)."""

    def __init__(self) -> None:
        self.last_decision: Dict[str, Any] = {
            "selected_task_id": None,
            "score": 0.0,
            "reason": "Waiting for tasks",
        }

    def select_task(
        self,
        tasks: List[RTOSTask],
        machine: MachineSimulator,
        current_tick: int,
    ) -> Optional[RTOSTask]:
        eligible = [t for t in tasks if t.state in (TaskState.READY, TaskState.RUNNING) and t.remaining_time > 0]
        if not eligible:
            self.last_decision = {"selected_task_id": None, "score": 0.0, "reason": "No eligible tasks"}
            return None

        for task in eligible:
            task.dynamic_priority = float(11 - task.base_priority)
            task.priority_reason = f"Static base priority {task.base_priority}"

        # Lowest base_priority number = highest priority
        selected = min(eligible, key=lambda t: (t.base_priority, t.arrival_time))
        self.last_decision = {
            "selected_task_id": selected.task_id,
            "task_name": selected.name,
            "score": selected.dynamic_priority,
            "reason": f"Fixed base priority {selected.base_priority}",
        }
        return selected
