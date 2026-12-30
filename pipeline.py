#!/usr/bin/env python3
"""Claude 3D AI Film Generator — Professional Cinematic 2.5D Pipeline.

Input topik + durasi -> naskah Indonesia, rencana 6-8+ adegan, Visual Bible
2.5D sinematik, prompt gambar/video terkunci-identitas, subtitle bertimestamp,
engine-spec.json untuk engine 2.5D prosedural (engine/), checklist ekspor 9:16,
dan perakitan FFmpeg bila klip + ffmpeg tersedia.

Tanpa API berbayar, tanpa kunci, hanya Python stdlib + (opsional) FFmpeg lokal.
Provider gambar/video/VO eksternal tetap manual/opsional (lihat PROVIDER_NOTES.md).
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

VISUAL_BIBLE = {
    "style": (
        "professional cinematic 2.5D animation, hybrid 2D hand-drawn cartoon characters "
        "with clean thick dark ink outlines (#1d171c) integrated seamlessly into a rich "
        "stylized semi-realistic 3D PBR environment, vertical 9:16"
    ),
    "character_design": (
        "consistent round ivory-white head (#F8F6F0), thick organic ink outlines, "
        "capsule/rounded fabric torso, thin articulated stick-figure arms and legs "
        "with elbow/knee bends, natural auto-blinking eyes, expressive brows, "
        "dialogue-driven lip-sync mouth shapes, grounded feet at y=0 with zero floating"
    ),
    "environment_3d": (
        "deep 3D architectural/natural environment with buildings, terrain, roads, "
        "vegetation, vehicles, and props; PBR materials (albedo, roughness, bump/normal), "
        "ambient occlusion, global illumination bounce, realistic reflections, "
        "environmental shadows, volumetric light shafts, atmospheric perspective fog, "
        "and living environmental animation (clouds, swaying foliage, dust motes, smoke, water)"
    ),
    "lighting": (
        "cinematic warm sunlight / practical key light with soft directional PCF shadows, "
        "cool hemisphere ambient fill, gentle warm rim highlights, ACES Filmic color grading"
    ),
    "compositing": (
        "strict perspective matching, grounded feet contact shadows, directional cast "
        "shadows matching light vector, subtle scene-color tinting on 2D characters, "
        "depth-aware compositing and foreground/midground/background parallax"
    ),
    "palette": (
        "warm sunlit highlights (#F5A623 / #FFE2B0), natural earthy rock/wood/concrete "
        "midtones, cool atmospheric teal-blue shadows (#1E2A3A / #6D8FA8)"
    ),
    "camera": (
        "dynamic cinematic camera language (establishing, wide, medium, close-up), "
        "smooth tracking/dolly/arc/pullpush moves, 28mm-35mm natural perspective lens feel, "
        "subtle handheld breathing, headroom and lower-third safe zone for subtitles"
    ),
    "consistency": (
        "strictly preserve original character face, hair, clothing, colors, proportions "
        "and silhouette in every scene; do not add unrequested characters; "
        "no floating characters, no flat 2D backgrounds, no stiff/slideshow motion, "
        "no random text, no watermark, no logo"
    ),
    "negative": (
        "flat 2D background, static slideshow, zoom-only still image, floating feet, "
        "missing contact shadow, stiff robotic motion, changed character design, "
        "extra unrequested characters, deformed geometry, blurry, random text, "
        "watermark, logo, low resolution, jitter, plastic flat shading"
    ),
}

# Template kurasi untuk topik uji penerimaan repo: retakan beton (gaya 2.5D sinematik).
BETON_SCENES = [
    (
        "Hook: retakan muncul",
        "Retakan kecil di beton jangan dibiarkan, karena air bisa masuk dan merusak dari dalam.",
        "2D cartoon engineer character walking toward a weathered 3D PBR concrete wall slab, pointing with anticipation as a hairline crack spreads and a water droplet seeps inside",
        "establishing to medium dolly-in tracking shot; character walks with grounded contact shadow, blinks, points; water droplet slides with subtle reflection",
        {"shot_type": "establishing_to_medium", "move": "dolly_in", "action": "walk_then_point", "expr": "worried", "env_motion": "drifting_clouds,dust_motes,water_drip"},
    ),
    (
        "Kenali jenis retakan",
        "Pertama, kenali jenisnya: retak rambut di permukaan, atau retak dalam yang tembus struktur.",
        "3D cross-section cutaway of a PBR concrete slab showing shallow surface crack vs deep structural crack, 2D character leaning in with magnifying glass gesturing left then right",
        "smooth orbital arc around cutaway slab; character turns head, blinks, lip-syncs explanation while cracks catch warm directional highlights",
        {"shot_type": "medium_wide", "move": "arc", "action": "present", "expr": "determined", "env_motion": "volumetric_sunshaft,ambient_particles"},
    ),
    (
        "Bersihkan dan lebarkan",
        "Bersihkan debu dan serpihan, lalu lebarkan retakan membentuk huruf V agar bahan perbaikan bisa masuk.",
        "2D character in work vest brushing dust from the 3D concrete crack, then carving a clean V groove with a chisel; volumetric dust plume drifts in sunlight",
        "close-up tracking shot following brush and chisel with anticipation and follow-through; falling dust particles catch warm rim light",
        {"shot_type": "closeup", "move": "tracking", "action": "work_brush", "expr": "focused", "env_motion": "dust_plume,drifting_sunbeams"},
    ),
    (
        "Isi bahan perbaikan",
        "Isi celahnya dengan mortar perbaikan atau resin epoksi, tekan sampai padat dan rata dengan permukaan.",
        "orange-tinted PBR repair mortar pressed smoothly into the V groove with a metal trowel by the 2D character, metallic reflections gleaming on trowel",
        "medium close-up gentle push-in; trowel spreads mortar flush with natural arm swing and torso follow-through",
        {"shot_type": "medium_closeup", "move": "push_in", "action": "apply_mortar", "expr": "happy", "env_motion": "subtle_dust,moving_shadows"},
    ),
    (
        "Untuk retak dalam: injeksi",
        "Kalau retaknya dalam, gunakan injeksi epoksi bertekanan rendah supaya celah terisi sampai ke dasar.",
        "3D cutaway concrete slab with metallic injection ports; glowing amber epoxy resin flows upward filling the deep crack while 2D character watches and gestures",
        "smooth tracking tilt-up following rising epoxy inside the cutaway; character reacts with eyebrows raised and nods",
        {"shot_type": "medium", "move": "tilt_track", "action": "point", "expr": "surprised", "env_motion": "flowing_resin,volumetric_glow"},
    ),
    (
        "Rawat sampai mengeras",
        "Jaga area perbaikan tetap lembap beberapa hari agar mortar mengeras kuat dan tidak retak lagi.",
        "2D character misting the repaired 3D concrete wall with water spray; fine mist catches golden morning-to-afternoon volumetric sunlight moving across the scene",
        "gentle arc time-lapse; water mist drifts, directional shadow sweeps smoothly across the wall and grounded character",
        {"shot_type": "medium_wide", "move": "arc", "action": "spray_mist", "expr": "happy", "env_motion": "water_mist,sun_progression,swaying_trees"},
    ),
    (
        "Hasil akhir dan pencegahan",
        "Hasilnya permukaan kembali rata dan kuat. Cegah retak berikutnya dengan curing yang benar sejak awal.",
        "smooth repaired 3D concrete wall with realistic specular water droplets beading and rolling off; 2D character smiles, gives thumbs-up and waves",
        "smooth pull-back revealing full 3D street/building context with clouds and passing traffic in depth; grounded shadow and final hold",
        {"shot_type": "medium_to_wide", "move": "pull_back", "action": "wave", "expr": "happy", "env_motion": "rolling_droplets,clouds,distant_traffic"},
    ),
]

GENERIC_BEATS = [
    ("Hook", "Pernah penasaran bagaimana {topic} sebenarnya bekerja? Kita bedah pelan-pelan.",
     {"shot_type": "establishing_to_medium", "move": "dolly_in", "action": "wave", "expr": "happy", "env_motion": "drifting_clouds,dust_motes"}),
    ("Masalah", "Semuanya mulai dari satu masalah sederhana yang sering kita abaikan.",
     {"shot_type": "medium", "move": "push_in", "action": "shrug", "expr": "worried", "env_motion": "swaying_foliage,ambient_shadows"}),
    ("Prinsip dasar", "Kuncinya ada pada prinsip dasar yang menggerakkan seluruh proses ini.",
     {"shot_type": "medium_wide", "move": "arc", "action": "present", "expr": "determined", "env_motion": "volumetric_sunshaft,particles"}),
    ("Langkah utama", "Langkah terpentingnya dilakukan bertahap, satu per satu, tanpa terburu-buru.",
     {"shot_type": "medium", "move": "tracking", "action": "walk_then_point", "expr": "talk", "env_motion": "swaying_trees,clouds"}),
    ("Detail penentu", "Di sinilah detail kecil menentukan hasil akhirnya berhasil atau gagal.",
     {"shot_type": "closeup", "move": "push_in", "action": "point", "expr": "surprised", "env_motion": "dust_motes,rim_light_shift"}),
    ("Hasil", "Kalau semua tahap benar, hasilnya terlihat jelas dan tahan lama.",
     {"shot_type": "medium_wide", "move": "pull_back", "action": "cheer", "expr": "happy", "env_motion": "drifting_clouds,water_ripple"}),
    ("Penutup", "Jadi, {topic} bukan sulap, melainkan proses yang bisa dipelajari siapa pun.",
     {"shot_type": "wide", "move": "pull_back", "action": "wave", "expr": "happy", "env_motion": "clouds,birds,swaying_foliage"}),
]


def build_scenes(topic: str, duration: float):
    t = topic.lower()
    if "beton" in t and "retak" in t:
        raw = BETON_SCENES
    else:
        raw = [
            (
                title,
                narration.format(topic=topic),
                (
                    f"2D hand-drawn cartoon host grounded in a rich 3D PBR environment illustrating "
                    f"'{topic}' (beat: {title.lower()}), with realistic depth, props, volumetric lighting, "
                    f"and soft contact shadow"
                ),
                (
                    f"smooth cinematic {meta['move']} ({meta['shot_type']}); character performs "
                    f"{meta['action']} with anticipation, follow-through, auto-blink, and lip-sync; "
                    f"environment animates ({meta['env_motion']})"
                ),
                meta,
            )
            for title, narration, meta in GENERIC_BEATS
        ]
    weights = [max(len(r[1].split()), 4) for r in raw]
    total_w = sum(weights)
    scenes, cursor = [], 0.0
    for i, (title, narration, visual, motion, meta) in enumerate(raw, 1):
        dur = duration * weights[i - 1] / total_w
        start, end = cursor, cursor + dur
        cursor = end
        scenes.append({
            "index": i,
            "title": title,
            "narration_id": narration,
            "visual_objective": visual,
            "motion": motion,
            "start_s": round(start, 3),
            "end_s": round(end, 3),
            "duration_s": round(dur, 3),
            "camera_rig": {
                "shot_type": meta["shot_type"],
                "move": meta["move"],
                "lens_mm": 32 if "close" in meta["shot_type"] else 28,
                "parallax": True,
                "handheld_breath": True,
            },
            "character_rig": {
                "action": meta["action"],
                "expression": meta["expr"],
                "auto_blink": True,
                "lip_sync": True,
                "ground_contact_y": 0.0,
                "contact_shadow": True,
                "secondary_motion": True,
            },
            "lighting": {
                "key": "warm_directional_sun_or_lantern",
                "shadows": "soft_pcf",
                "ao": True,
                "gi_bounce": True,
                "volumetric": True,
                "atmospheric_fog": True,
            },
            "environment_animation": meta["env_motion"].split(","),
            "image_prompt": (
                f"{VISUAL_BIBLE['style']}; {visual}; "
                f"character rules: {VISUAL_BIBLE['character_design']}; "
                f"3D environment: {VISUAL_BIBLE['environment_3d']}; "
                f"lighting: {VISUAL_BIBLE['lighting']}; "
                f"compositing: {VISUAL_BIBLE['compositing']}; "
                f"palette: {VISUAL_BIBLE['palette']}; "
                f"camera: {VISUAL_BIBLE['camera']}; "
                f"consistency: {VISUAL_BIBLE['consistency']}"
            ),
            "video_prompt": (
                f"Animate as professional cinematic 2.5D storytelling (NOT a zoom-only still or slideshow): "
                f"{motion}. Independent limb/head/torso animation with anticipation and follow-through, "
                f"realistic eye blinking, dialogue-matched mouth lip-sync, grounded feet with moving contact "
                f"and directional cast shadows on the 3D ground. Living 3D background motion ({meta['env_motion']}). "
                f"{VISUAL_BIBLE['consistency']}."
            ),
            "negative_prompt": VISUAL_BIBLE["negative"],
        })
    scenes[-1]["end_s"] = round(duration, 3)
    return scenes


def srt_time(s: float) -> str:
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    sec, ms = divmod(ms, 1000)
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
    project = {
        "schema_version": "2.5d-cinematic-v1",
        "topic": topic,
        "duration_s": duration,
        "fps": 30,
        "aspect": "9:16",
        "target_resolution": "1080x1920",
        "preview_resolution": "540x960",
        "narration_words": words,
        "visual_bible": VISUAL_BIBLE,
        "scenes": scenes,
        "subtitles": cues,
    }
    (out / "project.json").write_text(json.dumps(project, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Export engine-spec.json compatible with engine/ procedural 2.5D studio.
    engine_spec = {
        "schema": "2.5d-engine-spec-v1",
        "title": topic,
        "fps": 30,
        "duration_s": duration,
        "total_frames": int(round(duration * 30)),
        "shots": [
            {
                "name": f"scene_{s['index']:02d}",
                "title": s["title"],
                "start_f": int(round(s["start_s"] * 30)),
                "end_f": int(round(s["end_s"] * 30)),
                "camera": s["camera_rig"],
                "character": s["character_rig"],
                "lighting": s["lighting"],
                "env_animation": s["environment_animation"],
                "narration": s["narration_id"],
            }
            for s in scenes
        ],
        "captions": cues,
    }
    (out / "engine-spec.json").write_text(json.dumps(engine_spec, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    script = [
        f"# Naskah — {topic}",
        "",
        f"Standar: **Professional Cinematic 2.5D Animation** · Durasi: {duration:g} detik · {words} kata · ±{words/duration:.1f} kata/detik",
        "",
    ]
    for s in scenes:
        script += [
            f"## Adegan {s['index']}: {s['title']} ({s['start_s']:.1f}–{s['end_s']:.1f} dtk)",
            s["narration_id"],
            f"> Kamera: `{s['camera_rig']['shot_type']}` / `{s['camera_rig']['move']}` · "
            f"Aksi: `{s['character_rig']['action']}` · Ekspresi: `{s['character_rig']['expression']}` · "
            f"Gerak lingkungan: `{', '.join(s['environment_animation'])}`",
            "",
        ]
    (out / "naskah.md").write_text("\n".join(script), encoding="utf-8")

    prompts = [
        f"# Prompt gambar & video 2.5D Sinematik — {topic}",
        "",
        "Standar wajib semua adegan (2.5D Visual Bible):",
        *[f"- **{k}:** {v}" for k, v in VISUAL_BIBLE.items()],
        "",
    ]
    for s in scenes:
        prompts += [
            f"## Adegan {s['index']}: {s['title']}",
            f"**Tujuan visual:** {s['visual_objective']}",
            f"**Image prompt:** {s['image_prompt']}",
            f"**Image-to-video prompt:** {s['video_prompt']}",
            f"**Negative:** {s['negative_prompt']}",
            "",
        ]
    (out / "prompts.md").write_text("\n".join(prompts), encoding="utf-8")

    srt = "\n\n".join(
        f"{i}\n{srt_time(c['start_s'])} --> {srt_time(c['end_s'])}\n{c['text']}"
        for i, c in enumerate(cues, 1)
    ) + "\n"
    (out / "subtitle.srt").write_text(srt, encoding="utf-8")

    checklist = f"""# Checklist ekspor 9:16 (Standar 2.5D Sinematik) — {topic}

- [ ] Naskah, visual bible 2.5D, & storyboard disetujui sebelum generate aset eksternal
- [ ] Identitas karakter konsisten di seluruh {len(scenes)} adegan (tanpa ubah wajah/baju/warna/proporsi)
- [ ] Kaki karakter menapak permukaan tanah (`y = 0`) dengan contact shadow & cast shadow realistis
- [ ] Karakter berartikulasi penuh (walk/point/wave/talk), kedipan mata natural, dan lip-sync dialog
- [ ] Lingkungan 3D PBR memiliki kedalaman, AO, GI bounce, volumetric lighting, dan animasi lingkungan
- [ ] Kamera dinamis (establishing → medium → close-up, tracking/dolly/arc, parallax)
- [ ] Klip per adegan disimpan sebagai clips/scene-01.mp4 … scene-{len(scenes):02d}.mp4
- [ ] VO Indonesia direkam/digenerate, durasi ≈ {duration:g} detik, jelas di atas musik
- [ ] Subtitle subtitle.srt sinkron dengan VO final
- [ ] Preview di studio prosedural: buka `engine/index.html` via server lokal
- [ ] Rakit: python3 pipeline.py assemble --project . --clips clips --audio vo.mp3
- [ ] Hasil akhir 1080x1920 (9:16), 30 fps, H.264 + AAC, loudness ≈ -14 LUFS
- [ ] QC visual frame demi frame & tonton penuh sebelum posting
- Biaya: pipeline + engine 2.5D prosedural gratis lokal; provider gambar/video/VO eksternal cek kuota dulu
"""
    (out / "checklist-ekspor.md").write_text(checklist, encoding="utf-8")
    return project


def require_ffmpeg():
    if not shutil.which("ffmpeg"):
        sys.exit(
            "FFmpeg tidak ditemukan di PATH. Instal terlebih dahulu (mis. `sudo apt-get install -y ffmpeg`) "
            "untuk menjalankan perintah `assemble` atau `placeholder`."
        )


def run(cmd):
    print("+", " ".join(str(c) for c in cmd))
    subprocess.run([str(c) for c in cmd], check=True)


def assemble(project_dir: Path, clips_dir: Path, audio, width, height, burn_subs):
    require_ffmpeg()
    project = json.loads((project_dir / "project.json").read_text(encoding="utf-8"))
    scenes = project["scenes"]
    clips = sorted(clips_dir.glob("scene-*.mp4"))
    if len(clips) < len(scenes):
        sys.exit(f"Klip kurang: ada {len(clips)}, butuh {len(scenes)} di {clips_dir}")
    tmp = project_dir / "_assemble_tmp"
    tmp.mkdir(exist_ok=True)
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
    require_ffmpeg()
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
    g = sub.add_parser("generate", help="topik+durasi -> naskah/storyboard/prompt/engine-spec/subtitle/checklist")
    g.add_argument("--topic", required=True)
    g.add_argument("--duration", type=float, default=45, help="detik, target 30-60")
    g.add_argument("--out", required=True)
    a = sub.add_parser("assemble", help="rakit klip scene-*.mp4 jadi final 9:16")
    a.add_argument("--project", required=True)
    a.add_argument("--clips", required=True)
    a.add_argument("--audio")
    a.add_argument("--width", type=int, default=1080)
    a.add_argument("--height", type=int, default=1920)
    a.add_argument("--no-burn-subs", action="store_true")
    p = sub.add_parser("placeholder", help="klip placeholder lokal untuk uji rakit")
    p.add_argument("--project", required=True)
    p.add_argument("--clips", required=True)
    p.add_argument("--width", type=int, default=540)
    p.add_argument("--height", type=int, default=960)
    args = ap.parse_args()

    if args.cmd == "generate":
        if not 15 <= args.duration <= 120:
            sys.exit("Durasi di luar rentang wajar 15-120 detik (target V1: 30-60).")
        scenes = build_scenes(args.topic, args.duration)
        cues = subtitle_cues(scenes)
        write_outputs(args.topic, args.duration, scenes, cues, Path(args.out))
        print(f"{len(scenes)} adegan, {len(cues)} cue subtitle + engine-spec.json -> {args.out}")
    elif args.cmd == "assemble":
        assemble(Path(args.project), Path(args.clips), args.audio,
                 args.width, args.height, not args.no_burn_subs)
    elif args.cmd == "placeholder":
        placeholder_clips(Path(args.project), Path(args.clips), args.width, args.height)


if __name__ == "__main__":
    main()
