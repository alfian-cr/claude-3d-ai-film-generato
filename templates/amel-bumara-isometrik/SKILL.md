---
name: amel-bumara-isometrik
description: Dunia 3D isometrik diorama pinggiran kota dengan karakter kit 2D Amel (gaun hijau motif daun) dan Bumara (hoodie hijau) sebagai tokoh utama, untuk animasi vertikal 9:16. Pakai saat membuat/melanjutkan adegan Amel+Bumara gaya kit, kamera isometrik lebar-dekat bergantian, muka jelas, gerakan asli bukan gambar diam zoom. Pakai juga saat menulis naskah, storyboard, atau memperbaiki storytelling video Amel+Bumara (gaya Ricks Clips).
---

# Amel + Bumara — Dunia Isometrik Kit

Skill pembungkus buatan sendiri (30 Desember 2026). Isinya: resep adegan,
definisi karakter Amel/Bumara, source adegan tes 12 detik, dan hasil videonya.

## Isi paket
| Folder/file | Isi |
|---|---|
| `SKILL.md` | File ini — resep + cara pakai |
| `source/17_amel_bumara_isometrik/` | Source adegan: `set.tsx` (dunia), `stage.ts`, `takes.ts`, `timeline.ts`, `look.ts`, `solids.ts`, README |
| `hasil/amel-bumara-isometrik.mp4` | Tes 12 detik, 540x960, 30fps, tanpa VO, preview (belum final 1080, belum diposting) |
| `hasil/contact-sheet.jpg` | Contact sheet buat QC cepat |

## Status kompatibilitas (penting)
Paket ini **bukan proyek mandiri** dan tidak bisa langsung di-render hanya dengan
mengekstrak ZIP. Source mengimpor modul `../../engine/...` dari animated-shorts-kit.
Folder `engine/`, package manifest, lockfile, dan konfigurasi render kit tidak ada
di ZIP ini. Jalankan hanya di salinan kit yang cocok dan sudah memiliki dependency
tersebut. Jangan menganggap tes TypeScript/build berhasil sebelum dijalankan di kit.

## Yang TIDAK masuk paket (jujur)
Engine animated-shorts-kit (rig karakter, renderer Remotion+Three.js) tidak
dibundel: zip kit aslinya tidak punya LICENSE, jadi tidak boleh dibagikan
ulang. Adegan ini jalan di salinan kit yang sudah terpasang di server Amel:
`~/workspace/video-projects/animated-shorts-kit-test/code/`
Render berat pakai Instabox, bukan lokal.

## Karakter utama
- **Amel** — perempuan, gaun hijau motif daun. Definisi kit (tambah ke
  `Who`, `LOOKS`, `SHAPES` di `engine/chars/charparts.ts` dan
  `engine/chars_full/charparts.ts`):
  ```ts
  amel: {skin:'#f8e6d6', hair:'#4a2a1e', hairStyle:'wave', outfit:'dress',
         main:'#1f7a4d', second:'#fff3da', accent:'#7ed492',
         dots:'#bfe8c8', scale:0.98, shoe:'#3a2620'}
  // SHAPES.amel = {w:1.0, h:0.99, jaw:-0.05, sq:2.0, sk:0.02, lean:0.015, tilt:0.0}
  ```
- **Bumara** — hoodie hijau aksen merah-putih, celana biru:
  ```ts
  bumara: {skin:'#f0d2b6', hair:'#2a1f1a', hairStyle:'slick', outfit:'vest',
           main:'#2e9e4f', second:'#ffffff', accent:'#d93a2b',
           pants:'#2f5fb3', shoe:'#3a2620'}
  ```
- Karakter kit 2D datar, dunia 3D. Kaki menapak, bayangan ikut pose,
  tidak mengambang. Muka harus jelas — jangan shot terlalu jauh.

## Dunia
Diorama isometrik pinggiran kota (tidak kampung, tidak kota): rumah, warung,
pos ronda, sawah bergoyang, potongan tanah + pipa air, jalan diagonal motor
lewat, ayam, kucing, burung, kelopak, matahari. Papan teks Bahasa Indonesia
dan utuh di frame (jangan kepotong tepi). Rumah tidak menghalangi jalan.

## Kamera & gerakan
- Isometrik az 45°, el 35.3°, FOV 24.
- Lebar-dekat bergantian tiap ±2 detik, jangan membosankan/satu shot diam.
- Gerakan karakter asli (jalan, lambai, tunjuk, reaksi), antisipasi +
  follow-through, keyframe dimainkan. Bukan gambar diam di-zoom.
- Sebab-akibat terbaca dari gerakan dulu; VO/subtitle tidak menambal visual.
- Tonton hasil sendiri sampai paham sebelum bilang beres.

## Cara pakai lagi
1. Salin `source/17_amel_bumara_isometrik/` ke
   `animated-shorts-kit-test/code/src/videos/` di salinan kit sendiri.
2. Pastikan karakter `amel` + `bumara` ada di charparts (definisi di atas).
3. Ubah `timeline.ts`/`takes.ts` buat cerita baru; `set.tsx` buat dunia.
4. Render preview 540x960 dulu di Instabox, QC contact sheet, baru final 1080.
5. Pastikan shot dekat tidak memotong papan nama/teks; contact sheet versi ini
   memperlihatkan papan `BUMARA` terpotong pada salah satu shot dekat.
6. Periksa karakter tidak tertutup objek, kaki menapak, dan gerak terlihat pada
   playback penuh (bukan hanya contact sheet).
7. Posting hanya atas izin pemilik per video.

## Dibangun lewat Orca
Adegan tes dibangun lewat Orca (armada bot coding, MIT, gratis) 30 Des 2026:
3 tugas — karakter, dunia, animasi+render. Orca tidak punya otak sendiri;
jalur gratisnya Hermes+Groq.

## Storytelling (gaya Ricks Clips)

Tulis dan setujui naskah dulu, baru animasi. Gambar mengikuti narasi.

### Rumus cerita (45–75 detik)
1. **Hook (0–3 dtk):** langsung ke hal yang aneh atau taruhannya. Dilarang buka dengan "Suatu pagi...".
2. **Tujuan (3–8 dtk):** apa yang dikejar tokoh, dalam satu kalimat.
3. **Rantai sebab-akibat (3–5 putaran):** masalah → usaha → berhasil → usaha itu melahirkan masalah lebih besar. Sambung dengan "tapi", "jadi", "gara-gara"; hindari "lalu" dan "tiba-tiba".
4. **Puncak:** akibat terbesar, terlihat penuh di layar.
5. **Payoff:** jawab janji hook, lalu satu lelucon penutup yang memanggil detail di awal. Ajakan komentar/bagikan paling akhir dan singkat.

### Narasi dan teks
- Kalimat lisan pendek, satu ide per kalimat. Sekitar 2–2,5 kata per detik.
- Pakai angka dan benda konkret.
- Subtitle 2–5 kata sekali muncul, kata kunci diwarnai kuning, sinkron dengan VO.
- Papan teks tidak boleh mengulang subtitle. Pakai hanya untuk info baru (harga, hitungan, nama).
- VO wajib.

### Visual
- Satu kalimat narasi = satu aksi baru yang terlihat. Ganti shot tiap 2–3 detik.
- Variasikan: lebar, dekat wajah, atas, potongan penampang (dalam rumah, bawah tanah), grafik tumpukan.
- Ekspresi berubah sesuai kejadian: kaget, panik, bangga, pasrah.
- Di shot reaksi, tokoh mengisi minimal sepertiga tinggi layar.
- Amel = pelaku yang penasaran. Bumara = penghitung risiko yang selalu diabaikan.

### Contoh: "Mesin Terbang Amel"
1. "Mesin bekas lima ribu ini bikin Pak RT nyangkut di langit."
2. "Amel cuma mau antar kue tanpa kena macet."
3. "Bumara bilang baut-bautnya kurang. Amel bilang itu bonus."
4. "Mesinnya nyala. Tapi remnya ketinggalan di warung."
5. "Pak RT nangkap kabelnya. Sekarang penumpangnya dua."
6. "Biar turun, Bumara lempar jaring. Sekarang tiga."
7. "Kuenya sampai tepat waktu. Lewat atap."
8. "Pak RT cuma tanya satu hal: ini sudah lapor RT belum?"

### Cek sebelum render
- Tanpa suara, sebab-akibatnya tetap terbaca?
- Tiap bagian bisa disambung "tapi" atau "jadi"?
- Akhirnya menjawab hook?
