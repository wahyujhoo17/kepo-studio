# Audio — voice-over, timing, musik (ElevenLabs)

Suara narator adalah identitas channel yang paling cepat dikenali. Karena itu
**voice ID dipilih sekali, disimpan di `profil-channel.md`, lalu dipakai
untuk semua video**. Jangan ganti suara antar video kecuali user meminta.

Setiap pembuatan audio memotong kredit langganan ElevenLabs user. Kebiasaan
yang menjaga kredit:
- Naskah **disetujui dulu** sebelum suara dibuat.
- `generations_count: 1` (bawaan alatnya 2).
- Naskah > 60 detik → jalankan dulu dengan `estimate_only: true`, sebutkan
  perkiraan kredit ke user, lanjut setelah setuju.
- Jangan memanggil ulang alat untuk "mencoba lagi" bila hasilnya masih
  diproses — itu membuat dan menagih generasi kedua. Tunggu status.
- Revisi satu kalimat? Buat ulang **kalimat itu saja** lalu sambung dengan
  ffmpeg, jangan seluruh naskah.

## 1. Memilih suara (sekali per channel)

> Nama alat `creative_*` di bawah merujuk pada connector ElevenLabs Creative.
> Bila agent Anda memakai server MCP ElevenLabs lain (mis. `elevenlabs-mcp`
> dengan `search_voices`, `text_to_speech`, `speech_to_text`) atau REST API,
> ikuti alur yang sama dengan nama alat padanannya.

Bila `voice_id` di profil masih kosong:
1. `creative_list_voices` dengan `languages: ["id"]` (atau bahasa profil),
   `use_cases: ["informative_educational"]` atau `["narrative_story"]`, dan
   `search` dari kata sifat profil (mis. "warm friendly").
2. Tawarkan 3 kandidat ke user (nama + deskripsi singkat). Untuk mendengar,
   buat satu kalimat hook dengan tiap kandidat — itu memakai sedikit kredit,
   sebutkan dulu.
3. Simpan `voice_id` dan nama suara terpilih ke `profil-channel.md`.

Tidak ada suara yang cocok? `creative_design_voice` bisa merancang suara baru
dari deskripsi, lalu `creative_save_designed_voice` (memakai slot suara akun).

## 2. Membuat voice-over

Siapkan teks dari `naskah.md` bagian Narasi:
- Hapus tag struktur (`[HOOK]`, `[BUKTI-1 …]`, …).
- Tambahkan arah suara gaya ElevenLabs v3/v4 seperlunya, dalam kurung siku:
  `[curious]`, `[excited]`, `[whispers]`, `[laughs softly]`, `[sighs]`,
  `[pause]`. Maksimal satu tag per 2–3 kalimat; terlalu banyak membuat
  pembacaan tidak wajar. Tag ini **tidak diucapkan**. Scribe kadang tetap
  menuliskannya sebagai "kata" (mis. `[laughs` + `softly]`); `transkrip.mjs`
  otomatis membuangnya, jadi tag tidak masuk label, mulut, maupun `.srt`.
- **Hook dibaca dengan suara penuh, jangan berbisik.** Kalimat pertama harus
  jelas dan bertenaga (`[curious]`, `[confident]`, `[excited]`): penonton
  Shorts menggulir dengan volume kecil, dan bisikan di detik pertama terdengar
  lemah lalu dilewati. `[whispers]` hanya untuk kalimat yang isinya memang
  bisikan (membocorkan rahasia, adegan malam/tidur, "jangan bilang siapa-siapa"),
  pendek, dan tidak pernah di kalimat pembuka.
- Angka ditulis seperti diucapkan bila rawan salah baca: "12.500" →
  "dua belas ribu lima ratus" (lalu label di layar boleh menulis "12.500"
  karena kata yang diucapkan sama — gunakan opsi `teks` di `label()`).
- Singkatan yang dieja: "VPS" → "V-P-S" bila model membacanya sebagai kata.

Urutan alat:
1. `creative_create_flow` → simpan `flow_id` (semua langkah audio video ini
   memakai flow yang sama, supaya transkrip bisa disambung ke node suara).
2. `creative_generate_speech` dengan `flow_id`, `voice_id` dari profil,
   `model_id` dari profil (default `eleven_v4`), `generations_count: 1`,
   `prompt` = teks yang sudah disiapkan.
3. Poll `creative_get_flow_run_status` (tunggu `poll_after_seconds`) sampai
   `all_completed`.
4. `creative_get_generations` → ambil `full_res_url`, unduh:
   `curl -L -o audio/vo.mp3 "<full_res_url>"` (format lain? ubah ke mp3
   dengan ffmpeg).
5. Dengarkan atau minta user mendengarkan sebelum lanjut. Salah ucap → ulangi
   kalimat itu saja.

## 3. Timing per kata (wajib untuk label)

1. `creative_transcribe_audio` dengan `flow_id` yang sama,
   `connect_from: [<node_id suara>]`, `model_id: "eleven_scribe_v1"`.
2. Poll `creative_get_flow_run_status` → hasil di `transcripts[].words`
   (start/end per kata), atau unduh `words_download_url` ke `audio/words.json`.
3. Ubah ke berkas yang dibaca template:
   `node <skill>/scripts/transkrip.mjs audio/words.json transcript.js`
4. Bandingkan transkrip dengan naskah. Kata yang ditranskrip beda ejaan
   (mis. "nggak" vs "gak") → pakai ejaan transkrip di `label({ kata })` dan
   isi `teks` hanya bila perlu kapitalisasi/angka; jangan mengubah kata.

Tanpa ElevenLabs: transkrip apa pun yang memberi waktu per kata (Whisper
dengan `word_timestamps`) bisa dipakai — `transkrip.mjs` mengenali formatnya.

Transkrip yang sama menjadi **subtitle**: `render.mjs` otomatis menulis
`out/video.srt` di sebelah MP4 (matikan dengan `--tanpa-srt`). Manual:
`node <skill>/scripts/subtitle.mjs transcript.js out/video.srt` (atau `.vtt`;
`--maks 32` untuk baris lebih pendek). Karena itu, perbaikan ejaan dilakukan
di `transcript.js`, bukan di `.srt`: label, mulut, dan subtitle tetap sama.

## 4. Musik (dengan auto-ducking) & efek suara bawaan

### Musik latar + auto-ducking
- Musik latar tanpa lirik ditaruh di `audio/musik.mp3`, lalu didaftarkan di
  `video.js`:
  ```js
  musik: { src: 'audio/musik.mp3', volume: 0.22, duck: true, loop: true, fadeOut: 1.5 }
  ```
  (atau di array `AUDIO` pada `template.html`).
- **`duck: true` (default untuk musik):** `render.mjs` otomatis mengecilkan
  musik saat narator bicara (*sidechain compression* mengikuti trek VO), lalu
  menaikkannya kembali secara mulus saat jeda, logo pembuka, dan end card.
  Bisa disetel lebih halus dengan objek:
  `duck: { threshold: 0.04, ratio: 4, attack: 30, release: 350 }`.
- **`loop: true`:** trek musik pendek otomatis berulang sepanjang durasi video.
- **`fadeIn` / `fadeOut`:** durasi fade masuk/keluar (detik) agar tidak putus
  kasar.
- Musik bisa dibuat lewat alat ElevenLabs (lihat `creative_get_flow_node_types`
  untuk node musik yang tersedia di akun) atau pustaka bebas royalti yang
  lisensinya jelas.

### Efek suara (SFX) — pakai pustaka bawaan dulu
Skill ini sudah membawa **13 efek suara bebas royalti (MIT)** di `assets/sfx/`
sehingga tidak perlu memakai kredit ElevenLabs untuk SFX umum:

| Nama `sfx` | Cocok untuk |
|---|---|
| `pop` | label kata kunci, balon kata, ikon muncul |
| `pop-aksen` | label aksen, istilah penting |
| `whoosh` | whip-pan kamera, transisi lebar |
| `whoosh-cepat` | gerak masuk cepat, lemparan benda |
| `ding` | momen "aha!", jawaban benar, lampu menyala |
| `boing` | lompat, visual gag, momen konyol |
| `klik` | tombol `ctaSubscribe`, centang, klik UI |
| `teng` | angka besar, fakta mengejutkan, stempel |
| `salah` | membantah mitos, lencana dicoret |
| `tik` | poin muncul berurutan, ketik, jam |
| `transisi` | sapuan/iris ganti bab |
| `logo` | jingle logo pembuka ±2,6 dtk (otomatis dari `VIDEO.logo`; buat ulang/ubah nada: `node scripts/sfx-logo.mjs --nada -2`) |
| `kaget` | reaksi kaget, twist kecil |

- **Cara pakai di `video.js`:** cukup tulis `sfx: 'pop'` di ketukan atau
  `sfx: 'whoosh'` di adegan (lihat `references/format-adegan.md`). Tidak perlu
  menyalin folder `sfx/` ke proyek; `render.mjs` langsung memuat dari
  `<skill>/assets/sfx/` (dan bila proyek punya `audio/sfx/<nama>.wav`/`.mp3`,
  berkas proyek yang diprioritaskan).
- **Kapan pakai ElevenLabs SFX:** hanya untuk suara khusus adegan yang tidak
  ada di pustaka bawaan (mis. suara menggoreng, keramaian pasar, roket). Simpan
  di `audio/` lalu pakai `sfx: { src: 'audio/roket.mp3', volume: 0.6 }`.
- **Volume efek:** semua SFX dikali `VIDEO.volumeSfx` (default 0.6, ±-4,4 dB)
  supaya efek tidak menutupi narasi; `sfx: 'pop'` jadi ±0,33. Ingin lebih
  pelan/keras untuk satu video → ubah `volumeSfx`; untuk satu efek saja →
  `{ nama: 'ding', volume: 0.8 }` (tetap dikali `volumeSfx`). Jingle logo,
  narasi, dan musik latar tidak ikut dikecilkan.
- Batas pemakaian: maksimal satu SFX tiap 3–5 detik pada momen penting agar
  tidak berisik. Semua trek (VO, musik ter-ducking, SFX) dicampur otomatis oleh
  `render.mjs` lengkap dengan limiter agar tidak pecah (*clipping*).

## 5. Level suara

Narasi ±-16 LUFS untuk media sosial. Cek setelah render:
`ffmpeg -i out/video.mp4 -af loudnorm=print_format=summary -f null -`.
Terlalu pelan atau keras → normalkan audionya saja tanpa render ulang gambar:
`ffmpeg -i out/video.mp4 -af loudnorm=I=-16:TP=-1.5 -c:v copy out/video-final.mp4`.
