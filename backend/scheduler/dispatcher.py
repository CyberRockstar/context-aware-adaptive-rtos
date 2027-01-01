"""Task dispatcher handling state transitions and execution ticks."""
from typing import Optional, List, Dict, Any
from database.models import TaskState
from simulation.task_generator import RTOSTask


class Dispatcher:
    """Dispatches the selected task onto the CPU, handles preemption, completion, and deadline misses."""

    def dispatch(
        self,
        selected_task: Optional[RTOSTask],
        current_running: Optional[RTOSTask],
        all_tasks: List[RTOSTask],
        current_tick: int,
    ) -> Dict[str, Any]:
        events: List[Dict[str, Any]] = []
        preempted = False

        # Preempt current running task if a different task is selected
        if current_running is not None and current_running is not selected_task:
            if current_running.state == TaskState.RUNNING:
                current_running.state = TaskState.READY
                preempted = True
                events.append(
                    {
                        "event_type": "TASK_PREEMPTED",
                        "task_id": current_running.task_id,
                        "severity": "WARNING",
                        "description": f"{current_running.task_id} ({current_running.name}) preempted by {selected_task.task_id if selected_task else 'IDLE'}",
                    }
                )

        # Execute selected task for 1 tick
        if selected_task is not None:
            if selected_task.start_time is None:
                selected_task.start_time = current_tick
            selected_task.state = TaskState.RUNNING
            selected_task.remaining_time -= 1

            # Increment waiting time for other READY tasks
            for t in all_tasks:
                if t is not selected_task and t.state == TaskState.READY:
                    t.waiting_time += 1

            if selected_task.remaining_time <= 0:
                selected_task.remaining_time = 0
                selected_task.state = TaskState.COMPLETED
                selected_task.completion_time = current_tick + 1
                events.append(
                    {
                        "event_type": "TASK_COMPLETED",
                        "task_id": selected_task.task_id,
                        "severity": "INFO",
                        "description": f"{selected_task.task_id} ({selected_task.name}) completed at tick {current_tick + 1}",
                    }
                )
        else:
            for t in all_tasks:
                if t.state == TaskState.READY:
                    t.waiting_time += 1

        # Check deadline misses for non-completed tasks
        for t in all_tasks:
            if t.state in (TaskState.READY, TaskState.RUNNING, TaskState.BLOCKED):
                if current_tick + 1 > t.deadline and t.remaining_time > 0:
                    t.state = TaskState.DEADLINE_MISSED
                    events.append(
                        {
                            "event_type": "DEADLINE_MISSED",
                            "task_id": t.task_id,
                            "severity": "CRITICAL",
                            "description": f"{t.task_id} ({t.name}) missed deadline {t.deadline} (remaining: {t.remaining_time})",
                        }
                    )

        return {"preempted": preempted, "events": events}
