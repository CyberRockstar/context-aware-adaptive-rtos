"""Pydantic data models for tasks, machine state, scheduler config, and API payloads."""
from enum import Enum
from typing import Optional, Dict, List, Any
from pydantic import BaseModel, Field


class TaskState(str, Enum):
    READY = "READY"
    RUNNING = "RUNNING"
    BLOCKED = "BLOCKED"
    COMPLETED = "COMPLETED"
    DEADLINE_MISSED = "DEADLINE MISSED"


class MachineStatus(str, Enum):
    NORMAL = "Normal"
    WARNING = "Warning"
    FAULT_DETECTED = "Fault Detected"
    EMERGENCY = "Emergency"


class VibrationLevel(str, Enum):
    NORMAL = "Normal"
    MODERATE = "Moderate"
    HIGH = "High"
    CRITICAL = "Critical"


class CurrentStatus(str, Enum):
    NORMAL = "Normal"
    OVERCURRENT = "Overcurrent"
    ABNORMAL_FLUCTUATION = "Abnormal fluctuation"


class SimulationStatus(str, Enum):
    RUNNING = "RUNNING"
    PAUSED = "PAUSED"
    STOPPED = "STOPPED"


class TaskCreate(BaseModel):
    task_id: Optional[str] = None
    name: str
    execution_time: int = Field(ge=1, le=50)
    deadline: int = Field(ge=2, le=200)
    base_priority: int = Field(ge=1, le=10)
    criticality: float = Field(default=0.7, ge=0.1, le=1.0)
    category: str = "general"


class TaskUpdate(BaseModel):
    name: Optional[str] = None
    execution_time: Optional[int] = Field(default=None, ge=1, le=50)
    deadline: Optional[int] = Field(default=None, ge=2, le=200)
    base_priority: Optional[int] = Field(default=None, ge=1, le=10)
    criticality: Optional[float] = Field(default=None, ge=0.1, le=1.0)
    state: Optional[TaskState] = None


class SchedulerWeights(BaseModel):
    w1_urgency: float = Field(default=0.30, ge=0.0, le=1.0)
    w2_fault_severity: float = Field(default=0.30, ge=0.0, le=1.0)
    w3_deadline_criticality: float = Field(default=0.25, ge=0.0, le=1.0)
    w4_task_criticality: float = Field(default=0.15, ge=0.0, le=1.0)
    aging_factor: float = Field(default=0.05, ge=0.0, le=0.5)
    starvation_threshold: int = Field(default=8, ge=1, le=50)


class MachineThresholds(BaseModel):
    temp_warning: float = 60.0
    temp_critical: float = 80.0
    vibration_warning: float = 4.5
    vibration_critical: float = 8.0
    current_warning: float = 15.0
    current_critical: float = 22.0


class SimulationSettings(BaseModel):
    algorithm: str = "ADAPTIVE"  # ADAPTIVE or FIXED
    speed: float = 1.0
    auto_generate_tasks: bool = True
    task_arrival_interval: int = Field(default=4, ge=1, le=20)
    weights: SchedulerWeights = SchedulerWeights()
    thresholds: MachineThresholds = MachineThresholds()


class MachineConditionInput(BaseModel):
    temperature: Optional[float] = None
    vibration_level: Optional[VibrationLevel] = None
    vibration_mm_s: Optional[float] = None
    motor_current_amp: Optional[float] = None
    current_status: Optional[CurrentStatus] = None
    status: Optional[MachineStatus] = None
