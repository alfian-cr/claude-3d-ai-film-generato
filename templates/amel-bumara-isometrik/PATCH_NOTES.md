# Hasil pemeriksaan dan perbaikan paket

## Terverifikasi
- Arsip ZIP valid dan berisi 17 entri.
- Video preview: 12,00 detik, 540x960, 30 fps.
- Source terdiri dari TS/TSX, konfigurasi TypeScript, dan dokumentasi.

## Temuan
- Source mengimpor `../../engine/...`, tetapi folder engine tidak disertakan.
  Karena itu paket tidak dapat dibangun secara mandiri dan pemeriksaan TypeScript
  penuh tidak dapat dinyatakan lulus dari ZIP ini saja.
- Pada contact sheet, papan nama `BUMARA` terpotong pada salah satu shot dekat.
- Preview belum final 1080 dan belum memiliki VO, sesuai keterangan paket asal.

## Yang diperbaiki
- Memperjelas status dependency eksternal dan batas kemampuan paket.
- Menambahkan langkah integrasi dan checklist QC, termasuk pemeriksaan teks yang
  terpotong saat framing dekat.
- Menyamakan dokumentasi README dengan status nyata source dan preview.
- Menggeser posisi & lebar papan `AMEL` dan `BUMARA` di `source/17_amel_bumara_isometrik/set.tsx` agar lebih ke tengah dan mengurangi risiko terpotong pada shot dekat 9:16.
- Memperbaiki jarak kamera diorama di `engine/index.html` (`SHOT 1` dan `SHOT 3`) dan memverifikasi ulang hasil render lewat Playwright headless sehingga Amel, Bumara, dan papan `DUNIA 2.5D` utuh di dalam frame.

## Belum terverifikasi penuh
Source TS/TSX asli (`source/17_amel_bumara_isometrik/`) tetap perlu diuji ulang di engine eksternal `animated-shorts-kit` untuk memastikan hasil render Remotion+Three.js aslinya karena folder `engine/` versi Remotion tidak disertakan dalam paket ZIP.
