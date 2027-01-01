"""Industrial RTOS task model and task generator."""
from dataclasses import dataclass, field
from typing import Dict, Any, List, Optional
import numpy as np
from database.models import TaskState


@dataclass
class RTOSTask:
    task_id: str
    name: str
    arrival_time: int
    execution_time: int
    remaining_time: int
    deadline: int
    base_priority: int
    dynamic_priority: float
    criticality: float
    category: str = "general"
    state: TaskState = TaskState.READY
    start_time: Optional[int] = None
    completion_time: Optional[int] = None
    waiting_time: int = 0
    aging_boost: float = 0.0
    priority_reason: str = "Initial base priority"

    def slack(self, current_tick: int) -> int:
        return self.deadline - current_tick - self.remaining_time

    def to_dict(self, current_tick: int) -> Dict[str, Any]:
        return {
            "task_id": self.task_id,
            "name": self.name,
            "arrival_time": self.arrival_time,
            "execution_time": self.execution_time,
            "remaining_time": self.remaining_time,
            "deadline": self.deadline,
            "deadline_slack": self.slack(current_tick),
            "base_priority": self.base_priority,
            "dynamic_priority": round(self.dynamic_priority, 3),
            "state": self.state.value,
            "criticality": round(self.criticality, 2),
            "category": self.category,
            "start_time": self.start_time,
            "completion_time": self.completion_time,
            "waiting_time": self.waiting_time,
            "aging_boost": round(self.aging_boost, 3),
            "priority_reason": self.priority_reason,
        }


DEFAULT_TASK_TEMPLATES = [
    {
        "task_id": "T1",
        "name": "Fault Detection",
        "execution_time": 3,
        "deadline_offset": 10,
        "base_priority": 1,
        "criticality": 0.98,
        "category": "fault",
    },
    {
        "task_id": "T2",
        "name": "Temperature Monitoring",
        "execution_time": 4,
        "deadline_offset": 14,
        "base_priority": 2,
        "criticality": 0.85,
        "category": "temperature",
    },
    {
        "task_id": "T3",
        "name": "Vibration Analysis",
        "execution_time": 4,
        "deadline_offset": 15,
        "base_priority": 3,
        "criticality": 0.80,
        "category": "vibration",
    },
    {
        "task_id": "T4",
        "name": "Energy Monitoring",
        "execution_time": 3,
        "deadline_offset": 18,
        "base_priority": 4,
        "criticality": 0.65,
        "category": "energy",
    },
    {
        "task_id": "T5",
        "name": "Data Transmission",
        "execution_time": 3,
        "deadline_offset": 22,
        "base_priority": 5,
        "criticality": 0.45,
        "category": "telemetry",
    },
]


class TaskGenerator:
    """Generates and manages industrial real-time tasks."""

    def __init__(self) -> None:
        self.rng = np.random.default_rng()
        self.counter = 5

    def create_initial_tasks(self, current_tick: int = 0) -> List[RTOSTask]:
        tasks: List[RTOSTask] = []
        for tpl in DEFAULT_TASK_TEMPLATES:
            tasks.append(
                RTOSTask(
                    task_id=tpl["task_id"],
                    name=tpl["name"],
                    arrival_time=current_tick,
                    execution_time=tpl["execution_time"],
                    remaining_time=tpl["execution_time"],
                    deadline=current_tick + tpl["deadline_offset"],
                    base_priority=tpl["base_priority"],
                    dynamic_priority=float(6 - tpl["base_priority"]),
                    criticality=tpl["criticality"],
                    category=tpl["category"],
                )
            )
        return tasks

    def generate_random_task(self, current_tick: int) -> RTOSTask:
        tpl = DEFAULT_TASK_TEMPLATES[int(self.rng.integers(0, len(DEFAULT_TASK_TEMPLATES)))]
        self.counter += 1
        exec_time = int(self.rng.integers(2, 6))
        deadline_offset = int(self.rng.integers(exec_time + 4, exec_time + 16))
        return RTOSTask(
            task_id=f"{tpl['task_id']}-{self.counter}",
            name=tpl["name"],
            arrival_time=current_tick,
            execution_time=exec_time,
            remaining_time=exec_time,
            deadline=current_tick + deadline_offset,
            base_priority=tpl["base_priority"],
            dynamic_priority=float(6 - tpl["base_priority"]),
            criticality=tpl["criticality"],
            category=tpl["category"],
        )

    def create_custom_task(
        self,
        current_tick: int,
        name: str,
        execution_time: int,
        deadline: int,
        base_priority: int,
        criticality: float,
        category: str = "general",
        task_id: Optional[str] = None,
    ) -> RTOSTask:
        self.counter += 1
        tid = task_id or f"T{self.counter}"
        return RTOSTask(
            task_id=tid,
            name=name,
            arrival_time=current_tick,
            execution_time=execution_time,
            remaining_time=execution_time,
            deadline=current_tick + deadline,
            base_priority=base_priority,
            dynamic_priority=float(11 - base_priority),
            criticality=criticality,
            category=category,
        )
