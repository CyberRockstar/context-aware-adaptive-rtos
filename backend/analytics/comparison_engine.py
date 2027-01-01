"""Comparison engine: runs Adaptive vs Fixed-Priority on identical workloads."""
import copy
from typing import Dict, Any, List
from database.models import TaskState, SchedulerWeights
from simulation.task_generator import RTOSTask, TaskGenerator
from simulation.machine_simulator import MachineSimulator
from simulation.cpu_simulator import CPUSimulator
from scheduler.adaptive_scheduler import AdaptiveScheduler
from scheduler.fixed_priority_scheduler import FixedPriorityScheduler
from scheduler.dispatcher import Dispatcher
from analytics.performance_metrics import calculate_metrics


def _run_single(scheduler: Any, tasks: List[RTOSTask], fault_ticks: Dict[int, str], max_ticks: int) -> Dict[str, Any]:
    machine = MachineSimulator()
    cpu = CPUSimulator()
    dispatcher = Dispatcher()
    current_running = None

    for tick in range(max_ticks):
        if tick in fault_ticks:
            ev = fault_ticks[tick]
            if ev == "overheat":
                machine.trigger_overheating()
            elif ev == "vibration":
                machine.trigger_high_vibration()
            elif ev == "overcurrent":
                machine.trigger_overcurrent()
        else:
            machine.step()

        selected = scheduler.select_task(tasks, machine, tick)
        res = dispatcher.dispatch(selected, current_running, tasks, tick)
        cpu.record_tick(
            tick,
            selected.task_id if selected else None,
            selected.name if selected else None,
            selected.state.value if selected else "IDLE",
            res["preempted"],
        )
        current_running = selected if (selected and selected.state == TaskState.RUNNING) else None

        if all(t.state in (TaskState.COMPLETED, TaskState.DEADLINE_MISSED) for t in tasks):
            return calculate_metrics(tasks, cpu, tick + 1)

    return calculate_metrics(tasks, cpu, max_ticks)


def run_comparison(weights: SchedulerWeights | None = None, num_tasks: int = 12, max_ticks: int = 60) -> Dict[str, Any]:
    gen = TaskGenerator()
    base_tasks = gen.create_initial_tasks(0)
    for i in range(max(0, num_tasks - len(base_tasks))):
        t = gen.generate_random_task((i + 1) * 2)
        base_tasks.append(t)

    fault_ticks = {4: "vibration", 12: "overheat", 22: "overcurrent"}

    adaptive_metrics = _run_single(AdaptiveScheduler(weights), copy.deepcopy(base_tasks), fault_ticks, max_ticks)
    fixed_metrics = _run_single(FixedPriorityScheduler(), copy.deepcopy(base_tasks), fault_ticks, max_ticks)

    def pct_diff(a: float, b: float, lower_is_better: bool = False) -> float:
        if b == 0:
            return 0.0
        diff = ((b - a) / b * 100.0) if lower_is_better else ((a - b) / b * 100.0)
        return round(diff, 2)

    return {
        "adaptive": adaptive_metrics,
        "fixed_priority": fixed_metrics,
        "improvements": {
            "response_time_pct": pct_diff(adaptive_metrics["avg_response_time"], fixed_metrics["avg_response_time"], lower_is_better=True),
            "deadline_miss_pct": pct_diff(adaptive_metrics["deadline_miss_ratio"], fixed_metrics["deadline_miss_ratio"], lower_is_better=True),
            "efficiency_pct": pct_diff(adaptive_metrics["system_efficiency"], fixed_metrics["system_efficiency"], lower_is_better=False),
            "cpu_utilization_pct": pct_diff(adaptive_metrics["cpu_utilization"], fixed_metrics["cpu_utilization"], lower_is_better=False),
        },
        "workload_size": len(base_tasks),
        "fault_events_injected": len(fault_ticks),
    }
