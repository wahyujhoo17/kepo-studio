# Naskah: cara bercerita

Naskah adalah tulang punggung video. Visual sebagus apa pun tidak menolong
narasi yang membosankan, sedangkan narasi yang kuat tetap enak didengar walau
visualnya sederhana. Video edukasi yang viral hampir selalu menang di **topik,
pembuka, dan alur cerita**. Visual menguatkan, tetapi bukan penyebab utama.

## 1. Judul: pertanyaan yang membuat penasaran

Judul berbentuk pertanyaan yang sedikit "salah", aneh, terbalik, atau
**menyangkut diri penonton**, sehingga orang berpikir "lho, emang bisa?" atau
"aku termasuk yang mana?". Jawabannya tetap sains yang benar.

Pola yang bekerja:
- **Tentang penonton (paling kuat):** "Bisakah seseorang terlahir pintar?",
  "Kenapa kamu susah bangun pagi?". Topiknya menyentuh identitas, nasib,
  keadilan, uang, kesehatan, atau hubungan, dan jawabannya bisa diperdebatkan.
  Penonton berkomentar karena merasa topiknya tentang mereka.
- **Kok bisa:** "Kok server bisa nyala 24 jam nggak capek?"
- **Kenapa + sifat manusia:** "Kenapa curang itu sifat dasar manusia?"
- **Kenapa susah:** "Kenapa berhenti merokok itu susah?" Judul ini menjanjikan
  penjelasan sekaligus solusi.
- **Bagaimana kalau:** "Bagaimana kalau internet mati sedunia selama 1 hari?"
- **Angka mengejutkan:** "Kenapa VPS 12 ribu bisa ngalahin laptop 12 juta?"
- **Mitos:** "Benarkah charger nyolok semalaman bikin baterai rusak?"

Pendek: 3–7 kata. Hindari clickbait yang bohong, karena penonton yang merasa
ditipu tidak kembali.

## 2. Pembuka (hook): tiga resep

Pembuka menentukan apakah penonton bertahan. Pilih **satu** resep di bawah.
Logo channel baru muncul **setelah** hook selesai (lihat bagian 4).

**A. Cerita sehari-hari** (paling serbaguna)
Tiga contoh cepat yang dialami penonton, makin lama makin absurd, lalu ditutup
dengan "Tapi pertanyaan besarnya: kenapa?".
> Joki tugas, joki skripsi, bahkan joki aplikasi lari. Ada yang sampai bayar
> joki ujian masuk kampus seharga rumah…

**B. Kuis ke penonton**
"Coba tebak, berapa…?" Beri jeda sebentar, lalu ungkap angka yang mengejutkan.
Visualnya bisa wawancara jalanan, tokoh dengan mikrofon, atau angka besar.
> Coba tebak: ada berapa perokok di dunia? 100 juta? Ternyata 1,3 miliar.

**C. Adegan dramatis + metafora + tokoh terkenal** (untuk video panjang)
Urutannya:
1. Satu adegan dramatis, misalnya kelahiran, malam panik, atau kecelakaan.
2. Metafora visual pertanyaannya, misalnya bayi melayang dikelilingi rumus.
3. 2–3 contoh tokoh terkenal yang tampil cepat sebagai **mozaik panel**.
4. Pindah ke "lalu bagaimana dengan kita?".
5. Ulangi pertanyaan judul sambil kembali ke gambar pembuka.

Untuk reels (≤ 60 dtk), hook selesai dalam 3 detik. Untuk video panjang, hook
boleh 30–90 detik asal tiap 5–8 detik ada gambar baru.

### Shorts / Reels / TikTok (video tegak) — aturan sendiri

Data channel sendiri (Des 2026): Short 50 dtk ditonton rata-rata 32%, Short
2:21 hanya 25%, dan 36–46% penonton swipe di detik pertama. Feed berhenti
mendorong video yang tidak ditonton sampai habis. Karena itu:

- **Durasi 30–60 detik (acuan ±45), satu fakta.** Bukan ringkasan video
  panjang. Durasi mengikuti isi: jangan dipanjangkan dengan basa-basi, jangan
  dipotong sampai sebab-akibatnya hilang. Di luar ±25–65 detik →
  `sutradara.js` memberi peringatan.
- **Ukur, jangan menebak.** Sesudah 3–5 video tayang, lihat retensi di
  analitik (persen ditonton sampai habis, detik penonton pergi) dan sesuaikan
  acuan durasi channel di profil. Program bayaran TikTok (Creator Rewards)
  hanya menghitung video > 1 menit; bila channel sudah mendekati syaratnya,
  sebagian video boleh 61–75 detik.
- **Naskah Shorts ditulis sendiri**, bukan video panjang yang dipotong
  vertikal. Boleh memakai ulang potongan `vo.mp3` (hemat kredit), tapi pilih
  satu fakta paling mengejutkan + jawabannya.
- **Kalimat pertama = fakta/angka paling mengejutkan**, bukan cerita
  pemanasan. "Melek 19 jam sama dengan mabuk." lebih kuat daripada "Nonton
  satu episode, eh kebablasan…".
- **Frame pertama sudah berisi teks hook besar** (`VIDEO.pembuka`, 3–7 kata),
  terlihat penuh tanpa animasi masuk. Penonton memutuskan swipe dalam ±1 detik.
- **Tanpa logo pembuka.** Logo di awal memotong hook tepat di detik paling
  rawan swipe. Di video tegak logo pembuka otomatis dilewati (`VIDEO.logo`
  boleh tetap ada); logo cukup tampil di end card. Jangan tulis `[LOGO]` di
  naskah Shorts. Paksa tampil hanya dengan `VIDEO.logo.diShorts: true`.
- **Ajak follow/subscribe di tengah**, sesudah fakta pertama terjawab (±60%
  durasi), satu kalimat pendek. Di end card penonton sudah pergi.
- **Akhir yang memancing tonton ulang**: kalimat terakhir menyambung ke
  kalimat pertama (loop), bukan "sekian dulu".
- **Jadwal**: video panjang tayang dulu; Short dari topik yang sama menyusul
  1–2 hari kemudian sebagai cuplikan yang mengarah ke video panjang. Jangan
  tayang bersamaan dengan isi yang sama — video panjang kehilangan tayangan.

## 3. Alur isi (dengan porsi durasi)

| Bagian | Porsi | Isi |
|---|---|---|
| **Hook** | lihat di atas | Satu resep A/B/C. Tanpa "halo guys". |
| **Logo** | 2–3 dtk | Logo channel tampil (profil) dengan musik logo; narasi diam. Jembatan menuju bagian berikutnya. **Shorts: tidak ada.** |
| **Taruhan** | ~10% | Kenapa ini penting dan kenapa jawaban umum salah. Lelucon pertama ada di sini. |
| **Metafora** | ~10% | Satu benda sehari-hari yang dipakai sampai akhir. Tiap istilah teknis dipetakan ke bagian benda itu. |
| **Bukti berlapis** | ~45% | 2–4 lapis, masing-masing satu ide, makin dalam (lihat di bawah). Tiap lapis ditutup kalimat ringkas "jadi…". |
| **Putaran** | ~10% | Momen "oh!" kedua: angka yang ternyata tidak seperti dugaan, atau sanggahan mitos. |
| **Jawaban + harapan** | ~10% | Jawab judul secara langsung. Tutup dengan **pesan yang memberdayakan**, satu kalimat yang bisa diulang penonton ke temannya. |
| **Penutup lucu** | 3–5 dtk | Opsional: lelucon yang **memanggil balik hook** (joki → "dokter hasil joki"). |
| **CTA** | ≤ 5 dtk | Dari profil channel. Satu ajakan saja. |

**Urutan bukti berlapis** (pilih 2–4 lapis yang cocok):
1. **Eksperimen atau penelitian:** "Ada penelitian yang menunjukkan anak-anak
   bisa bohong tanpa diajari…"
2. **Mekanisme:** apa yang terjadi di otak, tubuh, atau mesin. Di sini mode
   diagram dan benda berwajah dipakai.
3. **Kisah manusia yang mengejutkan:** kasus nyata bernama, misalnya kembar
   yang dipisah 39 tahun tapi hidupnya mirip. Kisah seperti ini yang
   diceritakan ulang penonton ke temannya.
4. **Angka:** satu angka utama, divisualkan sebagai batang persen, rasio, atau
   kerumunan.
5. **Pembalik:** "Tapi 70% bukan berarti takdir…". Selalu ada sisi lain.
6. **Sisi lain atau dampak:** kerja sama, kerugian, efek samping.

**Video "kenapa susah X" atau topik kesehatan:** setelah mekanisme, tambahkan
bagian **solusi**, lalu **peringatan atau efek samping**. Tutup dengan
"konsultasikan ke tenaga kesehatan". Jangan memberi dosis atau saran pribadi.

**Segmen dukungan atau sponsor** (opsional, dari profil): paling lama 20 detik,
di sekitar 60–70% durasi atau sebelum CTA. Beri set sendiri (misalnya kafe atau
meja kerja) dan sebutkan dengan jelas bahwa itu iklan atau ajakan dukungan.
Bila memungkinkan, sambungkan secara alami ke pesan video.

Panjang narasi mengikuti laju bicara santai bahasa video:

| Bahasa | Laju | 60 dtk ≈ |
|---|---|---|
| Indonesia / Melayu | 2,3 kata/dtk | 140 kata |
| English | 2,5 kata/dtk | 150 kata |
| Español / Português / Italiano | 2,7 kata/dtk | 160 kata |
| Deutsch / Français | 2,4 kata/dtk | 145 kata |
| 中文 | 4 aksara/dtk | 240 aksara |
| 日本語 | 7 mora/dtk (±5 aksara) | 300 aksara |
| 한국어 | 4 suku kata/dtk | 240 suku kata |
| bahasa lain | ukur: minta ElevenLabs membaca 1 paragraf, hitung | |

Kalikan untuk durasi lain (5 mnt ≈ 5× angka 60 dtk, kurangi ±5% untuk jeda).

**Bahasa selain Indonesia:** semua aturan di berkas ini berlaku, tetapi tulis
dengan idiom, humor, dan rujukan budaya penonton sasaran. Contoh kalimat di sini
adalah contoh nada, bukan untuk diterjemahkan kata per kata.

## 4. Logo dan tanda bab

- **Logo pembuka:** setelah hook, logo asli dari profil muncul 2–3 detik dengan
  musik logo, dan narasi **berhenti** selama itu (lihat `VIDEO.logo.jeda`).
  Video tegak (Shorts): **tanpa logo pembuka** sama sekali, logo hanya di end card. Jeda
  tidak perlu ditulis di teks voice-over: template menyisipkannya sendiri di celah
  sunyi sesudah hook. Logo tidak digambar ulang.
- **Tanda bab** untuk video lebih dari 3 menit: transisi sapuan warna atau iris
  setiap pindah lapis bukti, supaya penonton merasa ada kemajuan.

## 5. Suara narator

- Seperti teman pintar yang sedang bercerita di tongkrongan, bukan guru di
  depan kelas. Sapaan mengikuti profil (default "kamu").
- Kalimat pendek, satu napas. Kalimat yang butuh dua koma sebaiknya dipecah.
- Bahasa lisan wajar: "nah", "jadi gini", "eh tapi", "ternyata". Maksimal satu
  kata pengisi per kalimat.
- Istilah teknis boleh, tetapi **langsung diterjemahkan** dalam kalimat yang
  sama: "RAM, anggap aja meja kerja si komputer". Di layar, istilah itu muncul
  sebagai kartu istilah.
- Bicara ke penonton, bukan tentang penonton: "kamu pernah…", bukan "banyak
  orang pernah…".
- **Sumber disebut singkat** saat angka muncul: "menurut WHO…". Di layar, label
  sumber kecil muncul di pojok.

## 6. Humor

Humor adalah bumbu, bukan menu utama. Patokannya: **satu beat lucu tiap 15–25
detik**, dan setiap lelucon tetap mengajarkan sesuatu atau menguatkan metafora.

Jenis yang cocok:
- **Pengakuan jujur yang absurd:** "Secara teknis, kamu bisa. Tapi jangan."
- **Personifikasi:** sel, server, molekul, atau otak punya wajah, perasaan, dan
  bisa mengeluh.
- **Tulisan di dalam dunia:** judul koran ("LIGA KORUPSI BABAK TIGA"), papan
  ("RUMAH INI DIJUAL"), nisan, atau balon kata. Tidak diucapkan; ini hadiah
  untuk penonton yang membaca.
- **Visual gag** (ditulis di ketukan `video.js`, tidak diucapkan): Bima melakukan hal
  bodoh di latar, Kepo berekspresi berlebihan.
- **Running gag** dari profil (default: Si Bebek nyelip di satu adegan), tidak
  disebut di narasi.
- **Plesetan ringan** yang paham konteks Indonesia.
- **Penutup yang memanggil balik hook.**

Hindari humor yang merendahkan kelompok, SARA, body shaming, atau
menertawakan penyakit dan korban. Topik sensitif (kanker, kematian, bencana)
boleh dibahas dengan humor, tetapi yang ditertawakan adalah situasi atau
mitosnya, bukan penderitanya.

## 7. Format berkas `naskah.md`

```markdown
# <Judul pertanyaan>
Format: 9:16 · Bahasa: id · Target: 75 dtk · ±170 kata · Hook: resep A · Tema: <mis. Cina kuno / klinik / luar angkasa>

## Narasi
[HOOK] Kalimat… kalimat…
[LOGO]
[TARUHAN] …
[METAFORA] …
[BUKTI-1 eksperimen] …
[BUKTI-2 mekanisme] …
[PUTARAN] …
[JAWAB] …
[PENUTUP] …
[CTA] …

## Catatan arah suara
- [HOOK] penasaran, agak cepat
- [PUTARAN] jeda sebelum fakta, nada kaget

## Sumber
- <judul, penerbit, tahun, URL>  ← tiap angka/klaim, juga muncul sebagai label sumber di layar
```

Tag `[…]` hanya untuk struktur; hapus saat mengirim teks ke ElevenLabs. Arah
suara (misalnya `[excited]`, `[whispers]`, `[laughs]`) baru ditambahkan di
tahap audio, lihat `audio-elevenlabs.md`. Catatan arah suara untuk [HOOK]
selalu suara penuh dan jelas, bukan berbisik; bisikan hanya untuk kalimat yang
isinya memang bisikan, dan tidak di kalimat pertama.

## 8. Cek naskah sebelum ditunjukkan ke user

Isi:
- [ ] Pertanyaan judul dijawab secara eksplisit di bagian JAWAB.
- [ ] Hanya satu metafora, dan dipakai sampai akhir.
- [ ] Tiap istilah teknis diterjemahkan saat pertama muncul.
- [ ] Ada beat lucu tiap 15–25 detik.
- [ ] Jumlah kata sesuai target durasi (±10%).
- [ ] Semua angka dan klaim punya sumber di bagian Sumber.
- [ ] Topik kesehatan/keuangan: ada peringatan dan saran ke tenaga ahli, tanpa
      saran pribadi.
- [ ] Tidak ada frasa khas, karakter, atau lelucon milik channel lain.

Layak viral:
- [ ] Judul menyangkut diri penonton atau memancing "lho, emang bisa?".
- [ ] Hook memakai satu resep (A/B/C) dan selesai sebelum logo.
- [ ] Ada minimal satu kisah manusia atau contoh yang bisa diceritakan ulang.
- [ ] Ada minimal satu angka mengejutkan, lengkap dengan pembaliknya.
- [ ] Penutup memberi harapan atau memanggil balik hook, bukan sekadar ringkasan.
