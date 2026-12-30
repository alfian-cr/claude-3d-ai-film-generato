"""Content-hash caching and timing utilities for speed optimization."""

from __future__ import annotations

import hashlib
import json
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

from .config import CACHE_INDEX_PATH, ensure_dirs


def hash_files(paths: list[Path]) -> str:
    """Compute a deterministic SHA-256 fingerprint across a list of files."""
    h = hashlib.sha256()
    for p in sorted(paths, key=lambda x: str(x)):
        h.update(str(p).encode("utf-8"))
        if p.exists() and p.is_file():
            h.update(p.read_bytes())
        else:
            h.update(b"<MISSING>")
    return h.hexdigest()


class ResultCache:
    """Simple atomic JSON cache keyed by stage name and content hash."""

    def __init__(self, index_path: Path = CACHE_INDEX_PATH):
        self.index_path = Path(index_path)
        ensure_dirs()
        self.index_path.parent.mkdir(parents=True, exist_ok=True)
        self._data = self._load()

    def _load(self) -> dict[str, Any]:
        if not self.index_path.exists():
            return {}
        try:
            return json.loads(self.index_path.read_text(encoding="utf-8"))
        except (ValueError, OSError):
            return {}

    def _save(self) -> None:
        tmp = self.index_path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(self._data, indent=2), encoding="utf-8")
        tmp.replace(self.index_path)

    def get(self, namespace: str, fingerprint: str) -> dict[str, Any] | None:
        entry = self._data.get(namespace)
        if not entry or entry.get("fingerprint") != fingerprint:
            return None
        return entry.get("value")

    def set(self, namespace: str, fingerprint: str, value: dict[str, Any]) -> None:
        self._data[namespace] = {
            "fingerprint": fingerprint,
            "stored_at": time.time(),
            "value": value,
        }
        self._save()

    def clear(self) -> None:
        self._data = {}
        self._save()


@contextmanager
def measure_ms() -> Iterator[dict[str, float]]:
    timer = {"ms": 0.0}
    t0 = time.perf_counter()
    try:
        yield timer
    finally:
        timer["ms"] = round((time.perf_counter() - t0) * 1000.0, 2)
