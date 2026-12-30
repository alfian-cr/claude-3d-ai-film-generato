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


class TestRickClipsStorytelling(unittest.TestCase):
    """validate_story enforces the Rick Clips storytelling system in SKILL.md."""

    def _shot(self, sid, beat, narration, duration=3.0):
        return {
            "id": sid, "beat": beat, "narration": narration, "duration": duration,
            "purpose": "memajukan cerita", "visual": "aksi terlihat di diorama",
            "shotType": f"shot-{sid}", "motivation": "mengikuti aksi",
            "requiredObjects": ["mesin"], "sfx": "deru mesin",
            "transition": "kamera kontinu",
            "expectedActions": {"amel": ["walk"]},
        }

    def _story(self):
        beats = ["hook", "konflik", "eskalasi", "eskalasi", "klimaks", "payoff"]
        lines = [
            "Mesin lima ribu, antar kue tanpa macet.",
            "Tapi baut kurang tiga.",
            "Jadi penumpangnya dua.",
            "Ternyata penumpangnya tiga.",
            "Mesin jatuh ke atap.",
            "Ongkir nol rupiah!",
        ]
        # 6 shots x 3s narration beats; pad durations via repeated cycles in
        # real stories -- here scale each shot to reach the 45-90s format
        # while keeping <=3s per shot by using 20 shots.
        shots = []
        for n in range(20):
            beat = beats[min(n * len(beats) // 20, len(beats) - 1)]
            shots.append(self._shot(f"s{n:02d}", beat, lines[min(n * len(lines) // 20, 5)]))
        shots[0]["beat"] = "hook"
        shots[-1]["beat"] = "payoff"
        return shots

    def test_valid_story_passes(self) -> None:
        from muse.director import validate_story
        self.assertEqual(validate_story(self._story()), [])

    def test_missing_beat_and_slow_hook_rejected(self) -> None:
        from muse.director import validate_story
        shots = self._story()
        shots[0]["narration"] = "Suatu pagi Amel berjalan santai."
        for s in shots:
            if s["beat"] == "klimaks":
                s["beat"] = "eskalasi"
        codes = {i["code"] for i in validate_story(shots)}
        self.assertIn("SLOW_HOOK", codes)
        self.assertIn("HOOK_WITHOUT_NUMBER", codes)
        self.assertIn("MISSING_BEAT", codes)

    def test_decorative_shot_without_purpose_or_action_rejected(self) -> None:
        from muse.director import validate_story
        shots = self._story()
        shots[3]["purpose"] = ""
        shots[3]["expectedActions"] = {}
        shots[4]["narration"] = "Lalu tiba-tiba semuanya berubah."
        codes = {i["code"] for i in validate_story(shots)}
        self.assertIn("MISSING_SHOT_FIELD", codes)
        self.assertIn("NO_CHARACTER_ACTION", codes)
        self.assertIn("WEAK_CAUSAL_LINK", codes)
