# MUSE AI Autonomous Animation Engine

Engine otonom lokal (gratis, tanpa layanan berbayar) di dalam proyek utama
`templates/amel-bumara-isometrik/` dengan identitas **Amel** dan **Bumara**
terkunci secara permanen.

## Fitur Aktif (Terverifikasi)
- **Persistent Project Memory** (`muse/memory.py`): SQLite (`muse/data/muse_memory.db`) + ekspor snapshot JSON (`muse/data/memory_snapshot.json`) untuk *facts*, *decisions*, *lessons*, *character_locks*, dan riwayat *runs*.
- **Task Queue & Checkpoint Recovery** (`muse/queue.py`): antrean prioritas berbasis SQLite dengan *recovery* otomatis untuk task `running` yang terputus dan checkpoint per-tahap (`queue`, `audit`, `heal`, `tests`, `qc`).
- **Automatic Error Detection & Audit** (`muse/diagnostics.py`): pemeriksaan paralel untuk file wajib, konsistensi identitas Amel/Bumara, import eksternal `../../engine/...`, urutan timeline, risiko pemotongan papan `AMEL`/`BUMARA`, validitas JSON, dan kontrak `engine/index.html`.
- **Self-Healing + Auto-Testing** (`muse/healer.py` + `muse/tests/test_muse.py`): backup otomatis sebelum perbaikan, perbaikan aman untuk snapshot korup dan risiko clipping papan nama, verifikasi `unittest` otomatis, serta *rollback* bila tes gagal.
- **Automatic Animation QC** (`muse/qc.py`): render 5 frame diorama (`0.5s`, `2.5s`, `5.5s`, `8.2s`, `10.5s`) lewat Playwright Chromium + SwiftShader, analisis non-blank (`luma_std`) & gerak nyata (`motion_diff`), cek error console, dan pembuatan `contact_sheet_latest.jpg`.
- **Speed Optimization** (`muse/optimizer.py`): cache SHA-256 berbasis hash konten untuk audit dan QC, plus eksekusi audit paralel.
- **Scheduled Background Execution** (`muse/scheduler.py`): worker latar belakang dengan PID lockfile, heartbeat status, `start`/`stop`/`status`.

## Perintah CLI
Jalankan dari folder `templates/amel-bumara-isometrik`:

```bash
python3 -m muse.cli status
python3 -m muse.cli audit
python3 -m muse.cli test
python3 -m muse.cli qc
python3 -m muse.cli run --with-tests
python3 -m muse.cli enqueue "audit-harian" audit --priority 20
python3 -m muse.cli queue
python3 -m muse.cli memory
python3 -m muse.cli schedule start --interval 300
python3 -m muse.cli schedule status
python3 -m muse.cli schedule stop
```

## Batas Verifikasi (Jujur)
- Source TS/TSX di `source/17_amel_bumara_isometrik/` tetap memerlukan engine eksternal `animated-shorts-kit` (Remotion+Three.js) untuk build/render TS penuh. Audit menandainya sebagai `EXTERNAL_ENGINE_DEP` (`info`), bukan error palsu.
- QC visual otomatis merender diorama melalui `engine/index.html` lokal di repo ini.
