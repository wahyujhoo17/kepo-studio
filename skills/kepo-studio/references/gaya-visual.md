# Gaya visual

Satu kalimat: **ilustrasi 2D datar, bentuk membulat tanpa garis tepi, dua
nada warna, dunia hidup yang disusuri satu kamera.** Warna konkret diambil dari
profil channel; di bawah ini nama perannya.

## 1. Bentuk dan bayangan

- **Tanpa outline.** Bentuk dibedakan oleh warna, bukan garis. Garis hanya
  untuk detail kecil (mata, alis, mulut, garis kabel) dengan warna `tinta`.
- **Sudut membulat** (radius ≥ 12% sisi terpendek). Tidak ada sudut tajam kecuali
  benda yang memang tajam (pisau, petir).
- **Dua nada:** tiap benda punya warna dasar + satu bentuk bayangan datar
  (warna dasar digelapkan ±15%) di sisi kanan-bawah. Tidak ada gradien halus
  pada benda; gradien hanya untuk langit/latar.
- **Sorotan kecil** (putih 40% opasitas) di kiri-atas benda mengilap.
- Tekstur: noise halus 3–4% di seluruh layar agar tidak terasa steril.

## 2. Warna (peran dari profil)

| Peran | Pakai untuk | Porsi layar |
|---|---|---|
| `latar` | dasar dunia, ruang kosong | ±50% |
| `utama` | benda inti yang sedang dibahas | ±20% |
| `pendukung` | benda sekunder, tanaman, dekor | ±20% |
| `aksen` | kata kunci, angka, tanda bahaya, penawaran | ≤ 10% |
| `tinta` | teks, mata, detail | sedikit |

Aksen yang dipakai di mana-mana kehilangan fungsinya sebagai penunjuk.
Satu layar idealnya hanya punya **satu** titik aksen.

## 3. Komposisi

- **9:16:** objek utama di tengah sepertiga atas–tengah; 15% bawah dan 10% atas
  dikosongkan (tertutup UI aplikasi). Objek utama ≥ 40% lebar layar.
- **16:9:** objek utama di sepertiga kiri/kanan, ruang sisanya untuk label atau
  reaksi karakter.
- Maksimal **3–5 benda bermakna** per adegan; sisanya hiasan berwarna redup
  (opasitas 60% atau dekat warna latar).
- Kedalaman: 3 lapis (latar jauh pucat → lapis tengah → depan). Lapis jauh
  bergerak lebih lambat saat kamera bergeser (parallax).

## 4. Kamera dan perpindahan adegan

Semua adegan berada di **satu dunia besar** (`#dunia`) dan kamera bergerak di
atasnya. Tidak ada adegan yang muncul dengan fade dari hitam.

Gerak yang dipakai:
- **Zoom masuk ke benda** → benda itu menjadi ruangan adegan berikutnya
  (gedung → ruang server → satu chip).
- **Geser** ke samping mengikuti benda yang berjalan (paket, kurir, sel darah).
- **Naik/turun** antar lantai atau dari permukaan ke "dalam".
- **Tarik mundur** untuk ringkasan: perlihatkan semua yang sudah dijelaskan.

Aturan gerak:
- Perpindahan 0,8–1,4 detik, easing `power2.inOut`. Di antara perpindahan
  kamera **tetap bernapas** (geser/zoom 1–2% sangat lambat) agar tidak beku.
- Perpindahan dimulai pada kata pertama kalimat baru, bukan di tengah kalimat.
- Tidak ada goyangan kamera kecuali momen kaget (maks. 0,3 dtk).

## 5. Dunia hidup

Tiap adegan punya 2–3 gerak latar kecil yang berulang: LED berkedip, awan
lewat, daun bergoyang, orang kecil lewat, kipas berputar. Pelan dan berwarna
redup — tujuannya "dunia ini hidup", bukan menarik perhatian.

## 6. Teks di layar

Teks adalah penanda, bukan subtitle.

- **Label kata kunci:** 1–3 kata yang **persis** diucapkan narator, muncul pada
  waktu kata itu diucapkan (dari `transcript.json`), menempel pada benda yang
  dimaksud.
  - Pil putih + teks `tinta`, bold 800. Istilah kunci: pil warna `aksen` + teks putih.
  - Ukuran (pada kanvas 1080 lebar): 36–44 px; minimal 28 px.
- **Angka besar:** angka penting tampil besar (90–160 px) di/atas benda.
- **Gerak masuk** 0,3–0,6 dtk lalu diam. Variasikan cara masuk antar label
  (pop, ketik, geser dari benda, tumbuh dari titik, tinta tercoret, stempel,
  terbuka seperti tag) — tetapi satu label hanya satu gerak.
- **Keluar** saat bendanya keluar frame atau saat label berikutnya di benda yang
  sama masuk. Maksimal 3 label di layar bersamaan.
- Tidak ada: subtitle kotak gelap di bawah, teks yang terus bergoyang, teks
  yang beda dari ucapan, judul + subjudul + paragraf dalam satu layar.

## 7. Font

Plus Jakarta Sans 700/800 (default; bisa diganti di profil). Satu keluarga font
saja per video.

## 8. End card

Ilustrasi akhir (biasanya hasil tarik mundur) + logo asli dari profil + CTA
dari profil. Logo tidak digambar ulang, tidak diwarnai ulang, tidak dipotong.
Maskot boleh melambai di samping logo.
