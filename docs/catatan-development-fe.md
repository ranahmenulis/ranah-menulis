# Catatan Development RanahMenulis (Front-end)

Sumber status terkini. **Wajib dibaca di awal setiap permintaan, sebelum menyentuh apa pun.** Jangan menebak posisi proyek: kalau yang dicari tidak ada di sini, baca [Catatan Slicing](desain/Catatan%20Slicing.md) (arsip fase slicing) atau tanyakan. Perbarui berkas ini di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`), dicerminkan di [monitoring-feedback.csv](monitoring-feedback.csv). Setiap butir feedback yang dikerjakan wajib diperbarui status dan catatan commit-nya di Google Sheets (via CLI `gsheets`) dan CSV.

Terakhir diperbarui: **5 Desember 2026** (freeze `v1.0.0-mvp`, setup branch `develop` & Fase 2). Catatan ini sengaja ringkas; entri lama, backlog yang sudah selesai/usang, dan riwayat UAT 4–5 Desember ada di [arsip/log-fe.md](arsip/log-fe.md), tidak dimuat otomatis.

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

- **Setup Fase 2 / Revisi Besar Pasca-BAST selesai & siap di branch `develop` (5 Desember 2026, commit `2804c02` & `561888f`):** `main` dibekukan di tag **`v1.0.0-mvp`** (`856ce96`, produksi `https://www.ranahmenulis.com`). Seluruh pekerjaan fitur baru dikerjakan melalui branch fitur dari **`develop`** dengan server staging terpisah **`https://dev.ranahmenulis.com`** (Vercel Preview `develop`, proteksi header `X-Robots-Tag: noindex, nofollow`, CI GitHub Actions aktif di `develop`, database staging `ranahmenulis-dev`). Tiga PRD baru dari Google Drive sudah diimpor ke [docs/fase-2/prd/](fase-2/prd) (`prd-writing-challenge.md`, `prd-writing-class.md`, `prd-writing-review.md`) bersama checklist kerja [docs/fase-2/TODO-fase-2.md](fase-2/TODO-fase-2.md) dan panduan [docs/fase-2/setup-staging.md](fase-2/setup-staging.md). Menunggu smoke test `dev.ranahmenulis.com`, pelunasan BAST v1.0, dan jawaban 8 poin klarifikasi client sebelum kickoff **`feat/cleanup-legacy-projects`**.
- **Baseline MVP v1.0 & BAST selesai (4–5 Desember 2026, `856ce96`, tag `v1.0.0-mvp`):** Seluruh 7 temuan UAT (`FB-UAT-01`–`07`, 0 bug terbuka) dan feedback WA s.d. `FB-0412-06` selesai & live di produksi. Rekap UAT `RM-UAT-v1.0`: **86 Pass, 0 Fail, 0 Blocked, 9 N/A** (8 N/A Solo/Antologi/Lomba per `FB-0412-03` + 1 N/A QRIS otomatis); seluruh data uji seed di produksi sudah dibersihkan; BAST `001/BAST/RM/XII/2026` (`docs/bast/bast-ranahmenulis.*`) siap tanda tangan.
- **Produksi & Staging:** Produksi = `https://www.ranahmenulis.com` (branch `main`, tag `v1.0.0-mvp`); Staging = `https://dev.ranahmenulis.com` (branch `develop`).
- **Hook git:** `pre-commit` = lint-staged; `pre-push` = `typecheck` saja. Tes penuh lewat `npm run check` dan CI.
- **Dokumen rujukan utama:** Panduan uji (`docs/panduan-uji/`, `/panduan-uji.html`), UAT (`docs/uat/uat-ranahmenulis.*`), BAST (`docs/bast/bast-ranahmenulis.*`), dan Fase 2 (`docs/fase-2/TODO-fase-2.md`).

## 2. Sudah selesai (ringkas — MVP v1.0)

Landing (pemilih bahasa pertama `ID`/`EN`); Beranda 3 kolom + Cari Penulis (`Ctrl+K`) + Product Tour 8 panduan; Studio (Dokumen, Buku, Folder, Editor Tiptap, tata letak & perataan judul, Page Preview A5, Mode Fokus, Streak, Statistik, riwayat versi 3 hari, target dokumen, sprint, ekspor PDF/DOCX, impor `.docx`, pencarian, arsip/sampah); Community (Ruang Kata maks. 2.000 karakter + edit 10 menit, detail postingan, komentar/balasan/tombstone, apresiasi, simpan, lapor); Lingkar Menulis (Publik, Privat, Unlisted B2B, Tantangan Admin RM dinamis, leaderboard otomatis, hubungkan naskah); Projects Kelas Menulis & QRIS; Profil publik/privat + persetujuan follow; Tersimpan & Notifikasi nyata; Akun, Pengaturan, Legal (`/pedoman-komunitas`, `/syarat-ketentuan`), & Google OAuth langsung; semua area Kelola & Panel Admin/Super Admin terintegrasi penuh dengan Supabase.

## 3. Backlog dekat (prioritas Fase 2)

**Prioritas utama (rincian lengkap di [docs/fase-2/TODO-fase-2.md](fase-2/TODO-fase-2.md)):**
1. **`feat/cleanup-legacy-projects`** — Hapus/nonaktifkan modul Solo, Antologi, dan Lomba (`FB-0412-03`).
2. **`feat/writing-challenge`** — Writing Challenge 15-Day & 60-Day (Phase 1 MVP).
3. **`feat/writing-class`** — Writing Class LMS Video/Audio (Phase 1 MVP).
4. **`feat/writing-review`** *(opsional, menunggu konfirmasi kuota client)* — Writing Review / Ulas Karya di Community.

**Tindak lanjut minor & utang terbuka non-Fase 2:**
- `FB-0312-10` & `FB-0412-02`: konfirmasi uji perangkat fisik dari Feysal Wafiy (Android Chrome follow profil privat & iPhone Chrome 26 bottom bar).
- `FB-0212-11` (Ditunda): ringkasan Leaderboard di Beranda (menunggu keputusan client).
- Naskah final Terms of Service (`/syarat-ketentuan`) & angka batas produk `[usulan]` (`FILE_MAX_BYTES` 10 MB, batas dokumen gratis).
- Demo Studio sebelum daftar (A1) di landing — belum dikerjakan.
- **N10** daftar pintasan keyboard; ganti kata "galat" → "error" di teks aplikasi; sisa i18n (`problemText`, `RESTORE_ARCHIVED_MESSAGE`, `moderation/reasons.ts`); dua tes flaky (`studio-search-dialog.test.tsx`, `my-projects-view` revision deadline).
- **N9** gambar kutipan & **N21** kartu progres (opsional, prioritas paling akhir).

## 4. Utang dan hal yang menunggu client

- Jawaban 8 poin klarifikasi Fase 2 (kuota Writing Review, Phase 1 MVP, penghapusan total Lomba, provider video hosting Writing Class, aktivasi `ranah-pay`, Fixed Cohort Challenge).
- Nama *"Roast My Writing"* akan diganti; client minta menunggu sampai pekerjaan selesai. Jangan diganti sekarang.
- Utang teknis lanjutan: audit belum mencatat pembayaran/keputusan submission (SEC-10); tab Proyek di profil (butuh persetujuan penulis); harga Ringgit (`MYR`) & refund; audit aksesibilitas menyeluruh.
- Hal yang *"perlu dibahas"* client pada Keputusan Lembar Novlr (`CLAUDE.md`) tidak boleh dibangun tanpa persetujuan.

## 5. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-fe.md](arsip/log-fe.md). **Tidak dimuat otomatis; baca hanya bila perlu** (mis. menelusuri alasan sebuah keputusan), dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
