# Catatan Development RanahMenulis (Front-end)

Sumber status terkini. **Wajib dibaca di awal setiap permintaan, sebelum menyentuh apa pun.** Jangan menebak posisi proyek: kalau yang dicari tidak ada di sini, baca [Catatan Slicing](desain/Catatan%20Slicing.md) (arsip fase slicing) atau tanyakan. Perbarui berkas ini di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`), dicerminkan di [monitoring-feedback.csv](monitoring-feedback.csv). Setiap butir feedback yang dikerjakan wajib diperbarui status dan catatan commit-nya di Google Sheets (via CLI `gsheets`) dan CSV.

Terakhir diperbarui: **4 Desember 2026**. Catatan ini sengaja ringkas; entri lama, backlog yang sudah selesai, dan catatan Backend lama ada di [arsip/log-fe.md](arsip/log-fe.md), tidak dimuat otomatis.

## 0. Prosedur Pengambilan Feedback WhatsApp via Chrome CDP

Saat diminta memeriksa/mengambil feedback baru dari WhatsApp, ikuti langkah wajib berikut secara berurutan:

1. **Cek posisi terakhir:** Baca `docs/catatan-development-fe.md` dan `docs/monitoring-feedback.csv` untuk melihat item terakhir yang tercatat (ID `FB-DDMM-XX`, tanggal, dan waktu pesan terakhir).
2. **Cek pesan baru di WhatsApp Web lewat Chrome CDP (`http://127.0.0.1:9444/json/list`):**
   - Periksa apakah endpoint CDP `http://127.0.0.1:9444/json/list` aktif. **Jika belum aktif, JANGAN jalankan Chrome dari terminal agen** — minta pengguna membukanya dari desktop dengan perintah:
     ```powershell
     "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9444 --user-data-dir="C:\temp\ranah-wa" https://web.whatsapp.com/
     ```
   - Periksa grup **`RanahMenulisAPP`** dan DM **`Feysal Wafiy Ranah Penulis`**.
   - Klik semua tombol `"Baca selengkapnya"` / `"Read more"`, scroll sampai paling bawah, dan jika ada foto/album baru, buka penuh di media viewer lalu telusuri mundur dengan `[aria-label="Sebelumnya"], [aria-label="Previous"]` sambil mengambil `Page.captureScreenshot`.
   - Simpan screenshot ke `docs/referensi/feedback-wa-YYYY-MM-DD/` (**jangan di-stage**, folder ini diabaikan `.gitignore`) dan lihat langsung tiap gambarnya dengan `read_file`.
3. **Catat semua feedback baru** (penomoran berlanjut setelah ID terakhir dengan format `FB-DDMM-XX`, status `Belum`):
   - **Google Sheets** (`1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`, via `gsheets mutate batch` — isi juga kolom `Images` bila ada screenshot).
   - `docs/monitoring-feedback.csv` dan ringkasan antrean di `docs/catatan-development-fe.md`.
4. **Laporkan & berhenti:** Laporkan ringkasan seluruh temuan baru kepada pengguna lalu berhenti. **Jangan mencetak isi `.env*` atau kredensial** bila terlihat di riwayat chat.

## 1. Posisi sekarang

- **Kelola memakai data akun nyata (4 Desember 2026, selesai di lokal, belum di-commit/push, tanpa migrasi).** Daftar Admin → Pengguna dulu diisi penulis dummy Community, jadi Wafiy dan akun seed tidak tampil dan filter Super Admin kosong. Kini `admin/people-directory.ts` membaca semua akun dari `public_profiles` (akun yang masuk disimpan sebagai `ME_ID`) dan `people.ts` (`listPeople`, `personById`, `personLabel`, `personName`) memakainya; penulis dummy hanya tampil bila `showsSampleContent()` (tes). Kiriman Editor/Mentor membawa `authorId` (`Submission`, `AssignmentSubmission`), jadi nama penulis di tinjauan Editor, tinjauan Mentor, dan tab kiriman tidak lagi "Rinjani Putri"; finalis lomba memakai `authorId` kiriman (bukan `ME_ID`); roster Mentor membaca semua pendaftar kelas lewat `project_registrations` (RLS sudah mengizinkan Mentor yang ditugaskan) dan jumlah peserta di daftar kelas ikut nyata. Data awal peran dan penugasan dummy hanya aktif di tes. Akun yang tidak dikenal tampil "Pengguna", bukan UUID. Batas: direktori memuat maks. 1000 akun (`DIRECTORY_LIMIT`). Default parameter `projectFixtures` dan `SEED_ASSIGNMENTS` di fungsi akses Editor/Juri/Mentor masih ada tetapi semua pemanggil nyata sudah mengirim argumen.
- **`FB-0312-13` s.d. `FB-0312-21`** (3–4 Desember 2026) selesai dan sudah di `origin/main` (terakhir `40e3961`). Migrasi `0024`, `0026`, `0027` sudah di produksi. Ringkasan: halaman hukum dan persetujuan daftar (13/14), Lingkar Tantangan khusus Admin RM dan login Google langsung (15–18), edit postingan 10 menit dan notifikasi target harian (20/21). Rincian di [arsip/log-fe.md](arsip/log-fe.md).
- **Produksi:** `https://ranah-menulis.vercel.app` (domain `www.ranahmenulis.com`). Branch `main`; cek `git status` dan `git log origin/main..` untuk posisi terhadap remote.
- **Hook git:** `pre-commit` = lint-staged; `pre-push` = `typecheck` saja. Tes penuh lewat `npm run check` dan CI.
- **Panduan uji:** `docs/panduan-uji/panduan-uji-pengguna.md` (juga `.html`, `.pdf`), versi web `/panduan-uji.html`. Perbarui bila alur atau nama tombol berubah.
- **Dokumen UAT formal:** `docs/uat/uat-ranahmenulis.md` (`.html`, `.pdf`, `.xlsx`), 95 kasus uji untuk `https://www.ranahmenulis.com`, mencakup pembaruan s.d. `FB-0312-21` dan `RM-26`.

## 2. Sudah selesai (ringkas)

Landing; Beranda; Studio (Dokumen, Editor, Streak, Statistik, riwayat versi, target, sprint, pencarian, arsip, jenis dan tag); Community (rename dari Jelajahi, detail artikel, Tulis postingan, unggah gambar); Grup; Event umum; Projects semua kategori (daftar, QRIS contoh, kirim karya, revisi, dasbor Kelas dan Solo, hasil Lomba, batal daftar, kelas berjalan, testimoni); Profil; Tersimpan dan Notifikasi (termasuk preferensi dan notifikasi pengelola); Akun dan Pengaturan (tanpa backend); semua area Kelola (Editor, Mentor, Organizer, Juri, Admin: pengguna, moderasi, audit, kurasi, pengaturan, grup). Rincian per fitur ada di CLAUDE.md dan Catatan Slicing.

## 3. Backlog dekat (belum dikerjakan)

**Tindak lanjut terbuka:**
- Aktivasi login Google langsung di produksi: isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di Vercel, daftarkan `https://www.ranahmenulis.com/api/auth/google/callback` di Google Cloud Console.
- `FB-0312-10`: minta Feysal Wafiy mengulang "Ikuti" di profil privat lewat Android Chrome (perbaikan `0023` sudah di produksi).
- `FB-0312-13/14`: verifikasi visual di browser dan naskah final Terms of Service dari client.
- Demo Studio sebelum daftar (A1): editor Tiptap ringkas di landing tanpa akun; tautan "Jelajahi Studio" mengarah ke sini (keputusan user 24 November 2026). Belum.
- Sisa dari perombakan UI: uji ponsel fisik, mode gelap, dan klik/keyboard sungguhan di layar yang diubah; `npm run check` dan `npm run build` penuh sebelum rilis besar (satu tes rapuh `studio-search-dialog.test.tsx`, dan `my-projects-view` "names the revision deadline" flaky).
- Sisa Event dan Lingkar: keadaan kosong yang mengulang hero. Multi bahasa: sisa utang di `problemText` (`lib/files`), `RESTORE_ARCHIVED_MESSAGE`, `moderation/reasons.ts`, halaman Organizer Event.

1. **N10** daftar pintasan keyboard (kecil, sudah disetujui client).
2. Ganti kata "galat" menjadi "error" di teks aplikasi (baru panduan yang diganti). Perlu cakupan jelas lebih dulu: kamus `id` dan `en` serta teks di komponen.
3. **N9** gambar kutipan dan **N21** kartu progres: opsional, user belum memintanya, **prioritas paling akhir**.
4. **N26** impor .docx: Fase 2.
5. Cek manual dua hal yang belum terbukti di Vercel: (a) setelah mengisi Peringkat 1 dan Simpan hasil di tab Tahap lomba, layar hasil sempat menulis "1 finalis, 0 pemenang"; kemungkinan isian dari skrip uji tidak terbaca, bisa juga bug; (b) Simpan tautan komunitas di Admin tidak muncul di audit log (mungkin skrip uji).
6. Belum diuji di peramban: buat proyek Organizer sampai Terbitkan, buat event, beri role, tunjuk Admin Grup, tampilan ponsel sungguhan, mode terang di beberapa layar, keyboard N24a.

## 4. Utang dan hal yang menunggu client

- Butir bertanda [usulan] atau [konfirmasi] di PRD belum semuanya disetujui client. Landing belum boleh tayang sebelum butir di Catatan Slicing "Utang sebelum langkah 3" disetujui.
- Konfirmasi client: gambar postingan dan batas unggah 10 MB (`FILE_MAX_BYTES`), baris serif hero, font mono, pita gelap landing, sumber angka social proof, alamat media sosial.
- Nama "Roast My Writing" akan diganti; client minta menunggu sampai pekerjaan selesai. Jangan diganti sekarang.
- Utang teknis: `simplify` untuk 6g-1 dan 6g-2; audit belum mencatat pembayaran, keputusan submission, dan penilaian (SEC-10); video hero versi Indonesia; tab Proyek di profil (butuh persetujuan penulis); bukti transfer, harga ringgit, dan refund; audit aksesibilitas dan alur menyeluruh; tinjauan UI/UX (masukan Fahmi: Beranda, alur dasbor, garis pemisah).
- Hal yang "perlu dibahas" client tidak boleh dibangun (lihat CLAUDE.md, Keputusan Lembar Novlr).


## 5. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-fe.md](arsip/log-fe.md). **Tidak dimuat otomatis; baca hanya bila perlu** (mis. menelusuri alasan sebuah keputusan), dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
