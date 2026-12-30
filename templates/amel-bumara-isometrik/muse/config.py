"""Configuration and immutable character identity locks for MUSE AI Engine."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = PROJECT_DIR.parent.parent
MUSE_DIR = Path(__file__).resolve().parent
DATA_DIR = MUSE_DIR / "data"
CACHE_DIR = DATA_DIR / "cache"
QC_OUT_DIR = DATA_DIR / "qc"
BACKUP_DIR = DATA_DIR / "backups"

DB_PATH = DATA_DIR / "muse_memory.db"
SNAPSHOT_PATH = DATA_DIR / "memory_snapshot.json"
CACHE_INDEX_PATH = CACHE_DIR / "cache_index.json"
SCHEDULER_PID_PATH = DATA_DIR / "scheduler.pid"
SCHEDULER_STATUS_PATH = DATA_DIR / "scheduler_status.json"
SCHEDULER_LOG_PATH = DATA_DIR / "scheduler.log"

SOURCE_DIR = PROJECT_DIR / "source" / "17_amel_bumara_isometrik"
SKILL_MD = PROJECT_DIR / "SKILL.md"
PATCH_NOTES_MD = PROJECT_DIR / "PATCH_NOTES.md"
LOCAL_ENGINE_DIR = REPO_ROOT / "engine"
LOCAL_ENGINE_HTML = LOCAL_ENGINE_DIR / "index.html"

# Immutable character identity specifications (sourced verbatim from SKILL.md)
CHARACTER_LOCKS = {
    "amel": {
        "display_name": "Amel",
        "skin": "#f8e6d6",
        "hair": "#4a2a1e",
        "hairStyle": "wave",
        "outfit": "dress",
        "main": "#1f7a4d",
        "second": "#fff3da",
        "accent": "#7ed492",
        "dots": "#bfe8c8",
        "scale": 0.98,
        "shoe": "#3a2620",
    },
    "bumara": {
        "display_name": "Bumara",
        "skin": "#f0d2b6",
        "hair": "#2a1f1a",
        "hairStyle": "slick",
        "outfit": "vest",
        "main": "#2e9e4f",
        "second": "#ffffff",
        "accent": "#d93a2b",
        "pants": "#2f5fb3",
        "shoe": "#3a2620",
    },
}

REQUIRED_PROJECT_FILES = [
    SKILL_MD,
    PATCH_NOTES_MD,
    SOURCE_DIR / "set.tsx",
    SOURCE_DIR / "stage.ts",
    SOURCE_DIR / "takes.ts",
    SOURCE_DIR / "timeline.ts",
    SOURCE_DIR / "look.ts",
    SOURCE_DIR / "solids.ts",
    SOURCE_DIR / "tsconfig.json",
    SOURCE_DIR / "README.md",
]

SAFE_SIGN_MAX_HALF_SPAN = 1.20
QC_SAMPLE_TIMES = [0.5, 2.5, 5.5, 8.2, 10.5]
QC_MIN_LUMA_STD = 12.0
QC_MIN_MOTION_DIFF = 1.5


@dataclass(frozen=True)
class RuntimeDirs:
    data: Path = DATA_DIR
    cache: Path = CACHE_DIR
    qc: Path = QC_OUT_DIR
    backups: Path = BACKUP_DIR


def ensure_dirs(dirs: RuntimeDirs | None = None) -> RuntimeDirs:
    d = dirs or RuntimeDirs()
    for p in (d.data, d.cache, d.qc, d.backups):
        p.mkdir(parents=True, exist_ok=True)
    return d
