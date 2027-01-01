# Context-Aware Adaptive RTOS

**Dynamic Priority Scheduling for Intelligent Industrial Automation**

A software-only real-time operating system (RTOS) simulation and industrial control-room monitoring platform. The system dynamically adjusts task priorities in response to simulated machine telemetry (temperature, vibration, motor current), fault severity, deadline slack, and task criticality, while preventing starvation through an aging mechanism.

---

## Key Capabilities

- **Adaptive Scheduling Engine (`Python` + `NumPy`)**: Preemptive dynamic priority scoring with configurable weights, fault-category boosts, deadline miss detection, and starvation-prevention aging.
- **Industrial Environment Simulator**: Software-driven telemetry for temperature, vibration, motor current, and operating status with fault-injection triggers (Overheating, High Vibration, Overcurrent, Critical Fault, Random Event).
- **Live Scheduling Visualization**: Real-time CPU execution panel, Ready/Blocked/Completed queues, and full lifecycle controls (`START`, `PAUSE`, `RESUME`, `STOP`, `RESET`, `STEP`, `0.5x–5x` speed).
- **Interactive Execution Timeline**: Zoomable Gantt chart displaying task execution intervals, context switches, preemptions, and idle periods.
- **Performance Analytics & Benchmarking**: Side-by-side comparison of **Context-Aware Adaptive Scheduling** against **Conventional Fixed-Priority Scheduling** on identical workloads.
- **Event Logging & Persistence (`SQLite`)**: Searchable, filterable event history with CSV export.

---

## Architecture

| Layer | Stack | Responsibility |
| :--- | :--- | :--- |
| **Backend** | Python, FastAPI, WebSockets, NumPy, SQLite | Simulation engine, adaptive & fixed-priority schedulers, telemetry physics, REST/WS API, persistence |
| **Frontend** | React, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide | Industrial SCADA-inspired control-room dashboard, real-time charts, interactive controls |

```text
backend/
├── analytics/        # Performance metrics & Adaptive vs. Fixed-Priority comparison engine
├── api/              # FastAPI REST endpoints & CSV export
├── database/         # SQLite schema, persistence helpers, Pydantic models
├── scheduler/        # Adaptive scheduler, Fixed-Priority baseline, priority calculator, dispatcher
├── simulation/       # Machine simulator, task generator, CPU simulator, main simulation loop
└── main.py           # FastAPI application & WebSocket server

frontend/
└── src/
    ├── components/   # Reusable UI cards, badges, and layout primitives
    ├── context/      # Real-time WebSocket & REST state provider
    ├── layouts/      # Control-room sidebar & top navigation shell
    ├── pages/        # 10 functional monitoring & analytics views
    └── services/     # Backend API client
```

---

## Adaptive Priority Model

```text
Adaptive Priority Score = (
    W1 × Urgency
  + W2 × (Fault Severity + Category Boost)
  + W3 × Deadline Criticality
  + W4 × Task Criticality
  + Aging Boost
) × 10
```

- **Urgency**: Increases non-linearly as deadline slack approaches zero.
- **Category Boost**: Elevates `T1` (Fault Detection), `T2` (Temperature Monitoring), `T3` (Vibration Analysis), or `T4` (Energy Monitoring) when corresponding machine anomalies occur.
- **Aging**: Increments waiting tasks' priority once wait time exceeds `starvation_threshold`.

---

## Local Setup

### Backend
```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip.exe install -r requirements.txt
.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

---

## API Reference

- `GET /api/state` — Current simulation state snapshot
- `POST /api/simulation/{start|pause|resume|stop|reset|step}` — Simulation lifecycle control
- `POST /api/machine/event/{overheating|vibration|overcurrent|critical|random|reset}` — Trigger machine fault events
- `GET /api/analytics/compare` — Run Adaptive vs. Fixed-Priority benchmark
- `GET /api/logs` & `GET /api/logs/export/csv` — Query and export event logs
- `WS /ws` — Real-time simulation state stream
