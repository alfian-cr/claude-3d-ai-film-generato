# Amel + Bumara — dunia 3D isometrik

Dibangun lewat Orca (run run_15d02106ed85, 3 tugas: karakter, dunia, animasi+render)
30 Desember 2026 atas perintah pengguna. Karakter kit 2D: Amel gaun hijau motif
daun (karakter kit baru `amel`) + Bumara hoodie hijau, tokoh utama berdua.
Dunia diorama isometrik pinggiran kota: rumah, warung, pos ronda, sawah
bergoyang, potongan tanah + pipa air, jalan diagonal motor lewat, ayam,
kucing, burung, kelopak, matahari. Kamera isometrik az 45 el 35.3 FOV 24,
lebar-dekat bergantian, muka jelas. Tes animasi 12 detik tanpa VO.
Render Instabox, preview 540x960, belum final 1080, belum diposting.


## Catatan integrasi dan QC
Source ini bergantung pada `engine/` milik animated-shorts-kit dan bukan proyek
standalone. Sebelum render, pastikan import `../../engine/...` ter-resolve dari
lokasi `src/videos/17_amel_bumara_isometrik/` di dalam kit. ZIP ini tidak membawa
engine, dependency, atau konfigurasi renderer.

QC preview: durasi 12 detik, 540x960, 30 fps. Contact sheet menunjukkan papan
`BUMARA` terpotong pada salah satu shot dekat. Sesuaikan framing shot `buka` di
`takes.ts`/kamera kit atau pindahkan papan agar seluruh tulisan masuk frame;
verifikasi dengan render ulang. Belum ada bukti build TypeScript atau render ulang
dari source yang bisa diklaim lulus karena dependency engine tidak disertakan.
