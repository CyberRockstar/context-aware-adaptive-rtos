# Context-Aware Adaptive RTOS
**Dynamic Priority Scheduling for Intelligent Industrial Automation**

## Project Overview
Context-Aware Adaptive RTOS is a software-only real-time operating system simulation and monitoring platform. It models an industrial control environment where task priorities dynamically adapt to machine conditions (temperature, vibration, motor current), fault severity, deadline slack, and task criticality, preventing starvation via an aging mechanism.

## Key Features
- **Real-Time Adaptive Scheduling Engine (Python + NumPy)**: Preemptive dynamic priority calculation with configurable weights and starvation-prevention aging.
- **Industrial Environment Simulator**: Simulates Temperature, Vibration, Motor Current, Machine Status, and fault triggers (Overheating, High Vibration, Overcurrent, Critical Fault, Random Event).
- **Live Scheduling Visualization**: Animated CPU execution panel, Ready/Blocked/Completed queues, and simulation controls (`START`, `PAUSE`, `RESUME`, `STOP`, `RESET`, `STEP`, `0.5x–5x` speed).
- **Interactive Gantt Chart**: Real-time execution timeline with zoom controls and preemption indicators.
- **Performance Analytics & Comparison**: Side-by-side benchmark comparing **Context-Aware Adaptive Scheduling** vs **Conventional Fixed-Priority Scheduling** on identical workloads.
- **SQLite Event Logging & CSV Export**: Persistent simulation runs and searchable/filterable event logs.

## System Architecture
- **Backend (`backend/`)**: FastAPI, WebSockets (`/ws`), NumPy, SQLite (`rtos_simulation.db`).
  - `scheduler/`: `adaptive_scheduler.py`, `fixed_priority_scheduler.py`, `priority_calculator.py`, `dispatcher.py`
  - `simulation/`: `machine_simulator.py`, `task_generator.py`, `cpu_simulator.py`, `simulation_engine.py`
  - `analytics/`: `performance_metrics.py`, `comparison_engine.py`
  - `database/`: `database.py`, `models.py`
  - `api/`: `routes.py`
- **Frontend (`frontend/`)**: React.js, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React.

## Installation & Running

### 1. Backend
```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip.exe install -r requirements.txt
.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

### 2. Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Scheduling Algorithm
The adaptive priority score is computed as:
```text
Adaptive Priority Score = (W1 × Urgency + W2 × (Fault Severity + Category Boost) + W3 × Deadline Criticality + W4 × Task Criticality + Aging Boost) × 10
```
- **Urgency** increases as deadline slack approaches zero.
- **Category Boost** elevates `T1` (Fault Detection), `T2` (Temperature), `T3` (Vibration), or `T4` (Energy) when corresponding machine anomalies occur.
- **Aging** increments waiting tasks' priority after `starvation_threshold` ticks.

## API Documentation
- `GET /api/state` — Current simulation snapshot
- `POST /api/simulation/{start|pause|resume|stop|reset|step}` — Simulation lifecycle
- `POST /api/machine/event/{overheating|vibration|overcurrent|critical|random|reset}` — Trigger machine events
- `GET /api/analytics/compare` — Run Adaptive vs Fixed-Priority benchmark
- `GET /api/logs` & `GET /api/logs/export/csv` — Query and export event logs
- `WS /ws` — Real-time WebSocket state stream
