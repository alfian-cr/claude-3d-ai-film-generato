"""MUSE AI Autonomous Animation Agent orchestrating audit, heal, test, QC, queue, and memory."""

from __future__ import annotations

import uuid
from typing import Any

from .config import ensure_dirs
from .diagnostics import run_audit
from .healer import heal_issues, run_unit_tests
from .memory import ProjectMemory, utc_now
from .optimizer import measure_ms
from .qc import run_animation_qc
from .queue import TaskQueue


class MuseAgent:
    """Autonomous orchestration loop with checkpoint recovery and persistent memory."""

    def __init__(self, memory: ProjectMemory | None = None, queue: TaskQueue | None = None):
        ensure_dirs()
        self.memory = memory or ProjectMemory()
        self.queue = queue or TaskQueue()

    def _execute_task(self, task: dict[str, Any]) -> dict[str, Any]:
        kind = task["kind"]
        payload = task.get("payload") or {}
        if kind == "audit":
            return run_audit(use_cache=not payload.get("force", False), memory=self.memory)
        if kind == "qc":
            return run_animation_qc(
                times=payload.get("times"),
                use_cache=not payload.get("force", False),
            )
        if kind == "test":
            return run_unit_tests()
        if kind == "heal":
            audit = run_audit(use_cache=False, memory=self.memory)
            return heal_issues(audit["issues"], self.memory, verify_tests=True)
        if kind == "snapshot":
            path = self.memory.export_snapshot()
            return {"ok": True, "snapshot": str(path)}
        raise ValueError(f"Unsupported task kind: {kind}")

    def drain_queue(self, max_tasks: int = 10) -> list[dict[str, Any]]:
        recovered = self.queue.recover_stale_tasks()
        results: list[dict[str, Any]] = []
        if recovered:
            self.memory.record_lesson(
                "QUEUE_RECOVERY",
                f"Found {recovered} interrupted task(s)",
                "Reset stale running tasks back to pending/failed",
                "recovered",
            )
        for _ in range(max_tasks):
            task = self.queue.claim_next()
            if task is None:
                break
            try:
                out = self._execute_task(task)
                if out.get("ok", True):
                    self.queue.complete(task["id"])
                    results.append({"id": task["id"], "name": task["name"], "status": "done", "ok": True})
                else:
                    self.queue.fail(task["id"], f"Task returned ok=False: {task['kind']}")
                    results.append({"id": task["id"], "name": task["name"], "status": "requeued_or_failed", "ok": False})
            except Exception as exc:  # noqa: BLE001
                self.queue.fail(task["id"], str(exc))
                results.append({"id": task["id"], "name": task["name"], "status": "error", "error": str(exc), "ok": False})
        return results

    def run_cycle(
        self,
        run_id: str | None = None,
        with_qc: bool = True,
        with_tests: bool = False,
        force: bool = False,
        drain_queue: bool = True,
        mode: str = "autonomous",
    ) -> dict[str, Any]:
        """Run one full checkpointed autonomous cycle."""
        rid = run_id or f"run-{uuid.uuid4().hex[:10]}"
        started_at = utc_now()
        done_steps = self.queue.completed_steps(rid)
        summary: dict[str, Any] = {"run_id": rid, "resumed_steps": sorted(done_steps)}

        with measure_ms() as timer:
            # Step 1: recover & drain queued tasks
            if "queue" not in done_steps:
                q_results = self.drain_queue() if drain_queue else []
                summary["queue_results"] = q_results
                self.queue.save_checkpoint(rid, "queue", "done", {"count": len(q_results)})

            # Step 2: static audit + automatic error detection
            if "audit" not in done_steps:
                audit = run_audit(use_cache=not force, memory=self.memory)
                summary["audit"] = {
                    "ok": audit["ok"],
                    "cache_hit": audit["cache_hit"],
                    "duration_ms": audit["duration_ms"],
                    "counts": audit["counts"],
                    "character_locks": audit["character_locks"],
                }
                self.queue.save_checkpoint(rid, "audit", "done", summary["audit"])
            else:
                audit = run_audit(use_cache=True, memory=self.memory)

            # Step 3: self-healing if fixable issues exist
            if "heal" not in done_steps:
                fixable = [i for i in audit["issues"] if i.get("fixable")]
                if fixable:
                    heal = heal_issues(fixable, self.memory, verify_tests=True)
                    summary["heal"] = heal
                    # Re-audit after healing
                    audit = run_audit(use_cache=False, memory=self.memory)
                    summary["audit_after_heal"] = audit["counts"]
                else:
                    summary["heal"] = {"healed_count": 0, "rolled_back": False, "actions": []}
                self.queue.save_checkpoint(rid, "heal", "done", {"healed": summary["heal"]["healed_count"]})

            # Step 4: optional automated unit tests
            if with_tests and "tests" not in done_steps:
                t_res = run_unit_tests()
                summary["tests"] = {"ok": t_res["ok"], "returncode": t_res["returncode"]}
                self.queue.save_checkpoint(rid, "tests", "done", summary["tests"])

            # Step 5: optional automatic animation QC
            if with_qc and "qc" not in done_steps:
                qc = run_animation_qc(use_cache=not force)
                summary["qc"] = {
                    "ok": qc["ok"],
                    "cache_hit": qc["cache_hit"],
                    "duration_ms": qc["duration_ms"],
                    "console_errors": qc["console_errors"],
                    "metrics": qc["metrics"],
                    "contact_sheet": qc["contact_sheet"],
                }
                self.queue.save_checkpoint(rid, "qc", "done", {"ok": qc["ok"]})

            # Step 6: persist facts & export memory snapshot
            self.memory.set_fact("last_run_id", rid, category="runtime")
            self.memory.set_fact("last_audit_counts", audit["counts"], category="quality")
            self.memory.set_fact("characters_locked", ["amel", "bumara"], category="identity")
            snap = self.memory.export_snapshot()
            summary["snapshot"] = str(snap)

        ok = bool(
            audit["ok"]
            and (summary.get("tests", {}).get("ok", True))
            and (summary.get("qc", {}).get("ok", True))
        )
        summary["ok"] = ok
        summary["duration_ms"] = timer["ms"]
        self.memory.record_run(
            mode=mode,
            status="ok" if ok else "issues_found",
            summary=summary,
            duration_ms=timer["ms"],
            started_at=started_at,
        )
        return summary
