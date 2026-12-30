"""Persistent project memory backed by SQLite with atomic JSON snapshot export."""

from __future__ import annotations

import hashlib
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .config import CHARACTER_LOCKS, DB_PATH, SNAPSHOT_PATH, ensure_dirs


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def compute_lock_hash(spec: dict[str, Any]) -> str:
    payload = json.dumps(spec, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


class ProjectMemory:
    """SQLite-backed memory for facts, decisions, lessons, character locks, and runs."""

    def __init__(self, db_path: Path = DB_PATH, snapshot_path: Path = SNAPSHOT_PATH):
        self.db_path = Path(db_path)
        self.snapshot_path = Path(snapshot_path)
        ensure_dirs()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()
        self._seed_character_locks()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=15)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS facts (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL,
                    category TEXT NOT NULL DEFAULT 'general',
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS decisions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic TEXT NOT NULL,
                    decision TEXT NOT NULL,
                    rationale TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS lessons (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    error_code TEXT NOT NULL,
                    context TEXT NOT NULL,
                    fix_applied TEXT NOT NULL,
                    outcome TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS character_locks (
                    character_id TEXT PRIMARY KEY,
                    spec_json TEXT NOT NULL,
                    sha256 TEXT NOT NULL,
                    locked_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS runs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    mode TEXT NOT NULL,
                    status TEXT NOT NULL,
                    summary_json TEXT NOT NULL,
                    duration_ms REAL NOT NULL,
                    started_at TEXT NOT NULL,
                    finished_at TEXT NOT NULL
                );
                """
            )

    def _seed_character_locks(self) -> None:
        now = utc_now()
        with self._connect() as conn:
            for char_id, spec in CHARACTER_LOCKS.items():
                spec_json = json.dumps(spec, sort_keys=True)
                sha = compute_lock_hash(spec)
                row = conn.execute(
                    "SELECT sha256 FROM character_locks WHERE character_id = ?",
                    (char_id,),
                ).fetchone()
                if row is None:
                    conn.execute(
                        "INSERT INTO character_locks (character_id, spec_json, sha256, locked_at) VALUES (?, ?, ?, ?)",
                        (char_id, spec_json, sha, now),
                    )

    def set_fact(self, key: str, value: Any, category: str = "general") -> None:
        serialized = json.dumps(value) if not isinstance(value, str) else value
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO facts (key, value, category, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET
                    value = excluded.value,
                    category = excluded.category,
                    updated_at = excluded.updated_at
                """,
                (key, serialized, category, utc_now()),
            )

    def get_fact(self, key: str, default: Any = None) -> Any:
        with self._connect() as conn:
            row = conn.execute("SELECT value FROM facts WHERE key = ?", (key,)).fetchone()
        if row is None:
            return default
        raw = row["value"]
        try:
            return json.loads(raw)
        except (ValueError, TypeError):
            return raw

    def list_facts(self, category: str | None = None) -> list[dict[str, Any]]:
        with self._connect() as conn:
            if category:
                rows = conn.execute(
                    "SELECT key, value, category, updated_at FROM facts WHERE category = ? ORDER BY key",
                    (category,),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT key, value, category, updated_at FROM facts ORDER BY category, key"
                ).fetchall()
        return [dict(r) for r in rows]

    def record_decision(self, topic: str, decision: str, rationale: str = "") -> int:
        with self._connect() as conn:
            cur = conn.execute(
                "INSERT INTO decisions (topic, decision, rationale, created_at) VALUES (?, ?, ?, ?)",
                (topic, decision, rationale, utc_now()),
            )
            return int(cur.lastrowid)

    def record_lesson(self, error_code: str, context: str, fix_applied: str, outcome: str) -> int:
        with self._connect() as conn:
            cur = conn.execute(
                "INSERT INTO lessons (error_code, context, fix_applied, outcome, created_at) VALUES (?, ?, ?, ?, ?)",
                (error_code, context, fix_applied, outcome, utc_now()),
            )
            return int(cur.lastrowid)

    def list_lessons(self, limit: int = 20) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, error_code, context, fix_applied, outcome, created_at FROM lessons ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]

    def verify_character_locks(self) -> dict[str, Any]:
        drifts: list[str] = []
        verified: list[str] = []
        with self._connect() as conn:
            for char_id, expected in CHARACTER_LOCKS.items():
                expected_hash = compute_lock_hash(expected)
                row = conn.execute(
                    "SELECT sha256 FROM character_locks WHERE character_id = ?",
                    (char_id,),
                ).fetchone()
                if row is None or row["sha256"] != expected_hash:
                    drifts.append(char_id)
                else:
                    verified.append(char_id)
        return {"ok": len(drifts) == 0, "verified": verified, "drifts": drifts}

    def record_run(
        self,
        mode: str,
        status: str,
        summary: dict[str, Any],
        duration_ms: float,
        started_at: str,
        finished_at: str | None = None,
    ) -> int:
        with self._connect() as conn:
            cur = conn.execute(
                "INSERT INTO runs (mode, status, summary_json, duration_ms, started_at, finished_at) VALUES (?, ?, ?, ?, ?, ?)",
                (mode, status, json.dumps(summary), duration_ms, started_at, finished_at or utc_now()),
            )
            return int(cur.lastrowid)

    def recent_runs(self, limit: int = 10) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, mode, status, summary_json, duration_ms, started_at, finished_at FROM runs ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        out = []
        for r in rows:
            item = dict(r)
            item["summary"] = json.loads(item.pop("summary_json"))
            out.append(item)
        return out

    def export_snapshot(self) -> Path:
        self.snapshot_path.parent.mkdir(parents=True, exist_ok=True)
        with self._connect() as conn:
            snapshot = {
                "exported_at": utc_now(),
                "character_locks": [
                    dict(r) for r in conn.execute("SELECT * FROM character_locks ORDER BY character_id").fetchall()
                ],
                "facts": [
                    dict(r) for r in conn.execute("SELECT * FROM facts ORDER BY category, key").fetchall()
                ],
                "decisions": [
                    dict(r) for r in conn.execute("SELECT * FROM decisions ORDER BY id DESC LIMIT 50").fetchall()
                ],
                "lessons": [
                    dict(r) for r in conn.execute("SELECT * FROM lessons ORDER BY id DESC LIMIT 50").fetchall()
                ],
                "recent_runs": [
                    dict(r) for r in conn.execute("SELECT * FROM runs ORDER BY id DESC LIMIT 20").fetchall()
                ],
            }
        tmp_path = self.snapshot_path.with_suffix(".json.tmp")
        tmp_path.write_text(json.dumps(snapshot, indent=2), encoding="utf-8")
        tmp_path.replace(self.snapshot_path)
        return self.snapshot_path
