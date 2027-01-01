"""FastAPI REST API routes for the Context-Aware Adaptive RTOS."""
import csv
import io
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from typing import Optional
from database.models import (
    TaskCreate,
    TaskUpdate,
    SimulationSettings,
    MachineConditionInput,
    TaskState,
)
from database.database import fetch_event_logs, fetch_simulation_runs
from analytics.comparison_engine import run_comparison


def create_router(engine) -> APIRouter:
    router = APIRouter(prefix="/api")

    @router.get("/health")
    def health():
        return {"status": "ok", "simulation_status": engine.status.value}

    @router.get("/state")
    def get_state():
        return engine.get_state()

    @router.post("/simulation/start")
    def start_sim():
        engine.start()
        return engine.get_state()

    @router.post("/simulation/pause")
    def pause_sim():
        engine.pause()
        return engine.get_state()

    @router.post("/simulation/resume")
    def resume_sim():
        engine.resume()
        return engine.get_state()

    @router.post("/simulation/stop")
    def stop_sim():
        engine.stop()
        return engine.get_state()

    @router.post("/simulation/reset")
    def reset_sim():
        engine.reset()
        return engine.get_state()

    @router.post("/simulation/step")
    def step_sim():
        return engine.step()

    @router.post("/simulation/speed")
    def set_speed(speed: float):
        if speed not in (0.5, 1.0, 2.0, 5.0):
            raise HTTPException(status_code=400, detail="Speed must be 0.5, 1.0, 2.0, or 5.0")
        engine.settings.speed = speed
        return {"speed": engine.settings.speed}

    @router.post("/settings")
    def update_settings(settings: SimulationSettings):
        engine.settings = settings
        engine.adaptive_scheduler.update_weights(settings.weights)
        engine.machine.thresholds = settings.thresholds
        return engine.get_state()

    @router.post("/machine/event/{event_name}")
    def trigger_machine_event(event_name: str):
        if event_name == "overheating":
            ev = engine.machine.trigger_overheating()
        elif event_name == "vibration":
            ev = engine.machine.trigger_high_vibration()
        elif event_name == "overcurrent":
            ev = engine.machine.trigger_overcurrent()
        elif event_name == "critical":
            ev = engine.machine.trigger_critical_fault()
        elif event_name == "random":
            ev = engine.machine.trigger_random_event()
        elif event_name == "reset":
            engine.machine.reset()
            ev = {"event_type": "MACHINE_RESET", "severity": "INFO", "description": "Machine conditions reset to normal"}
        else:
            raise HTTPException(status_code=400, detail="Unknown machine event")

        engine._log_event(ev["event_type"], None, ev["severity"], ev["description"])
        return engine.get_state()

    @router.post("/machine/conditions")
    def update_machine_conditions(payload: MachineConditionInput):
        ev = engine.machine.update_conditions(payload.model_dump())
        engine._log_event(ev["event_type"], None, ev["severity"], ev["description"])
        return engine.get_state()

    @router.post("/tasks")
    def add_task(task: TaskCreate):
        new_task = engine.task_generator.create_custom_task(
            current_tick=engine.tick,
            name=task.name,
            execution_time=task.execution_time,
            deadline=task.deadline,
            base_priority=task.base_priority,
            criticality=task.criticality,
            category=task.category,
            task_id=task.task_id,
        )
        engine.tasks.append(new_task)
        engine._log_event("TASK_ADDED", new_task.task_id, "INFO", f"User added task {new_task.task_id} ({new_task.name})")
        return engine.get_state()

    @router.post("/tasks/random")
    def generate_random_tasks(count: int = 3):
        for _ in range(min(count, 10)):
            t = engine.task_generator.generate_random_task(engine.tick)
            engine.tasks.append(t)
        engine._log_event("RANDOM_TASKS_GENERATED", None, "INFO", f"Generated {min(count, 10)} random tasks")
        return engine.get_state()

    @router.put("/tasks/{task_id}")
    def update_task(task_id: str, payload: TaskUpdate):
        for t in engine.tasks:
            if t.task_id == task_id:
                if payload.name is not None:
                    t.name = payload.name
                if payload.execution_time is not None:
                    t.execution_time = payload.execution_time
                    t.remaining_time = min(t.remaining_time, payload.execution_time)
                if payload.deadline is not None:
                    t.deadline = payload.deadline
                if payload.base_priority is not None:
                    t.base_priority = payload.base_priority
                if payload.criticality is not None:
                    t.criticality = payload.criticality
                if payload.state is not None:
                    t.state = TaskState(payload.state)
                return engine.get_state()
        raise HTTPException(status_code=404, detail="Task not found")

    @router.delete("/tasks/{task_id}")
    def delete_task(task_id: str):
        before = len(engine.tasks)
        engine.tasks = [t for t in engine.tasks if t.task_id != task_id]
        if len(engine.tasks) == before:
            raise HTTPException(status_code=404, detail="Task not found")
        engine._log_event("TASK_DELETED", task_id, "INFO", f"Deleted task {task_id}")
        return engine.get_state()

    @router.get("/analytics/compare")
    def compare_algorithms(num_tasks: int = 12, max_ticks: int = 60):
        return run_comparison(engine.settings.weights, num_tasks=num_tasks, max_ticks=max_ticks)

    @router.get("/logs")
    def get_logs(limit: int = 200, severity: Optional[str] = None, search: Optional[str] = None):
        return {"logs": fetch_event_logs(limit=limit, severity=severity, search=search)}

    @router.get("/history/runs")
    def get_runs(limit: int = 50):
        return {"runs": fetch_simulation_runs(limit=limit)}

    @router.get("/logs/export/csv")
    def export_logs_csv():
        logs = fetch_event_logs(limit=1000)
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["ID", "Sim Tick", "Timestamp", "Event Type", "Task ID", "Severity", "Description"])
        for row in logs:
            writer.writerow([row["id"], row["sim_tick"], row["timestamp"], row["event_type"], row["task_id"] or "", row["severity"], row["description"]])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=rtos_event_logs.csv"},
        )

    return router
