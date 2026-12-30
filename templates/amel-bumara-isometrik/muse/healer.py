"""Rule-based self-healing engine with backups, rollback on failure, and lesson logging."""

from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

from .config import BACKUP_DIR, PROJECT_DIR, SAFE_SIGN_MAX_HALF_SPAN, SOURCE_DIR, ensure_dirs
from .memory import ProjectMemory, utc_now


def _backup_file(path: Path) -> Path:
    ensure_dirs()
    stamp = utc_now().replace(":", "").replace("-", "")
    dest = BACKUP_DIR / f"{path.name}.{stamp}.bak"
    shutil.copy2(path, dest)
    return dest


def _heal_sign_clipping(issue: dict[str, Any]) -> tuple[bool, str, Path | None, Path | None]:
    meta = issue.get("meta", {})
    label = meta.get("label")
    x = float(meta.get("x", 0.0))
    w = float(meta.get("w", 1.0))
    set_path = SOURCE_DIR / "set.tsx"
    if not label or not set_path.exists():
        return False, "sign target missing", None, None

    target_w = min(w, 1.08 if label == "BUMARA" else 0.96)
    max_abs_x = max(0.0, SAFE_SIGN_MAX_HALF_SPAN - (target_w / 2.0) - 0.05)
    new_x = round(max(-max_abs_x, min(max_abs_x, x)), 2)

    text = set_path.read_text(encoding="utf-8")
    pattern = re.compile(
        rf'(<Sign\s+p=\{{\[)(-?\d+(?:\.\d+)?)(,\s*[^]]+\]\}}\s+w=\{{)(\d+(?:\.\d+)?)(\}}\s+h=\{{\d+(?:\.\d+)?\}}\s+text="{re.escape(label)}")'
    )
    if not pattern.search(text):
        return False, f"pattern for Sign '{label}' not found", None, None

    backup = _backup_file(set_path)
    new_text = pattern.sub(rf"\g<1>{new_x}\g<3>{target_w}\g<5>", text, count=1)
    set_path.write_text(new_text, encoding="utf-8")
    return True, f"Adjusted Sign '{label}' x {x}->{new_x}, w {w}->{target_w}", set_path, backup


def run_unit_tests() -> dict[str, Any]:
    """Execute the MUSE automated unittest suite."""
    proc = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", "muse/tests", "-v"],
        cwd=str(PROJECT_DIR),
        capture_output=True,
        text=True,
        timeout=60,
    )
    return {
        "ok": proc.returncode == 0,
        "returncode": proc.returncode,
        "stdout": proc.stdout[-2000:],
        "stderr": proc.stderr[-2000:],
    }


def heal_issues(issues: list[dict[str, Any]], memory: ProjectMemory, verify_tests: bool = True) -> dict[str, Any]:
    """Apply safe rule-based fixes for fixable issues and roll back if verification fails."""
    actions: list[dict[str, Any]] = []
    backups: list[tuple[Path, Path]] = []

    for iss in issues:
        if not iss.get("fixable"):
            continue
        code = iss["code"]
        if code == "CORRUPT_MEMORY_SNAPSHOT":
            snap = memory.export_snapshot()
            msg = f"Regenerated memory snapshot at {snap.name}"
            memory.record_lesson(code, iss["message"], msg, "healed")
            actions.append({"code": code, "status": "healed", "detail": msg})
        elif code == "SIGN_CLIPPING_RISK":
            changed, detail, target, bak = _heal_sign_clipping(iss)
            if changed and target and bak:
                backups.append((target, bak))
                actions.append({"code": code, "status": "healed", "detail": detail})
                memory.record_lesson(code, iss["message"], detail, "pending_test")
            else:
                actions.append({"code": code, "status": "skipped", "detail": detail})

    rolled_back = False
    test_result = None
    if verify_tests and backups:
        test_result = run_unit_tests()
        if not test_result["ok"]:
            for target, bak in reversed(backups):
                shutil.copy2(bak, target)
            rolled_back = True
            memory.record_lesson("SELF_HEAL_ROLLBACK", "Unit tests failed after heal", "Restored backups", "rolled_back")
        else:
            memory.record_lesson("SELF_HEAL_VERIFIED", f"{len(backups)} fix(es) applied", "Unit tests passed", "verified")

    return {
        "healed_count": sum(1 for a in actions if a["status"] == "healed"),
        "rolled_back": rolled_back,
        "actions": actions,
        "test_result": test_result,
    }
