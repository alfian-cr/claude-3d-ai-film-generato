"""CLI interface for MUSE AI Autonomous Animation Engine."""

from __future__ import annotations

import argparse
import json
import sys

from . import __engine_name__, __version__
from .agent import MuseAgent
from .diagnostics import run_audit
from .healer import run_unit_tests
from .memory import ProjectMemory
from .qc import run_animation_qc
from .queue import TaskQueue
from .scheduler import (
    run_scheduler_loop,
    scheduler_status,
    start_background_scheduler,
    stop_background_scheduler,
)


def _dump(obj: object) -> None:
    print(json.dumps(obj, indent=2, ensure_ascii=False))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="muse", description=f"{__engine_name__} v{__version__}")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_audit = sub.add_parser("audit", help="Run automatic error detection and source audit")
    p_audit.add_argument("--no-cache", action="store_true")

    p_run = sub.add_parser("run", help="Run one autonomous agent cycle")
    p_run.add_argument("--run-id", default=None)
    p_run.add_argument("--skip-qc", action="store_true")
    p_run.add_argument("--with-tests", action="store_true")
    p_run.add_argument("--force", action="store_true")

    p_qc = sub.add_parser("qc", help="Run automatic animation QC via headless Chromium")
    p_qc.add_argument("--no-cache", action="store_true")

    sub.add_parser("test", help="Run automated unit tests")

    p_enq = sub.add_parser("enqueue", help="Add a task to the persistent priority queue")
    p_enq.add_argument("name")
    p_enq.add_argument("kind", choices=["audit", "qc", "test", "heal", "snapshot"])
    p_enq.add_argument("--priority", type=int, default=50)
    p_enq.add_argument("--payload", default="{}")

    sub.add_parser("queue", help="Show task queue stats and recent tasks")
    sub.add_parser("memory", help="Show persistent project memory snapshot summary")
    sub.add_parser("status", help="Show overall MUSE engine and scheduler status")

    p_sched = sub.add_parser("schedule", help="Manage scheduled background execution")
    p_sched.add_argument("action", choices=["start", "stop", "status"])
    p_sched.add_argument("--interval", type=int, default=300)
    p_sched.add_argument("--max-cycles", type=int, default=0)
    p_sched.add_argument("--with-qc", action="store_true")

    p_worker = sub.add_parser("schedule-worker", help=argparse.SUPPRESS)
    p_worker.add_argument("--interval", type=int, default=300)
    p_worker.add_argument("--max-cycles", type=int, default=0)
    p_worker.add_argument("--with-qc", action="store_true")

    args = parser.parse_args(argv)

    if args.cmd == "audit":
        res = run_audit(use_cache=not args.no_cache)
        _dump(res)
        return 0 if res["ok"] else 1

    if args.cmd == "run":
        res = MuseAgent().run_cycle(
            run_id=args.run_id,
            with_qc=not args.skip_qc,
            with_tests=args.with_tests,
            force=args.force,
        )
        _dump(res)
        return 0 if res["ok"] else 1

    if args.cmd == "qc":
        res = run_animation_qc(use_cache=not args.no_cache)
        _dump(res)
        return 0 if res["ok"] else 1

    if args.cmd == "test":
        res = run_unit_tests()
        _dump(res)
        return 0 if res["ok"] else 1

    if args.cmd == "enqueue":
        q = TaskQueue()
        tid = q.enqueue(args.name, args.kind, payload=json.loads(args.payload), priority=args.priority)
        _dump({"ok": True, "task_id": tid, "stats": q.stats()})
        return 0

    if args.cmd == "queue":
        q = TaskQueue()
        _dump({"stats": q.stats(), "tasks": q.list_tasks(limit=20)})
        return 0

    if args.cmd == "memory":
        mem = ProjectMemory()
        mem.export_snapshot()
        _dump(
            {
                "character_locks": mem.verify_character_locks(),
                "facts": mem.list_facts(),
                "recent_lessons": mem.list_lessons(limit=10),
                "recent_runs": mem.recent_runs(limit=5),
            }
        )
        return 0

    if args.cmd == "status":
        mem = ProjectMemory()
        q = TaskQueue()
        _dump(
            {
                "engine": __engine_name__,
                "version": __version__,
                "character_locks": mem.verify_character_locks(),
                "queue_stats": q.stats(),
                "scheduler": scheduler_status(),
                "recent_runs": mem.recent_runs(limit=3),
            }
        )
        return 0

    if args.cmd == "schedule":
        if args.action == "start":
            _dump(start_background_scheduler(args.interval, args.max_cycles, args.with_qc))
            return 0
        if args.action == "stop":
            _dump(stop_background_scheduler())
            return 0
        _dump(scheduler_status())
        return 0

    if args.cmd == "schedule-worker":
        res = run_scheduler_loop(args.interval, args.max_cycles, args.with_qc)
        _dump(res)
        return 0

    return 2


if __name__ == "__main__":
    sys.exit(main())
