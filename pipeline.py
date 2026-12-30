#!/usr/bin/env python3
"""Claude 3D AI Film Generator V1 — pipeline lokal gratis-first.

Input topik + durasi -> naskah Indonesia, rencana 6-8 adegan, prompt
gambar/video per adegan, subtitle bertimestamp, checklist ekspor 9:16,
dan perakitan FFmpeg bila klip tersedia.

Tanpa API berbayar, tanpa kunci, hanya Python stdlib + FFmpeg lokal.
Provider gambar/video/VO adalah langkah manual/opsional di luar pipeline
ini (lihat PROVIDER_NOTES.md di repo asal); format storyboard JSON di sini
sengaja netral-provider agar adapter apa pun bisa dipasang nanti.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

VISUAL_BIBLE = {
    "style": ("stylised 3D educational animation, clean semi-realistic materials, "
              "soft daylight, shallow depth of field, vertical 9:16"),
    "palette": "warm concrete grey, safety orange accents, teal-blue sky light",
    "camera": "slow push-in or gentle orbit, 35mm lens feel, subject centred, headroom for subtitles at bottom third",
    "consistency": ("same object identity, scale, materials and colour palette in every scene; "
                    "no text, no watermark, no logo, no extra characters"),
    "negative": "blurry, deformed geometry, random text, watermark, logo, low resolution, jitter",
}

# Template kurasi untuk topik uji penerimaan repo: retakan beton.
BETON_SCENES = [
    ("Hook: retakan muncul",
     "Retakan kecil di beton jangan dibiarkan, karena air bisa masuk dan merusak dari dalam.",
     "a hairline crack spreading across a grey concrete wall slab, a droplet of water seeping into the crack",
     "camera pushes in slowly as the crack line grows and one water droplet slides into it"),
    ("Kenali jenis retakan",
     "Pertama, kenali jenisnya: retak rambut di permukaan, atau retak dalam yang tembus struktur.",
     "cross-section cutaway of a concrete slab showing a shallow surface crack beside a deep structural crack",
     "camera orbits the cutaway slab while the two cracks highlight one after another"),
    ("Bersihkan dan lebarkan",
     "Bersihkan debu dan serpihan, lalu lebarkan retakan membentuk huruf V agar bahan perbaikan bisa masuk.",
     "a worker's gloved hands brushing dust from a concrete crack, then a chisel widening it into a V groove",
     "close-up tracking shot following the brush, then the chisel carving the V groove, dust particles falling"),
    ("Isi bahan perbaikan",
     "Isi celahnya dengan mortar perbaikan atau resin epoksi, tekan sampai padat dan rata dengan permukaan.",
     "orange-tinted repair mortar being pressed into the V groove of the concrete slab with a trowel",
     "trowel spreads and presses the mortar along the groove until it sits flush with the surface"),
    ("Untuk retak dalam: injeksi",
     "Kalau retaknya dalam, gunakan injeksi epoksi bertekanan rendah supaya celah terisi sampai ke dasar.",
     "injection ports along a deep concrete crack, amber epoxy resin flowing through the crack interior in cutaway view",
     "cutaway view, resin flows from the lowest port upward filling the crack completely"),
    ("Rawat sampai mengeras",
     "Jaga area perbaikan tetap lembap beberapa hari agar mortar mengeras kuat dan tidak retak lagi.",
     "the repaired concrete patch being misted with water spray, a soft protective cover beside it, sun moving across",
     "gentle time-lapse, mist spray settles, light shifts from morning to afternoon over the patch"),
    ("Hasil akhir dan pencegahan",
     "Hasilnya permukaan kembali rata dan kuat. Cegah retak berikutnya dengan curing yang benar sejak awal.",
     "smooth repaired concrete wall, the former crack invisible, water droplets beading and rolling off the surface",
     "camera pulls back revealing the clean wall, droplets roll off, final hold for the closing line"),
]

GENERIC_BEATS = [
    ("Hook", "Pernah penasaran bagaimana {topic} sebenarnya bekerja? Kita bedah pelan-pelan."),
    ("Masalah", "Semuanya mulai dari satu masalah sederhana yang sering kita abaikan."),
    ("Prinsip dasar", "Kuncinya ada pada prinsip dasar yang menggerakkan seluruh proses ini."),
    ("Langkah utama", "Langkah terpentingnya dilakukan bertahap, satu per satu, tanpa terburu-buru."),
    ("Detail penentu", "Di sinilah detail kecil menentukan hasil akhirnya berhasil atau gagal."),
    ("Hasil", "Kalau semua tahap benar, hasilnya terlihat jelas dan tahan lama."),
    ("Penutup", "Jadi, {topic} bukan sulap, melainkan proses yang bisa dipelajari siapa pun."),
]


def build_scenes(topic: str, duration: float):
    t = topic.lower()
    if "beton" in t and "retak" in t:
        raw = BETON_SCENES
    else:
        raw = [(title, narration.format(topic=topic),
                f"stylised 3D scene illustrating: {topic}, beat: {title.lower()}",
                "slow push-in, one clear action matching the narration")
               for title, narration in GENERIC_BEATS]
    n = len(raw)
    # Bobot durasi per adegan mengikuti panjang narasi (kata), total = duration.
    weights = [max(len(r[1].split()), 4) for r in raw]
    total_w = sum(weights)
    scenes, cursor = [], 0.0
    for i, (title, narration, visual, motion) in enumerate(raw, 1):
        dur = duration * weights[i - 1] / total_w
        start, end = cursor, cursor + dur
        cursor = end
        scenes.append({
            "index": i, "title": title, "narration_id": narration,
            "visual_objective": visual, "motion": motion,
            "start_s": round(start, 3), "end_s": round(end, 3),
            "duration_s": round(dur, 3),
            "image_prompt": (f"{VISUAL_BIBLE['style']}; {visual}; palette: {VISUAL_BIBLE['palette']}; "
                             f"{VISUAL_BIBLE['camera']}; {VISUAL_BIBLE['consistency']}"),
            "video_prompt": (f"Animate the keyframe: {motion}. Keep identity, materials and palette unchanged. "
                             f"{VISUAL_BIBLE['camera']}. No text, no watermark."),
            "negative_prompt": VISUAL_BIBLE["negative"],
        })
    scenes[-1]["end_s"] = round(duration, 3)
    return scenes


def srt_time(s: float) -> str:
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def subtitle_cues(scenes):
    """Pecah narasi per adegan jadi cue <= ~7 kata, timestamp proporsional."""
    cues = []
    for sc in scenes:
        words = sc["narration_id"].split()
        chunks = [" ".join(words[i:i + 7]) for i in range(0, len(words), 7)]
        span = sc["end_s"] - sc["start_s"]
        for j, chunk in enumerate(chunks):
            cues.append({
                "start_s": round(sc["start_s"] + span * j / len(chunks), 3),
                "end_s": round(sc["start_s"] + span * (j + 1) / len(chunks), 3),
                "text": chunk,
            })
    return cues


def write_outputs(topic, duration, scenes, cues, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    words = sum(len(s["narration_id"].split()) for s in scenes)
    project = {"topic": topic, "duration_s": duration, "aspect": "9:16",
               "target_resolution": "1080x1920", "narration_words": words,
               "visual_bible": VISUAL_BIBLE, "scenes": scenes, "subtitles": cues}
    (out / "project.json").write_text(json.dumps(project, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    script = [f"# Naskah — {topic}", "",
              f"Durasi target: {duration:g} detik · {words} kata · ±{words/duration:.1f} kata/detik", ""]
    for s in scenes:
        script += [f"## Adegan {s['index']}: {s['title']} ({s['start_s']:.1f}–{s['end_s']:.1f} dtk)",
                   s["narration_id"], ""]
    (out / "naskah.md").write_text("\n".join(script), encoding="utf-8")

    prompts = [f"# Prompt gambar & video — {topic}", "",
               "Gaya konsisten semua adegan (visual bible): "
               + "; ".join(f"{k}={v}" for k, v in VISUAL_BIBLE.items()), ""]
    for s in scenes:
        prompts += [f"## Adegan {s['index']}: {s['title']}",
                    f"**Tujuan visual:** {s['visual_objective']}",
                    f"**Image prompt:** {s['image_prompt']}",
                    f"**Image-to-video prompt:** {s['video_prompt']}",
                    f"**Negative:** {s['negative_prompt']}", ""]
    (out / "prompts.md").write_text("\n".join(prompts), encoding="utf-8")

    srt = "\n\n".join(f"{i}\n{srt_time(c['start_s'])} --> {srt_time(c['end_s'])}\n{c['text']}"
                      for i, c in enumerate(cues, 1)) + "\n"
    (out / "subtitle.srt").write_text(srt, encoding="utf-8")

    checklist = f"""# Checklist ekspor 9:16 — {topic}

- [ ] Naskah & storyboard disetujui sebelum generate aset apa pun
- [ ] Keyframe tiap adegan ({len(scenes)} adegan) sesuai visual bible, tanpa teks/watermark
- [ ] Klip per adegan disimpan sebagai clips/scene-01.mp4 … scene-{len(scenes):02d}.mp4
- [ ] VO Indonesia direkam/digenerate, durasi ≈ {duration:g} detik, jelas di atas musik
- [ ] Subtitle subtitle.srt sinkron dengan VO final (geser timestamp bila VO berubah)
- [ ] Rakit: python3 pipeline.py assemble --project . --clips clips --audio vo.mp3
- [ ] Hasil akhir 1080x1920 (9:16), 30 fps, H.264 + AAC, loudness ≈ -14 LUFS
- [ ] Cek frame pertama = hook terbaca, frame terakhir bersih untuk loop
- [ ] Tonton penuh di HP sebelum posting; label AI sesuai aturan platform
- Biaya: pipeline ini gratis lokal; provider gambar/video/VO eksternal cek kuota dulu, jangan tempel kunci ke file/chat
"""
    (out / "checklist-ekspor.md").write_text(checklist, encoding="utf-8")
    return project


def run(cmd):
    print("+", " ".join(str(c) for c in cmd))
    subprocess.run([str(c) for c in cmd], check=True)


def assemble(project_dir: Path, clips_dir: Path, audio, width, height, burn_subs):
    project = json.loads((project_dir / "project.json").read_text(encoding="utf-8"))
    scenes = project["scenes"]
    clips = sorted(clips_dir.glob("scene-*.mp4"))
    if len(clips) < len(scenes):
        sys.exit(f"Klip kurang: ada {len(clips)}, butuh {len(scenes)} di {clips_dir}")
    tmp = project_dir / "_assemble_tmp"; tmp.mkdir(exist_ok=True)
    norm = []
    for sc, clip in zip(scenes, clips):
        dst = tmp / f"norm-{sc['index']:02d}.mp4"
        run(["ffmpeg", "-y", "-i", clip, "-t", sc["duration_s"],
             "-vf", f"scale={width}:{height}:force_original_aspect_ratio=increase,"
                    f"crop={width}:{height},fps=30,setsar=1",
             "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", dst])
        norm.append(dst)
    concat_list = tmp / "concat.txt"
    concat_list.write_text("".join(f"file '{p.resolve()}'\n" for p in norm), encoding="utf-8")
    joined = tmp / "joined.mp4"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list,
         "-c", "copy", joined])
    final = project_dir / "final-9x16.mp4"
    vf = []
    if burn_subs:
        srt = (project_dir / "subtitle.srt").resolve()
        vf = ["-vf", f"subtitles='{srt}':force_style='FontSize=18,Alignment=2,MarginV=60'"]
    audio_args = (["-i", audio, "-c:a", "aac", "-shortest"] if audio
                  else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                        "-c:a", "aac", "-shortest"])
    run(["ffmpeg", "-y", "-i", joined, *audio_args, *vf,
         "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", final])
    print(f"Selesai: {final}")
    return final


def placeholder_clips(project_dir: Path, clips_dir: Path, width, height):
    """Klip placeholder prosedural lokal (gratis) untuk uji perakitan saja."""
    project = json.loads((project_dir / "project.json").read_text(encoding="utf-8"))
    clips_dir.mkdir(parents=True, exist_ok=True)
    colors = ["0x8a8d91", "0x5b7a99", "0xb08968", "0xd97706", "0x0e7490", "0x65a30d", "0x334155", "0x7c3aed"]
    for sc in project["scenes"]:
        dst = clips_dir / f"scene-{sc['index']:02d}.mp4"
        label = re.sub(r"[^A-Za-z0-9 ]", "", sc["title"])
        run(["ffmpeg", "-y", "-f", "lavfi",
             "-i", f"color=c={colors[(sc['index']-1) % len(colors)]}:s={width}x{height}:r=30:d={sc['duration_s']}",
             "-vf", f"drawtext=text='Adegan {sc['index']}\\: {label}':fontsize=28:fontcolor=white:"
                    f"x=(w-text_w)/2:y=(h-text_h)/2",
             "-c:v", "libx264", "-pix_fmt", "yuv420p", dst])
    print(f"Placeholder dibuat di {clips_dir} (bukan aset final)")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("generate", help="topik+durasi -> naskah/storyboard/prompt/subtitle/checklist")
    g.add_argument("--topic", required=True)
    g.add_argument("--duration", type=float, default=45, help="detik, target 30-60")
    g.add_argument("--out", required=True)
    a = sub.add_parser("assemble", help="rakit klip scene-*.mp4 jadi final 9:16")
    a.add_argument("--project", required=True); a.add_argument("--clips", required=True)
    a.add_argument("--audio"); a.add_argument("--width", type=int, default=1080)
    a.add_argument("--height", type=int, default=1920)
    a.add_argument("--no-burn-subs", action="store_true")
    p = sub.add_parser("placeholder", help="klip placeholder lokal untuk uji rakit")
    p.add_argument("--project", required=True); p.add_argument("--clips", required=True)
    p.add_argument("--width", type=int, default=540); p.add_argument("--height", type=int, default=960)
    args = ap.parse_args()

    if args.cmd == "generate":
        if not 15 <= args.duration <= 120:
            sys.exit("Durasi di luar rentang wajar 15-120 detik (target V1: 30-60).")
        scenes = build_scenes(args.topic, args.duration)
        cues = subtitle_cues(scenes)
        write_outputs(args.topic, args.duration, scenes, cues, Path(args.out))
        print(f"{len(scenes)} adegan, {len(cues)} cue subtitle -> {args.out}")
    elif args.cmd == "assemble":
        assemble(Path(args.project), Path(args.clips), args.audio,
                 args.width, args.height, not args.no_burn_subs)
    elif args.cmd == "placeholder":
        placeholder_clips(Path(args.project), Path(args.clips), args.width, args.height)


if __name__ == "__main__":
    main()
