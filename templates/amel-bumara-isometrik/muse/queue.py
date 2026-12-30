"""Persistent priority task queue and atomic step-level checkpoint recovery."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from .config import DB_PATH, ensure_dirs
from .memory import utc_now


class TaskQueue:
    """SQLite-backed priority task queue with crash/interruption checkpoint recovery."""

    def __init__(self, db_path: Path = DB_PATH):
        self.db_path = Path(db_path)
        ensure_dirs()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=15)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS tasks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    kind TEXT NOT NULL,
                    payload_json TEXT NOT NULL DEFAULT '{}',
                    priority INTEGER NOT NULL DEFAULT 50,
                    status TEXT NOT NULL DEFAULT 'pending',
                    attempts INTEGER NOT NULL DEFAULT 0,
                    max_attempts INTEGER NOT NULL DEFAULT 3,
                    last_error TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_tasks_status_priority
                    ON tasks (status, priority, id);

                CREATE TABLE IF NOT EXISTS checkpoints (
                    run_id TEXT NOT NULL,
                    step_name TEXT NOT NULL,
                    status TEXT NOT NULL,
                    data_json TEXT NOT NULL DEFAULT '{}',
                    updated_at TEXT NOT NULL,
                    PRIMARY KEY (run_id, step_name)
                );
                """
            )

    def enqueue(
        self,
        name: str,
        kind: str,
        payload: dict[str, Any] | None = None,
        priority: int = 50,
        max_attempts: int = 3,
    ) -> int:
        now = utc_now()
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO tasks (name, kind, payload_json, priority, status, max_attempts, created_at, updated_at)
                VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)
                """,
                (name, kind, json.dumps(payload or {}), priority, max_attempts, now, now),
            )
            return int(cur.lastrowid)

    def claim_next(self) -> dict[str, Any] | None:
        now = utc_now()
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT * FROM tasks
                WHERE status = 'pending' AND attempts < max_attempts
                ORDER BY priority ASC, id ASC
                LIMIT 1
                """
            ).fetchone()
            if row is None:
                return None
            conn.execute(
                """
                UPDATE tasks
                SET status = 'running', attempts = attempts + 1, updated_at = ?
                WHERE id = ?
                """,
                (now, row["id"]),
            )
            updated = conn.execute("SELECT * FROM tasks WHERE id = ?", (row["id"],)).fetchone()
        item = dict(updated)
        item["payload"] = json.loads(item.pop("payload_json"))
        return item

    def complete(self, task_id: int) -> None:
        with self._connect() as conn:
            conn.execute(
                "UPDATE tasks SET status = 'done', last_error = '', updated_at = ? WHERE id = ?",
                (utc_now(), task_id),
            )

    def fail(self, task_id: int, error: str, retryable: bool = True) -> None:
        now = utc_now()
        with self._connect() as conn:
            row = conn.execute(
                "SELECT attempts, max_attempts FROM tasks WHERE id = ?",
                (task_id,),
            ).fetchone()
            if row is None:
                return
            next_status = "pending" if (retryable and row["attempts"] < row["max_attempts"]) else "failed"
            conn.execute(
                "UPDATE tasks SET status = ?, last_error = ?, updated_at = ? WHERE id = ?",
                (next_status, error[:1000], now, task_id),
            )

    def recover_stale_tasks(self) -> int:
        """Reset tasks left in 'running' state after a crash back to 'pending' (or 'failed')."""
        now = utc_now()
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, attempts, max_attempts FROM tasks WHERE status = 'running'"
            ).fetchall()
            recovered = 0
            for r in rows:
                next_status = "pending" if r["attempts"] < r["max_attempts"] else "failed"
                conn.execute(
                    "UPDATE tasks SET status = ?, last_error = 'recovered_from_interruption', updated_at = ? WHERE id = ?",
                    (next_status, now, r["id"]),
                )
                recovered += 1
            return recovered

    def list_tasks(self, status: str | None = None, limit: int = 50) -> list[dict[str, Any]]:
        with self._connect() as conn:
            if status:
                rows = conn.execute(
                    "SELECT * FROM tasks WHERE status = ? ORDER BY priority ASC, id ASC LIMIT ?",
                    (status, limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM tasks ORDER BY id DESC LIMIT ?",
                    (limit,),
                ).fetchall()
        out = []
        for r in rows:
            item = dict(r)
            item["payload"] = json.loads(item.pop("payload_json"))
            out.append(item)
        return out

    def stats(self) -> dict[str, int]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT status, COUNT(*) as cnt FROM tasks GROUP BY status"
            ).fetchall()
        counts = {"pending": 0, "running": 0, "done": 0, "failed": 0}
        for r in rows:
            counts[r["status"]] = int(r["cnt"])
        return counts

    def save_checkpoint(
        self,
        run_id: str,
        step_name: str,
        status: str,
        data: dict[str, Any] | None = None,
    ) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO checkpoints (run_id, step_name, status, data_json, updated_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(run_id, step_name) DO UPDATE SET
                    status = excluded.status,
                    data_json = excluded.data_json,
                    updated_at = excluded.updated_at
                """,
                (run_id, step_name, status, json.dumps(data or {}), utc_now()),
            )

    def get_checkpoints(self, run_id: str) -> dict[str, dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT step_name, status, data_json, updated_at FROM checkpoints WHERE run_id = ?",
                (run_id,),
            ).fetchall()
        return {
            r["step_name"]: {
                "status": r["status"],
                "data": json.loads(r["data_json"]),
                "updated_at": r["updated_at"],
            }
            for r in rows
        }

    def completed_steps(self, run_id: str) -> set[str]:
        cps = self.get_checkpoints(run_id)
        return {k for k, v in cps.items() if v["status"] == "done"}
