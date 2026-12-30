"""Scheduled background execution with PID locking, heartbeat status, and graceful stop."""

from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

from .agent import MuseAgent
from .config import (
    PROJECT_DIR,
    SCHEDULER_LOG_PATH,
    SCHEDULER_PID_PATH,
    SCHEDULER_STATUS_PATH,
    ensure_dirs,
)
from .memory import utc_now


def _write_status(data: dict[str, Any], status_path: Path = SCHEDULER_STATUS_PATH) -> None:
    ensure_dirs()
    tmp = status_path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
    tmp.replace(status_path)


def _is_pid_alive(pid: int) -> bool:
    if pid <= 0:
        return False
    try:
        os.kill(pid, 0)
    except OSError:
        return False
    return True


def scheduler_status() -> dict[str, Any]:
    ensure_dirs()
    pid = None
    alive = False
    if SCHEDULER_PID_PATH.exists():
        try:
            pid = int(SCHEDULER_PID_PATH.read_text(encoding="utf-8").strip())
            alive = _is_pid_alive(pid)
        except ValueError:
            pid = None
            alive = False
    status_data: dict[str, Any] = {}
    if SCHEDULER_STATUS_PATH.exists():
        try:
            status_data = json.loads(SCHEDULER_STATUS_PATH.read_text(encoding="utf-8"))
        except ValueError:
            status_data = {}
    return {
        "running": alive,
        "pid": pid if alive else None,
        "state": "running" if alive else status_data.get("state", "stopped"),
        "last_heartbeat": status_data.get("last_heartbeat"),
        "cycles_completed": status_data.get("cycles_completed", 0),
        "interval_seconds": status_data.get("interval_seconds"),
        "last_cycle_ok": status_data.get("last_cycle_ok"),
        "log_path": str(SCHEDULER_LOG_PATH),
    }


def run_scheduler_loop(
    interval_seconds: int = 300,
    max_cycles: int = 0,
    with_qc: bool = False,
) -> dict[str, Any]:
    """Run the autonomous agent on a schedule (max_cycles=0 means run until stopped)."""
    ensure_dirs()
    interval = max(1, int(interval_seconds))
    stop_flag = {"stop": False}

    def _handle_stop(_signum: int, _frame: Any) -> None:
        stop_flag["stop"] = True

    signal.signal(signal.SIGTERM, _handle_stop)
    signal.signal(signal.SIGINT, _handle_stop)

    SCHEDULER_PID_PATH.write_text(str(os.getpid()), encoding="utf-8")
    agent = MuseAgent()
    cycles = 0
    last_ok = None

    _write_status(
        {
            "state": "running",
            "pid": os.getpid(),
            "interval_seconds": interval,
            "cycles_completed": cycles,
            "last_heartbeat": utc_now(),
            "last_cycle_ok": last_ok,
        }
    )

    try:
        while not stop_flag["stop"]:
            res = agent.run_cycle(with_qc=with_qc, drain_queue=True, mode="scheduled")
            cycles += 1
            last_ok = bool(res.get("ok"))
            _write_status(
                {
                    "state": "running",
                    "pid": os.getpid(),
                    "interval_seconds": interval,
                    "cycles_completed": cycles,
                    "last_heartbeat": utc_now(),
                    "last_cycle_ok": last_ok,
                }
            )
            if max_cycles > 0 and cycles >= max_cycles:
                break
            slept = 0.0
            while slept < interval and not stop_flag["stop"]:
                step = min(1.0, interval - slept)
                time.sleep(step)
                slept += step
    finally:
        if SCHEDULER_PID_PATH.exists():
            try:
                if SCHEDULER_PID_PATH.read_text(encoding="utf-8").strip() == str(os.getpid()):
                    SCHEDULER_PID_PATH.unlink()
            except OSError:
                pass
        _write_status(
            {
                "state": "stopped",
                "pid": None,
                "interval_seconds": interval,
                "cycles_completed": cycles,
                "last_heartbeat": utc_now(),
                "last_cycle_ok": last_ok,
            }
        )

    return {"ok": True, "cycles_completed": cycles, "last_cycle_ok": last_ok}


def start_background_scheduler(interval_seconds: int = 300, max_cycles: int = 0, with_qc: bool = False) -> dict[str, Any]:
    ensure_dirs()
    st = scheduler_status()
    if st["running"]:
        return {"ok": True, "already_running": True, **st}

    log_file = SCHEDULER_LOG_PATH.open("a", encoding="utf-8")
    cmd = [
        sys.executable,
        "-m",
        "muse.cli",
        "schedule-worker",
        "--interval",
        str(interval_seconds),
        "--max-cycles",
        str(max_cycles),
    ]
    if with_qc:
        cmd.append("--with-qc")

    proc = subprocess.Popen(
        cmd,
        cwd=str(PROJECT_DIR),
        stdout=log_file,
        stderr=subprocess.STDOUT,
        stdin=subprocess.DEVNULL,
        start_new_session=True,
    )
    time.sleep(0.4)
    return {"ok": True, "already_running": False, "pid": proc.pid, "log_path": str(SCHEDULER_LOG_PATH)}


def stop_background_scheduler(timeout_s: float = 5.0) -> dict[str, Any]:
    st = scheduler_status()
    if not st["running"] or not st["pid"]:
        return {"ok": True, "was_running": False}
    pid = int(st["pid"])
    try:
        os.kill(pid, signal.SIGTERM)
    except OSError:
        return {"ok": True, "was_running": False}
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        if not _is_pid_alive(pid):
            return {"ok": True, "was_running": True, "stopped_pid": pid}
        time.sleep(0.1)
    try:
        os.kill(pid, signal.SIGKILL)
    except OSError:
        pass
    return {"ok": True, "was_running": True, "stopped_pid": pid, "forced": True}
