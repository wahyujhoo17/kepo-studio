# Gaya visual

Satu kalimat: **ilustrasi 2D sinematik. Tokoh chibi tinggal di ruangan yang
utuh, dengan latar dan latar depan buram, cahaya lembut, dan vinyet, lalu
disusuri satu kamera.** Warna konkret diambil dari profil channel; di bawah
ini nama perannya.

Acuan kualitas: render `assets/contoh-adegan.html?adegan=1…14` (1–3 set &
framing, 4–10 set baru & komponen, 11 transisi, 12 akting, 13 tema topik, 14 kostum). Setiap
adegan yang kamu buat harus **sekaya itu**. Karakter kecil di atas latar
polos dianggap gagal.

```bash
node scripts/render.mjs "assets/contoh-adegan.html?adegan=2" --foto 0
```

## 1. Adegan = SET berlapis (`assets/dunia.js`)

Setiap adegan adalah satu **set**: ruangan lengkap dengan dinding, perabot,
dan properti. Jangan membuat adegan berupa benda yang melayang di warna polos.
`Dunia.pasang()` menyusun lapisan berikut dengan *depth of field*:

| Lapisan | Isi | Perlakuan |
|---|---|---|
| `lapis-belakang` | dinding, rak, poster, lemari, jendela | **buram 5 px**, sedikit diperbesar, parallax 0,6 |
| `lapis-subjek-belakang` | dekor gantung di antara dinding & tokoh (lentera) | buram tipis 1,5 px |
| `lapis-subjek` | tokoh & benda utama (`set.subjek`) | **tajam** |
| `lapis-meja` | meja/konter di depan tokoh | tajam, menutup badan bawah tokoh |
| `lapis-depan-subjek` | kepala/bahu tokoh lain (OTS, `set.depanSubjek`) | buram 3 px, digelapkan 22% |
| `lapis-sinar` | cahaya yang jatuh ke tokoh (layar laptop, lampu) | mode *screen* |
| `lapis-dekat` | benda dipegang ke kamera: koran, HP (`set.dekat`) | tajam, di depan meja |
| `lapis-depan` | tumpukan buku, kabel, tanaman, tepi meja | **sangat buram 12 px**, parallax 1,4 |
| `lapis-cahaya` | vinyet radial + butiran film 6% | di atas semuanya |

Set bawaan:
- `belajar`: kamar/perpustakaan hangat (cokelat, rak buku, poster, kursi kayu).
- `klinik`: ruang periksa teal (tirai, bingkai, jam, meja putih).
- `server`: ruang server biru gelap (rak ber-LED, kabel beraksen).
- `infografis`: latar abu gelap dengan kerumunan figur; satu figur disorot warna aksen.
- `malam`: kamar malam, jendela bulan, laptop dari belakang memancarkan cahaya
  biru ke wajah tokoh (untuk panik tengah malam, begadang, kecanduan layar).
- `jalan`: deret rumah, tiang lampu, trotoar; `waktu: 'siang' | 'senja'`
  (contoh sehari-hari, wawancara jalanan, perjalanan).
- `toko`: rak produk, kulkas kaca, konter kasir (belanja, uang, harga).
- `cina-kuno`: aula istana bertiang merah, gerbang bulan, lentera, gulungan,
  meja pernis (contoh **tema topik**, lihat bagian 2).
- `konsep`: cincin konsentris satu warna (`warna`) untuk metafora, ide besar,
  benda berwajah. Latar tajam (tanpa blur).
- `diagram`: warna datar + grid titik (`warna`) untuk mekanisme, alur, angka.

Set sehari-hari & metafora (v1.10):
- `kamar`: kamar tidur, `waktu: 'pagi' | 'malam'` (bangun tidur, rebahan, eksperimen di rumah).
- `kamar-mandi`: ubin, cermin, pancuran (mandi, sikat gigi, bersiap).
- `kelas`: papan tulis "UJIAN", jam dinding `.jarum`, bangku (ujian, bosan, belajar).
- `dapur`: lemari, wastafel dengan air `.air`, rak piring; titik `wastafel` (cuci piring, masak).
- `panggung`: tirai, lampu kaki `.led`, lampu sorot; `sorot`, `warna` (pertunjukan, "namanya…").
- `studio-dj`: dinding busa, neon otak + not, speaker `.kon`, lantai LED; sinar
  `.sinar` dan bola `.disko` (metafora "ada DJ/operator di kepala").
- `penampang`: profil kepala tampak samping; `kepala: {x, y}`, titik `kepala`
  (pemindaian otak, "di dalam kepala").
- `bilik`: bilik siaran kedap suara, lampu ON AIR `.siaran`, jendela ruang kontrol.
- `partitur`: kertas not krem (lagu, melodi, irama).

Set dengan tokoh di balik meja otomatis berganti tata letak 9:16 bila set lebih
tinggi daripada lebar (`belajar`, `malam`, `toko`, `cina-kuno`).

### Set khusus per video (wajib dipikirkan saat storyboard)

Set bawaan adalah **resep, bukan katalog**. Video yang hanya memakai `konsep`,
`diagram`, `infografis`, `belajar` terasa seperti template dan sama dengan
video lain. Karena itu:

1. **Baca naskah, tandai setiap tempat & kegiatan** ("pas mandi", "lagi nyuci
   piring", "di jalan", "di kepala ada DJ"). Tiap tanda = satu set yang
   memperagakannya. Label "nyuci piring" tetapi tokoh berjalan di jalan = gagal.
2. **Metafora video punya dunianya sendiri.** Metafora "DJ di kepala" → studio
   DJ, penampang kepala, bilik siaran; bukan latar `konsep` polos.
3. **Set yang belum ada dibuat untuk video itu**, di `video.js`, dengan resep
   di bawah, lalu didaftarkan:
   ```js
   Dunia.SET['gudang'] = ({ w, h, r, id }) => ({ belakang: `…svg…`, meja: '', depan: `…`, terang: false, titik: { lantai: h * 0.9 } });
   Sutradara.PANGGUNG['gudang'] = { mode: 'lantai', lantai: 0.9 };
   ```
   Bila set itu ternyata berguna untuk banyak topik, pindahkan ke `dunia.js`.
4. **Jangan ulang komposisi video sebelumnya.** Adegan "tokoh berdiri ngobrol
   dengan dokter/ilmuwan di klinik/lab" sudah dipakai dan terasa statis.
   Eksperimen & fakta diperagakan lewat metafora video (speaker dimatikan,
   otak dipindai, DJ tetap memutar). `klinik` hanya bila topiknya memang
   tentang klinik.
5. **Latar polos (`konsep`, `diagram`) maksimal 1–2 adegan**, terutama end card.
6. **Angka diilustrasikan sesuai maknanya.** "90% orang" = grid 10×10 dengan
   90 ikon menyala (`gridPersen` + `nyalakanGrid`), bukan kerumunan dengan
   satu figur disorot (itu terbaca "1 dari banyak"). "1 dari 3" = 3 ikon, 1
   menyala. "2 kali lipat" = dua batang.

### Momen berkesan (3–4 per video)

Tiap video butuh beberapa momen yang diingat penonton, tersebar di awal,
tengah, dan klimaks. Contoh pola yang tersedia:

| Momen | Alat |
|---|---|
| Kamera masuk ke dalam kepala tokoh | `masuk: 'kepala'` (lihat bagian 6) |
| Bola disko turun, lampu berputar | `Dunia.bolaDisko(tl, set, t, sampai)` |
| Lampu sorot panggung menyala satu per satu | `Dunia.lampuSorot(tl, set, t0, t1, opsi)` |
| Lampu ON AIR menyala / LED berurutan | `Dunia.nyalakan(tl, set, '.siaran', t0, t1)` |
| Not/ikon beterbangan dari benda | `Komponen.melayang(tl, tempat, opsi)` |
| Zona otak menyala satu per satu | `Komponen.otak(...).zona('auditori')` |

Momen baru boleh dibuat di `ekstra(api)`; yang terbukti bagus dijadikan fungsi
di skill. **Jangan memakai momen yang sama di dua video berturut-turut.**

Set baru untuk topik lain (laboratorium, dalam tubuh, hutan, kapal)
dibuat dengan **resep yang sama**, ditambahkan ke `SET` di `dunia.js` atau
didaftarkan di `video.js`:
1. Dinding bergradien lembut.
2. Satu sorotan radial hangat di belakang tokoh.
3. 4–8 properti latar yang menceritakan tempatnya.
4. Satu meja/konter.
5. 1–2 benda latar depan.

Set yang dipakai lagi taruh di skill. Set sekali pakai taruh di proyek.
Benda yang bergerak di set beri kelas (`.lentera`, `.led`, `.jarum`) dan
`data-o` (titik putar), lalu `Dunia.hidupkan(tl, set, DURASI)` menggerakkannya.

## 2. Tema topik: kostum + set + properti yang senada

Saat video membahas zaman, tempat, budaya, atau profesi tertentu, **seluruh
dunia ikut berganti tema**, bukan hanya teksnya:

| Topik | Kostum (karakter.js) | Set & properti |
|---|---|---|
| Tiongkok kuno | `cina-kuno` (+ `sanggul` untuk tokoh lain) | `cina-kuno`: tiang merah, lentera, gerbang bulan, teko |
| Mesir kuno | `mesir-kuno` | buat: gurun, piramida, kuil bertiang, hieroglif abstrak |
| Romawi/Yunani | `romawi` | buat: tiang marmer, forum, amfiteater |
| Kerajaan | `raja` | buat: singgasana, karpet merah, bendera |
| Nusantara | `nusantara` | buat: pendopo, gamelan, sawah |
| Kesehatan | `dokter` | `klinik` |
| Sains | `ilmuwan` | buat: laboratorium (labu, mikroskop) |
| Luar angkasa | `astronot` | buat: kabin roket, bulan, bintang |

Aturan:
- **Satu tema untuk satu bagian cerita.** Kembali ke masa kini → kembali ke
  kostum sehari-hari; pergantian tema adalah momen kamera (whip-pan atau iris).
- **Bentuk pemeran tidak berubah**: hanya baju, topi, dan warna baju.
- **Palet set mengikuti tema** (merah-emas untuk Tiongkok kuno, pasir-biru untuk
  Mesir), tetapi tetap redup supaya aksen masih menonjol.
- **Tulisan di dunia** (gulungan, papan, prasasti) berupa goresan abstrak, bukan
  aksara asli yang bisa salah arti, kecuali memang diperiksa benar.
- **Hormati budayanya:** pakaian dan benda sesuai zaman, tanpa stereotip atau
  karikatur etnis. Bila ragu, cek referensi sejarah.
- Tema baru dibuat dengan resep set di atas + entri `KOSTUM`/`TOPI` baru.

## 3. Framing: pilih satu per kalimat

Kosakata lengkap shot, sudut (rendah/tinggi/dutch), gerak kamera (dorong, orbit,
crane, goyang, vertigo), rack focus, dan transisi ada di
`references/sinematografi.md`. Pilih dari alasan naskah, bukan hiasan.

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

## 4. Bentuk & cahaya

- **Tanpa outline.** Bentuk dibedakan warna. Garis hanya untuk detail kecil
  (alis, mulut, tali, kabel) dengan warna `tinta`.
- **Sudut membulat**, bentuk tebal dan sederhana. Detail hanya di properti
  yang penting.
- **Cahaya:** gradien lembut boleh dipakai (kulit, dinding, rambut). Bayangan
  bawah dagu dan bayangan kontak di bawah setiap benda yang menapak
  (`Dunia.bayangan`) wajib ada. Tanpa bayangan kontak, benda tampak melayang.
- **Vinyet + butiran** selalu menyala (otomatis dari `dunia.js`).

## 5. Warna

Tiap set punya **palet redup sendiri** (cokelat hangat, teal, navy, abu
gelap). Warna latar boleh jauh dari warna brand. Warna brand hidup di:

| Peran | Pakai untuk | Porsi layar |
|---|---|---|
| `aksen` | **satu** benda per adegan (botol, figur yang disorot), angka, label istilah | ≤ 10% |
| `utama` / `pendukung` | baju tokoh, properti sekunder | ±20% |
| `tinta` | teks, mata, detail | sedikit |

Satu layar idealnya hanya punya **satu** titik aksen. Mata langsung tertuju ke
sana, jadi taruh di benda yang sedang dibicarakan.

## 6. Kamera dan perpindahan adegan

Semua set berada di **satu dunia besar** (`#dunia`), ditaruh berdampingan tanpa
celah, dan kamera bergerak di atasnya. Tidak ada adegan yang muncul lewat fade
dari hitam.

- **Dorong masuk** pelan (zoom 1 → 1,15–1,3) saat penjelasan memuncak.
- **Whip-pan** ke set sebelah (0,5–0,6 dtk, `power3.inOut`) dengan motion blur
  14 px untuk ganti tempat. `sutradara.js` mengatur ini dari kunci `kamera`/`masuk` di `video.js`.
- **Zoom menembus benda** (`masuk: 'lewat'`) → benda itu (layar, jendela, lensa) menjadi set berikutnya.
- **Pan pelan** (`masuk: 'pan'`) bila dua set bersebelahan harus terasa satu ruang; **fokus** (`masuk: 'fokus'`) untuk lamunan / "sementara itu"; **match cut** (`potong` + bingkai yang bentuknya sama).
- **Masuk ke kepala** (`masuk: 'kepala'`): kepala tokoh dari adegan sebelumnya
  membesar memenuhi layar, kamera "masuk" lewat kepalanya, lalu adegan baru
  (dunia di dalam kepala) terbuka. Untuk metafora "di otak kita ada…". Maks.
  sekali per video, karena ini momen khas.
- **Tarik mundur** untuk ringkasan.
- Di antara perpindahan, kamera **tetap bernapas** (`napasKamera`). Parallax
  lapisan otomatis mengikuti napas itu, sehingga kedalaman terasa.
- Perpindahan dimulai pada kata pertama kalimat baru. Goyangan kamera hanya
  untuk momen kaget (maks. 0,3 dtk).
- **Transisi warna** (`komponen.js`) hanya untuk tanda bab, pergantian tema,
  atau logo: `sapuanWarna`, `iris`, `panelGeser`. Ketiganya mengembalikan detik
  layar tertutup penuh; pindahkan kamera tepat di detik itu.
- **Logo pembuka** (`logoPembuka`) sesudah hook, memakai logo asli, **2–3 dtk dengan
  musik logo** (`jeda` 2,5 default): narasi berhenti dulu, logo membuka, "bernapas"
  pelan, lalu menutup; baru narasi lanjut. Logo yang lewat < 1,5 dtk sambil
  narasi jalan terasa terburu-buru dan tidak sempat dikenali.

## 7. Dunia hidup

Tiap set punya 2–3 gerak latar kecil yang berulang: LED berkedip, jarum jam,
tirai bergoyang, uap dari cangkir, lentera bergoyang, figur kerumunan
bergantian mengangkat tangan. Gerakannya pelan dan redup. `Dunia.hidupkan()`
mengurus yang standar; tokoh diurus `Karakter.hidup()` (lihat karakter.md).

## 8. Komponen explainer (`assets/komponen.js`)

Perangkat siap pakai untuk menjelaskan. Semua menempel di koordinat dunia (ikut
kamera) kecuali yang bertanda *layar*. Contoh: adegan 4–11.

| Komponen | Kapan |
|---|---|
| `balonKata` | dialog tokoh, celetukan lucu (bukan narasi) |
| `kartuIstilah` | istilah teknis pertama kali disebut: judul kapital + arti singkat |
| `kartuPoin` + `munculPoin` | 2–4 poin, tiap poin muncul pada katanya |
| `lencana` (`coret: true`) | ikon dalam lingkaran; dicoret = "jangan/tidak" |
| `lingkaranIkon` | benda utama dikelilingi faktor-faktor (genetik, makanan, tidur…) |
| `batangPersen` + `isiBatang` | satu angka persen/rasio yang bertambah |
| `gridPersen` + `nyalakanGrid` | "N% orang", "X dari Y": grid ikon, sebanyak nilai menyala satu per satu |
| `otak` | penampang otak dengan zona (`auditori`, `basal`, `depan`, `belakang`, `hipokampus`) yang bisa dinyalakan |
| `melayang` | not/ikon beterbangan ke atas dari benda (lagu, aroma, ide, uap) |
| `masukKepala` *(layar)* | dipakai otomatis oleh `masuk: 'kepala'` |
| `sisipan` | lingkaran "kaca pembesar" yang memperbesar detail benda |
| `polaLatar` | ikon berulang sebagai latar (mis. rokok, koin) |
| `mozaik` + `munculPanel` | panel bersekat yang bertambah: contoh-contoh cepat, tokoh terkenal |
| `koran` (di `set.dekat`) | sudut pandang orang pertama membaca berita, judul lucu |
| `papan` | tulisan di dalam dunia (papan, tanda) |
| `coretan` + `gambarCoretan` | coretan krayon di atas kepala: stres, bingung |
| `ctaSubscribe` | ajakan subscribe di akhir |
| `labelSumber` *(layar)* | "SUMBER: …" kecil di pojok saat angka/klaim muncul |
| `sapuanWarna`, `iris`, `panelGeser`, `logoPembuka` *(layar)* | transisi & logo |

Ikon bawaan: `Komponen.IKON` (orang, hati, bintang, petir, jam, koin, buku,
not, dna, tengkorak, awan, lampu, kaca, centang, silang, otak, tunas,
kalkulator, gigi, jarum, rumah, hp). Ikon baru: viewBox 100×100, satu warna.

## 9. Teks di layar

Teks adalah penanda, bukan subtitle. **Visual dulu:** kalimat yang bisa
diperagakan (benda di tangan, insert, perbandingan ukuran, gerak kamera) tidak
diberi teks. Teks hanya untuk istilah baru, angka/satuan, dan tulisan yang
memang ada di dunia (papan, label kotak, layar). Target Shorts ≤ 1 teks per ±7
dtk (`sutradara.js` memperingatkan). Lihat `references/sinematografi.md` § Diet teks.

- **Label kata kunci:** 1–3 kata yang **persis** diucapkan narator, muncul
  pada waktu kata itu diucapkan (`waktu('frasa')`), menempel pada benda yang
  dimaksud.
  - **Variasikan bentuknya.** Label yang semuanya pil kecil terasa monoton dan
    sulit dibaca di HP. Ada lima bentuk (`bentuk` di label):

    | Bentuk | Rupa | Pakai untuk |
    |---|---|---|
    | `judul` | huruf kapital raksasa selebar layar (±13% tinggi layar, 1 baris di 16:9, ≤ 2 baris di 9:16), putih dengan bayangan lembut; tinta di set terang | **istilah atau konsep** yang baru diperkenalkan (`adenosin`, `sistem glimfatik`), pertanyaan inti. Maksimal satu per adegan |
    | `stiker` | huruf besar putih bergaris tepi tebal + bayangan warna aksen, sedikit miring | kata yang ditekankan (`aksen: true` otomatis jadi stiker) |
    | `stabilo` | teks gelap besar di atas sapuan stabilo kuning (aksen: oranye) | frasa 3+ kata (otomatis); terbaca di latar apa pun |
    | `kertas` | catatan kertas miring dengan selotip | label benda/waktu (`siang hari`, `lemari`) |
    | `pil` | pil putih kecil | tag benda yang kecil saja |

    Tanpa `bentuk`, sutradara memilih sendiri dan bergantian supaya tidak ada
    dua label berturut-turut berbentuk sama.
  - **Kalimat tokoh** memakai `balon` (balon kata besar, ekor menunjuk ke
    tokoh), bukan label. Isinya tetap kata yang diucapkan.
  - Ukuran minimal di kanvas 1080: pil 50 px, kertas 62 px, stabilo 70 px,
    stiker 104 px, balon 54–64 px, kartu istilah 70/34 px.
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

## 10. Font

Plus Jakarta Sans 300/400/700/800 (default, bisa diganti di profil). Satu
keluarga font per video. Bahasa dengan aksara non-Latin memakai keluarga Noto
yang sesuai (lihat SKILL.md, Bahasa video). Bobot 300 dipakai untuk kalimat infografis, 800 untuk
angka dan label.

## 11. End card

Set terakhir (biasanya hasil tarik mundur), logo asli dari profil, dan CTA dari
profil. Logo tidak digambar ulang, tidak diwarnai ulang, tidak dipotong. Maskot
boleh melambai di samping logo. Pakai versi logo yang terbaca di latar end card
(`logo-putih.png` di latar biru/gelap). End card yang diperagakan (tokoh menekan
`Komponen.benda('tombol')`, lonceng, logo) diberi waktu lewat `VIDEO.penutup`.

### Logo channel (`assets/logo.html`)

Channel yang belum punya logo (atau logonya kurang bagus) dibuatkan dari maskot
di `karakter.js`, jadi logo dan isi video terasa satu identitas. Salin
`logo.html` dan `karakter.js` ke folder konten, lalu render tiap varian sebagai
PNG transparan:

```bash
node <skill>/scripts/render.mjs "logo.html?varian=wordmark&kata=kepo&sub=STUDIO" logo.png --transparan --skala 2
```

```bash
node <skill>/scripts/render.mjs "logo.html?varian=wordmark&kata=kepo&sub=STUDIO&warna=putih" logo-putih.png --transparan --skala 2
```

```bash
node <skill>/scripts/render.mjs "logo.html?varian=avatar&kata=kepo&sub=STUDIO" logo-avatar.png --transparan --skala 2
```

| Varian | Isi | Untuk |
|---|---|---|
| `wordmark` | nama + maskot (menggantikan huruf "o" bila nama berakhir o), baris kedua di bawah | banner, end card, watermark, logo pembuka |
| `wordmark&warna=putih` | sama, tulisan terang | latar biru/gelap |
| `avatar` | wordmark di dalam lingkaran | foto profil (dipotong bulat) |
| `lencana` | lencana bulat: maskot bersinar, nama besar, pil baris kedua | alternatif avatar |
| `tanya` | maskot penasaran + tanda tanya, nama melengkung | alternatif avatar |

Warna diambil dari profil lewat kueri (`utama`, `aksen`, `tinta`, `krim`,
`kuning`, hex tanpa `#`), maskot lewat `maskot=` dan `ekspresi=`. Render
beberapa varian, **tunjukkan ke user dan biarkan user memilih**, lalu catat
berkas yang dipilih di `profil-channel.md`. Nama channel milik orang lain tidak
dipakai.

## 12. Thumbnail (`assets/thumbnail.html`)

Thumbnail dilihat sebesar perangko di beranda HP. Tugasnya satu: membuat
penasaran dalam setengah detik, dengan janji yang memang ditepati video.

- **2–5 kata**, bukan judul video yang diulang. Judul video menjelaskan;
  thumbnail memancing ("Server *nggak capek*?", "Nyala **24 jam**?!").
- **Satu kata kunci diberi aksen**: `*kata*` = huruf kuning, `**kata**` =
  kotak warna aksen. Sisanya putih dengan garis tepi tebal.
- **Wajah dengan emosi kuat** (kaget, bingung, aha) menghadap ke arah judul.
  Maksimal 2 tokoh; tokoh utama besar, terpotong di bawah lebih baik daripada
  kecil utuh.
- **Terang & kontras tinggi**: latar = set video yang sama, buram tapi
  **terang dan jenuh**, sisi judul diberi warna brand (bawaan). Thumbnail gelap
  tenggelam di beranda: versi gelap di channel ini hanya mendapat CTR 2,9%.
  `latar: 'gelap'` hanya untuk topik malam/seram yang memang butuh suasana.
  Tokoh diberi garis tepi putih seperti stiker.
- **Benda topik wajib terlihat**: wajah saja tidak bercerita. Beri benda di
  tangan tokoh (`pegang: 'cangkir'`: kunci, cangkir, kertas, buku, hp, sapu,
  selang), makhluk topik sebagai tokoh kedua (mis. `makhluk` bentuk `otak`),
  atau lencana ikon (`ikon: 'petir'`, `{ ikon, coret: true }`). Tanpa salah
  satunya → peringatan.
- **Bersaing dengan channel besar**: video kita muncul di "video terkait" di
  samping explainer populer. Sebelum render, bayangkan thumbnail di sebelah
  mereka: apa yang membuat orang memilih punya kita? Biasanya angka besar,
  benda yang aneh, atau ekspresi yang lebih ekstrem.
- **Jujur**: tokoh, kostum, dan set dari video itu sendiri; pertanyaannya
  dijawab di video.
- **Tes ukuran kecil**: perkecil ke lebar ±320 px. Judul masih terbaca, wajah
  masih jelas? Kalau tidak, kurangi kata.
- Sudut kanan bawah 16:9 tertutup durasi video di YouTube: jangan taruh
  apa-apa yang penting di sana.

Di `video.js`:

```js
thumbnail: [   // array = varian uji A/B (?varian=1, 2, …); objek tunggal juga boleh
  { judul: 'Server *nggak capek*?', tokoh: { kepo: { ekspresi: 'kaget', pose: 'panik' } }, set: 'server', ikon: 'petir' },
  { judul: 'Begadang = *bego*?', tokoh: { bima: { ekspresi: 'kaget', pegang: 'cangkir' } }, set: 'malam', ikon: 'otak' },
  { judul: 'Nyala **24 jam**?!', tokoh: { bima: { ekspresi: 'kaget', pose: 'panik' }, kepo: { ekspresi: 'aha' } } },
],
```

Kunci lain: `latar: 'gelap'` (gaya lama), per tokoh `pegang` (benda di tangan,
otomatis pose `pegang`), `opsi` (opsi set), `pita: 'Part 2'` (label kecil kiri atas),
`kapital: false` (tanpa huruf besar semua), per tokoh `kostum`, `cermin`,
`skala`, `x`/`y` (geser, pecahan layar), `miring` (derajat). Tanpa
`thumbnail`, halaman memakai set & tokoh adegan pertama dan kalimat tanya
pertama naskah (dengan peringatan).

```
node <skill>/scripts/render.mjs "thumbnail.html?rasio=16x9&varian=1" out/thumbnail-1.jpg
node <skill>/scripts/render.mjs "thumbnail.html?rasio=9x16&varian=1" out/sampul-1.jpg
```

## 13. Cek sebelum render

Render 4–6 foto (`--foto`) lalu bandingkan berdampingan dengan contoh adegan:
- Apakah ada set lengkap, atau hanya warna polos? Kalau polos, perbaiki.
- Apakah latar dan latar depan buram sementara subjek tajam?
- Apakah ada satu titik aksen, dan letaknya di benda yang dibicarakan?
- Apakah tokoh cukup besar dan framing-nya jelas (MCU/OTS/infografis)?
- Apakah ada benda tanpa bayangan kontak yang tampak melayang?
- Apakah kostum dan set senada dengan topik bagian itu?
