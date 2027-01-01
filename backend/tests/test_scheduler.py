"""Independent unit tests for the Context-Aware Adaptive RTOS scheduling engine."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from simulation.machine_simulator import MachineSimulator
from simulation.task_generator import TaskGenerator
from scheduler.adaptive_scheduler import AdaptiveScheduler
from scheduler.fixed_priority_scheduler import FixedPriorityScheduler
from analytics.comparison_engine import run_comparison


def test_adaptive_priority_changes_on_vibration():
    machine = MachineSimulator()
    gen = TaskGenerator()
    tasks = gen.create_initial_tasks(0)
    scheduler = AdaptiveScheduler()

    # Normal condition: T1 (Fault Detection) should be highest, T2 > T3
    scheduler.select_task(tasks, machine, 0)
    t2_normal = next(t for t in tasks if t.task_id == "T2").dynamic_priority
    t3_normal = next(t for t in tasks if t.task_id == "T3").dynamic_priority
    assert t2_normal > t3_normal

    # Trigger high vibration: T3 (Vibration Analysis) should surge above T2
    machine.trigger_high_vibration()
    scheduler.select_task(tasks, machine, 1)
    t2_vib = next(t for t in tasks if t.task_id == "T2").dynamic_priority
    t3_vib = next(t for t in tasks if t.task_id == "T3").dynamic_priority
    assert t3_vib > t2_vib


def test_comparison_engine_runs_both_algorithms():
    result = run_comparison(num_tasks=10, max_ticks=50)
    assert "adaptive" in result
    assert "fixed_priority" in result
    assert "improvements" in result
    assert result["adaptive"]["total_tasks"] == 10
    assert result["fixed_priority"]["total_tasks"] == 10
