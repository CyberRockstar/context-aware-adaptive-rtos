"""FastAPI application entry point with WebSocket real-time simulation loop."""
import asyncio
from contextlib import asynccontextmanager
from typing import Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from database.database import init_db
from database.models import SimulationStatus
from simulation.simulation_engine import SimulationEngine
from api.routes import create_router

engine = SimulationEngine()
connected_clients: Set[WebSocket] = set()


async def simulation_loop() -> None:
    while True:
        if engine.status == SimulationStatus.RUNNING:
            state = engine.step()
            dead = set()
            for ws in list(connected_clients):
                try:
                    await ws.send_json(state)
                except Exception:
                    dead.add(ws)
            connected_clients.difference_update(dead)
        interval = max(0.15, 1.0 / max(0.5, engine.settings.speed))
        await asyncio.sleep(interval)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    task = asyncio.create_task(simulation_loop())
    yield
    task.cancel()


app = FastAPI(
    title="Context-Aware Adaptive RTOS API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(create_router(engine))


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.add(websocket)
    try:
        await websocket.send_json(engine.get_state())
        while True:
            # Keep connection alive and allow client ping
            await websocket.receive_text()
    except WebSocketDisconnect:
        connected_clients.discard(websocket)
    except Exception:
        connected_clients.discard(websocket)
