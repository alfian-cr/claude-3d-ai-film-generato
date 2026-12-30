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

## Storytelling — Sistem Rick Clips Style

Berlaku untuk semua video cerita Amel+Bumara. Jangan membuat kumpulan
ilustrasi yang hanya menggambarkan judul atau kejadian. Bukan poster,
bukan infografis, bukan gambar dengan caption. Ini animasi storytelling:
cerita mengalir, visual ekspresif, humor, kejutan, ending memuaskan.

### Lima peran (dijalankan berurutan, satu orang/satu agen)
1. **Story Producer** — kunci premis, janji hook, taruhannya, dan payoff
   sebelum menulis apa pun. Kalau payoff belum ketemu, cerita belum boleh ditulis.
2. **Scriptwriter** — tulis narasi lengkap Bahasa Indonesia dulu, baru visual.
   Narasi adalah mesin cerita; gambar mengikuti narasi, bukan sebaliknya.
3. **Storyboard Director** — pecah narasi jadi shot; tiap shot wajib punya
   tujuan cerita. Shot yang hanya terlihat bagus tapi tidak memajukan
   cerita: buang.
4. **Animation Director** — pastikan tiap kejadian yang dinarasikan
   benar-benar diperankan fisik di layar (lihat "Akting karakter").
5. **Video Editor** — potong dan gerakkan kamera mengikuti ritme narasi;
   jangan memotong aksi penting di tengah.

### Aturan cerita (wajib)
- Struktur lengkap: **awal (hook) → konflik → peningkatan ketegangan
  (eskalasi) → klimaks → ending (payoff)**. Jangan melompat langsung
  ke klimaks.
- Hubungan **sebab-akibat** antaradegan: tiap adegan melanjutkan adegan
  sebelumnya. Uji sambungan: tiap bagian harus bisa disambung dengan
  "tapi", "jadi", "gara-gara", "ternyata", "makanya". Hindari "lalu"
  dan "tiba-tiba" sebagai penghubung utama.
- Tiap solusi/usaha tokoh melahirkan masalah berikutnya yang masuk akal
  dan lebih besar — itulah eskalasinya, bukan kejadian acak.
- Teks bukan pengganti cerita. Papan/label hanya untuk info baru
  (angka, harga, hitungan, nama), tidak mengulang subtitle.
- Karakter melakukan tindakan yang terlihat; ekspresi, gerakan tubuh,
  dan interaksi mendukung narasi. Visual storytelling, bukan caption.
- Karakter dan desain visual yang sudah ditentukan dipertahankan
  (Amel gaun hijau motif daun, Bumara hoodie hijau). Jangan mengganti karakter.

### Rumus hook–payoff (dari bedah referensi)
- **Hook 0–5 dtk = janji hasil + angka**, disebut duluan, proses belakangan.
  Pola: "Kalau kamu punya/bikin X, bisa Y" + angka hasil. Dilarang membuka
  dengan "Suatu pagi..." / "Pada suatu hari...".
- Penonton diposisikan sebagai "kamu" (simulasi): Amel/Bumara memerankan
  prosesnya di layar, narasi menyapa penonton. Untuk cerita fiksi murni,
  hook tetap janji taruhannya + angka/benda konkret.
- **4–5 siklus masalah→solusi** (±6–9 dtk per siklus):
  *Tapi* (masalah terlihat ekstrem) → *Ternyata* (penyebab ditunjukkan,
  cutaway bila perlu) → *Jadi/Makanya* (solusi dibangun/dilakukan di layar)
  → solusi itu bikin masalah baru.
- **Payoff** menutup janji hook dengan bukti/hitungan angka, ditambah
  satu twist kecil, lalu CTA singkat yang nyambung cerita (bukan CTA tempelan).
- Durasi format ini **60–90 detik**. Di bawah 45 detik siklusnya tidak cukup;
  jangan memadatkan dengan memotong sebab-akibat.

### Narasi, VO, subtitle
- VO **wajib** dan dibuat/direkam dulu; animasi mengikuti timestamp VO.
  Caption saja tidak menggantikan VO.
- Kalimat lisan pendek, satu ide per kalimat, ±2–2,5 kata per detik,
  jalan terus mengikuti aksi. Satu kalimat narasi = satu aksi baru di layar.
- Kata penghubung sebab-akibat: *tapi, jadi, ternyata, eh, makanya, untung,
  sekarang hitungannya…*
- Angka dan benda konkret di mana-mana; angka tampil **di dalam dunia**
  (label kecil in-world), bukan papan judul besar tiap shot.
- Subtitle karaoke sinkron per kata dengan VO, kata aktif diwarnai kuning,
  2–5 kata sekali tampil.

### Dunia, kamera, editing
- **Satu diorama persisten**: cerita terjadi di dunia yang sama dan berubah
  di tempat — bangunan/solusi tumbuh dibangun di layar, tanah/atap dibuka
  (cutaway) untuk menunjukkan penyebab. Minim potong keras; kamera bergerak
  kontinu (pan/zoom/dolly/orbit termotivasi aksi) di dunia yang sama.
- Kamera mengikuti tokoh/aksi aktif; close-up untuk interaksi objek penting
  dan reaksi wajah; wide shot untuk hubungan ruang. Jangan memotong
  menjauhi aksi penting. Muka tetap jelas di shot reaksi (tokoh ≥⅓ tinggi layar).
- Shot berganti/bergerak tiap 2–3 detik mengikuti ritme narasi; jangan
  menunjukkan kejadian masa depan sebelum dinarasikan, jangan aktivitas
  tak berhubungan saat VO bicara.
- Ekspresi berubah sesuai kejadian: kaget, panik, bangga, pasrah.
  Peran tetap: Amel pelaku penasaran, Bumara penghitung risiko yang
  selalu diabaikan (kecuali naskah menentukan lain secara eksplisit).

### Akting karakter (animation directing)
- Kejadian yang dinarasikan **wajib diperankan fisik**, bukan pose statis
  yang mengilustrasikan narasi.
- Siklus jalan alami, berat dan keseimbangan tubuh terasa, tangan benar-benar
  menyentuh/memegang objek, ekspresi sesuai emosi, reaksi fisik terhadap
  kejadian tak terduga, gerakan menyambung antaraksi (antisipasi →
  aksi → follow-through → reaksi).
- Kaki menapak, bayangan mengikuti pose, kontak objek benar (tangan di
  tuas/botol/meja), tidak ada lengan melayang tanpa badan.
- Tanpa suara pun sebab-akibat harus terbaca dari gerakan. VO tidak
  menambal visual yang tidak nyambung. Tonton hasil sendiri sampai paham
  sebelum bilang beres.

### Format produksi (keluaran wajib sebelum render)
Setiap video cerita wajib punya dokumen produksi berisi, berurutan:
1. **Judul cerita**
2. **Premis cerita** (janji hook + taruhan + payoff, satu-dua kalimat)
3. **Narasi lengkap Bahasa Indonesia** (teks VO final, per kalimat)
4. **Storyboard setiap shot** (nomor, rentang waktu, beat:
   hook/konflik/eskalasi/klimaks/payoff)
5. **Deskripsi visual setiap shot** (apa yang terlihat, perubahan dunia)
6. **Gerakan karakter** (aksi fisik + ekspresi per shot)
7. **Gerakan kamera** (jenis shot + gerakan + motivasinya)
8. **Dialog dan efek suara** (dialog per karakter dipisah; SFX per kejadian)
9. **Transisi antarscene** (kontinu di diorama yang sama / potong termotivasi)
10. **Editing mengikuti ritme narasi** (titik potong di kata/aksi apa)

Storyboard disimpan sebagai data shot yang bisa divalidasi
`muse/director.py` (`validate_story`): tiap shot wajib `id`, `beat`,
`duration`, `narration`, `purpose` (tujuan cerita), `visual`,
`expectedActions`, `shotType`, `motivation` (motivasi kamera),
`requiredObjects`, `sfx`, `transition`. Render tidak jalan sebelum
validator lolos.

### Contoh pola (Mesin Lima Ribu, ditulis ulang sesuai sistem)
1. Hook: "Mesin terbang lima ribu ini bisa antar kue tanpa macet.
   Tapi bautnya kurang tiga."
2. Konflik: "Amel tetap nyalakan. Mesinnya naik — remnya ketinggalan."
3. Eskalasi: "Pak RT nangkap kabelnya biar berhenti. Jadi penumpangnya dua."
4. Eskalasi: "Bumara lempar jaring biar turun. Ternyata jaringnya ikut naik,
   penumpangnya tiga, mesinnya kelebihan beban."
5. Klimaks: "Mesinnya jatuh pelan… tepat di atap rumah pelanggan."
6. Payoff: "Kuenya sampai, ongkir nol rupiah. Tapi Pak RT cuma tanya:
   ini sudah lapor RT belum?"

Perhatikan: tiap baris disambung tapi/jadi/ternyata, angka lima ribu dan
nol rupiah dihitung sampai payoff, dan tiap kalimat adalah aksi yang
diperankan, bukan poster kejadian.

### Cek sebelum render (gerbang QC)
- [ ] Hook menyebut janji hasil/taruhan + angka di 5 detik pertama?
- [ ] Ada awal, konflik, eskalasi, klimaks, ending — tidak lompat ke klimaks?
- [ ] Tiap adegan melanjutkan adegan sebelumnya (uji tapi/jadi/gara-gara)?
- [ ] Tiap shot punya tujuan cerita tertulis? Shot hiasan sudah dibuang?
- [ ] Tiap kalimat narasi = satu aksi fisik yang terlihat, kontak objek benar?
- [ ] Satu diorama persisten, perubahan dunia terlihat dibangun/terjadi di layar?
- [ ] VO final ada, subtitle karaoke sinkron per kata, angka tampil in-world?
- [ ] Payoff menjawab janji hook + twist + CTA nyambung cerita?
- [ ] Karakter/desain tetap, muka jelas, kaki menapak, papan tidak kepotong?
- [ ] `validate_story` lolos dan hasil ditonton sendiri sampai paham?
