"""Automatic error detection and static/structural audit for the MUSE engine."""

from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from .config import (
    CHARACTER_LOCKS,
    LOCAL_ENGINE_DIR,
    LOCAL_ENGINE_HTML,
    REQUIRED_PROJECT_FILES,
    SAFE_SIGN_MAX_HALF_SPAN,
    SKILL_MD,
    SNAPSHOT_PATH,
    SOURCE_DIR,
    ensure_dirs,
)
from .memory import ProjectMemory
from .optimizer import ResultCache, hash_files, measure_ms


def _issue(code: str, severity: str, category: str, message: str, file: str = "", fixable: bool = False, meta: dict[str, Any] | None = None) -> dict[str, Any]:
    return {
        "code": code,
        "severity": severity,  # error | warning | info
        "category": category,  # missing_file | identity | dependency | timeline | framing | config | state
        "message": message,
        "file": file,
        "fixable": fixable,
        "meta": meta or {},
    }


def _check_required_files() -> list[dict[str, Any]]:
    issues = []
    for p in REQUIRED_PROJECT_FILES:
        if not p.exists():
            issues.append(
                _issue("MISSING_FILE", "error", "missing_file", f"Required file missing: {p.name}", str(p))
            )
    return issues


def _check_character_identity() -> list[dict[str, Any]]:
    issues = []
    if not SKILL_MD.exists():
        return [_issue("MISSING_SKILL", "error", "identity", "SKILL.md is missing", str(SKILL_MD))]
    text = SKILL_MD.read_text(encoding="utf-8")
    for char_id, spec in CHARACTER_LOCKS.items():
        if f"{char_id}:" not in text:
            issues.append(
                _issue("IDENTITY_MISSING", "error", "identity", f"Character definition '{char_id}' missing in SKILL.md", str(SKILL_MD))
            )
        for field in ("skin", "hair", "main", "second", "accent"):
            expected_val = str(spec[field])
            if expected_val not in text:
                issues.append(
                    _issue(
                        "IDENTITY_DRIFT",
                        "error",
                        "identity",
                        f"Character '{char_id}' field '{field}' expected '{expected_val}' not found in SKILL.md",
                        str(SKILL_MD),
                    )
                )
    stage_path = SOURCE_DIR / "stage.ts"
    if stage_path.exists():
        st = stage_path.read_text(encoding="utf-8")
        for char_id in CHARACTER_LOCKS:
            if f"who:'{char_id}'" not in st and f'who: "{char_id}"' not in st and f"who: '{char_id}'" not in st:
                issues.append(
                    _issue("CHARACTER_UNUSED", "warning", "identity", f"Character '{char_id}' not found in stage.ts", str(stage_path))
                )
    return issues


def _check_external_imports() -> list[dict[str, Any]]:
    issues = []
    import_re = re.compile(r"""from\s+['"](\.\./\.\./engine/[^'"]+)['"]""")
    for ts_file in sorted(SOURCE_DIR.glob("*.ts*")):
        text = ts_file.read_text(encoding="utf-8")
        for match in import_re.finditer(text):
            imp = match.group(1)
            resolved = (ts_file.parent / imp).resolve()
            if not resolved.exists() and not resolved.with_suffix(".ts").exists() and not resolved.with_suffix(".tsx").exists():
                issues.append(
                    _issue(
                        "EXTERNAL_ENGINE_DEP",
                        "info",
                        "dependency",
                        f"External animated-shorts-kit import not bundled locally: {imp}",
                        str(ts_file),
                        fixable=False,
                        meta={"import": imp},
                    )
                )
    return issues


def _check_timeline() -> list[dict[str, Any]]:
    issues = []
    tl_path = SOURCE_DIR / "timeline.ts"
    if not tl_path.exists():
        return issues
    text = tl_path.read_text(encoding="utf-8")
    m = re.search(r"SHOT_START[^=]*=\s*(\{[^}]+\})", text)
    if m:
        pairs = re.findall(r'"([^"]+)"\s*:\s*(\d+(?:\.\d+)?)', m.group(1))
        prev = -1.0
        for name, val_s in pairs:
            val = float(val_s)
            if val < prev:
                issues.append(
                    _issue("TIMELINE_ORDER", "error", "timeline", f"Shot '{name}' starts at {val} < previous {prev}", str(tl_path))
                )
            prev = val
    wm = re.search(r"WORDS[^=]*=\s*(\[[\s\S]*?\]);", text)
    if wm:
        triples = re.findall(r'\["([^"]+)"\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\]', wm.group(1))
        for word, s_s, e_s in triples:
            s_v, e_v = float(s_s), float(e_s)
            if e_v <= s_v:
                issues.append(
                    _issue("WORD_TIMING_INVALID", "error", "timeline", f"Word '{word}' has invalid timing [{s_v}, {e_v}]", str(tl_path))
                )
    return issues


def _check_sign_framing() -> list[dict[str, Any]]:
    """Check floating hook Signs in set.tsx against safe 9:16 horizontal span."""
    issues = []
    set_path = SOURCE_DIR / "set.tsx"
    if not set_path.exists():
        return issues
    text = set_path.read_text(encoding="utf-8")
    sign_re = re.compile(
        r'<Sign\s+p=\{\[(-?\d+(?:\.\d+)?),\s*[^]]+\]\}\s+w=\{(\d+(?:\.\d+)?)\}\s+h=\{(\d+(?:\.\d+)?)\}\s+text="([^"]+)"'
    )
    for m in sign_re.finditer(text):
        x = float(m.group(1))
        w = float(m.group(2))
        label = m.group(4)
        # Only enforce tight 9:16 close-up span on floating character name signs
        if label in {"AMEL", "BUMARA"}:
            outer = abs(x) + (w / 2.0)
            if outer > SAFE_SIGN_MAX_HALF_SPAN:
                issues.append(
                    _issue(
                        "SIGN_CLIPPING_RISK",
                        "warning",
                        "framing",
                        f"Sign '{label}' outer edge {outer:.2f} exceeds safe close-up span {SAFE_SIGN_MAX_HALF_SPAN:.2f}",
                        str(set_path),
                        fixable=True,
                        meta={"label": label, "x": x, "w": w, "outer": round(outer, 3)},
                    )
                )
    return issues


def _check_json_integrity() -> list[dict[str, Any]]:
    issues = []
    ts_cfg = SOURCE_DIR / "tsconfig.json"
    if ts_cfg.exists():
        try:
            json.loads(ts_cfg.read_text(encoding="utf-8"))
        except ValueError as exc:
            issues.append(_issue("INVALID_JSON", "error", "config", f"Invalid tsconfig.json: {exc}", str(ts_cfg)))
    if SNAPSHOT_PATH.exists():
        try:
            json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))
        except ValueError as exc:
            issues.append(
                _issue("CORRUPT_MEMORY_SNAPSHOT", "warning", "state", f"Corrupt memory snapshot JSON: {exc}", str(SNAPSHOT_PATH), fixable=True)
            )
    return issues


def _check_local_engine() -> list[dict[str, Any]]:
    issues = []
    if not LOCAL_ENGINE_HTML.exists():
        issues.append(_issue("LOCAL_ENGINE_MISSING", "error", "dependency", "Repo engine/index.html not found", str(LOCAL_ENGINE_HTML)))
        return issues
    html = LOCAL_ENGINE_HTML.read_text(encoding="utf-8")
    for token in ("__CINEMA_API__", "buildDioramaWorld", "amel", "bumara"):
        if token not in html:
            issues.append(
                _issue("LOCAL_ENGINE_CONTRACT", "error", "dependency", f"Expected '{token}' in engine/index.html", str(LOCAL_ENGINE_HTML))
            )
    for mod in ("camera.js", "characters.js", "pbr_textures.js", "world_diorama.js"):
        if not (LOCAL_ENGINE_DIR / mod).exists():
            issues.append(_issue("LOCAL_ENGINE_MODULE_MISSING", "error", "dependency", f"Missing engine/{mod}", str(LOCAL_ENGINE_DIR / mod)))
    return issues


def run_audit(use_cache: bool = True, memory: ProjectMemory | None = None) -> dict[str, Any]:
    """Run full parallel static audit with optional SHA-256 content-hash caching."""
    ensure_dirs()
    files_to_hash = list(REQUIRED_PROJECT_FILES) + [LOCAL_ENGINE_HTML, SNAPSHOT_PATH]
    fp = hash_files(files_to_hash)
    cache = ResultCache()
    if use_cache:
        cached = cache.get("audit", fp)
        if cached is not None:
            out = dict(cached)
            out["cache_hit"] = True
            return out

    checks = [
        _check_required_files,
        _check_character_identity,
        _check_external_imports,
        _check_timeline,
        _check_sign_framing,
        _check_json_integrity,
        _check_local_engine,
    ]
    issues: list[dict[str, Any]] = []
    with measure_ms() as timer:
        with ThreadPoolExecutor(max_workers=4) as pool:
            for result in pool.map(lambda fn: fn(), checks):
                issues.extend(result)

    mem = memory or ProjectMemory()
    lock_check = mem.verify_character_locks()
    if not lock_check["ok"]:
        issues.append(
            _issue(
                "MEMORY_LOCK_DRIFT",
                "error",
                "identity",
                f"Character lock drift in memory DB: {lock_check['drifts']}",
                str(mem.db_path),
            )
        )

    errors = [i for i in issues if i["severity"] == "error"]
    warnings = [i for i in issues if i["severity"] == "warning"]
    infos = [i for i in issues if i["severity"] == "info"]
    fixable = [i for i in issues if i.get("fixable")]

    report = {
        "ok": len(errors) == 0,
        "cache_hit": False,
        "fingerprint": fp[:16],
        "duration_ms": timer["ms"],
        "counts": {
            "errors": len(errors),
            "warnings": len(warnings),
            "infos": len(infos),
            "fixable": len(fixable),
        },
        "character_locks": lock_check,
        "issues": issues,
        "source_files": sorted(p.name for p in SOURCE_DIR.iterdir() if p.is_file()) if SOURCE_DIR.exists() else [],
    }
    cache.set("audit", fp, report)
    return report
