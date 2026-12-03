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
  pembacaan tidak wajar. Tag ini **tidak diucapkan** dan tidak muncul di
  transkrip, jadi aman untuk label.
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

## 4. Musik & efek suara (opsional)

- Musik latar: tipis di bawah narasi, volume 0.08–0.15 (atur di `AUDIO` pada
  template). Tanpa lirik. Musik dari alat ElevenLabs (lihat
  `creative_get_flow_node_types` untuk node musik/SFX yang tersedia di akun)
  atau pustaka bebas royalti yang lisensinya jelas.
- Efek suara hanya pada momen penting (pop label aksen, angka besar, punchline)
  — maksimal satu tiap 5 detik. Daftarkan di `AUDIO` dengan `mulai` = waktu kata.
- Musik dan SFX ikut dicampur otomatis oleh `render.mjs`.

## 5. Level suara

Narasi ±-16 LUFS untuk media sosial. Cek setelah render:
`ffmpeg -i out/video.mp4 -af loudnorm=print_format=summary -f null -`.
Terlalu pelan atau keras → normalkan audionya saja tanpa render ulang gambar:
`ffmpeg -i out/video.mp4 -af loudnorm=I=-16:TP=-1.5 -c:v copy out/video-final.mp4`.
