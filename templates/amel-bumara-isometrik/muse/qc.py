"""Automatic animation QC + Storyboard/Continuity verification using Playwright headless + Pillow."""

from __future__ import annotations

import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops, ImageStat

from .config import (
    LOCAL_ENGINE_DIR,
    LOCAL_ENGINE_HTML,
    QC_MIN_LUMA_STD,
    QC_MIN_MOTION_DIFF,
    QC_OUT_DIR,
    ensure_dirs,
)
from .director import validate_storyboard_and_continuity
from .optimizer import ResultCache, hash_files, measure_ms


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        return


def _analyze_frames(frame_paths: list[Path]) -> dict[str, Any]:
    luma_stds: list[float] = []
    motion_diffs: list[float] = []
    imgs = [Image.open(p).convert("RGB") for p in frame_paths]
    try:
        for img in imgs:
            gray = img.convert("L")
            stat = ImageStat.Stat(gray)
            luma_stds.append(round(float(stat.stddev[0]), 2))
        for i in range(1, len(imgs)):
            diff = ImageChops.difference(imgs[i - 1], imgs[i]).convert("L")
            stat = ImageStat.Stat(diff)
            motion_diffs.append(round(float(stat.mean[0]), 2))
    finally:
        for img in imgs:
            img.close()

    non_blank_ok = all(s >= QC_MIN_LUMA_STD for s in luma_stds) if luma_stds else False
    motion_ok = (len(motion_diffs) > 0 and max(motion_diffs) >= QC_MIN_MOTION_DIFF)
    return {
        "frame_count": len(frame_paths),
        "luma_stds": luma_stds,
        "motion_diffs": motion_diffs,
        "non_blank_ok": non_blank_ok,
        "motion_ok": motion_ok,
        "min_luma_std": min(luma_stds) if luma_stds else 0.0,
        "max_motion_diff": max(motion_diffs) if motion_diffs else 0.0,
    }


def _build_contact_sheet(frame_paths: list[Path], out_path: Path, cols: int = 3) -> Path:
    imgs = [Image.open(p).convert("RGB") for p in frame_paths]
    try:
        w, h = imgs[0].size
        n = len(imgs)
        c = min(cols, n)
        rows = (n + c - 1) // c
        sheet = Image.new("RGB", (w * c, h * rows), (15, 19, 26))
        for idx, img in enumerate(imgs):
            r, col = divmod(idx, c)
            sheet.paste(img, (col * w, r * h))
        sheet.save(out_path, quality=92)
    finally:
        for img in imgs:
            img.close()
    return out_path


def run_animation_qc(
    times: list[float] | None = None,
    use_cache: bool = True,
    out_dir: Path = QC_OUT_DIR,
) -> dict[str, Any]:
    """Capture 15s narrative story frames, validate storyboard/continuity, and run visual QC."""
    ensure_dirs()
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    # One representative hero frame per shot across the 15s story
    sample_times = times or [1.5, 4.4, 6.4, 9.6, 11.8, 14.1]

    engine_files = [
        LOCAL_ENGINE_HTML,
        LOCAL_ENGINE_DIR / "story_director.js",
        LOCAL_ENGINE_DIR / "world_diorama.js",
        LOCAL_ENGINE_DIR / "characters.js",
        LOCAL_ENGINE_DIR / "camera.js",
        LOCAL_ENGINE_DIR / "pbr_textures.js",
    ]
    fp = hash_files(engine_files) + f":{sample_times}"
    cache = ResultCache()
    if use_cache:
        cached = cache.get("qc", fp)
        if cached is not None and Path(cached.get("contact_sheet", "")).exists():
            res = dict(cached)
            res["cache_hit"] = True
            return res

    from playwright.sync_api import sync_playwright

    errors: list[str] = []
    frame_paths: list[Path] = []
    storyboard: dict[str, Any] = {}
    shot_samples: dict[str, list[dict[str, Any]]] = {}

    with measure_ms() as timer:
        handler = partial(_QuietHandler, directory=str(LOCAL_ENGINE_DIR))
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(
                    headless=True,
                    args=[
                        "--use-gl=angle",
                        "--use-angle=swiftshader",
                        "--enable-unsafe-swiftshader",
                        "--ignore-gpu-blocklist",
                    ],
                )
                try:
                    page = browser.new_page(viewport={"width": 420, "height": 700})
                    page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
                    page.on("console", lambda m: errors.append(f"CONSOLE {m.type}: {m.text}") if m.type == "error" else None)
                    page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
                    page.wait_for_function("() => !!window.__CINEMA_API__", timeout=15000)
                    page.evaluate("() => { window.__CINEMA_API__.setProject('diorama'); window.__CINEMA_API__.pause(); }")

                    # Pull full storyboard and sample dense runtime states for continuity validation
                    storyboard = page.evaluate("() => window.__CINEMA_API__.getStoryboard()")
                    for sh in storyboard.get("shots", []):
                        sid = sh["id"]
                        st = float(sh["start"])
                        dur = float(sh["duration"])
                        pts = [st + 0.02, st + dur * 0.25, st + dur * 0.5, st + dur * 0.78, st + max(0.05, dur - 0.02)]
                        shot_samples[sid] = [
                            page.evaluate(f"() => window.__CINEMA_API__.getFrameState({pt:.3f})")
                            for pt in pts
                        ]

                    # Capture hero screenshot per shot
                    for ts in sample_times:
                        page.evaluate(f"() => window.__CINEMA_API__.setTime({ts})")
                        page.wait_for_timeout(120)
                        fp_img = out_dir / f"qc_{ts:.1f}s.png"
                        page.locator(".stage-wrap").screenshot(path=str(fp_img))
                        frame_paths.append(fp_img)
                finally:
                    browser.close()
        finally:
            server.shutdown()
            server.server_close()

    metrics = _analyze_frames(frame_paths) if frame_paths else {"non_blank_ok": False, "motion_ok": False}
    continuity = validate_storyboard_and_continuity(storyboard, shot_samples) if storyboard else {"ok": False, "issues": []}
    sheet_path = _build_contact_sheet(frame_paths, out_dir / "contact_sheet_15s.jpg", cols=3) if frame_paths else None
    passed = bool(
        len(errors) == 0
        and metrics.get("non_blank_ok")
        and metrics.get("motion_ok")
        and continuity.get("ok")
    )

    report = {
        "ok": passed,
        "cache_hit": False,
        "fingerprint": fp[:16],
        "duration_ms": timer["ms"],
        "times": sample_times,
        "console_errors": errors,
        "metrics": metrics,
        "storyboard_validation": continuity,
        "frames": [str(p) for p in frame_paths],
        "contact_sheet": str(sheet_path) if sheet_path else None,
    }
    cache.set("qc", fp, report)
    return report
