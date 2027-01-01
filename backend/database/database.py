"""SQLite database connection and schema initialization."""
import sqlite3
import json
from pathlib import Path
from typing import List, Dict, Any, Optional

DB_PATH = Path(__file__).resolve().parent.parent / "rtos_simulation.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS simulation_runs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            started_at TEXT NOT NULL,
            ended_at TEXT,
            algorithm TEXT NOT NULL,
            total_ticks INTEGER DEFAULT 0,
            completed_tasks INTEGER DEFAULT 0,
            deadline_misses INTEGER DEFAULT 0,
            cpu_utilization REAL DEFAULT 0.0,
            avg_response_time REAL DEFAULT 0.0,
            efficiency REAL DEFAULT 0.0,
            config_json TEXT
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS event_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            run_id INTEGER,
            sim_tick INTEGER NOT NULL,
            timestamp TEXT NOT NULL,
            event_type TEXT NOT NULL,
            task_id TEXT,
            severity TEXT NOT NULL,
            description TEXT NOT NULL,
            FOREIGN KEY (run_id) REFERENCES simulation_runs(id)
        )
        """
    )
    conn.commit()
    conn.close()


def insert_event_log(
    run_id: Optional[int],
    sim_tick: int,
    timestamp: str,
    event_type: str,
    task_id: Optional[str],
    severity: str,
    description: str,
) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO event_logs (run_id, sim_tick, timestamp, event_type, task_id, severity, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (run_id, sim_tick, timestamp, event_type, task_id, severity, description),
    )
    conn.commit()
    conn.close()


def fetch_event_logs(limit: int = 200, severity: Optional[str] = None, search: Optional[str] = None) -> List[Dict[str, Any]]:
    conn = get_connection()
    cur = conn.cursor()
    query = "SELECT id, run_id, sim_tick, timestamp, event_type, task_id, severity, description FROM event_logs WHERE 1=1"
    params: List[Any] = []
    if severity and severity != "ALL":
        query += " AND severity = ?"
        params.append(severity)
    if search:
        query += " AND (description LIKE ? OR event_type LIKE ? OR COALESCE(task_id, '') LIKE ?)"
        like_term = f"%{search}%"
        params.extend([like_term, like_term, like_term])
    query += " ORDER BY id DESC LIMIT ?"
    params.append(limit)
    cur.execute(query, params)
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows


def create_simulation_run(started_at: str, algorithm: str, config: Dict[str, Any]) -> int:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO simulation_runs (started_at, algorithm, config_json)
        VALUES (?, ?, ?)
        """,
        (started_at, algorithm, json.dumps(config)),
    )
    run_id = cur.lastrowid
    conn.commit()
    conn.close()
    return int(run_id)


def update_simulation_run(
    run_id: int,
    ended_at: Optional[str],
    total_ticks: int,
    completed_tasks: int,
    deadline_misses: int,
    cpu_utilization: float,
    avg_response_time: float,
    efficiency: float,
) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE simulation_runs
        SET ended_at = ?, total_ticks = ?, completed_tasks = ?, deadline_misses = ?,
            cpu_utilization = ?, avg_response_time = ?, efficiency = ?
        WHERE id = ?
        """,
        (ended_at, total_ticks, completed_tasks, deadline_misses, cpu_utilization, avg_response_time, efficiency, run_id),
    )
    conn.commit()
    conn.close()


def fetch_simulation_runs(limit: int = 50) -> List[Dict[str, Any]]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT * FROM simulation_runs ORDER BY id DESC LIMIT ?",
        (limit,),
    )
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows
