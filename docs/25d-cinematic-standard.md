# Standar Animasi Sinematik 2.5D Profesional

Dokumen ini menjadi acuan wajib untuk **seluruh proyek, template, prompt, dan engine prosedural** di repositori `claude-3d-ai-film-generato`.

Standar visual diturunkan dari:
1. Keyframe referensi proyek [`projects/michel-siffre-63-hari/keyframes/`](../projects/michel-siffre-63-hari/keyframes/) — **hybrid karakter 2D kartun outline tebal + lingkungan 3D semi-realistis PBR dengan pencahayaan hangat dan bayangan kontak nyata**.
2. Arsitektur prosedural dari paket skill referensi [`templates/amel-bumara-isometrik/`](../templates/amel-bumara-isometrik/) — pemisahan bersih `timeline` (timing & subtitle), `stage` (aksi/pose/ekspresi karakter), `takes` (kamera dinamis lebar–dekat), `look` (pencahayaan), `set` (dunia 3D), dan `solids` (batas fisik).

---

## 1. Enam Pilar Prioritas

| Prioritas | Pilar | Kriteria Wajib |
| :--- | :--- | :--- |
| **1** | **Character Consistency** | Bentuk kepala, rambut, topi, kacamata, kumis, pakaian, warna hex, dan proporsi tubuh **tidak berubah** antar adegan. Dilarang membuat karakter baru tanpa instruksi. |
| **2** | **Cinematic 3D Environment** | Kedalaman 3D nyata dengan bangunan, jalan, pepohonan, batu, properti, material **PBR** (albedo, roughness, bump/normal), AO, pencahayaan global (hemisphere + bounce), bayangan lembut, **volumetric light shafts**, dan perspektif atmosferik (fog/haze). |
| **3** | **Natural Character Animation** | Rig 2D terartikulasi (kepala, torso, lengan kiri/kanan 2-segmen, kaki kiri/kanan 2-segmen). Mendukung `idle`, `walk`, `run`, `point`, `wave`, `laugh`, `surprised`, `talk`, `present`, `shrug`, `hold_lantern`. Dilengkapi **kedipan mata realistis**, **lip-sync dialog**, **ekspresi alis/mulut**, **breathing**, **anticipation**, **follow-through**, dan **secondary motion**. |
| **4** | **Realistic 2D-to-3D Integration** | Perspective matching, kaki menapak tepat pada `y = 0` (permukaan tanah), **contact shadow** lembut di bawah kaki + **directional cast shadow** mengikuti arah matahari/lampu, serta subtle lighting tint agar karakter 2D menyatu dengan warna cahaya 3D. |
| **5** | **Professional Cinematic Camera** | Komposisi sinematik `9:16`, perpindahan mulus antara `establishing` → `wide` → `medium` → `close-up`, `tracking`, `dolly`, `arc`, `pullpush`, handheld micro-breathing, dan parallax kedalaman antara foreground, karakter, dan background. |
| **6** | **High-Quality Rendering** | Target akhir `1080×1920`, `30 fps`, ACES Filmic tone mapping, PCF soft shadow maps, anti-aliasing, subtitle bersih terbaca di zona aman bawah, dan wajib QC visual sebelum dianggap selesai. |

---

## 2. Kunci Identitas Karakter (Dilarang Diubah)

### A. Proyek Michel Siffre (`projects/michel-siffre-63-hari`)
- **Michel Siffre (`michel`)** — Kepala bulat putih gading (`#F8F6F0`) outline hitam tebal, rambut cokelat tua (`#4B3022`), topi rajut kuning mustard bergaris (`#D4A017`), jaket penjelajah kapsul biru-toska (`#2D8B86`) dengan kerah & kancing putih tunggal, lengan & kaki stick-figure hitam tipis, membawa lentera merah (`#C83728`) menyala hangat bila diminta.
- **Ilmuwan Senior (`scientist_a`)** — Kepala bulat putih gading outline hitam tebal, topi bowler hitam-abu (`#2B2B2B`), kumis melengkung tebal hitam, jas lab putih (`#EAEAEA`) double-breasted 6 kancing hitam + saku pena merah, lengan & kaki stick-figure hitam tipis.
- **Ilmuwan Pengamat (`scientist_b`)** — Kepala bulat putih gading outline hitam tebal, topi bowler gelap (`#2B2B2B`), kacamata bulat tipis hitam, rambut abu-abu samping, rompi wol merah marun (`#6E2C3E`) di atas kemeja abu-abu dengan gantungan kecil emas, lengan & kaki stick-figure hitam tipis.

### B. Karakter Kit Referensi (`templates/amel-bumara-isometrik`)
- **Amel (`amel`)** — Kulit `#f8e6d6`, rambut gelombang `#4a2a1e`, gaun hijau `#1f7a4d` motif titik daun `#bfe8c8` dengan aksen `#fff3da`/`#7ed492`, sepatu `#3a2620`, skala `0.98`.
- **Bumara (`bumara`)** — Kulit `#f0d2b6`, rambut `#2a1f1a`, hoodie hijau `#2e9e4f` aksen putih `#ffffff` dan merah `#d93a2b`, celana biru `#2f5fb3`, sepatu `#3a2620`.

---

## 3. Larangan Mutlak
- Jangan membuat karakter melayang atau terpisah dari contact shadow.
- Jangan memakai background datar 2D atau slideshow gambar diam yang hanya di-zoom.
- Jangan mengganti wajah, pakaian, warna, atau proporsi karakter asli.
- Jangan membuat gerakan kaku/linear tanpa easing, anticipation, atau follow-through.
- Jangan membakar teks acak/watermark di dalam frame AI.

---

## 4. Arsitektur Engine Prosedural (`engine/`)

Repositori ini kini memiliki engine 2.5D berbasis **Three.js + Canvas2D Articulated Character Rig**:
- `engine/characters.js` — Rig 2D kartun outline tebal dengan 2-segment IK/FK limbs, auto-blink, lip-sync, ekspresi wajah, secondary motion, contact shadow, dan tinting cahaya 3D.
- `engine/pbr_textures.js` — Generator tekstur PBR prosedural (`map`, `bumpMap`, `roughnessMap`) untuk batu gua berlapis, tanah kerikil, kayu pos pemantau, aspal, trotoar paving, plester dinding, atap genteng, rumput, dan air.
- `engine/world_michel.js` — Lingkungan 3D sinematik gua es/batu & pos kayu luar gua Michel Siffre (volumetric light shafts, lentera berkedip, partikel debu gua, pinus pegunungan, awan bergerak, bayangan lembut).
- `engine/world_diorama.js` — Upgrade PBR sinematik dari dunia isometrik pinggiran kota Amel & Bumara (rumah, warung, ban pot bunga, pagar, jalan aspal, motor/kendaraan lewat, sawah bergoyang, potongan tanah & pipa air, awan, burung, kelopak, matahari).
- `engine/camera.js` — Sutradara kamera sinematik (smooth cubic/quartic interpolation, establishing/medium/close-up/tracking/orbit/dolly, handheld breathing, parallax).
- `engine/timeline.js` — Timeline deterministik 30 fps dengan subtitle sinkron per kata/cue, pergantian shot, aksi karakter, dan lip-sync.
- `engine/index.html` — Studio previewer interaktif 9:16 + API render deterministik `window.__CINEMA_API__` untuk perekaman frame oleh Playwright.

---

## 5. Integrasi dengan `pipeline.py`

Jalankan `pipeline.py generate` untuk menghasilkan `project.json`, `naskah.md`, `prompts.md`, `subtitle.srt`, `checklist-ekspor.md`, dan **`engine-spec.json`** yang mengikuti standar 2.5D Sinematik ini.
