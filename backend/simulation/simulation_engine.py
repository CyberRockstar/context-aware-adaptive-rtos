"""Main real-time RTOS simulation engine coordinating machine, tasks, scheduler, CPU, and DB."""
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from database.models import SimulationStatus, SimulationSettings, TaskState
from database.database import insert_event_log, create_simulation_run, update_simulation_run
from simulation.machine_simulator import MachineSimulator
from simulation.task_generator import TaskGenerator, RTOSTask
from simulation.cpu_simulator import CPUSimulator
from scheduler.adaptive_scheduler import AdaptiveScheduler
from scheduler.fixed_priority_scheduler import FixedPriorityScheduler
from scheduler.dispatcher import Dispatcher
from analytics.performance_metrics import calculate_metrics


class SimulationEngine:
    """Orchestrates the entire Context-Aware Adaptive RTOS simulation."""

    def __init__(self) -> None:
        self.settings = SimulationSettings()
        self.machine = MachineSimulator(self.settings.thresholds)
        self.task_generator = TaskGenerator()
        self.cpu = CPUSimulator()
        self.adaptive_scheduler = AdaptiveScheduler(self.settings.weights)
        self.fixed_scheduler = FixedPriorityScheduler()
        self.dispatcher = Dispatcher()

        self.status: SimulationStatus = SimulationStatus.STOPPED
        self.tick: int = 0
        self.tasks: List[RTOSTask] = []
        self.current_running: Optional[RTOSTask] = None
        self.recent_events: List[Dict[str, Any]] = []
        self.priority_transitions: List[Dict[str, Any]] = []
        self.run_id: Optional[int] = None
        self.reset()

    def reset(self) -> None:
        self.status = SimulationStatus.STOPPED
        self.tick = 0
        self.machine.reset()
        self.cpu.reset()
        self.task_generator = TaskGenerator()
        self.tasks = self.task_generator.create_initial_tasks(0)
        self.current_running = None
        self.recent_events = []
        self.priority_transitions = []
        self.run_id = None

    def start(self) -> None:
        if self.status == SimulationStatus.STOPPED:
            if not self.tasks:
                self.tasks = self.task_generator.create_initial_tasks(self.tick)
            self.run_id = create_simulation_run(
                datetime.now(timezone.utc).isoformat(),
                self.settings.algorithm,
                self.settings.model_dump(),
            )
            self._log_event("SIMULATION_STARTED", None, "INFO", f"Simulation started with {self.settings.algorithm} scheduler")
        self.status = SimulationStatus.RUNNING

    def pause(self) -> None:
        if self.status == SimulationStatus.RUNNING:
            self.status = SimulationStatus.PAUSED
            self._log_event("SIMULATION_PAUSED", None, "INFO", f"Simulation paused at tick {self.tick}")

    def resume(self) -> None:
        if self.status == SimulationStatus.PAUSED:
            self.status = SimulationStatus.RUNNING
            self._log_event("SIMULATION_RESUMED", None, "INFO", f"Simulation resumed at tick {self.tick}")

    def stop(self) -> None:
        if self.status != SimulationStatus.STOPPED:
            self.status = SimulationStatus.STOPPED
            metrics = calculate_metrics(self.tasks, self.cpu, self.tick)
            if self.run_id is not None:
                update_simulation_run(
                    self.run_id,
                    datetime.now(timezone.utc).isoformat(),
                    self.tick,
                    metrics["completed_tasks"],
                    metrics["deadline_misses"],
                    metrics["cpu_utilization"],
                    metrics["avg_response_time"],
                    metrics["system_efficiency"],
                )
            self._log_event("SIMULATION_STOPPED", None, "INFO", f"Simulation stopped at tick {self.tick}")

    def step(self) -> Dict[str, Any]:
        # 1. Advance machine physics
        machine_event = self.machine.step()
        if machine_event:
            self._log_event(machine_event["event_type"], None, machine_event["severity"], machine_event["description"])

        # 2. Auto-generate new task periodically
        if self.settings.auto_generate_tasks and self.tick > 0 and self.tick % self.settings.task_arrival_interval == 0:
            new_task = self.task_generator.generate_random_task(self.tick)
            self.tasks.append(new_task)
            self._log_event("TASK_ARRIVAL", new_task.task_id, "INFO", f"New task {new_task.task_id} ({new_task.name}) arrived")

        # Keep task list bounded for UI responsiveness
        if len(self.tasks) > 40:
            self.tasks = self.tasks[-40:]

        # Snapshot priorities before scheduling
        prev_priorities = {t.task_id: t.dynamic_priority for t in self.tasks}

        # 3. Select task using active scheduler
        scheduler = self.adaptive_scheduler if self.settings.algorithm == "ADAPTIVE" else self.fixed_scheduler
        selected = scheduler.select_task(self.tasks, self.machine, self.tick)

        # Record significant priority transitions
        for t in self.tasks:
            old_p = prev_priorities.get(t.task_id, t.dynamic_priority)
            if abs(t.dynamic_priority - old_p) >= 0.4:
                self.priority_transitions.insert(
                    0,
                    {
                        "tick": self.tick,
                        "task_id": t.task_id,
                        "task_name": t.name,
                        "old_priority": round(old_p, 2),
                        "new_priority": round(t.dynamic_priority, 2),
                        "reason": t.priority_reason,
                        "machine_status": self.machine.status.value,
                    },
                )
        self.priority_transitions = self.priority_transitions[:20]

        # 4. Dispatch task
        dispatch_res = self.dispatcher.dispatch(selected, self.current_running, self.tasks, self.tick)
        for ev in dispatch_res["events"]:
            self._log_event(ev["event_type"], ev.get("task_id"), ev["severity"], ev["description"])

        # 5. Record CPU tick
        self.cpu.record_tick(
            self.tick,
            selected.task_id if selected else None,
            selected.name if selected else None,
            selected.state.value if selected else "IDLE",
            dispatch_res["preempted"],
        )

        self.current_running = selected if (selected and selected.state == TaskState.RUNNING) else None
        self.tick += 1
        return self.get_state()

    def _log_event(self, event_type: str, task_id: Optional[str], severity: str, description: str) -> None:
        ts = datetime.now(timezone.utc).strftime("%H:%M:%S")
        entry = {
            "sim_tick": self.tick,
            "timestamp": ts,
            "event_type": event_type,
            "task_id": task_id,
            "severity": severity,
            "description": description,
        }
        self.recent_events.insert(0, entry)
        self.recent_events = self.recent_events[:60]
        insert_event_log(self.run_id, self.tick, ts, event_type, task_id, severity, description)

    def get_state(self) -> Dict[str, Any]:
        scheduler = self.adaptive_scheduler if self.settings.algorithm == "ADAPTIVE" else self.fixed_scheduler
        metrics = calculate_metrics(self.tasks, self.cpu, self.tick)
        return {
            "status": self.status.value,
            "tick": self.tick,
            "settings": self.settings.model_dump(),
            "machine": self.machine.to_dict(),
            "cpu": self.cpu.to_dict(),
            "timeline": self.cpu.timeline[-50:],
            "tasks": [t.to_dict(self.tick) for t in self.tasks],
            "scheduler_decision": scheduler.last_decision,
            "priority_transitions": self.priority_transitions,
            "metrics": metrics,
            "recent_events": self.recent_events[:25],
        }
