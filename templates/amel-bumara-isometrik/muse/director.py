"""Automatic Storyboard Validator & Continuity Checker for MUSE Narrative Director.

Rick Clips style storytelling gate (see SKILL.md "Storytelling — Sistem
Rick Clips Style"). Validates before and after rendering:
1. Story structure is complete and ordered: hook -> konflik -> eskalasi
   -> klimaks -> payoff. No jumping straight to the climax.
2. Hook states a promise/stakes with a concrete number, never a slow
   "Suatu pagi..." opening; narration links cause and effect
   (tapi/jadi/gara-gara/ternyata/makanya), not "lalu"/"tiba-tiba".
3. Every shot carries the production format: purpose (story job), visual,
   character action, camera type + motivation, required objects, SFX,
   and transition. A shot without a story purpose is decoration: reject.
4. No two consecutive shots repeat the same camera shotType.
5. No character randomly teleports across shot boundaries (strict Euclidean continuity check).
6. Actual character actions performed inside each shot match the narrated expectedActions.
7. World props progress monotonically where required (door stays open, lid stays lifted).
"""

from __future__ import annotations

import math
import re
from typing import Any


MAX_CUT_TELEPORT_DIST = 0.25
MAX_WORDS_PER_SECOND = 2.5
MAX_SHOT_SECONDS = 3.0
MIN_STORY_SECONDS = 45.0
MAX_STORY_SECONDS = 90.0
SLOW_HOOK = re.compile(r"^\W*(suatu (pagi|hari|siang|sore|malam)|pada suatu)\b", re.I)
WEAK_LINK = re.compile(r"\b(tiba-tiba|lalu)\b", re.I)
NUMBER_WORD = re.compile(
    r"(\d|\b(satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|"
    r"belas|puluh|ratus|ribu|juta|miliar|nol|setengah|separuh)\b)",
    re.I,
)
# Ordered story beats; every story must pass through all of them in order.
BEAT_ORDER = ["hook", "konflik", "eskalasi", "klimaks", "payoff"]
# Production-format fields every shot must carry (SKILL.md format produksi).
REQUIRED_SHOT_FIELDS = (
    "purpose",      # tujuan shot dalam cerita
    "visual",       # deskripsi visual
    "shotType",     # gerakan/jenis kamera
    "motivation",   # motivasi kamera
    "sfx",          # dialog/efek suara ("-" bila memang senyap)
    "transition",   # transisi ke shot berikutnya
)


def validate_story(shots: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Rick Clips storytelling checks. They cannot judge whether a story is funny."""
    issues: list[dict[str, Any]] = []

    def add(code: str, shot: str, message: str) -> None:
        issues.append({"code": code, "shot": shot, "message": message})

    if not shots:
        add("EMPTY_STORY", "-", "Storyboard kosong")
        return issues

    # 1. Complete, ordered structure: hook -> konflik -> eskalasi -> klimaks -> payoff.
    beats = [str(s.get("beat", "")) for s in shots]
    for beat in BEAT_ORDER:
        if beat not in beats:
            add("MISSING_BEAT", shots[-1]["id"],
                f"Beat '{beat}' hilang: struktur wajib hook/konflik/eskalasi/klimaks/payoff")
    ranks = [BEAT_ORDER.index(b) for b in beats if b in BEAT_ORDER]
    if ranks != sorted(ranks):
        add("BEAT_OUT_OF_ORDER", shots[-1]["id"],
            "Urutan beat mundur: jangan melompat ke klimaks/payoff lalu kembali")
    for s, beat in zip(shots, beats):
        if beat not in BEAT_ORDER:
            add("UNKNOWN_BEAT", s["id"],
                f"Beat '{beat or '(kosong)'}' tidak dikenal; pakai {BEAT_ORDER}")
    if beats[0] != "hook":
        add("FIRST_SHOT_NOT_HOOK", shots[0]["id"], "Shot pertama wajib beat 'hook'")
    if beats[-1] != "payoff":
        add("LAST_SHOT_NOT_PAYOFF", shots[-1]["id"], "Shot terakhir wajib beat 'payoff'")

    total = sum(float(s.get("duration", 0) or 0) for s in shots)
    if total and not (MIN_STORY_SECONDS <= total <= MAX_STORY_SECONDS):
        add("STORY_DURATION", shots[-1]["id"],
            f"Durasi total {total:.0f} dtk di luar format 45-90 dtk "
            "(target 60-90; jangan potong sebab-akibat demi memadatkan)")

    for i, s in enumerate(shots):
        sid = s["id"]
        text = str(s.get("narration", ""))
        duration = float(s.get("duration", 0) or 0)
        if i == 0:
            if SLOW_HOOK.search(text):
                add("SLOW_HOOK", sid, "Hook lambat: langsung ke janji hasil/taruhannya")
            if not NUMBER_WORD.search(text):
                add("HOOK_WITHOUT_NUMBER", sid,
                    "Hook wajib janji hasil/taruhan + angka konkret")
        if WEAK_LINK.search(text):
            add("WEAK_CAUSAL_LINK", sid,
                "Ganti 'tiba-tiba'/'lalu' dengan sebab-akibat (tapi/jadi/gara-gara/ternyata)")
        if duration <= 0:
            add("MISSING_DURATION", sid, "Durasi shot belum diisi")
        else:
            if len(text.split()) / duration > MAX_WORDS_PER_SECOND:
                add("NARRATION_TOO_FAST", sid, "Narasi lebih dari 2,5 kata per detik")
            if duration > MAX_SHOT_SECONDS:
                add("SHOT_TOO_LONG", sid, "Shot lebih dari 3 detik")
        for field in REQUIRED_SHOT_FIELDS:
            if not str(s.get(field, "")).strip():
                add("MISSING_SHOT_FIELD", sid,
                    f"Shot belum punya '{field}' (format produksi wajib lengkap)")
        if not any(s.get("expectedActions", {}).values()):
            add("NO_CHARACTER_ACTION", sid,
                "Shot tanpa aksi karakter: kejadian narasi wajib diperankan fisik")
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
