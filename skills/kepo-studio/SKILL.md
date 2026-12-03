---
name: kepo-studio
description: Produce consistent 2D animated explainer videos in any language (Indonesian by default) — a curious question as the title, a casual and funny narration, a fixed cast (mascot + characters) that acts and gestures in sync with every spoken word and wears costumes that fit the topic (ancient China, Egypt, doctor, astronaut…), ElevenLabs voice-over, on-screen text that matches the speech exactly, cinematic layered sets with one moving camera, rendered to MP4. Channel identity (name, colors, logo, voice, mascot, language) lives in one profile file, so any channel can use it. Use it whenever the user asks for an explainer or educational video, "why / how / what if" content, a science, tech, health, history or product explainer, reels/shorts/TikTok explainers, an educational script or voice-over, or a video that is "consistent" or "like the previous one" — even if they do not name this skill. Also for revising, continuing or checking videos in this style. Juga dipicu dalam bahasa Indonesia, misalnya video penjelasan, video edukasi, konten "kok bisa / kenapa / gimana / bagaimana kalau".
license: MIT
metadata:
  version: "1.2.0"
  updated: "2026-12-03"
---

# Kepo Studio

Skill ini adalah "buku gaya" sebuah channel explainer. Tujuannya: video yang
dibuat oleh agent mana pun, kapan pun, terasa datang dari studio yang sama —
suara narasi sama, pemeran sama, warna sama, cara bercanda sama. Konsistensi
itulah yang membuat penonton mengenali channel dalam dua detik.

Skillnya umum; **identitas channel ada di berkas profil** milik user, bukan di
dalam skill. Satu skill, banyak channel, masing-masing tetap khas.

Gaya dasarnya — pertanyaan aneh, sains yang benar, humor santai, ilustrasi 2D
datar — adalah genre explainer yang umum. Yang tidak boleh adalah meniru
**identitas** channel lain: karakter, maskot, running gag, frasa pembuka/
penutup khas, palet & logo mereka. Kalau user memberi video referensi dari
channel lain, pelajari ritme dan strukturnya, lalu buat semua elemen
identitasnya baru.

## Bahasa video

Skill ini ditulis dalam bahasa Indonesia, tetapi videonya bisa **bahasa apa
pun**. Bahasa video = kolom `bahasa` di profil channel; bila profil belum ada,
pakai bahasa yang dipakai user saat meminta.

- Semua yang didengar dan dibaca penonton ikut bahasa itu: narasi, label,
  angka (format desimal setempat), kartu istilah, balon kata, judul koran,
  papan, label sumber, teks CTA (`ctaSubscribe({ share, subscribe, sudah })`),
  logo teks.
- Contoh di panduan ini (lelucon, "kok bisa", "jadi gini") adalah contoh
  **nada**, bukan teks untuk disalin. Tulis ulang dengan idiom, humor, dan
  rujukan budaya penonton sasaran.
- Suara: model ElevenLabs multibahasa dan suara yang fasih bahasa itu. Laju
  bicara per bahasa ada di `references/naskah.md`.
- Timing: `waktu('frasa')` juga bekerja untuk bahasa tanpa spasi (中文, 日本語,
  ไทย); mulut tokoh menghitung suku kata per huruf untuk aksara seperti itu.
- Font: Plus Jakarta Sans hanya untuk aksara Latin. Untuk aksara lain pakai
  keluarga Noto yang sesuai (Noto Sans SC/JP/KR/Thai/Arabic/Devanagari) dan
  tulis di profil. Bahasa kanan-ke-kiri: balik posisi label & ekor balon kata.

## Langkah 0 — temukan profil channel

Cari `profil-channel.md` di folder proyek video, lalu di folder induknya
(naik sampai folder home). Isinya: nama channel, bahasa & sapaan, palet,
voice ID, maskot, running gag, logo, CTA.

- **Ada** → patuhi. Profil mengalahkan default di skill ini.
- **Tidak ada** → salin `profil-template.md` ke folder konten user sebagai
  `profil-channel.md`, isi bersama user (cukup 5 pertanyaan: nama channel,
  target penonton, warna brand, logo, suara narator). Yang belum dijawab pakai
  default skill. Simpan, supaya video berikutnya tidak bertanya lagi.

## Isi paket

| Berkas | Kapan dibaca |
|---|---|
| `profil-template.md` | Saat membuat profil channel baru. |
| `references/naskah.md` | Saat menulis atau merevisi naskah. |
| `references/gaya-visual.md` | Saat merancang adegan, warna, teks di layar, gerak kamera. |
| `references/karakter.md` | Saat ada karakter di layar (hampir selalu). |
| `references/audio-elevenlabs.md` | Saat membuat voice-over, musik, efek suara, atau timing teks. |
| `references/qa.md` | Sebelum menunjukkan hasil ke user. Wajib. |
| `assets/template.html` | Titik awal setiap video (dunia + kamera + label + audio). |
| `assets/karakter.js` | Pemeran default (chibi SVG, tampak depan & belakang), benda berwajah, **kostum & topi** sesuai topik, pose, dan **sistem akting** (gerak hidup, gestur, mulut ikut suku kata). |
| `assets/dunia.js` | Set adegan berlapis dengan depth of field, vinyet, butiran, parallax (`belajar`, `klinik`, `server`, `infografis`, `malam`, `jalan`, `toko`, `cina-kuno`, `konsep`, `diagram`). |
| `assets/komponen.js` | Perangkat explainer: balon kata, kartu istilah, kartu poin, lencana ikon, lingkaran ikon, batang persen, sisipan, pola latar, mozaik panel, koran, papan, coretan, label sumber, transisi (sapuan warna, iris, panel geser), logo pembuka, CTA subscribe. |
| `assets/contoh-adegan.html` | **Acuan kualitas**: 14 adegan contoh (`?adegan=1…14`), termasuk komponen, transisi, akting, tema Cina kuno, dan lembar kostum. Render & bandingkan sebelum menunjukkan hasil. |
| `assets/karakter-preview.html` | Lembar model untuk mengecek karakter & ekspresi. |
| `scripts/render.mjs` | Render HTML → MP4 frame-per-frame + gabung audio; juga foto untuk QA (`--foto`). |
| `scripts/transkrip.mjs` | Ubah transkrip per kata (ElevenLabs/Whisper) → `transcript.js`. |

**Persiapan sekali per komputer:** `npm install --prefix <folder skill>/scripts`
(memasang pengendali Chrome untuk render). Butuh Google Chrome/Chromium dan
ffmpeg. Belum ada? Beri tahu user perintah pasangnya (`brew install ffmpeg`,
`winget install Gyan.FFmpeg`) — jangan memasang tanpa izin.

## Alur kerja

Revisi di awal jauh lebih murah daripada di akhir (terutama setelah kredit
suara terpakai), jadi tiap tahap punya titik "tunjukkan ke user".

1. **Brief.** Tanyakan hanya yang belum jelas: topik, format (9:16
   Reels/Shorts atau 16:9 YouTube), durasi, bahasa (bila belum ada di profil).
   Default: 9:16, 60–90 detik. Tentukan juga **tema topik**: zaman, tempat, atau
   profesi yang dibahas → kostum pemeran + set yang senada (lihat
   `references/gaya-visual.md` bagian Tema topik).
2. **Naskah** (`references/naskah.md`) → `naskah.md`. **Tunjukkan ke user dan
   tunggu setuju** sebelum membuat suara.
3. **Storyboard** → `storyboard.md`: satu baris per kalimat — kalimat narasi →
   set & framing → **aksi tokoh** (gestur + ekspresi, diikat ke kata) → gerak
   kamera → label/komponen. Lihat `references/karakter.md` bagian Akting.
4. **Voice-over** (`references/audio-elevenlabs.md`) dengan voice ID dari
   profil. Cek perkiraan kredit bila > 60 detik. Satu take.
5. **Timing.** Transkrip audio → `transcript.json` (waktu per kata). Label dan
   aksi diikat ke waktu kata, bukan dibagi rata.
6. **Animasi.** Salin `assets/template.html` (jadi `index.html`) dan
   `assets/karakter.js` + `assets/dunia.js` + `assets/komponen.js` ke folder proyek. Tiap adegan =
   satu **set** dari `dunia.js` (atau set baru dengan resep yang sama); pilih
   framing (medium close-up / over-the-shoulder / infografis) per kalimat;
   bangun kamera sesuai storyboard. Setiap tokoh yang tampil mendapat
   `Karakter.hidup()`, mulutnya `Karakter.bicaraTranskrip()`, dan gesturnya
   `Karakter.akting()` dengan waktu dari `waktu('frasa')`.
7. **QA** (`references/qa.md`) dengan screenshot di detik kunci. Perbaiki
   semua yang gagal sebelum user melihat.
8. **Render**: `node <skill>/scripts/render.mjs index.html out/video.mp4`.

Tanpa ElevenLabs? Langkah 4–5 bisa diganti rekaman suara user sendiri
(`audio/vo.mp3`) lalu ditranskrip dengan alat apa pun yang memberi waktu per
kata. Sisanya sama.

## Struktur folder proyek

```
<folder-konten>/
├── profil-channel.md      # identitas channel (sekali, dipakai semua video)
└── <nama-video>/
    ├── naskah.md
    ├── storyboard.md
    ├── index.html         # dari assets/template.html
    ├── karakter.js        # salinan assets/karakter.js
    ├── dunia.js           # salinan assets/dunia.js (+ set baru khusus video)
    ├── komponen.js        # salinan assets/komponen.js
    ├── audio/vo.mp3
    ├── audio/musik.mp3    # opsional
    ├── transcript.json
    └── out/video.mp4
```

## Aturan inti (dan alasannya)

- **Satu video = satu pertanyaan = satu metafora.** Penonton HP hanya sanggup
  memegang satu peta mental; metafora kedua meruntuhkan yang pertama.
- **Teks di layar = kata yang diucapkan, persis.** Mata dan telinga yang
  menerima hal berbeda membuat bingung. Bukan subtitle kotak gelap ala film,
  melainkan label kata kunci yang menempel pada objek.
- **Teks bergerak pelan** (masuk 0,3–0,6 detik lalu diam). Teks yang terus
  bergoyang membuat pusing dan tak terbaca.
- **Tidak ada potongan ke hitam.** Pindah adegan lewat gerak kamera: zoom ke
  benda, geser, naik-turun. Benda penutup adegan = pembuka adegan berikutnya.
  Transisi warna (sapuan, iris, panel geser) hanya untuk tanda bab atau logo.
- **Objek sesuai topik.** Bicara jaringan → server, kabel, paket. Bicara sel →
  sel, DNA, protein. Metafora boleh, tapi dari dunia yang dekat dengan topik.
- **Setiap adegan punya ruang yang utuh, bukan warna polos.** Latar dan latar
  depan buram, subjek tajam, vinyet, cahaya lembut. Inilah yang membedakan
  explainer yang terasa "mahal" dari clip-art. Standarnya ada di
  `assets/contoh-adegan.html`.
- **Pemeran dari `karakter.js`, bukan digambar ulang.** Bentuk yang berubah
  antar video menghapus rasa "channel yang sama".
- **Tokoh tidak pernah membeku.** Selama tampil, tokoh selalu bernapas,
  berkedip, dan bergoyang pelan (`hidup`). Tiap kalimat punya minimal satu
  gestur yang cocok dengan isinya, tepat pada kata yang memicunya: "di sana" →
  menunjuk, "kenapa?" → garuk kepala, "ternyata" → kaget, "nggak tahu" →
  angkat bahu. Mulut ikut suku kata, bukan buka-tutup rata. Tokoh yang diam
  saat narasi berjalan terasa seperti gambar tempel, bukan animasi.
- **Pemeran berkostum sesuai topik.** Bahas Cina kuno → hanfu dan topi
  pejabat, aula bertiang merah dengan lentera; bahas Mesir → nemes dan
  piramida; bahas rumah sakit → jas dokter. Bentuk tubuh dan wajah tetap sama,
  jadi penonton tetap mengenali pemerannya. Tema yang belum ada dibuat dengan
  resep yang sama (kostum di `karakter.js`, set di `dunia.js`).
- **Logo asli dari profil**, sesudah hook (`logoPembuka`) dan di end card.
  Tidak digambar ulang.
- **Fakta harus benar.** Humornya boleh absurd, isinya tidak. Sumber dicatat
  di bawah `naskah.md` untuk deskripsi video. Topik kesehatan/keuangan: jangan
  memberi saran personal; arahkan ke tenaga ahli.

## Bila user minta menyimpang

Ikuti permintaannya untuk video itu, lalu tanyakan apakah perlu jadi standar.
Kalau khusus channel → perbarui `profil-channel.md`. Kalau berlaku untuk gaya
ini secara umum → perbarui berkas skill dan naikkan `version`.
