# Claude 3D AI Film Generator V1 — pipeline lokal

Pengembangan V1 dari repo `alfian-cr/claude-3d-ai-film-generato`:
pipeline yang benar-benar jalan **gratis-first lokal**, tanpa API berbayar
dan tanpa kunci. Hanya Python 3 stdlib + FFmpeg.

## Alur

```bash
# 1) Topik + durasi -> naskah Indonesia, 6-8 adegan, prompt per adegan,
#    subtitle bertimestamp, checklist ekspor 9:16
python3 pipeline.py generate \
  --topic "Bagaimana retakan beton dapat diperbaiki?" \
  --duration 45 --out examples/retakan-beton

# 2) (Opsional, manual) generate keyframe+klip per adegan memakai prompts.md
#    di provider pilihanmu — cek kuota/biaya dulu, kunci hanya di secret env.
#    Simpan klip sebagai clips/scene-01.mp4 ... scene-07.mp4

# 3) Rakit jadi final 9:16 (1080x1920, subtitle terbakar, audio opsional)
python3 pipeline.py assemble --project examples/retakan-beton \
  --clips examples/retakan-beton/clips --audio vo.mp3

# Uji perakitan tanpa aset: klip placeholder prosedural lokal
python3 pipeline.py placeholder --project examples/retakan-beton \
  --clips examples/retakan-beton/clips-placeholder
python3 pipeline.py assemble --project examples/retakan-beton \
  --clips examples/retakan-beton/clips-placeholder --width 540 --height 960
```

## Keluaran `generate`

- `naskah.md` — narasi Indonesia per adegan + rentang detik
- `project.json` — storyboard netral-provider (visual bible, adegan, prompt, subtitle)
- `prompts.md` — image prompt + image-to-video prompt + negative per adegan
- `subtitle.srt` — cue ≤7 kata, timestamp proporsional terhadap narasi
- `checklist-ekspor.md` — checklist 9:16 sebelum posting

Topik retakan beton memakai template kurasi 7 adegan; topik lain memakai
struktur edukasi generik 7 beat yang wajib ditinjau/diisi fakta sebelum
generate aset. Jangan klaim render berhasil sebelum output terverifikasi.

## Batas jujur

- Ini orkestrasi + perakitan, bukan generator video AI satu klik.
- Gambar/video/VO generatif tetap langkah provider terpisah (manual dulu).
- Placeholder hanya untuk membuktikan jalur FFmpeg, bukan aset tayang.
