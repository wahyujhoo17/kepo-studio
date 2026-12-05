# Sinematografi: shot, sudut, gerak kamera, transisi

Video kita 2D, tetapi kameranya berpikir seperti kamera film. Set berlapis
(`dunia.js`) punya kedalaman, sehingga kamera bisa mendekat, menggeser,
mengorbit, mendongak, atau memindahkan fokus. Hasilnya terasa seperti ruang 3D.

**Aturan pertama: setiap pilihan kamera harus punya alasan dari naskah.**
Daftar di bawah adalah *kosakata*, bukan daftar wajib. Pilih shot atau gerak
karena kalimat itu membutuhkannya, misalnya:
- tokoh merasa kecil → sudut tinggi;
- benda raksasa → sudut rendah;
- detail kecil → insert;
- panik → kamera goyang.

Shot yang tidak dibutuhkan konsep video jangan dipakai. Satu video Shorts
biasanya cukup 3–5 teknik yang terasa berbeda; sisanya shot dasar yang rapi.

Pelajari *tata bahasa* film dari video siapa pun. **Jangan tiru identitas
channel lain**: gag khas mereka, motif visual khas, kartu bab, tokoh, palet.
Teknik seperti match cut, rack focus, whip pan, dan zoom menembus benda adalah
milik semua pembuat film. Cara satu channel memakainya sebagai ciri khas
bukan milik kita.

## 1. Ukuran shot

| Shot | Kunci `kamera` | Kapan (alasan naskah) |
|---|---|---|
| Wide / establishing | `'lebar'` | memperkenalkan tempat, 1–2 dtk lalu masuk |
| Full shot | `'penuh:bima'` | seluruh tubuh: gerak badan, pose, berjalan, ukuran tokoh vs benda |
| Medium / two-shot | `'medium:bima'`, `'medium:bima,kirana'` | bicara, menjelaskan, interaksi dua tokoh |
| Close-up | `'dekat:bima'` | emosi, reaksi |
| Extreme close-up | `'ekstrem:bima'` | momen puncak emosi atau sensasi tubuh (mata berair, nguap, kaget besar). Kepala terpotong, mata–mulut memenuhi layar. Jarang: 1× per video |
| Insert / detail | `'detail:layar'`, `'detail:bima'` (tangan/benda di badan), `'titik:nama:3'` | benda yang sedang dibicarakan: HP, label obat, tombol, jam. Sering lebih jelas daripada label teks |
| Over-the-shoulder | tokoh `posisi: 'ots'` | dua pihak: "kamu vs ahli", melihat apa yang dilihat tokoh |
| POV (sudut pandang tokoh) | set `dekat` (`koran`, HP di tangan) | penonton menjadi tokoh: membaca, melihat layar |

## 2. Sudut kamera (`sudut`)

`kamera: { ke: 'medium:bima', sudut: 'rendah' }`. Sudut kembali datar sendiri
pada perpindahan kamera berikutnya kecuali diisi lagi.

| Sudut | Rasa | Contoh alasan |
|---|---|---|
| `'datar'` | netral, sejajar mata | default |
| `'rendah'` | kamera di bawah, menengadah: subjek besar, kuat, mengancam, megah | gedung tinggi, ahli yang berwibawa, monster, "ternyata raksasa" |
| `'tinggi'` | kamera di atas, menunduk: subjek kecil, lemah, sendirian, terjebak | tokoh kewalahan, kalah, kecil di dunia besar |
| `'miring'` / `'miring-kiri'` (dutch) | dunia tidak seimbang | bingung, pusing, aneh, mabuk, "ada yang salah" |

## 3. Gerak kamera (`gerak`)

`kamera: { ke: 'lebar', gerak: 'orbit', durasi: 2.5 }`. Gerak dimulai saat
frasa diucapkan dan berhenti sebelum adegan berganti.

| Gerak | Rasa | Contoh alasan |
|---|---|---|
| `'dorong'` (push-in) | perhatian menajam, ketegangan naik | "dan ternyata…", pengakuan, puncak penjelasan |
| `'tarik'` (pull-out) | membuka konteks, ringkasan, kesepian | "jadi gambaran besarnya…", akhir cerita |
| `'geser'` / `'geser-kiri'` (truck) | menyusuri, melihat deretan | rak, antrean, kerumunan, garis waktu |
| `'orbit'` / `'orbit-kiri'` | ruang terasa 3D, subjek istimewa | memperkenalkan benda utama atau tempat penting |
| `'naik'` (crane up) | bangkit, harapan, mengungkap skala | "gedung ini setinggi…", tokoh mendapat ide |
| `'turun'` (crane down) | turun ke detail, tenggelam, menyerah | dari langit kota ke satu orang |
| `'goyang'` (handheld) | panik, genting, kacau, gempa | alarm, kaget, lari |
| `'vertigo'` (dolly zoom) | kesadaran mengejutkan, dunia "menyerbu" | "dan saat itu dia sadar…". Maks. 1× per video |

Tanpa `gerak`, kamera tetap "bernapas" pelan (paralaks lapisan), jadi tidak
pernah beku.

## 4. Fokus (`fokus`)

Rack focus: `fokus: 'belakang' | 'subjek' | 'depan'` di ketukan atau di
objek kamera. Lapisan yang difokus menjadi tajam, yang lain buram sesuai
jaraknya.

- Mengalihkan perhatian tanpa memotong. Misalnya tokoh menatap jendela →
  `fokus: 'belakang'` → yang tajam kini jendelanya.
- Kembalikan dengan `fokus: 'subjek'`.

## 5. Transisi antar adegan (`masuk`)

| `masuk` | Teknik film | Kapan |
|---|---|---|
| `'whip'` (default) | whip pan + motion blur | ganti tempat cepat |
| `'pan'` | pan pelan tanpa blur | dua tempat bersebelahan terasa satu ruang (kamar → ruang tamu, rak → rak) |
| `'lewat'` | zoom menembus benda | adegan berikutnya "ada di dalam" benda itu: layar HP, jendela, lensa, mikroskop, lubang, mata. `transisi: { titik: 'jendela' }`, `{ tokoh: 'bima' }` (mata/wajah), atau `{ x, y }` |
| `'kepala'` | masuk ke kepala tokoh | "di otak kita…" (maks. 1×) |
| `'fokus'` | lensa kehilangan fokus lalu kembali | lamunan, waktu berlalu, "sementara itu", mimpi |
| `'potong'` | cut langsung | match cut: susun `kamera` adegan baru supaya bentuk di layar sama dengan adegan lama (lingkaran jam → piring → bulan; tangan menggenggam → tangan lain) |
| `'sapuan'`, `'iris'`, `'panel'` | wipe warna | ganti bab atau tema, jarang |

Rencanakan transisi saat storyboard. Benda penutup adegan sebaiknya menjadi
pembuka adegan berikutnya: layar, jendela, atau bentuk yang sama.

## 6. Diet teks: visual dulu

Penonton memahami lewat **gambar dan aksi**. Teks hanya penegas.

1. Untuk tiap kalimat narasi, tanya dulu: *bisa diperagakan?* Bisa lewat tokoh
   memegang benda, insert benda, perbandingan ukuran, kerumunan, gerak kamera,
   atau rack focus. Kalau bisa, **jangan beri teks**.
2. Teks hanya untuk:
   - **istilah baru** yang perlu dieja (`adenosin`);
   - **angka atau satuan** (`50%`, `2,4 GHz`);
   - **tulisan yang memang ada di dunia**: papan, label di kotak, layar HP
     (`papan`, teks di dalam set).
3. Target: Shorts ≤ 1 teks per ±7 dtk; video panjang ≤ 1 per ±10 dtk.
   `sutradara.js` memberi peringatan bila lebih padat.
4. Sumber cukup di deskripsi/caption. Di layar paling banyak sekali, untuk
   klaim yang paling mengejutkan.
5. Teks hook di frame pertama (`VIDEO.pembuka`) tetap wajib untuk Shorts.

## 7. Resep cepat per jenis kalimat

| Kalimat | Shot / gerak yang biasanya cocok |
|---|---|
| Pertanyaan pembuka | `dekat` atau `ekstrem` + `dorong` |
| "Bayangkan…" | `lewat` masuk ke benda/kepala, atau transisi `fokus` |
| Angka besar / skala | `penuh` + sudut `rendah` + `naik`, atau insert pembanding (rambut vs jari) |
| Proses / urutan | `geser` menyusuri benda-benda, atau `pan` ke ruang sebelah |
| Kejutan / "ternyata" | `potong` ke `dekat`, `vertigo`, atau `dorong` cepat |
| Bingung / aneh | sudut `miring` |
| Panik / bahaya | `goyang` + `dekat` |
| Kesimpulan | `tarik` ke `lebar` |
