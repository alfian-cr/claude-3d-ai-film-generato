# Paket Produksi YouTube Shorts — "Dia Menghilang Selama 63 Hari"

> **Status:** Menunggu persetujuan sebelum pembuatan aset gambar/video/audio (sesuai aturan produksi di `CLAUDE.md`).

---

## 1. Topik dan Audiens

- **Judul:** Dia Menghilang Selama 63 Hari
- **Topik:** Eksperimen isolasi gua Michel Siffre (1962) untuk menguji jam biologis manusia (ritme sirkadian) tanpa petunjuk waktu dan cahaya matahari.
- **Learning Outcome (1 tujuan utama):** Penonton memahami bahwa tanpa cahaya matahari dan petunjuk waktu eksternal, jam biologis manusia tidak berhenti, tetapi bergeser mengikuti ritme internalnya sendiri.
- **Target Audiens:** Penonton YouTube Shorts Indonesia usia 15–35 tahun yang menyukai fakta sejarah/sains unik bergaya animasi cepat dan ekspresif.
- **Format Target:** Vertikal `9:16`, `1080×1920`, `30 fps`, durasi target `±48 detik` (12 shot).

> [!NOTE]
> **Catatan Verifikasi Fakta:** Eksperimen asli Michel Siffre di gua es Scarasson (Alpen Prancis–Italia) berlangsung dari 16 Juli hingga 14 September 1962 (sekitar 61 hari / sering disebut 2 bulan dalam berbagai sumber, sementara beberapa artikel populer menulis 63 hari). Angka "63 hari" tetap dipertahankan sesuai naskah Anda; jika ingin akurasi historis ketat, pertimbangkan catatan kecil di deskripsi atau mengubah ke "sekitar 2 bulan".

---

## 2. Hook

> *"Pada tahun 1962, seorang penjelajah Prancis masuk ke gua selama 63 hari."*

Hook langsung membuka rasa penasaran ("siapa?" dan "kenapa selama 63 hari?"), diikuti konflik sosial ringan (*"Kamu pasti bakal lupa waktu!"*) dan payoff ilmiah tentang ritme biologis.

---

## 3. Narasi Indonesia (Final dari Naskah Anda)

| Segmen | Waktu (est.) | Baris Narasi |
| :--- | :--- | :--- |
| 1 | `00:00 – 00:04` | Pada tahun 1962, seorang penjelajah Prancis masuk ke gua selama 63 hari. |
| 2 | `00:04 – 00:08` | Namanya Michel Siffre, dan dia ingin menguji jam biologis manusia. |
| 3 | `00:08 – 00:12` | Para ilmuwan menunggu di luar untuk mengamati eksperimennya. |
| 4 | `00:12 – 00:16` | Seorang rekannya mengejek, "Kamu pasti bakal lupa waktu!" |
| 5 | `00:16 – 00:20` | Di dalam gua, Michel tidak punya jam, kalender, atau matahari. |
| 6 | `00:20 – 00:24` | Dia tidur ketika lelah dan bangun ketika tubuhnya siap. |
| 7 | `00:24 – 00:28` | Para ilmuwan mencatat setiap sinyal yang dikirimkannya. |
| 8 | `00:28 – 00:32` | Namun, jadwal tidurnya perlahan berubah dari siklus normal. |
| 9 | `00:32 – 00:36` | Tanpa cahaya matahari, jam biologisnya mengikuti ritme yang berbeda. |
| 10 | `00:36 – 00:40` | *(visual beat — penekanan ritme waktu yang bergeser)* |
| 11 | `00:40 – 00:44` | *(visual beat — reaksi Michel menyadari pergeseran pola tidurnya)* |
| 12 | `00:44 – 00:48` | Waktu normal bukan lagi patokannya! |

*(Estimasi durasi: ±48 detik pada kecepatan baca ±130–140 kata/menit dengan jeda dramatis pendek di Shot 10–11. Durasi aktual akan dikunci setelah VO digenerate.)*

---

## 4. Visual Bible (Berdasarkan 4 Screenshot Referensi)

Gaya visual mengikuti referensi yang dilampirkan: **hybrid karakter 2D kartun outline tebal (hand-drawn stick-figure) yang terintegrasi ke dalam lingkungan 3D semi-realistis dengan pencahayaan hangat dan bayangan kontak nyata.**

### A. Gaya & Material (Global)
- **Karakter (2D):** Kepala bulat besar warna putih gading (`#F8F6F0`), garis tepi tinta hitam tebal (`3–5px` visual weight, sedikit organik seperti gambar tangan), ekspresi wajah kartun sederhana namun sangat ekspresif (mata oval/titik, alis tebal, mulut ekspresif). Tubuh berbentuk kapsul/silinder membulat bertekstur kain ilustratif, lengan dan kaki berupa garis stick-figure hitam tipis dengan tangan bulat kecil dan kaki lengkung sederhana.
- **Lingkungan (3D Semi-Realistis):** Tekstur batu gua berlapis cokelat-abu hangat/dingin, papan kayu kusam di pos pemantau, tanah debu/kerikil dengan detail batu kecil, properti 3D ber-edge bersih.
- **Integrasi 2D-ke-3D:** Karakter 2D tampak menapak mantap di lantai 3D dengan **bayangan kontak lembut (grounded soft shadow)** di tanah sesuai arah lampu.
- **Tipografi Subtitle (di tahap editing, bukan di dalam gambar AI):** Font sans-serif extra-bold warna putih bersih dengan outline hitam tebal (`stroke`), huruf kapital/normal pendek 1–4 kata per tampil, posisi tengah-bawah (`y ≈ 72–78%` layar agar aman dari UI YouTube Shorts).

### B. Identitas Karakter (Continuity Anchors)
Salin deskripsi ini secara konsisten di setiap prompt yang memuat karakter tersebut:

1. **Michel Siffre (Protagonis)**
   - Kepala bulat putih gading dengan outline tinta hitam tebal, rambut cokelat tua pendek acak di bawah topi rajut kuning mustard bergaris vertikal *(atau helm caver kuning tua di Shot 1–2 jika ingin nuansa penjelajah, konsisten memakai topi rajut kuning mustard seperti referensi agar ikonik)*.
   - **Anchors tetap:** Topi rajut kuning mustard bergaris (`#D4A017`), rambut cokelat gelap di samping kepala, tubuh kapsul dengan jaket penjelajah biru-toska (`#2D8B86`) dengan kerah kecil & kancing tunggal, garis tepi hitam tebal, lengan dan kaki stick-figure hitam tipis.
   - *(Versi lebih lelah di Shot 8–12: mata sedikit berlingkar/setengah tertutup, ekspresi melamun atau terkejut.)*

2. **Ilmuwan Senior / Rekan yang Mengejek (Karakter Pendukung A)**
   - Terinspirasi karakter bertopi tinggi di referensi, diadaptasi ke tahun 1962:
   - **Anchors tetap:** Kepala bulat putih gading outline hitam tebal, kumis hitam melengkung tebal, topi bowler/top hat hitam-abu (`#2B2B2B`), tubuh kapsul mengenakan jas lab putih berkancing ganda hitam (`#EAEAEA`) dengan saku pena merah kecil, lengan dan kaki stick-figure hitam tipis.

3. **Ilmuwan Pencatat / Pengamat (Karakter Pendukung B)**
   - Terinspirasi karakter berkacamata di referensi:
   - **Anchors tetap:** Kepala bulat putih gading outline hitam tebal, kacamata bulat tipis hitam, topi baret/helm gelap kecil, tubuh kapsul mengenakan rompi wol merah marun (`#6E2C3E`) di atas kemeja abu-abu, membawa clipboard/headphone kabel vintage 1962, lengan dan kaki stick-figure hitam tipis.

### C. Palet Warna & Pencahayaan
- **Luar gua (Shot 3, 4, 7):** Cahaya siang pegunungan dingin-netral (`#B8CBD6` langit, `#7D8B74` pinus/batu), papan pos kayu hangat (`#8C5E3C`).
- **Dalam gua (Shot 1, 2, 5, 6, 8–12):** Dinding batu cokelat-abu gelap (`#4A3D32` hingga `#242830`) dipadukan cahaya **lentera merah-kuning hangat (`#F5A623` / `#D94126`)** di lantai atau digantung, menciptakan kontras hangat-dingin.
- **Perubahan atmosfer (Shot 8–12):** Pencahayaan gua perlahan terasa lebih biru-dingin di bayangan (`#1E2A3A`) saat rasa kehilangan waktu meningkat, sementara lentera hangat tetap menjadi jangkar visual.

### D. Bahasa Kamera
- Vertikal `9:16`, lensa `28mm–35mm` terasa dekat dan dinamis seperti film pendek animasi YouTube Shorts.
- Satu gerakan kamera halus per shot (slow push-in, slow pull-back, gentle pan, atau static locked).
- **Hindari:** Teks/watermark terbakar di dalam frame AI, perubahan desain karakter antar shot, jumlah jari aneh, morphing, atau objek melayang.

---

## 5. Storyboard 12 Shot (Timed & Continuity Controlled)

| Shot | Durasi | Narasi Terkait | Subjek & Aksi Utama | Framing & Gerakan Kamera | Lingkungan & Pencahayaan | Continuity Anchors | Transisi ke Shot Berikut |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `4 dtk` | "Pada tahun 1962, seorang penjelajah Prancis masuk ke gua selama 63 hari." | Michel berjalan mendekat dan masuk ke mulut gua gelap membawa lentera merah menyala. | Medium-wide vertical, slow push-in mengikuti Michel ke arah mulut gua. | Lereng pegunungan berbatu 1962 di luar, mulut gua hitam pekat di tengah; cahaya siang redup + pendar lentera hangat. | Michel (topi rajut kuning, jaket biru-toska), lentera merah-kuning. | Cut on action (langkah masuk ke gelap). |
| **2** | `4 dtk` | "Namanya Michel Siffre, dan dia ingin menguji jam biologis manusia." | Michel berdiri di dalam gua melihat sekeliling dengan ekspresi penasaran dan tekad, tangan menunjuk ke dada/tenda kecil. | Medium shot sedikit low-angle, gentle dolly-in. | Dinding gua batu 3D hangat diterangi lentera lantai; ada tenda kanvas kecil & meja kayu tipis di belakang. | Michel yang sama, lentera merah yang sama, tenda kanvas krem. | Hard cut ke luar gua. |
| **3** | `4 dtk` | "Para ilmuwan menunggu di luar untuk mengamati eksperimennya." | Dua ilmuwan (A & B) berdiri di depan pos kayu pemantauan luar gua dengan meja telepon kabel vintage. | Medium-wide two-shot, slow lateral pan kiri ke kanan. | Pos papan kayu hangat menempel di dinding batu dekat pintu masuk gua; cahaya siang pegunungan netral. | Ilmuwan A (jas lab putih, kumis, topi gelap), Ilmuwan B (rompi marun, kacamata bulat), telepon kabel 1962. | Cut ke close-up Ilmuwan A. |
| **4** | `4 dtk` | "Seorang rekannya mengejek, 'Kamu pasti bakal lupa waktu!'" | Ilmuwan A tertawa mengejek dengan satu tangan di pinggang dan satu menunjuk ke arah gua; Ilmuwan B kaget di belakang. | Medium close-up Ilmuwan A, sedikit handheld bounce/zoom-in cepat. | Latar papan kayu pos luar gua & pintu masuk gua; cahaya siang hangat. | Ilmuwan A (kumis melengkung, jas putih berkancing), Ilmuwan B di belakang. | Cut ke dalam gua (kontras sunyi). |
| **5** | `4 dtk` | "Di dalam gua, Michel tidak punya jam, kalender, atau matahari." | Michel berdiri sendirian di tengah gua, merentangkan tangan pasrah melihat ke ruang kosong tanpa jam/kalender. | Medium-wide simetris, slow pull-back memperlihatkan luas dan sepinya gua. | Dinding gua 3D batu kosong, hanya tenda dan lentera merah di lantai; bayangan panjang di tanah. | Michel, lentera merah, tenda krem, tanpa jam/kalender. | Dissolve singkat. |
| **6** | `4 dtk` | "Dia tidur ketika lelah dan bangun ketika tubuhnya siap." | Michel rebahan di kantong tidur dalam/depan tenda lalu bangkit duduk menguap sambil meregangkan lengan stick-figure. | Medium shot dari samping-depan, static locked camera. | Sudut tenda gua dengan selimut/kantong tidur sederhana, lentera hangat redup di samping. | Michel, tenda krem, lentera merah redup. | Hard cut ke luar gua. |
| **7** | `4 dtk` | "Para ilmuwan mencatat setiap sinyal yang dikirimkannya." | Ilmuwan B duduk di meja pos kayu memegang gagang telepon kabel vintage dan menulis di buku catatan kertas. | Medium close-up, slow push-in ke buku catatan dan telepon. | Meja kayu pos pemantau, kabel telepon mengarah ke mulut gua, lampu kerja meja hangat + latar batu. | Ilmuwan B (kacamata bulat, rompi marun), telepon kabel 1962, buku catatan. | Match cut (garis grafik/waktu) ke gua. |
| **8** | `4 dtk` | "Namun, jadwal tidurnya perlahan berubah dari siklus normal." | Michel terbangun dengan wajah bingung dan mata sedikit sayu sambil menggaruk kepala di depan tenda. | Medium shot, slow slight tilt/dutch drift halus. | Dalam gua terasa lebih gelap & dingin biru di pinggiran; lentera hangat tetap menyala di dekat tanah. | Michel (mata lebih sayu), tenda krem, lentera merah. | Cross-dissolve. |
| **9** | `4 dtk` | "Tanpa cahaya matahari, jam biologisnya mengikuti ritme yang berbeda." | Michel duduk merenung di atas peti kayu/batu menatap langit-langit gua yang gelap tanpa cahaya matahari. | Medium-wide high-angle sedikit miring, slow arc/orbit halus. | Rongga gua tinggi dan gelap tanpa sinar luar; hanya lingkaran cahaya hangat kecil dari lentera. | Michel, peti kayu kecil, lentera merah di tanah. | Dissolve ke visual konseptual. |
| **10** | `4 dtk` | *(visual beat: ritme biologis berbeda)* | Michel berdiri di tengah dengan ikon jam saku 2D/jarum berputar lambat tak beraturan mengambang di udara dekat kepalanya (gaya grafis 2D menyatu dengan karakter). | Medium shot frontal, slow push-in ke ekspresi Michel. | Latar gua 3D buram hangat-dingin dengan bayangan berputar lembut. | Michel, lentera merah di bawah, elemen 2D hitam-putih bergaya tinta. | Hard cut. |
| **11** | `4 dtk` | *(visual beat: menyadari perubahan pola tidur)* | Michel membuka mata lebar terkejut sambil memandang buku catatan pribadinya/telapak tangan kosong, menyadari ritmenya telah bergeser. | Close-up ekspresif Michel, gentle push-in. | Dinding batu gua dekat, pendar lentera oranye hangat dari bawah-samping. | Michel (ekspresi mata lebar kaget), buku kecil sederhana tanpa teks. | Slow dissolve. |
| **12** | `4 dtk` | "Waktu normal bukan lagi patokannya!" | Michel duduk sendirian memeluk lutut stick-figure di dekat lentera merah, tenang namun terisolasi di tengah gua yang luas. | Wide vertical shot, slow pull-back hingga Michel tampak kecil di dalam gua gelap. | Gua 3D sangat luas dan gelap biru-abu di tepi, satu titik cahaya lentera merah-oranye hangat mengelilingi Michel. | Michel, lentera merah kecil, tenda krem di belakang. | Fade to black halus (0.5 dtk). |

---

## 6. Image Prompts (Keyframe per Shot — 9:16)

> **Catatan gaya untuk semua prompt:** Gunakan rasio `9:16` (`1080×1920`). Jangan sertakan teks subtitle di gambar — subtitle ditambahkan di tahap FFmpeg agar tajam dan mudah diedit.

### Shot 1 — Michel memasuki gua yang gelap
```text
Vertical 9:16 hybrid animation frame combining a flat 2D hand-drawn cartoon character inside a semi-realistic 3D environment. In the foreground-center, Michel Siffre (a 2D cartoon figure with a large round off-white head, thick uneven black ink outline, short dark brown hair under a vertical-ribbed mustard-yellow knit beanie, teal explorer jacket pill-shaped torso with small collar and single button, thin black stick-figure arms and legs) walks away slightly in three-quarter view into a vast dark 3D rocky cave entrance. He holds a glowing vintage red-and-brass 3D lantern casting warm orange light onto rough textured limestone cave walls and dirt ground with small pebbles. Behind him, cool muted 1962 alpine daylight peeks faintly from outside the cave mouth. Grounded soft contact shadow under his stick legs. Clean edges, no text, no captions, no watermark.
```

### Shot 2 — Michel berada di dalam gua untuk eksperimennya
```text
Vertical 9:16 hybrid animation frame: flat 2D hand-drawn cartoon character inside a semi-realistic 3D cave. Michel Siffre (large round off-white head, thick black ink outline, curious determined smile, mustard-yellow ribbed knit beanie, dark brown hair, teal pill-shaped jacket torso with single button, thin black stick-figure limbs) stands slightly low-angle inside a rocky 3D cave chamber, pointing one thin black hand toward himself. Beside him on the dusty stone floor rests a glowing red-and-brass 3D lantern and a small cream canvas expedition tent. Textured warm brown 3D cave walls illuminated by soft lantern light, grounded shadows on the floor. Slightly shallow depth of field, clean edges, no text, no watermark.
```

### Shot 3 — Para ilmuwan menunggu di luar gua
```text
Vertical 9:16 hybrid animation frame: two flat 2D hand-drawn cartoon scientists standing outside a semi-realistic 3D cave entrance against a weathered wooden plank observation shack. Left: Scientist A (large round off-white head, thick black ink outline, curly black mustache, dark bowler-top hat, double-breasted white lab coat pill torso with black buttons and tiny red pocket badge, thin black stick-figure arms and legs) waits impatiently. Right: Scientist B (round off-white head, black ink outline, small round black glasses, dark cap, maroon knit vest pill torso, thin black stick-figure limbs) stands next to a vintage 1962 corded field telephone on a wooden table. Cool overcast mountain daylight mixed with warm wooden plank tones, rocky cave cliff in the background, grounded contact shadows. No text, no watermark.
```

### Shot 4 — Seorang ilmuwan mengejek eksperimen Michel
```text
Vertical 9:16 hybrid animation frame: medium close-up of Scientist A (flat 2D hand-drawn cartoon, large round off-white head, thick black ink outline, arched eyebrows, wide laughing mouth, curly black mustache, dark bowler-top hat, double-breasted white lab coat pill torso with black buttons, thin black stick-figure limbs) standing in front of a semi-realistic 3D wooden plank shack wall beside a rocky cave entrance. He laughs mockingly with one hand on his hip and the other pointing toward the cave. Behind him on the left, Scientist B (round glasses, maroon vest, dark cap) looks surprised with an open "O" mouth. Warm sunlit 3D wood grain, soft shadows on the dirt ground, small hanging red lantern blur at top corner. No text, no watermark.
```

### Shot 5 — Michel sendirian tanpa jam dan kalender
```text
Vertical 9:16 hybrid animation frame: symmetrical wide vertical shot inside a vast semi-realistic 3D rocky cave. Standing small and alone in the center on dusty stone ground is Michel Siffre (flat 2D cartoon, round off-white head, thick black ink outline, bewildered neutral-concerned mouth, mustard-yellow ribbed knit beanie, dark brown hair, teal pill-shaped jacket torso, thin black stick-figure limbs) spreading both arms out slightly toward empty bare cave walls—completely devoid of any clock, calendar, or sunlight. A small cream canvas tent sits back-left and a glowing red-and-brass 3D lantern rests near his feet casting long grounded shadows. Textured brown-grey rock walls receding into cool dark shadows above. No clocks, no calendars, no text, no watermark.
```

### Shot 6 — Michel tidur dan bangun mengikuti kondisi tubuhnya
```text
Vertical 9:16 hybrid animation frame: side-front medium shot inside a semi-realistic 3D cave corner. Michel Siffre (flat 2D cartoon, round off-white head, thick black ink outline, sleepy yawning expression with closed curved eyes, mustard-yellow ribbed knit beanie, dark brown hair, teal pill-shaped jacket torso, thin black stick-figure limbs) sits up inside a simple olive-grey sleeping bag beside a cream canvas tent, stretching his thin black arms upward. A glowing vintage red-and-brass 3D lantern on the dusty floor casts warm amber light across the tent fabric and rough limestone walls. Cozy yet isolated atmosphere, grounded contact shadows. No text, no watermark.
```

### Shot 7 — Ilmuwan mencatat sinyal komunikasi
```text
Vertical 9:16 hybrid animation frame: medium close-up inside a semi-realistic 3D wooden observation outpost outside the cave. Scientist B (flat 2D cartoon, round off-white head, thick black ink outline, round black glasses, dark cap, maroon knit vest pill torso, thin black stick-figure limbs) sits focused at a rustic wooden desk holding a vintage 1962 black corded telephone receiver against his head while jotting marks with a pencil into a blank open paper notebook. A thick coiled telephone cable stretches along the plank wall toward the dark rocky cave edge. Warm desk lamp pool of light contrasting with cool daylight near the doorway. Clean edges, no legible text, no watermark.
```

### Shot 8 — Jadwal tidur Michel mulai berubah
```text
Vertical 9:16 hybrid animation frame: medium shot inside a semi-realistic 3D cave with cooler deep blue-grey shadows creeping around the edges. Michel Siffre (flat 2D cartoon, round off-white head, thick black ink outline, groggy tired half-closed eyes with subtle dark under-eye marks, mustard-yellow ribbed knit beanie slightly askew, dark brown hair, teal pill-shaped jacket torso, thin black stick-figure limbs) stands awkwardly outside his cream tent scratching his head in confusion. The glowing red-and-brass 3D lantern sits lower on the stone floor casting a small warm orange pool against the cold shadows. Grounded shadow, no text, no watermark.
```

### Shot 9 — Michel menjalani hari tanpa mengetahui waktu
```text
Vertical 9:16 hybrid animation frame: slightly high-angle vertical shot inside a towering semi-realistic 3D limestone cave. Michel Siffre (flat 2D cartoon, round off-white head, thick black ink outline, reflective distant expression, mustard-yellow ribbed knit beanie, dark brown hair, teal pill-shaped jacket torso, thin black stick-figure limbs) sits hunched thoughtfully on a small weathered 3D wooden crate gazing upward into absolute darkness with zero sunlight. Rough rock textures rise vertically into deep navy-black shadow; only a small warm amber circle from the red-and-brass 3D lantern on the dirt floor illuminates him and the pebbles around his feet. No text, no watermark.
```

### Shot 10 — Jam biologisnya mengikuti ritme berbeda
```text
Vertical 9:16 hybrid animation frame: frontal medium shot inside a dimly lit semi-realistic 3D cave. Michel Siffre (flat 2D cartoon, round off-white head, thick black ink outline, mesmerized confused eyes, mustard-yellow ribbed knit beanie, dark brown hair, teal pill-shaped jacket torso, thin black stick-figure limbs) stands in the center while a simple hand-drawn 2D black-ink clock face WITHOUT numbers and with crooked spinning hands floats subtly as a visual metaphor behind/above his head, glowing faintly off-white. Deep blue-grey cave background with soft bokeh, warm red-and-brass 3D lantern lighting from below his stick legs. No text, no numbers, no watermark.
```

### Shot 11 — Michel menyadari perubahan pola tidurnya
```text
Vertical 9:16 hybrid animation frame: expressive close-up of Michel Siffre (flat 2D cartoon, large round off-white head, thick black ink outline, wide shocked eyes, small eyebrows raised high, slightly open surprised mouth, mustard-yellow ribbed knit beanie, dark brown hair, upper edge of teal jacket torso) holding a blank small open paper notebook in his thin black stick-figure hands. Dramatic warm orange lantern under-lighting illuminates the lower side of his head against textured 3D cave stone walls plunging into cool dark shadows. Crisp ink outline, no legible text, no watermark.
```

### Shot 12 — Michel duduk sendirian di dalam gua
```text
Vertical 9:16 hybrid animation frame: dramatic wide vertical shot inside an immense semi-realistic 3D cave. Small in the lower-center foreground, Michel Siffre (flat 2D cartoon, round off-white head, thick black ink outline, calm contemplative expression, mustard-yellow ribbed knit beanie, dark brown hair, teal pill-shaped jacket torso, thin black stick-figure limbs) sits hugging his knees beside a single glowing red-and-brass 3D lantern on the dusty stone floor. His cream canvas tent fades dimly behind him. Vast towering limestone cave walls wrap around in deep cool blue-charcoal shadow, emphasizing solitude and timelessness. Grounded soft shadow, no text, no watermark.
```

### Negative / Avoid List (Gunakan di Semua Shot)
```text
photorealistic human face, 3D sculpted humanoid head, anime style, neon cyberpunk lighting, blurry outlines, distorted stick limbs, extra limbs, floating character without contact shadow, clocks or calendars (except abstract numberless metaphor in Shot 10), legible text, subtitles baked into image, logos, watermark, YouTube UI overlay.
```

---

## 7. Image-to-Video Prompts (Motion per Shot — ±4 dtk)

| Shot | Image-to-Video Prompt (Gerakan + Start → End State + Kamera) |
| :--- | :--- |
| **1** | Keep Michel's 2D design, teal jacket, mustard beanie, and the 3D cave texture unchanged. Michel walks steadily forward into the dark cave entrance, swinging the glowing red lantern gently in his right stick hand; start near the bright-cool cave mouth, end deeper inside the warm-lit darkness. Slow smooth camera push-in following him. No morphing, no extra limbs. |
| **2** | Keep Michel's 2D cartoon design and 3D cave lighting unchanged. Michel stands facing camera, blinking once, raising his thin black arm to gesture toward himself, then looking left and right curiously across the cave walls while lantern light flickers softly. Gentle dolly-in camera movement. |
| **3** | Keep both 2D scientists and the 3D wooden shack unchanged. Scientist A taps his foot impatiently and crosses his arms; Scientist B leans slightly over the vintage corded telephone on the table, nodding intently. Soft overcast daylight, slow lateral pan left to right. |
| **4** | Keep Scientist A's mustache, dark hat, white lab coat, and Scientist B behind him unchanged. Scientist A throws his head back slightly laughing mockingly, bouncing his shoulders and pointing a stick hand toward the cave entrance; Scientist B blinks in shock with his mouth forming an "O". Subtle energetic push-in camera move. |
| **5** | Keep Michel and the empty 3D cave unchanged. Michel turns his head slowly left then right, shrugging both thin black arms outward helplessly as he notices the empty rock walls. Lantern flame flickers lightly, casting subtle moving shadows. Slow smooth pull-back revealing the immense empty cave. |
| **6** | Keep Michel, sleeping bag, tent, and lantern unchanged. Start with Michel lying curled peacefully in the sleeping bag; he slowly sits up, rubs his eyes with one stick hand, and stretches both arms upward in a big sleepy yawn. Static locked camera with gentle flickering lantern glow. |
| **7** | Keep Scientist B, glasses, maroon vest, telephone, and desk unchanged. Scientist B listens intently with the black corded telephone held to his ear, nodding twice, then rapidly writes short lines into the open notebook with his pencil. Slow gentle push-in toward the notebook and phone. |
| **8** | Keep Michel's tired 2D face, slightly tilted beanie, and cool-dark cave unchanged. Michel blinks groggily twice, rubs the back of his head/beanie confusedly, and sighs with shoulders dropping. Soft flicker from the lantern on the stone floor; very slow subtle camera tilt drift. |
| **9** | Keep Michel seated on the wooden crate and the towering dark 3D cave unchanged. Michel slowly tilts his head upward staring into the dark cave ceiling, blinking slowly in quiet solitude while lantern dust motes drift gently in the warm light beam. Slow smooth arc orbit slightly around him. |
| **10** | Keep Michel and the hand-drawn numberless 2D clock metaphor unchanged. The clock hands spin smoothly at uneven erratic speeds—fast then slow then pausing—while Michel turns his head subtly following the motion with wide fascinated eyes. Gentle frontal camera push-in. |
| **11** | Keep Michel's close-up 2D face and lantern under-lighting unchanged. Michel's eyes widen sharply in sudden realization, he blinks rapidly, then pulls the blank notebook slightly closer as if understanding something shocking. Gentle dramatic camera push-in. |
| **12** | Keep Michel hugging his knees beside the red lantern in the vast 3D cave unchanged. He breathes slowly and calmly, gently resting his chin near his knees while the warm lantern glow softly pulses and cool darkness surrounds the distant walls. Slow smooth pull-back until Michel looks small and peaceful in the cavern. |

---

## 8. Rencana Voiceover & Subtitle

### Voiceover (VO Bahasa Indonesia)
- **Karakter suara:** Narator pria/wanita enerjik namun misterius, artikulasi jernih, tempo sedang-cepat (`±135 kata/menit`).
- **Rekam/Generate:**
  - *Gratis (manual):* Rekam sendiri di HP dengan mikrofon dekat + reduksi noise ringan.
  - *Gratis terbatas / Berbayar:* Gunakan TTS Bahasa Indonesia (mis. ElevenLabs, Azure TTS, atau edge-tts/Piper untuk uji coba draft lokal).
- **Audio pendukung (SFX & BGM):**
  - Ambience gua tipis (tetesan air jauh, angin halus) volume `-22 dB`.
  - Tawa singkat komedi/sinis tipis di Shot 4.
  - Bunyi dering/klik telepon kabel vintage di Shot 7.
  - Detak jam melambat/aneh di Shot 10.
  - BGM misteri ringan volume `-18 dB` di bawah VO.

### Format Subtitle YouTube Shorts
- Font: **Montserrat ExtraBold** / **Poppins Black** / **Inter Black**.
- Warna: Putih `#FFFFFF`, outline hitam tebal `4–6px`, shadow lembut.
- Posisi: Tengah horizontal, `y ≈ 72%` dari atas (aman di atas judul/tombol Shorts).
- Ritme: Potong menjadi frasa pendek `2–4 kata` (seperti di screenshot referensi: `"Completely insane."`, `"laughs."`).

---

## 9. Panduan Render & Perakitan (FFmpeg)

> [!TIP]
> Selalu kunci durasi setiap klip sesuai timestamp VO asli agar narasi dan gambar pas.

### Struktur folder yang direkomendasikan
```text
projects/michel-siffre-63-hari/
├── keyframes/        # shot_01.png ... shot_12.png (1080x1920)
├── clips/            # shot_01.mp4 ... shot_12.mp4 (30fps, 1080x1920)
├── audio/
│   ├── vo.mp3
│   ├── bgm.mp3
│   └── sfx_mix.wav
├── subtitles.ass     # Styled ASS (putih outline hitam tebal)
└── output_final.mp4
```

### Contoh perintah FFmpeg untuk gabungkan klip + VO + BGM + Subtitle
```bash
# 1. Buat daftar file klip
printf "file 'clips/shot_%02d.mp4'\n" {1..12} > clips.txt

# 2. Concat klip & normalisasi resolusi 1080x1920 @ 30fps
ffmpeg -y -f concat -safe 0 -i clips.txt \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
  -c:v libx264 -pix_fmt yuv420p -an video_raw.mp4

# 3. Gabungkan VO, BGM pelan (-18dB), dan burn-in subtitle ASS
ffmpeg -y -i video_raw.mp4 -i audio/vo.mp3 -i audio/bgm.mp3 \
  -filter_complex "[2:a]volume=0.12[bgm];[1:a][bgm]amix=inputs=2:duration=first:dropout_transition=2[aout];[0:v]ass=subtitles.ass[vout]" \
  -map "[vout]" -map "[aout]" \
  -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest output_final.mp4
```

### Status Biaya & Kuota per Tahap
| Tahap | Status Biaya | Keterangan |
| :--- | :--- | :--- |
| Script, Visual Bible, Storyboard & Prompt | **Gratis** | Sudah selesai di dokumen ini. |
| Generate 12 Keyframe Image | **Kuota terbatas / Berbayar** | Tergantung provider gambar (API/web). Cek kuota sebelum batch. |
| Image-to-Video (12 klip × ±4 dtk) | **Berbayar / Kuota sangat terbatas** | Tahap termahal. Uji dulu 1–2 shot sebelum generate semua. |
| Voiceover Indonesia | **Gratis (rekam sendiri) / Berbayar (TTS API)** | Gunakan rekaman sendiri atau draft TTS gratis untuk cek timing. |
| Perakitan FFmpeg + Subtitle | **Gratis** | Berjalan lokal/cloud tanpa biaya API. |

---

## 10. Quality-Control (QC) Checklist Sebelum Upload

- [ ] **Resolusi & Rasio:** `1080×1920` (9:16), `30 fps`, tidak ada black bar kiri/kanan.
- [ ] **Konsistensi Michel:** Topi rajut kuning mustard, jaket biru-toska, kepala bulat putih outline hitam tebal, kaki/lengan stick-figure sama di semua shot.
- [ ] **Konsistensi Ilmuwan:** Ilmuwan A (kumis, topi gelap, jas lab putih) dan Ilmuwan B (kacamata bulat, rompi marun) tidak tertukar.
- [ ] **Integrasi 2D-ke-3D:** Karakter selalu punya bayangan kontak lembut di lantai gua/pos kayu (tidak tampak melayang).
- [ ] **Tanpa teks bocor:** Tidak ada teks aneh/tulisan acak dari AI pada dinding gua, buku catatan, atau jam di Shot 10.
- [ ] **Subtitle aman dari UI Shorts:** Posisi berada di area aman tengah-bawah, terbaca jelas (putih outline hitam tebal), ejaan Bahasa Indonesia benar.
- [ ] **Audio seimbang:** VO terdengar jelas di atas BGM/SFX; tidak ada clipping di puncak suara (`-14 LUFS` target YouTube).
- [ ] **Fakta:** Judul & angka "63 hari" konsisten dengan catatan deskripsi video (jika menyertakan penjelasan 16 Juli – 14 September 1962).
