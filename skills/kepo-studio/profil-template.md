# Profil Channel

<!--
Salin berkas ini ke folder konten Anda sebagai `profil-channel.md`.
Semua video yang dibuat dengan skill kepo-studio akan membaca berkas ini.
Kolom yang dikosongkan memakai nilai default di sebelahnya.
-->

## Identitas
- **Nama channel:** <isi>
- **Topik utama:** <mis. sains sehari-hari, teknologi, cloud & server, kesehatan>
- **Target penonton:** <mis. anak SMA–mahasiswa, pemilik UMKM, developer pemula>
- **Bahasa video:** Indonesia *(default)* — bisa bahasa apa pun: English, Español, 日本語, العربية, …
- **Sapaan & nada:** santai, "kamu" *(default)* — mis. English: casual, "you"
- **Tagline (opsional):** <isi>

## Warna
Default di bawah. Ganti hex sesuai brand; jaga kontras teks ≥ 4.5:1.
- **utama:** `#1F4FBF` — benda penting, judul
- **aksen:** `#FF6B2C` — kata kunci, angka, penawaran
- **latar:** `#FFF7EC` — krem hangat
- **tinta:** `#1B2240` — teks, mata, garis detail
- **pendukung:** `#3CC8A8` (mint), `#FFC93C` (kuning), `#FF8FA3` (pipi/blush)

## Pemeran
- **Maskot / pembawa acara:** Kepo *(default)* — warna tubuh: `#3CC8A8`
  - Ganti nama atau warna boleh. Ganti bentuk → buat SVG baru di `karakter.js`
    dan perbarui `references/karakter.md` di salinan skill Anda.
- **Tokoh 1 (si penanya):** Bima *(default)*
- **Tokoh 2 (si ahli):** Kirana *(default)*
- **Running gag:** Si Bebek — bebek karet kecil yang selalu nyelip di satu
  adegan *(default)*

## Suara (ElevenLabs)
- **voice_id:** <kosong = pilih bersama user di video pertama, lalu isi di sini>
- **nama suara:** <isi>
- **model:** `eleven_v4` *(default)*
- **gaya:** hangat, santai, sedikit jenaka, tempo sedang-cepat *(default)*

## Merek
- **Logo:** <path absolut ke file logo asli, PNG transparan>
  - versi terang `logo.png` (untuk latar terang), versi putih `logo-putih.png` (untuk latar gelap/berwarna),
    avatar `logo-avatar.png` (foto profil bulat).
  - Belum punya logo, atau logonya kurang bagus? Buat dari maskot dengan `assets/logo.html` (lihat
    `references/gaya-visual.md` § Logo channel), tunjukkan pilihannya ke user, simpan yang dipilih di sini.
- **URL / akun sosial:** <isi>
- **CTA penutup:** <mis. "Follow biar nggak ketinggalan", atau penawaran produk>
- **Muncul di video:** sesudah hook (`logoPembuka`) dan end card *(default)*

## Format default
- **Rasio:** 9:16 *(default)* — atau 16:9
- **Durasi:** 60–90 detik *(default)*
- **Font:** Plus Jakarta Sans 300/400/700/800 *(default)* — aksara non-Latin: pakai keluarga Noto yang sesuai (mis. Noto Sans JP/SC/Arabic)

## Catatan khusus channel
<aturan tambahan, hal yang pernah ditolak, contoh video yang disukai>
