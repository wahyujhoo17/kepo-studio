# Naskah — cara bercerita

Naskah adalah tulang punggung. Visual sebagus apa pun tidak menolong narasi
yang membosankan, dan narasi yang kuat tetap enak walau visualnya sederhana.

## 1. Judul = pertanyaan yang bikin penasaran

Judul berbentuk pertanyaan yang sedikit "salah", aneh, atau terbalik — yang
membuat orang berpikir "lho, emang bisa?". Jawabannya tetap sains yang benar.

Pola yang bekerja:
- **Terbalik:** "Cara tercepat bikin HP cepat rusak?" (padahal isinya cara merawat)
- **Bagaimana kalau:** "Bagaimana kalau internet mati sedunia selama 1 hari?"
- **Kok bisa:** "Kok server bisa nyala 24 jam nggak capek?"
- **Angka mengejutkan:** "Kenapa VPS 12 ribu bisa ngalahin laptop 12 juta?"
- **Mitos:** "Benarkah charger nyolok semalaman bikin baterai rusak?"

Hindari judul clickbait yang bohong. Penonton yang merasa ditipu tidak kembali.

## 2. Struktur (dengan porsi durasi)

| Bagian | Porsi | Isi |
|---|---|---|
| **Hook** | 0–3 dtk (reels) / 0–15 dtk (panjang) | Pertanyaan judul dalam situasi sehari-hari yang dialami penonton. Langsung, tanpa "halo guys". |
| **Taruhan** | ~10% | Kenapa ini penting / kenapa jawaban umum salah. Satu lelucon pertama di sini. |
| **Metafora** | ~10% | Satu benda sehari-hari yang dipakai sampai akhir. Petakan tiap istilah teknis ke bagian benda itu. |
| **Penjelasan** | ~50% | 2–4 langkah, masing-masing satu ide. Tiap langkah ditutup "jadi…" (ringkasan satu kalimat). |
| **Putaran** | ~10% | Fakta mengejutkan atau sanggahan mitos — momen "oh!" kedua. |
| **Jawaban + bawa pulang** | ~10% | Jawab pertanyaan judul secara langsung. Satu kalimat yang bisa diulang penonton ke temannya. |
| **CTA** | ≤ 5 dtk | Dari profil channel. Satu ajakan saja. |

Panjang narasi kira-kira **2,3 kata per detik** (bahasa Indonesia santai):
45 dtk ≈ 100 kata · 60 dtk ≈ 140 kata · 90 dtk ≈ 200 kata · 10 mnt ≈ 1.350 kata.

## 3. Suara narator

- Seperti teman pintar yang sedang cerita di tongkrongan, bukan guru di depan
  kelas. Sapaan sesuai profil (default "kamu").
- Kalimat pendek, satu napas. Kalimat yang butuh koma dua kali → pecah.
- Bahasa lisan wajar: "nah", "jadi gini", "eh tapi", "ternyata". Jangan
  berlebihan — maksimal satu kata pengisi per kalimat.
- Istilah teknis boleh, tapi **langsung diterjemahkan** dalam kalimat yang
  sama: "RAM — anggap aja meja kerja si komputer".
- Bicara ke penonton, bukan tentang penonton: "kamu pernah…" bukan "banyak
  orang pernah…".

## 4. Humor

Humor adalah bumbu, bukan menu utama. Patokan: **satu beat lucu tiap 15–25
detik**, dan setiap lelucon harus tetap mengajarkan sesuatu atau menguatkan
metafora.

Jenis yang cocok:
- **Pengakuan jujur yang absurd:** "Secara teknis, kamu bisa. Tapi jangan."
- **Personifikasi:** sel/server/paket data punya perasaan dan mengeluh.
- **Visual gag** (ditulis di storyboard, tidak diucapkan): Bima melakukan hal
  bodoh di latar, Kepo berekspresi berlebihan.
- **Running gag** dari profil (default: Si Bebek nyelip di satu adegan) — tidak
  disebut di narasi, hadiah kecil untuk penonton yang jeli.
- **Plesetan ringan** yang paham konteks Indonesia.

Jangan: humor yang merendahkan kelompok, SARA, body shaming, atau menertawakan
penyakit/korban. Topik sensitif (kanker, kematian, bencana) boleh dibahas
dengan humor, tetapi yang ditertawakan adalah situasi atau mitosnya, bukan
penderitanya.

## 5. Format berkas `naskah.md`

```markdown
# <Judul pertanyaan>
Format: 9:16 · Target: 75 dtk · ±170 kata

## Narasi
[HOOK] Kalimat… kalimat…
[TARUHAN] …
[METAFORA] …
[JELAS-1] …
[JELAS-2] …
[PUTARAN] …
[JAWAB] …
[CTA] …

## Catatan arah suara
- [HOOK] penasaran, agak cepat
- [PUTARAN] jeda sebelum fakta, nada kaget

## Sumber
- <judul, penerbit, tahun, URL>
```

Tag `[…]` hanya untuk struktur; hapus saat mengirim teks ke ElevenLabs.
Arah suara (mis. `[excited]`, `[whispers]`, `[laughs]`) baru ditambahkan di
tahap audio — lihat `audio-elevenlabs.md`.

## 6. Cek naskah sebelum ditunjukkan ke user

- [ ] Pertanyaan judul dijawab secara eksplisit di bagian JAWAB.
- [ ] Hanya satu metafora, dan dipakai sampai akhir.
- [ ] Tiap istilah teknis diterjemahkan saat pertama muncul.
- [ ] Ada beat lucu tiap 15–25 detik.
- [ ] Jumlah kata sesuai target durasi (±10%).
- [ ] Semua angka/klaim punya sumber di bagian Sumber.
- [ ] Tidak ada frasa khas, karakter, atau lelucon milik channel lain.
