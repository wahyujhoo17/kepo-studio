# Kepo Studio

**Skill untuk AI agent (Claude Code, Gemini/Antigravity, Codex, dan agent lain yang
mendukung format Agent Skills) untuk memproduksi video explainer animasi 2D
berbahasa Indonesia yang konsisten dari video ke video.**

Judul berupa pertanyaan unik → naskah santai & lucu → voice-over ElevenLabs →
animasi 2D dengan pemeran tetap → teks di layar persis sesuai ucapan → MP4.

<p>
  <img src="docs/adegan-1.png" width="32%" alt="Adegan infografis: kerumunan figur dengan satu figur disorot">
  <img src="docs/adegan-2.png" width="32%" alt="Adegan medium close-up: tokoh di meja belajar dengan latar buram">
  <img src="docs/adegan-3.png" width="32%" alt="Adegan over-the-shoulder di ruang periksa">
</p>
<p>
  <img src="docs/pemeran.png" width="560" alt="Pemeran default: Bima, Kepo, Kirana, Si Bebek, figur kerumunan">
  <img src="docs/demo.gif" width="180" alt="Contoh animasi 9:16 dari template: whip-pan antar set">
</p>

Tiap adegan adalah **set berlapis**: latar dan latar depan buram, subjek tajam,
vinyet, cahaya lembut, tokoh chibi. Framing-nya sinematik (medium close-up,
over-the-shoulder, infografis kerumunan).

## Kenapa skill ini

Kalau tiap video dibuat dari prompt yang berbeda, hasilnya juga berbeda-beda:
karakter berubah bentuk, warna melenceng, gaya narasi bergeser. Skill ini
mengunci semuanya dalam satu paket — buku gaya, pemeran, template animasi, dan
alat render — sehingga agent mana pun menghasilkan video yang terasa dari studio
yang sama.

Identitas channel Anda (nama, warna, logo, suara narator, maskot) disimpan di
**satu berkas profil** di folder konten Anda, bukan di dalam skill. Jadi satu
skill bisa dipakai banyak channel, masing-masing tetap khas.

## Isi

```
skills/kepo-studio/
├── SKILL.md                    # alur kerja & aturan inti (dibaca agent)
├── profil-template.md          # salin jadi profil-channel.md milik Anda
├── references/
│   ├── naskah.md               # struktur cerita, suara narator, humor
│   ├── gaya-visual.md          # set, framing, depth of field, kamera, teks
│   ├── karakter.md             # pemeran & akting
│   ├── audio-elevenlabs.md     # voice-over, timing per kata, musik
│   └── qa.md                   # daftar cek sebelum dikirim
├── assets/
│   ├── template.html           # dunia + kamera + label + kontrak render
│   ├── karakter.js             # pemeran SVG chibi (Kepo, Bima, Kirana, Si Bebek, figur)
│   ├── dunia.js                # set berlapis + depth of field (belajar, klinik, server, infografis)
│   ├── contoh-adegan.html      # 3 adegan acuan kualitas
│   └── karakter-preview.html   # lembar model
└── scripts/
    ├── render.mjs              # HTML → MP4 / foto QA (Chrome headless + ffmpeg)
    └── transkrip.mjs           # transkrip per kata → transcript.js
```

## Pasang

Satu perintah, untuk Claude Code, Codex, Cursor, Gemini CLI, dan agent lain
yang mendukung Agent Skills:

```bash
npx skills add wahyujhoo17/kepo-studio
```

Anda akan ditanya mau memasang ke agent mana. Pilihan lain:

```bash
npx skills add wahyujhoo17/kepo-studio -g      # untuk semua proyek di komputer ini
npx skills add wahyujhoo17/kepo-studio --all   # ke semua agent tanpa bertanya
npx skills update                              # ambil versi terbaru
```

### Untuk render video

Render MP4 butuh Node.js 18+, Google Chrome/Chromium, dan ffmpeg, plus satu kali
`npm install` di folder `scripts` skill. Agent akan menawarkan langkah ini
saat pertama kali merender. Kalau mau memasangnya sendiri (contoh untuk Claude
Code yang dipasang dengan `-g`):

```bash
npm install --prefix ~/.claude/skills/kepo-studio/scripts
```

Belum punya ffmpeg? `brew install ffmpeg` (macOS) atau `winget install Gyan.FFmpeg` (Windows).

### Pasang manual (opsional)

```bash
git clone https://github.com/wahyujhoo17/kepo-studio.git
ln -s "$PWD/kepo-studio/skills/kepo-studio" ~/.claude/skills/kepo-studio
```

## Pakai

Cukup minta ke agent, misalnya:

> Buatkan video Reels 60 detik: "Kok server bisa nyala 24 jam nggak capek?"

Agent akan:
1. membuat `profil-channel.md` bersama Anda (sekali saja),
2. menulis naskah dan meminta persetujuan,
3. membuat voice-over dengan suara channel Anda,
4. menganimasikan dengan pemeran tetap,
5. memeriksa hasil dengan daftar cek, lalu merender `out/video.mp4`.

ElevenLabs dipakai lewat konektor/MCP ElevenLabs di agent Anda. Tidak punya
ElevenLabs? Rekam suara sendiri lalu transkrip dengan alat apa pun yang memberi
waktu per kata (mis. Whisper) — `transkrip.mjs` mengenali formatnya.

## Menyesuaikan

- **Warna, nama pemeran, logo, CTA, suara** → `profil-channel.md` Anda.
- **Bentuk pemeran** → `assets/karakter.js` (lalu cek `karakter-preview.html`).
- **Aturan gaya** → berkas di `references/`; naikkan `version` di `SKILL.md`.

## Etika

Gaya umum explainer (pertanyaan unik + sains + humor) bebas dipakai siapa saja.
Skill ini sengaja tidak meniru **identitas** channel mana pun — karakter, maskot,
running gag, frasa khas, dan logo milik orang lain. Saat memberi video referensi,
agent mempelajari ritme dan strukturnya, lalu membuat semua elemen identitas baru.
Fakta wajib dicek dan sumbernya dicantumkan.

## Lisensi

MIT — lihat [LICENSE](LICENSE). Font Plus Jakarta Sans dimuat dari Google Fonts
(SIL Open Font License). GSAP dimuat dari CDN dengan lisensi GSAP sendiri.
