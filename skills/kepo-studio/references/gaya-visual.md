# Gaya visual

Satu kalimat: **ilustrasi 2D sinematik. Tokoh chibi tinggal di ruangan yang
utuh, dengan latar dan latar depan buram, cahaya lembut, dan vinyet, lalu
disusuri satu kamera.** Warna konkret diambil dari profil channel; di bawah
ini nama perannya.

Acuan kualitas: render `assets/contoh-adegan.html?adegan=1|2|3`. Setiap
adegan yang kamu buat harus **sekaya itu**. Karakter kecil di atas latar
polos dianggap gagal.

```bash
node scripts/render.mjs assets/contoh-adegan.html?adegan=2 --foto 0
```

## 1. Adegan = SET berlapis (`assets/dunia.js`)

Setiap adegan adalah satu **set**: ruangan lengkap dengan dinding, perabot,
dan properti. Jangan membuat adegan berupa benda yang melayang di warna polos.
`Dunia.pasang()` menyusun lapisan berikut dengan *depth of field*:

| Lapisan | Isi | Perlakuan |
|---|---|---|
| `lapis-belakang` | dinding, rak, poster, lemari, jendela | **buram 5 px**, sedikit diperbesar, parallax 0,6 |
| `lapis-subjek` | tokoh & benda utama | **tajam** |
| `lapis-meja` | meja/konter di depan tokoh | tajam, menutup badan bawah tokoh |
| `lapis-depan-subjek` | kepala/bahu tokoh lain (over-the-shoulder) | buram 3 px, digelapkan 22% |
| `lapis-depan` | tumpukan buku, kabel, tanaman, tepi meja | **sangat buram 12 px**, parallax 1,4 |
| `lapis-cahaya` | vinyet radial + butiran film 6% | di atas semuanya |

Set bawaan:
- `belajar`: kamar/perpustakaan hangat (cokelat, rak buku, poster, kursi kayu).
- `klinik`: ruang periksa teal (tirai, bingkai, jam, meja putih).
- `server`: ruang server biru gelap (rak ber-LED, kabel beraksen).
- `infografis`: latar abu gelap dengan kerumunan figur; satu figur disorot warna aksen.

Set baru untuk topik lain (dapur, kelas, jalan, laboratorium, dalam tubuh)
dibuat dengan **resep yang sama**, ditambahkan ke `SET` di `dunia.js`:
1. Dinding bergradien lembut.
2. Satu sorotan radial hangat di belakang tokoh.
3. 4–8 properti latar yang menceritakan tempatnya.
4. Satu meja/konter.
5. 1–2 benda latar depan.

Set yang dipakai lagi taruh di skill. Set sekali pakai taruh di proyek.

## 2. Framing: pilih satu per kalimat

| Shot | Kapan | Contoh |
|---|---|---|
| **Medium close-up di balik meja** | tokoh bereaksi/bertanya; badan bawah tertutup meja | adegan 2 |
| **Over-the-shoulder (OTS)** | percakapan, konsultasi, "kamu vs ahli" | adegan 3: bahu & kepala belakang tokoh lain besar dan buram di kiri |
| **Infografis kerumunan** | statistik, perbandingan, "1 dari 100" | adegan 1 |
| **Wide set** | memperkenalkan tempat (1–2 dtk), lalu dorong masuk | awal tiap set |
| **Insert / close-up benda** | benda yang sedang dijelaskan | botol, chip, sel |

- Tokoh **besar**: kepala 25–45% tinggi layar pada medium close-up. Tokoh kecil
  di tengah ruangan hanya untuk wide set.
- Sisakan ruang di arah pandang tokoh. Benda yang dibahas ada di sisi itu.
- **9:16:** meja melintang penuh, tokoh di tengah dan "duduk" di baliknya
  (`belajar` otomatis berganti tata letak bila set lebih tinggi daripada lebar).
  15% bawah dan 10% atas dikosongkan dari teks karena tertutup UI aplikasi.
- **16:9:** tokoh di sepertiga kiri/kanan, properti beraksen di sisi lainnya.

## 3. Bentuk & cahaya

- **Tanpa outline.** Bentuk dibedakan warna. Garis hanya untuk detail kecil
  (alis, mulut, tali, kabel) dengan warna `tinta`.
- **Sudut membulat**, bentuk tebal dan sederhana. Detail hanya di properti
  yang penting.
- **Cahaya:** gradien lembut boleh dipakai (kulit, dinding, rambut). Bayangan
  bawah dagu dan bayangan kontak di bawah setiap benda yang menapak
  (`Dunia.bayangan`) wajib ada. Tanpa bayangan kontak, benda tampak melayang.
- **Vinyet + butiran** selalu menyala (otomatis dari `dunia.js`).

## 4. Warna

Tiap set punya **palet redup sendiri** (cokelat hangat, teal, navy, abu
gelap). Warna latar boleh jauh dari warna brand. Warna brand hidup di:

| Peran | Pakai untuk | Porsi layar |
|---|---|---|
| `aksen` | **satu** benda per adegan (botol, figur yang disorot), angka, label istilah | ≤ 10% |
| `utama` / `pendukung` | baju tokoh, properti sekunder | ±20% |
| `tinta` | teks, mata, detail | sedikit |

Satu layar idealnya hanya punya **satu** titik aksen. Mata langsung tertuju ke
sana, jadi taruh di benda yang sedang dibicarakan.

## 5. Kamera dan perpindahan adegan

Semua set berada di **satu dunia besar** (`#dunia`), ditaruh berdampingan tanpa
celah, dan kamera bergerak di atasnya. Tidak ada adegan yang muncul lewat fade
dari hitam.

- **Dorong masuk** pelan (zoom 1 → 1,15–1,3) saat penjelasan memuncak.
- **Whip-pan** ke set sebelah (0,5–0,6 dtk, `power3.inOut`) dengan motion blur
  14 px untuk ganti tempat. Contohnya ada di `assets/template.html`.
- **Zoom masuk ke benda** → benda itu menjadi set berikutnya.
- **Tarik mundur** untuk ringkasan.
- Di antara perpindahan, kamera **tetap bernapas** (`napasKamera`). Parallax
  lapisan otomatis mengikuti napas itu, sehingga kedalaman terasa.
- Perpindahan dimulai pada kata pertama kalimat baru. Goyangan kamera hanya
  untuk momen kaget (maks. 0,3 dtk).

## 6. Dunia hidup

Tiap set punya 2–3 gerak latar kecil yang berulang: LED berkedip, jarum jam,
tirai bergoyang, uap dari cangkir, figur kerumunan bergantian mengangkat
tangan. Gerakannya pelan dan redup.

## 7. Teks di layar

Teks adalah penanda, bukan subtitle.

- **Label kata kunci:** 1–3 kata yang **persis** diucapkan narator, muncul
  pada waktu kata itu diucapkan (`waktu('frasa')`), menempel pada benda yang
  dimaksud.
  - Gayanya pil putih dengan teks `tinta` bold 800. Istilah kunci memakai pil
    `aksen` dengan teks putih.
  - Ukuran pada kanvas 1080 lebar: 36–44 px, minimal 28 px.
- **Angka besar:** 90–190 px, bold 800, di atas benda/kepala tokoh.
- **Tipografi infografis** (latar gelap): angka/rasio sangat besar (800), lalu
  satu-dua baris huruf kapital tipis 300 berspasi lebar (`letter-spacing
  .16em`). Kata penting di dalamnya dibuat **bold 800**. Teks putih kebiruan,
  diberi bayangan lembut. Lihat adegan 1.
- **Gerak masuk** 0,3–0,6 dtk lalu diam. Variasikan antar label, tetapi satu
  label hanya punya satu gerak.
- Maksimal 3 label di layar sekaligus. Teks tidak menutupi wajah tokoh atau
  figur yang disorot.
- Hindari: subtitle kotak gelap di bawah, teks yang terus bergoyang, teks yang
  berbeda dari ucapan, dan paragraf.

## 8. Font

Plus Jakarta Sans 300/400/700/800 (default, bisa diganti di profil). Satu
keluarga font per video. Bobot 300 dipakai untuk kalimat infografis, 800 untuk
angka dan label.

## 9. End card

Set terakhir (biasanya hasil tarik mundur), logo asli dari profil, dan CTA dari
profil. Logo tidak digambar ulang, tidak diwarnai ulang, tidak dipotong. Maskot
boleh melambai di samping logo.

## 10. Cek sebelum render

Render 4–6 foto (`--foto`) lalu bandingkan berdampingan dengan contoh adegan:
- Apakah ada set lengkap, atau hanya warna polos? Kalau polos, perbaiki.
- Apakah latar dan latar depan buram sementara subjek tajam?
- Apakah ada satu titik aksen, dan letaknya di benda yang dibicarakan?
- Apakah tokoh cukup besar dan framing-nya jelas (MCU/OTS/infografis)?
- Apakah ada benda tanpa bayangan kontak yang tampak melayang?
