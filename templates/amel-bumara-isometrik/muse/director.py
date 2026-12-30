"""Automatic Storyboard Validator & Continuity Checker for MUSE Narrative Director.

Validates before and after rendering:
1. Every shot has non-empty narration, camera motivation, and required objects.
2. No two consecutive shots repeat the same camera shotType.
3. No character randomly teleports across shot boundaries (strict Euclidean continuity check).
4. Actual character actions performed inside each shot match the narrated expectedActions.
5. World props progress monotonically where required (door stays open, lid stays lifted).
"""

from __future__ import annotations

import math
import re
from typing import Any


MAX_CUT_TELEPORT_DIST = 0.25
MAX_WORDS_PER_SECOND = 2.5
MAX_SHOT_SECONDS = 3.0
SLOW_HOOK = re.compile(r"^\W*(suatu (pagi|hari|siang|sore|malam)|pada suatu)\b", re.I)
WEAK_LINK = re.compile(r"\b(tiba-tiba|lalu)\b", re.I)


def validate_story(shots: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Technical storytelling checks. They cannot judge whether a story is funny."""
    issues: list[dict[str, Any]] = []

    def add(code: str, shot: str, message: str) -> None:
        issues.append({"code": code, "shot": shot, "message": message})

    for i, s in enumerate(shots):
        sid = s["id"]
        text = str(s.get("narration", ""))
        duration = float(s.get("duration", 0))
        if i == 0 and SLOW_HOOK.search(text):
            add("SLOW_HOOK", sid, "Hook lambat: langsung ke kejadian anehnya")
        if WEAK_LINK.search(text):
            add("WEAK_CAUSAL_LINK", sid, "Ganti 'tiba-tiba'/'lalu' dengan sebab-akibat")
        if duration <= 0:
            add("MISSING_DURATION", sid, "Durasi shot belum diisi")
            continue
        if len(text.split()) / duration > MAX_WORDS_PER_SECOND:
            add("NARRATION_TOO_FAST", sid, "Narasi lebih dari 2,5 kata per detik")
        if duration > MAX_SHOT_SECONDS:
            add("SHOT_TOO_LONG", sid, "Shot lebih dari 3 detik")

    for s in shots:
        if not any(s.get("expectedActions", {}).values()):
            add("NO_CHARACTER_ACTION", s["id"], "Shot tanpa aksi karakter")
    if shots and not any(s.get("beat") == "payoff" for s in shots):
        add("MISSING_PAYOFF", shots[-1]["id"], "Tandai shot penutup dengan beat: 'payoff'")
    return issues


def _dist3(a: list[float], b: list[float]) -> float:
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)


def validate_storyboard_and_continuity(
    storyboard: dict[str, Any],
    shot_samples: dict[str, list[dict[str, Any]]],
) -> dict[str, Any]:
    """Validate narration-to-action alignment, camera variety, and spatial/prop continuity."""
    issues: list[dict[str, Any]] = []
    shots = storyboard.get("shots", [])
    if not shots:
        return {"ok": False, "issues": [{"code": "EMPTY_STORYBOARD", "message": "No shots found"}]}

    issues.extend(validate_story(shots))

    # 1. Check metadata completeness & camera variety (no consecutive repeated shot types)
    prev_type = None
    for s in shots:
        sid = s["id"]
        stype = s.get("shotType", "")
        if not s.get("narration"):
            issues.append({"code": "MISSING_NARRATION", "shot": sid, "message": "Shot lacks narration"})
        if not s.get("motivation"):
            issues.append({"code": "MISSING_MOTIVATION", "shot": sid, "message": "Camera move lacks story motivation"})
        if not s.get("requiredObjects"):
            issues.append({"code": "MISSING_OBJECTS", "shot": sid, "message": "No required objects defined"})
        if prev_type and stype == prev_type:
            issues.append({
                "code": "REPEATED_CAMERA_TYPE",
                "shot": sid,
                "message": f"Consecutive shots repeat camera type '{stype}'",
            })
        prev_type = stype

        # 2. Check narration-to-action match using sampled runtime states
        samples = shot_samples.get(sid, [])
        expected = s.get("expectedActions", {})
        for char_id, req_actions in expected.items():
            seen_actions = {
                smp["cast"][char_id]["action"]
                for smp in samples
                if char_id in smp.get("cast", {})
            }
            for act in req_actions:
                if act not in seen_actions:
                    issues.append({
                        "code": "ACTION_MISMATCH",
                        "shot": sid,
                        "message": f"{char_id} did not perform narrated action '{act}' (seen: {sorted(seen_actions)})",
                    })

    # 3. Check spatial & prop continuity across shot boundaries (zero random teleporting!)
    for idx in range(1, len(shots)):
        prev_s = shots[idx - 1]
        curr_s = shots[idx]
        prev_samples = shot_samples.get(prev_s["id"], [])
        curr_samples = shot_samples.get(curr_s["id"], [])
        if not prev_samples or not curr_samples:
            continue
        end_state = prev_samples[-1]
        start_state = curr_samples[0]

        for char_id in set(end_state.get("cast", {})) & set(start_state.get("cast", {})):
            p_end = end_state["cast"][char_id]["position"]
            p_start = start_state["cast"][char_id]["position"]
            jump = _dist3(p_end, p_start)
            if jump > MAX_CUT_TELEPORT_DIST:
                issues.append({
                    "code": "TELEPORT_CONTINUITY_ERROR",
                    "shot": curr_s["id"],
                    "message": f"{char_id} jumped {jump:.2f}m between {prev_s['id']} and {curr_s['id']}",
                })

        for prop_key in ("doorOpen", "lidLift"):
            v_prev = float(end_state.get("worldProps", {}).get(prop_key, 0.0))
            v_curr = float(start_state.get("worldProps", {}).get(prop_key, 0.0))
            if v_curr + 0.05 < v_prev:
                issues.append({
                    "code": "PROP_CONTINUITY_RESET",
                    "shot": curr_s["id"],
                    "message": f"Prop '{prop_key}' reset from {v_prev:.2f} to {v_curr:.2f} across cut",
                })

    return {
        "ok": len(issues) == 0,
        "shot_count": len(shots),
        "unique_shot_types": sorted({s.get("shotType", "") for s in shots}),
        "total_duration": round(sum(float(s.get("duration", 0)) for s in shots), 2),
        "issues": issues,
    }
