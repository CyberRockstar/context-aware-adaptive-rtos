"""Performance metrics calculator for RTOS simulation."""
from typing import List, Dict, Any
from database.models import TaskState
from simulation.task_generator import RTOSTask
from simulation.cpu_simulator import CPUSimulator


def calculate_metrics(tasks: List[RTOSTask], cpu: CPUSimulator, total_ticks: int) -> Dict[str, Any]:
    total_tasks = len(tasks)
    completed = [t for t in tasks if t.state == TaskState.COMPLETED]
    missed = [t for t in tasks if t.state == TaskState.DEADLINE_MISSED]
    running = [t for t in tasks if t.state == TaskState.RUNNING]
    pending = [t for t in tasks if t.state in (TaskState.READY, TaskState.BLOCKED)]

    response_times = [t.start_time - t.arrival_time for t in tasks if t.start_time is not None]
    waiting_times = [t.waiting_time for t in tasks]
    turnaround_times = [
        (t.completion_time - t.arrival_time) for t in completed if t.completion_time is not None
    ]

    avg_response = round(sum(response_times) / len(response_times), 2) if response_times else 0.0
    avg_waiting = round(sum(waiting_times) / len(waiting_times), 2) if waiting_times else 0.0
    avg_turnaround = round(sum(turnaround_times) / len(turnaround_times), 2) if turnaround_times else 0.0

    deadline_miss_ratio = round((len(missed) / total_tasks * 100.0), 2) if total_tasks > 0 else 0.0
    throughput = round((len(completed) / max(1, total_ticks)) * 10.0, 2)  # tasks per 10 ticks

    # Scheduling efficiency: rewards high completion rate, low deadline misses, and good CPU utilization
    completion_rate = (len(completed) / total_tasks * 100.0) if total_tasks > 0 else 100.0
    efficiency = round(max(0.0, min(100.0, completion_rate - deadline_miss_ratio * 0.5)), 2)

    return {
        "total_tasks": total_tasks,
        "completed_tasks": len(completed),
        "running_tasks": len(running),
        "pending_tasks": len(pending),
        "deadline_misses": len(missed),
        "cpu_utilization": cpu.utilization,
        "avg_response_time": avg_response,
        "avg_waiting_time": avg_waiting,
        "avg_turnaround_time": avg_turnaround,
        "deadline_miss_ratio": deadline_miss_ratio,
        "context_switches": cpu.context_switches,
        "preemptions": cpu.preemptions,
        "task_throughput": throughput,
        "system_efficiency": efficiency,
    }
