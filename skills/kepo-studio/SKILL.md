---
name: kepo-studio
description: Produce consistent 2D animated explainer videos in any language (Indonesian default) — curious question title, casual funny script, fixed cast (mascot + characters) that acts in sync with every spoken word and wears topic costumes (ancient China, Egypt, doctor, astronaut…), ElevenLabs voice-over, auto-ducked music, built-in SFX, speech-matched on-screen text, layered sets with one moving camera, rendered to MP4 with a matching .srt subtitle file and a click-worthy thumbnail. Channel identity lives in one profile file. Use whenever the user asks for an explainer/educational video, "why/how/what if" content, science/tech/health/history/product explainers, Reels/Shorts/TikTok explainers, educational scripts/VO, subtitles/captions or thumbnails for such videos, or a video "consistent" or "like the previous one" — even without naming this skill, including revising or checking videos. Juga dipicu untuk video penjelasan, video edukasi, konten "kok bisa / kenapa / gimana / bagaimana kalau".
license: MIT
metadata:
  version: "1.15.1"
  updated: "2026-12-05"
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
  ไทย). Mulut tokoh mengikuti bunyi huruf (*viseme*) di aksara apa pun: Latin,
  Kiril, Yunani, Arab, Ibrani, Thai, India, Hangul, kana; Han/kanji memakai pola
  tetap per huruf.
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
| [`profil-template.md`](./profil-template.md) | Saat membuat profil channel baru. |
| [`references/naskah.md`](./references/naskah.md) | Saat menulis atau merevisi naskah. |
| [`references/gaya-visual.md`](./references/gaya-visual.md) | Saat merancang adegan, warna, teks di layar, gerak kamera. |
| [`references/karakter.md`](./references/karakter.md) | Saat ada karakter di layar (hampir selalu). |
| [`references/audio-elevenlabs.md`](./references/audio-elevenlabs.md) | Saat membuat voice-over, musik, efek suara, atau timing teks. |
| [`references/format-adegan.md`](./references/format-adegan.md) | **Saat menulis `video.js`** (selalu, untuk setiap video). |
| [`references/sinematografi.md`](./references/sinematografi.md) | Saat storyboard: ukuran shot, sudut (rendah/tinggi/dutch), gerak kamera (dorong, orbit, crane, goyang, vertigo), rack focus, transisi (lewat benda, pan, fokus, match cut), dan **diet teks**. |
| [`references/qa.md`](./references/qa.md) | Sebelum menunjukkan hasil ke user. Wajib. |
| [`assets/template.html`](./assets/template.html) | Halaman pemutar & kontrak render (dunia + kamera + label + audio). Tidak diubah kecuali warna/rasio. |
| [`assets/video.js`](./assets/video.js) | **Isi video sebagai data** (format adegan): naskah, adegan, ketukan. Contoh yang bisa dijalankan; ganti seluruhnya. |
| [`assets/sutradara.js`](./assets/sutradara.js) | Mesin format adegan: mengubah `video.js` menjadi set, pemeran, kamera, teks, akting; menjamin aturan gaya. |
| [`assets/karakter.js`](./assets/karakter.js) | Pemeran default (chibi SVG, tampak depan, samping & belakang), benda berwajah, **kostum & topi** sesuai topik, pose, dan **sistem akting** (gerak hidup, gestur, mulut viseme per bunyi huruf). |
| [`assets/dunia.js`](./assets/dunia.js) | Set adegan berlapis dengan depth of field, vinyet, butiran, parallax (`belajar`, `klinik`, `server`, `infografis`, `malam`, `jalan`, `toko`, `cina-kuno`, `konsep`, `diagram`, `kamar`, `kamar-mandi`, `kelas`, `dapur`, `panggung`, `studio-dj`, `penampang`, `bilik`, `partitur`) + momen (`lampuSorot`, `bolaDisko`, `nyalakan`). Set bawaan = resep; tiap video boleh mendaftarkan set sendiri. |
| [`assets/komponen.js`](./assets/komponen.js) | Perangkat explainer: balon kata, kartu istilah, kartu poin, lencana ikon, lingkaran ikon, batang persen, sisipan, pola latar, mozaik panel, koran, papan, coretan, label sumber, grid persen, penampang otak berzona, ikon melayang, masuk ke kepala, transisi (sapuan warna, iris, panel geser), logo pembuka, CTA subscribe. |
| [`assets/contoh-adegan.html`](./assets/contoh-adegan.html) | **Acuan kualitas**: 14 adegan contoh (`?adegan=1…14`), termasuk komponen, transisi, akting, tema Cina kuno, dan lembar kostum. Render & bandingkan sebelum menunjukkan hasil. |
| [`assets/logo.html`](./assets/logo.html) | **Logo channel dari maskot** (wordmark, versi putih, avatar bulat, lencana, ikon tanda tanya), warna dari profil, PNG transparan. Dipakai bila channel belum punya logo atau logonya kurang bagus. |
| [`assets/thumbnail.html`](./assets/thumbnail.html) | **Thumbnail** dari `video.js` yang sama (set, tokoh, kostum, warna): judul 2–5 kata besar + wajah beremosi. 16:9 (YouTube) dan 9:16 (sampul Reels/Shorts), varian A/B. Aturan di `references/gaya-visual.md` § Thumbnail. |
| [`assets/karakter-preview.html`](./assets/karakter-preview.html) | Lembar model untuk mengecek karakter & ekspresi. |
| [`assets/sfx/`](./assets/sfx/) | Pustaka 13 efek suara bawaan (MIT): `pop`, `pop-aksen`, `whoosh`, `whoosh-cepat`, `ding`, `boing`, `klik`, `teng`, `salah`, `tik`, `transisi`, `kaget`, `logo` (jingle logo pembuka, dari `scripts/sfx-logo.mjs`). Tidak perlu disalin ke proyek; cukup sebut namanya di `sfx` pada `video.js`. |
| [`scripts/render.mjs`](./scripts/render.mjs) | Render HTML → MP4 frame-per-frame + gabung audio (dengan auto-ducking musik & SFX bawaan) + **`.srt` otomatis** dari transkrip; juga foto QA (`--foto`, satu lembar QA `--lembar`), satu gambar (`out/thumbnail.jpg`, PNG transparan `--transparan --skala 2` untuk logo), dan cetak peringatan otomatis. |
| [`scripts/subtitle.mjs`](./scripts/subtitle.mjs) | Subtitle `.srt`/`.vtt` dari transkrip per kata, semua bahasa (maks 2 baris × 42 huruf, 16 untuk aksara tanpa spasi; pecah di kalimat, jeda, koma). Dipanggil otomatis oleh `render.mjs`; bisa juga dijalankan sendiri. |
| [`scripts/transkrip.mjs`](./scripts/transkrip.mjs) | Ubah transkrip per kata (ElevenLabs/Whisper) → `transcript.js`. |

**Persiapan sekali per komputer:** `npm install --prefix <folder skill>/scripts`
(memasang pengendali Chrome untuk render). Butuh Google Chrome/Chromium dan
ffmpeg. Belum ada? Beri tahu user perintah pasangnya (`brew install ffmpeg`,
`winget install Gyan.FFmpeg`) — jangan memasang tanpa izin.

## Alur kerja

Revisi di awal jauh lebih murah daripada di akhir (terutama setelah kredit
suara terpakai), jadi tiap tahap punya titik "tunjukkan ke user".

1. **Brief.** Tanyakan hanya yang belum jelas: topik, format (9:16
   Reels/Shorts atau 16:9 YouTube), durasi, bahasa (bila belum ada di profil).
   Default: 9:16, 30–60 detik (acuan ±45) untuk Shorts/Reels/TikTok (aturan sendiri di
   `references/naskah.md` § Shorts), 16:9 untuk video YouTube panjang. Tentukan juga **tema topik**: zaman, tempat, atau
   profesi yang dibahas → kostum pemeran + set yang senada (lihat
   `references/gaya-visual.md` bagian Tema topik).
2. **Naskah** (`references/naskah.md`) → `naskah.md`. **Tunjukkan ke user dan
   tunggu setuju** sebelum membuat suara.
3. **Storyboard = `video.js`** (`references/format-adegan.md`): satu adegan
   per set, satu ketukan per momen — frasa → kamera → **aksi tokoh** (gestur +
   ekspresi, lihat `references/karakter.md` bagian Akting) → label/komponen.
   Tiap kalimat dijawab dulu dengan **gambar** (peragaan, insert, gerak kamera,
   fokus — `references/sinematografi.md`); teks hanya untuk istilah baru,
   angka, dan tulisan di dunia.
   Sebelum menulis adegan, **rancang dunianya** (`references/gaya-visual.md`
   § Set khusus per video): setiap tempat/kegiatan yang diucapkan diperagakan
   di set yang cocok, metafora punya set sendiri, angka digambar sesuai
   maknanya, ada 3–4 momen berkesan, dan tidak ada komposisi yang mengulang
   video sebelumnya. Salin berkas proyek (lihat langkah 6) dan render beberapa foto: tanpa audio,
   waktu diperkirakan dari `naskah`. **Tunjukkan sketsa ke user sebelum
   membuat suara** — revisi di sini gratis.
4. **Voice-over** (`references/audio-elevenlabs.md`) dengan voice ID dari
   profil. Cek perkiraan kredit bila > 60 detik. Satu take.
5. **Timing.** Transkrip audio → `audio/words.json`, lalu jalankan
   `node <skill>/scripts/transkrip.mjs audio/words.json transcript.js` (waktu
   per kata). Label dan aksi diikat ke waktu kata, bukan dibagi rata.
6. **Animasi.** Folder proyek berisi `assets/template.html` (jadi `index.html`)
   + `karakter.js`, `dunia.js`, `komponen.js`, `sutradara.js` (salinan apa
   adanya) + `video.js` milik video ini. Dengan `transcript.js` ada,
   `video.js` yang sama langsung memakai waktu asli. Isi video **hanya**
   ditulis di `video.js`; kode GSAP tangan hanya di `ekstra(api)` untuk hal
   yang tidak tercakup format, dan pola yang terulang dijadikan kunci baru di
   `sutradara.js`. Bereskan semua `window.__peringatan` (`?debug=1`).
7. **QA** (`references/qa.md`) dengan screenshot di detik kunci. Perbaiki
   semua yang gagal sebelum user melihat.
8. **Render**: `node <skill>/scripts/render.mjs index.html out/video.mp4`.
   Bila `transcript.js` asli ada, `out/video.srt` ikut dibuat (teks persis
   ucapan, waktu per kata). Unggah sebagai subtitle/CC di YouTube, TikTok,
   Facebook: penonton yang menonton tanpa suara tetap mengikuti, dan teksnya
   terbaca mesin pencari. Bukan dibakar ke video.
9. **Thumbnail** (`references/gaya-visual.md` § Thumbnail): isi
   `VIDEO.thumbnail` di `video.js` (2–3 varian judul/ekspresi), salin
   `assets/thumbnail.html`, lalu
   `node <skill>/scripts/render.mjs "thumbnail.html?rasio=16x9&varian=1" out/thumbnail.jpg`
   (dan `rasio=9x16` untuk sampul Reels/Shorts). **Tunjukkan varian ke user**,
   biar user yang memilih.

Tanpa ElevenLabs? Langkah 4–5 bisa diganti rekaman suara user sendiri
(`audio/vo.mp3`) lalu ditranskrip dengan alat apa pun yang memberi waktu per
kata. Sisanya sama.

## Struktur folder proyek

```
<folder-konten>/
├── profil-channel.md      # identitas channel (sekali, dipakai semua video)
└── <nama-video>/
    ├── naskah.md
    ├── video.js           # ISI VIDEO: naskah + adegan + ketukan (format adegan)
    ├── index.html         # dari assets/template.html
    ├── thumbnail.html     # dari assets/thumbnail.html (membaca video.js yang sama)
    ├── karakter.js        # salinan assets/karakter.js
    ├── dunia.js           # salinan assets/dunia.js (+ set baru khusus video)
    ├── komponen.js        # salinan assets/komponen.js
    ├── sutradara.js       # salinan assets/sutradara.js
    ├── audio/vo.mp3
    ├── audio/musik.mp3    # opsional (otomatis ducking saat VO bicara)
    ├── audio/words.json   # hasil mentah transkrip per kata
    ├── transcript.js      # dari scripts/transkrip.mjs
    └── out/
        ├── video.mp4
        ├── video.srt      # subtitle otomatis (render.mjs)
        └── thumbnail.jpg  # 1920×1080 (YouTube: ≥ 1280×720, < 2 MB)
```

## Aturan inti (dan alasannya)

- **Video ditulis sebagai data, bukan kode.** `video.js` + `sutradara.js`
  membuat setiap video serapi contoh, siapa pun agent-nya: aturan gaya dijaga
  mesin, bukan ingatan. Jangan menulis ulang animasi dengan tangan.
- **Satu video = satu pertanyaan = satu metafora.** Penonton HP hanya sanggup
  memegang satu peta mental; metafora kedua meruntuhkan yang pertama.
- **Visual dulu, teks sedikit.** Penonton paham lewat gambar dan aksi; layar
  penuh label terasa murahan. Teks hanya untuk istilah baru, angka, dan
  tulisan yang ada di dunia (Shorts ≤ 1 per ±7 dtk, `sutradara.js`
  memperingatkan). Teks yang ada = kata yang diucapkan, persis: mata dan
  telinga yang menerima hal berbeda membuat bingung. Subtitle lengkap
  disediakan terpisah sebagai `.srt`.
- **Kamera berpikir seperti kamera film.** 2D bukan berarti datar: ukuran shot
  berganti, sudut rendah/tinggi/dutch, dorong, orbit, crane, rack focus,
  transisi menembus benda. Semua dipilih karena kalimatnya membutuhkan,
  bukan hiasan (`references/sinematografi.md`). Pelajari tata bahasa film dari
  video mana pun, tetapi jangan tiru gag, motif, atau kartu khas channel lain.
- **Thumbnail jujur.** Judul thumbnail menjanjikan pertanyaan yang memang
  dijawab video; tokoh dan set dari video itu sendiri. Clickbait yang tidak
  dibayar isinya merusak kepercayaan channel.
- **Teks bergerak pelan** (masuk 0,3–0,6 detik lalu diam). Teks yang terus
  bergoyang membuat pusing dan tak terbaca.
- **Tidak ada potongan ke hitam.** Pindah adegan lewat gerak kamera: zoom
  menembus benda, pan, whip, fokus, match cut. Benda penutup adegan = pembuka adegan berikutnya.
  Transisi warna (sapuan, iris, panel geser) hanya untuk tanda bab atau logo.
- **Tiap video punya dunianya sendiri.** Set bawaan hanya resep; latar yang
  sama di setiap video membuat channel terasa template. Kata kerja dan tempat
  di narasi diperagakan persis ("nyuci piring" → tokoh mencuci piring di
  dapur), dan tiap video punya 3–4 momen yang diingat penonton.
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
  angkat bahu. Mulut ikut bunyi huruf (viseme), bukan buka-tutup rata. Tokoh yang diam
  saat narasi berjalan terasa seperti gambar tempel, bukan animasi.
- **Tokoh = alat peraga, bukan penjelas.** Bila narasi menyebut sebuah
  tindakan atau benda, tokoh **melakukannya** dengan benda itu di layar, bukan
  sekadar menunjuk sambil label muncul. "Kunci motor kamu taruh di kulkas" →
  tokoh memegang kunci dan menaruhnya di dalam kulkas yang pintunya terbuka.
  "Petugas kebersihan mulai kerja" → tokoh menyapu. "Makin ngantuk" → tokoh
  menguap. "Pas kamu tidur" → tokoh tidur di kasur. "Meja kecil… dipindah ke
  lemari" → ada meja kecil dan lemari, kertasnya dibawa dan masuk laci.
  Penonton memahami lewat mata lebih cepat daripada lewat label. Pakai benda di
  tangan (`benda: 'kunci'`), aksi peraga (`menguap`, `tertidur`, `sapu`,
  `kerja`, `minum`), dan alat peraga dunia (`Komponen.benda`); lihat
  `references/karakter.md` bagian Tokoh sebagai alat peraga.
- **Penutup = end card yang diperagakan.** Sesudah narasi selesai
  (`VIDEO.penutup: 3–4` detik), tokoh menekan tombol subscribe, lonceng
  berbunyi, logo asli channel muncul.
- **Pemeran berkostum sesuai topik.** Bahas Cina kuno → hanfu dan topi
  pejabat, aula bertiang merah dengan lentera; bahas Mesir → nemes dan
  piramida; bahas rumah sakit → jas dokter. Bentuk tubuh dan wajah tetap sama,
  jadi penonton tetap mengenali pemerannya. Tema yang belum ada dibuat dengan
  resep yang sama (kostum di `karakter.js`, set di `dunia.js`).
- **Shorts bukan video panjang yang dipotong.** Video tegak 30–60 detik (acuan ±45),
  durasi mengikuti isi, satu fakta, kalimat pertama paling mengejutkan, teks hook besar sejak frame
  pertama (`VIDEO.pembuka`), tanpa logo pembuka (logo di end card saja), tayang 1–2 hari sesudah video
  panjangnya. Penonton feed memutuskan swipe dalam satu detik, dan feed hanya
  mendorong video yang ditonton sampai habis.
- **Logo asli dari profil**, sesudah hook (`logoPembuka`) dan di end card. Logo
  pembuka tampil 2–3 dtk dengan musik logo dan narasi berhenti sejenak
  (`VIDEO.logo.jeda`): logo yang lewat sekilas tidak sempat dikenali penonton.
  Tidak digambar ulang. Pakai versi yang terbaca di latarnya (`src` terang,
  `srcGelap` putih; dipilih otomatis). Channel tanpa logo → buat dari maskot
  dengan `assets/logo.html` dan biarkan user memilih.
- **Fakta harus benar.** Humornya boleh absurd, isinya tidak. Sumber dicatat
  di bawah `naskah.md` untuk deskripsi video. Topik kesehatan/keuangan: jangan
  memberi saran personal; arahkan ke tenaga ahli.

## Bila user minta menyimpang

Ikuti permintaannya untuk video itu, lalu tanyakan apakah perlu jadi standar.
Kalau khusus channel → perbarui `profil-channel.md`. Kalau berlaku untuk gaya
ini secara umum → perbarui berkas skill dan naikkan `version`.
