"""CPU execution metrics and timeline tracker."""
from typing import Dict, Any, List, Optional


class CPUSimulator:
    """Tracks CPU utilization, idle/busy time, context switches, preemptions, and Gantt timeline."""

    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.busy_ticks: int = 0
        self.idle_ticks: int = 0
        self.context_switches: int = 0
        self.preemptions: int = 0
        self.current_task_id: Optional[str] = None
        self.timeline: List[Dict[str, Any]] = []
        self.utilization_history: List[Dict[str, Any]] = []

    def record_tick(self, tick: int, running_task_id: Optional[str], task_name: Optional[str], state: str, preempted: bool = False) -> None:
        if running_task_id is not None:
            self.busy_ticks += 1
        else:
            self.idle_ticks += 1

        if running_task_id != self.current_task_id and running_task_id is not None:
            self.context_switches += 1
            if preempted:
                self.preemptions += 1

        self.current_task_id = running_task_id

        # Append or merge timeline segment for Gantt chart
        if self.timeline and self.timeline[-1]["task_id"] == (running_task_id or "IDLE") and self.timeline[-1]["end_tick"] == tick:
            self.timeline[-1]["end_tick"] = tick + 1
        else:
            self.timeline.append(
                {
                    "task_id": running_task_id or "IDLE",
                    "task_name": task_name or "Idle CPU",
                    "start_tick": tick,
                    "end_tick": tick + 1,
                    "state": state,
                    "preempted": preempted,
                }
            )

        total = self.busy_ticks + self.idle_ticks
        util = (self.busy_ticks / total * 100.0) if total > 0 else 0.0
        self.utilization_history.append({"tick": tick, "utilization": round(util, 2)})
        if len(self.utilization_history) > 120:
            self.utilization_history.pop(0)

    @property
    def utilization(self) -> float:
        total = self.busy_ticks + self.idle_ticks
        return round((self.busy_ticks / total * 100.0) if total > 0 else 0.0, 2)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "utilization": self.utilization,
            "busy_ticks": self.busy_ticks,
            "idle_ticks": self.idle_ticks,
            "context_switches": self.context_switches,
            "preemptions": self.preemptions,
            "current_task_id": self.current_task_id,
            "utilization_history": list(self.utilization_history),
        }
