"""Automated test suite for MUSE AI Autonomous Animation Engine."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from muse.agent import MuseAgent
from muse.diagnostics import run_audit
from muse.memory import ProjectMemory
from muse.optimizer import ResultCache, hash_files
from muse.queue import TaskQueue


class TestProjectMemory(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.mem = ProjectMemory(db_path=root / "mem.db", snapshot_path=root / "snap.json")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_facts_and_snapshot(self) -> None:
        self.mem.set_fact("theme", "diorama-isometrik", category="design")
        self.mem.set_fact("fps", 30, category="render")
        self.assertEqual(self.mem.get_fact("theme"), "diorama-isometrik")
        self.assertEqual(self.mem.get_fact("fps"), 30)
        snap_path = self.mem.export_snapshot()
        self.assertTrue(snap_path.exists())
        data = json.loads(snap_path.read_text(encoding="utf-8"))
        self.assertEqual(len(data["character_locks"]), 2)

    def test_character_locks_intact(self) -> None:
        res = self.mem.verify_character_locks()
        self.assertTrue(res["ok"])
        self.assertEqual(sorted(res["verified"]), ["amel", "bumara"])
        self.assertEqual(res["drifts"], [])

    def test_lessons_and_runs(self) -> None:
        self.mem.record_lesson("TEST_ERR", "unit test", "applied fix", "healed")
        lessons = self.mem.list_lessons(5)
        self.assertEqual(len(lessons), 1)
        self.assertEqual(lessons[0]["error_code"], "TEST_ERR")
        self.mem.record_run("unit", "ok", {"checks": 3}, 12.5, "2026-12-30T00:00:00+00:00")
        runs = self.mem.recent_runs(5)
        self.assertEqual(len(runs), 1)
        self.assertEqual(runs[0]["status"], "ok")


class TestTaskQueueAndCheckpoints(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.db = Path(self.tmp.name) / "q.db"
        self.q = TaskQueue(db_path=self.db)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_priority_and_recovery(self) -> None:
        low_id = self.q.enqueue("low", "snapshot", priority=80)
        high_id = self.q.enqueue("high", "audit", priority=10)
        first = self.q.claim_next()
        self.assertIsNotNone(first)
        self.assertEqual(first["id"], high_id)
        # Simulate crash leaving task in 'running' state
        recovered = self.q.recover_stale_tasks()
        self.assertEqual(recovered, 1)
        # Re-claim should return the recovered task
        again = self.q.claim_next()
        self.assertEqual(again["id"], high_id)
        self.q.complete(high_id)
        nxt = self.q.claim_next()
        self.assertEqual(nxt["id"], low_id)
        self.q.complete(low_id)
        stats = self.q.stats()
        self.assertEqual(stats["done"], 2)
        self.assertEqual(stats["pending"], 0)

    def test_checkpoints(self) -> None:
        self.q.save_checkpoint("run-abc", "audit", "done", {"errors": 0})
        self.q.save_checkpoint("run-abc", "heal", "done", {"healed": 0})
        done = self.q.completed_steps("run-abc")
        self.assertEqual(done, {"audit", "heal"})


class TestOptimizerAndAudit(unittest.TestCase):
    def test_cache_and_hash(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            f = root / "sample.txt"
            f.write_text("v1", encoding="utf-8")
            fp1 = hash_files([f])
            cache = ResultCache(index_path=root / "cache.json")
            cache.set("demo", fp1, {"ok": True})
            self.assertEqual(cache.get("demo", fp1), {"ok": True})
            f.write_text("v2", encoding="utf-8")
            fp2 = hash_files([f])
            self.assertNotEqual(fp1, fp2)
            self.assertIsNone(cache.get("demo", fp2))

    def test_project_audit_passes_and_preserves_characters(self) -> None:
        report = run_audit(use_cache=False)
        self.assertTrue(report["ok"], f"Audit failed: {report['issues']}")
        self.assertTrue(report["character_locks"]["ok"])
        self.assertEqual(report["counts"]["errors"], 0)
        # Should honestly flag external engine deps as info, not errors
        dep_infos = [i for i in report["issues"] if i["code"] == "EXTERNAL_ENGINE_DEP"]
        self.assertGreater(len(dep_infos), 0)

    def test_agent_cycle_skip_qc_and_checkpoint_resume(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            mem = ProjectMemory(db_path=root / "m.db", snapshot_path=root / "s.json")
            q = TaskQueue(db_path=root / "m.db")
            q.enqueue("snap-1", "snapshot", priority=10)
            agent = MuseAgent(memory=mem, queue=q)
            res = agent.run_cycle(run_id="r-test-1", with_qc=False, force=True)
            self.assertTrue(res["ok"])
            self.assertEqual(q.stats()["done"], 1)
            # Second call with same run_id resumes from checkpoints
            res2 = agent.run_cycle(run_id="r-test-1", with_qc=False, force=False)
            self.assertIn("audit", res2["resumed_steps"])
            self.assertIn("queue", res2["resumed_steps"])


if __name__ == "__main__":
    unittest.main()
