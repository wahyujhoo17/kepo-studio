---
name: kepo-studio
description: Produksi video explainer animasi 2D berbahasa Indonesia yang konsisten dari video ke video — judul berupa pertanyaan unik yang memancing penasaran, narasi santai dan lucu, pemeran tetap (maskot + tokoh), voice-over ElevenLabs, teks di layar persis sesuai ucapan, satu kamera yang terus bergerak, lalu dirender jadi MP4. Identitas tiap channel (nama, warna, logo, suara, maskot) diatur lewat satu berkas profil, jadi skill ini bisa dipakai channel mana pun. Gunakan setiap kali user minta membuat video penjelasan, video edukasi, konten "kok bisa / kenapa / gimana / bagaimana kalau", explainer sains, teknologi, kesehatan, sejarah, atau produk, reels/shorts/TikTok penjelasan, naskah video edukasi, voice-over video, atau ingin video yang "senada", "konsisten", "seperti video sebelumnya" — walaupun user tidak menyebut nama skill ini. Juga untuk merevisi, melanjutkan, atau mengecek video bergaya ini.
license: MIT
metadata:
  version: "1.1.0"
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
| `assets/karakter.js` | Pemeran default (chibi SVG, tampak depan & belakang), bisa diwarnai ulang lewat profil. |
| `assets/dunia.js` | Set adegan berlapis dengan depth of field, vinyet, butiran, parallax (`belajar`, `klinik`, `server`, `infografis`). |
| `assets/contoh-adegan.html` | **Acuan kualitas**: tiga adegan contoh (infografis, meja belajar, over-the-shoulder). Render & bandingkan sebelum menunjukkan hasil. |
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
   Reels/Shorts atau 16:9 YouTube), durasi. Default: 9:16, 60–90 detik.
2. **Naskah** (`references/naskah.md`) → `naskah.md`. **Tunjukkan ke user dan
   tunggu setuju** sebelum membuat suara.
3. **Storyboard** → `storyboard.md`: satu baris per adegan — kalimat narasi →
   yang terlihat → gerak kamera → label kata kunci.
4. **Voice-over** (`references/audio-elevenlabs.md`) dengan voice ID dari
   profil. Cek perkiraan kredit bila > 60 detik. Satu take.
5. **Timing.** Transkrip audio → `transcript.json` (waktu per kata). Label dan
   aksi diikat ke waktu kata, bukan dibagi rata.
6. **Animasi.** Salin `assets/template.html` (jadi `index.html`) dan
   `assets/karakter.js` + `assets/dunia.js` ke folder proyek. Tiap adegan =
   satu **set** dari `dunia.js` (atau set baru dengan resep yang sama); pilih
   framing (medium close-up / over-the-shoulder / infografis) per kalimat;
   bangun kamera sesuai storyboard.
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
- **Objek sesuai topik.** Bicara jaringan → server, kabel, paket. Bicara sel →
  sel, DNA, protein. Metafora boleh, tapi dari dunia yang dekat dengan topik.
- **Setiap adegan punya ruang yang utuh, bukan warna polos.** Latar dan latar
  depan buram, subjek tajam, vinyet, cahaya lembut. Inilah yang membedakan
  explainer yang terasa "mahal" dari clip-art. Standarnya ada di
  `assets/contoh-adegan.html`.
- **Pemeran dari `karakter.js`, bukan digambar ulang.** Bentuk yang berubah
  antar video menghapus rasa "channel yang sama".
- **Logo asli dari profil, hanya di end card.**
- **Fakta harus benar.** Humornya boleh absurd, isinya tidak. Sumber dicatat
  di bawah `naskah.md` untuk deskripsi video. Topik kesehatan/keuangan: jangan
  memberi saran personal; arahkan ke tenaga ahli.

## Bila user minta menyimpang

Ikuti permintaannya untuk video itu, lalu tanyakan apakah perlu jadi standar.
Kalau khusus channel → perbarui `profil-channel.md`. Kalau berlaku untuk gaya
ini secara umum → perbarui berkas skill dan naikkan `version`.
