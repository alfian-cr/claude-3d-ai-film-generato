# Dia Menghilang Selama 63 Hari — Michel Siffre (1962)

Proyek YouTube Shorts (`9:16`, `1080×1920`, target ±48 detik) dengan gaya visual **hybrid karakter 2D kartun outline tebal di atas latar 3D semi-realistis**.

## Isi Folder
- `production-plan.md` — Paket produksi lengkap: hook, narasi, Visual Bible, storyboard 12 shot, 12 image prompt, 12 image-to-video prompt, panduan audio/subtitle, FFmpeg, dan checklist QC.
- `subtitles.ass` — Template subtitle YouTube Shorts (font bold putih dengan outline hitam tebal, area aman tengah-bawah).
- `keyframes/` — Keyframe 9:16 yang sudah selesai digenerate (**6 / 12 shot**).

## Status Keyframe
| Shot | Adegan | Status | File |
| :--- | :--- | :--- | :--- |
| 1 | Michel memasuki gua yang gelap | ✅ Selesai | [shot_01.jpg](keyframes/shot_01.jpg) |
| 2 | Michel di dalam gua untuk eksperimennya | ✅ Selesai | [shot_02.jpg](keyframes/shot_02.jpg) |
| 3 | Para ilmuwan menunggu di luar gua | ✅ Selesai | [shot_03.jpg](keyframes/shot_03.jpg) |
| 4 | Seorang ilmuwan mengejek eksperimen Michel | ⏸ Tertunda (kuota) | *(gunakan `shot_03.jpg` sbg referensi)* |
| 5 | Michel sendirian tanpa jam dan kalender | ✅ Selesai | [shot_05.jpg](keyframes/shot_05.jpg) |
| 6 | Michel tidur dan bangun mengikuti kondisi tubuhnya | ✅ Selesai | [shot_06.jpg](keyframes/shot_06.jpg) |
| 7 | Ilmuwan mencatat sinyal komunikasi | ⏸ Tertunda (kuota) | *(gunakan `shot_03.jpg` sbg referensi)* |
| 8 | Jadwal tidur Michel mulai berubah | ✅ Selesai | [shot_08.jpg](keyframes/shot_08.jpg) |
| 9 | Michel menjalani hari tanpa mengetahui waktu | ⏸ Tertunda (kuota) | *(gunakan `shot_01.jpg` sbg referensi)* |
| 10 | Jam biologisnya mengikuti ritme berbeda | ⏸ Tertunda (kuota) | *(gunakan `shot_01.jpg` sbg referensi)* |
| 11 | Michel menyadari perubahan pola tidurnya | ⏸ Tertunda (kuota) | *(gunakan `shot_01.jpg` sbg referensi)* |
| 12 | Michel duduk sendirian di dalam gua | ⏸ Tertunda (kuota) | *(gunakan `shot_01.jpg` sbg referensi)* |

## Pratinjau Keyframe yang Sudah Jadi

| Shot 1 | Shot 2 | Shot 3 |
| :---: | :---: | :---: |
| ![Shot 1](keyframes/shot_01.jpg) | ![Shot 2](keyframes/shot_02.jpg) | ![Shot 3](keyframes/shot_03.jpg) |

| Shot 5 | Shot 6 | Shot 8 |
| :---: | :---: | :---: |
| ![Shot 5](keyframes/shot_05.jpg) | ![Shot 6](keyframes/shot_06.jpg) | ![Shot 8](keyframes/shot_08.jpg) |

## Cara Melanjutkan
1. Generate 6 shot tersisa (`shot_04.jpg`, `shot_07.jpg`, `shot_09.jpg`–`shot_12.jpg`) menggunakan prompt di `production-plan.md` dan gambar referensi di atas.
2. Buat klip video ±4 detik dari tiap keyframe (`clips/shot_01.mp4` s.d. `shot_12.mp4`).
3. Siapkan `audio/vo.mp3` (dan opsional `audio/bgm.mp3`).
4. Rakit menggunakan perintah FFmpeg di bagian 9 `production-plan.md` dengan `subtitles.ass`.
