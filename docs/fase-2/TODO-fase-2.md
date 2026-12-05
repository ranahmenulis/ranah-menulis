# TODO Pengembangan Fase 2 / Revisi Besar Pasca-BAST v1.0

Dokumen ini menjadi checklist kerja terpadu pada branch **`develop`** (staging: `https://dev.ranahmenulis.com`, DB: `ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`).

> **Aturan Utama:**
> - Produksi (`main`, tag `v1.0.0-mvp`) tidak disentuh untuk fitur baru sampai seluruh batch lulus UAT di `dev.ranahmenulis.com`.
> - Setiap milestone dikerjakan pada branch fitur terpisah dari `develop` dan digabung kembali ke `develop` lewat PR + CI hijau.

---

## Acuan Dokumen (Diimpor dari Google Drive — 5 Desember 2026)

- [PRD Writing Challenge](prd/prd-writing-challenge.md) — Ranah Project (15-Day & 60-Day Unified Challenge Engine)
- [PRD Writing Class](prd/prd-writing-class.md) — Ranah Project (Digital Learning Platform / LMS Video & Audio)
- [PRD Writing Review](prd/prd-writing-review.md) — Ranah Community (*Ulas Karya*, menunggu konfirmasi kuota client)
- [Panduan Setup Staging](setup-staging.md) — Arsitektur branch, Supabase staging, Vercel, & OAuth

---

## Tahap 0 — Pra-Kickoff, Verifikasi Staging & Keputusan Client

- [x] Bekukan baseline produksi di `main` dengan tag `v1.0.0-mvp`
- [x] Buat branch `develop`, tambahkan trigger CI `develop`, dan header `X-Robots-Tag: noindex, nofollow`
- [x] Siapkan Supabase Staging (`ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`) & jalankan migrasi `0001`–`0030`
- [x] Hubungkan subdomain `dev.ranahmenulis.com` ke branch `develop` + pasang 8 env Vercel `Preview (develop)`
- [x] Impor 3 PRD dari Google Drive ke `docs/fase-2/prd/`
- [ ] Smoke test login Email & Google di `https://dev.ranahmenulis.com` (pastikan redirect tetap di domain staging & data masuk ke `ranahmenulis-dev`)
- [ ] Selesaikan tanda tangan & pelunasan **BAST v1.0** dengan client
- [ ] Kunci jawaban 8 poin klarifikasi dari Feysal Wafiy:
  - [ ] Status **Writing Review** (masuk kuota ke-3 sekarang atau ditunda)
  - [ ] Kesepakatan fokus **Phase 1 (MVP)** per PRD
  - [ ] Kepastian penghapusan total kategori **Lomba / Writing Competition**
  - [ ] Keputusan provider **video & audio hosting privat** untuk Writing Class
  - [ ] Jadwal aktivasi **`ranah-pay`** (otomatis webhook vs manual approval awal)
  - [ ] Konfirmasi **Fixed Cohort** untuk peluncuran awal Writing Challenge

---

## Tahap 1 — Pembersihan 3 Modul Lama (`feat/cleanup-legacy-projects`)

**Tujuan:** Menghapus/menonaktifkan alur **Solo**, **Antologi**, dan **Lomba** dari UI & navigasi tanpa merusak integritas tabel lama di database.

- [ ] Audit seluruh referensi kategori `solo`, `antologi`, `lomba` di `src/features/projects/`, `src/features/kelola/`, `src/features/home/`, `src/features/notifications/`, `src/features/tour/`, dan kamus `ID`/`EN`
- [ ] Nonaktifkan/hapus tab & filter Solo, Antologi, Lomba di katalog `/projects` (siapkan slot kategori baru: **Writing Challenge** & **Writing Class**)
- [ ] Hapus/redirect rute lama (`/projects/[slug]/solo`, hasil lomba, kirim karya antologi/lomba, panel staf Editor/Juri yang tidak dipakai lagi)
- [ ] Bersihkan notifikasi, product tour (`tour-targets`), dan CTA "Kirim ke proyek" di Studio yang menunjuk ke 3 modul lama
- [ ] Perbarui unit test & RLS test yang terkait proyek lama
- [ ] PR ke `develop` → cek CI hijau & verifikasi di `dev.ranahmenulis.com`

---

## Tahap 2 — Writing Challenge — Phase 1 MVP (`feat/writing-challenge`)

**Acuan:** [PRD Writing Challenge](prd/prd-writing-challenge.md) (Bagian 13 — Phase 1)

### 2.1 Database, RLS & Cron (`supabase/migrations/0031+`)
- [ ] Rancang & buat migrasi tabel inti + RLS:
  - `challenges` (konfigurasi fleksibel: durasi, target harian, mode badge tunggal/bertingkat, aturan freeze per periode, `circle_id`, jadwal)
  - `challenge_enrollments` (peserta, `participant_start_date`, `participant_end_date`, `timezone`, `current_active_days`, `highest_locked_milestone`, `current_streak`, `total_valid_words`)
  - `challenge_freeze_periods` (kuota per periode: 15-Day = 1 freeze total; 60-Day = 3 periode 20 hari × 2 freeze, tidak bisa dirapel, hangus otomatis)
  - `challenge_daily_activities` (rekap harian per peserta: `valid_word_count`, `is_active_day`, `is_freeze_day`, `validation_status`)
  - `challenge_badges` & `user_challenge_achievements` (badge permanen: `15-Day Writer` `#AAB6C2`; `Bronze` `#CD7F32` / `Silver` `#C0C0C0` / `Gold` `#D4AF37`)
  - `challenge_activity_events` (idempotency key, `word_delta`, `document_id`, audit log & flag aktivitas mencurigakan)
- [ ] Tulis tes RLS khusus Writing Challenge (peserta tidak bisa memanipulasi `active_days`, `freeze`, atau `achievements` dari client)

### 2.2 Backend Engine & Scheduled Job
- [ ] Integrasi **Word Count & Activity Validation Engine** dengan hook simpan di Ranah Studio (akumulasi lintas dokumen per hari, Net Word Delta, idempotency, deteksi paste massal/batas kewajaran, cutoff 23:59:59 berdasarkan timezone peserta)
- [ ] Implementasi **End-of-Day Cron Job** (`/api/cron/challenge-daily` dengan `CRON_SECRET` atau `pg_cron`):
  - Deteksi hari terlewat, pakai Freeze otomatis dari periode aktif
  - Hanguskan sisa Freeze saat periode 20 hari berakhir
  - Rollback `current_active_days` ke `highest_locked_milestone` & reset `current_streak = 0` jika Freeze habis
  - Terbitkan badge permanen saat mencapai milestone (15 / 20 / 40 / 60 Active Days)

### 2.3 UI Peserta, Circle & Admin
- [ ] Halaman **Challenge Listing** & **Challenge Detail** di Ranah Project (status Upcoming / Registration Open / Ongoing / Completed / Closed, persetujuan ketentuan, enrollment)
- [ ] **Challenge Dashboard** pribadi (Overview, Progress Overview, Kalender Aktivitas Harian, Achievement & Badge, Status Freeze per periode + hangus, Leaderboard Preview + tombol ke Full Leaderboard)
- [ ] Integrasi **Ranah Circle** (auto-join Circle Challenge, Circle Feed khusus Challenge: Admin Announcements + Automatic Member Updates tanpa posting bebas, Full Leaderboard terfilter per `challenge_id`)
- [ ] Tampilan **Challenge Badges** di User Profile & notifikasi dasar (enrollment, reminder, unlock badge, freeze dipakai/hangus)
- [ ] **Admin Challenge Management** di `/kelola` (CRUD konfigurasi Challenge 15-Day / 60-Day / custom, daftar peserta & progress, tinjau aktivitas mencurigakan)
- [ ] Unit test, RLS test, & PR ke `develop` → UAT di `dev.ranahmenulis.com`

---

## Tahap 3 — Writing Class (LMS) — Phase 1 MVP (`feat/writing-class`)

**Acuan:** [PRD Writing Class](prd/prd-writing-class.md) (Bagian 16 — Phase 1)

### 3.1 Database, Storage & Media Protection (`supabase/migrations/`)
- [ ] Siapkan integrasi provider **private video/audio hosting** (signed playback URL berbatas waktu, verifikasi enrollment aktif di server) sesuai keputusan client
- [ ] Rancang & buat migrasi tabel inti + RLS:
  - `classes`, `class_categories`, `class_instructors`
  - `class_modules`, `class_lessons` (format video/audio, durasi, preview vs locked, required vs optional, urutan)
  - `class_materials` (file pendukung PDF/DOCX/Worksheet, opsi downloadable vs view-only)
  - `class_transactions` (Pending/Paid/Failed/Expired/Refunded, diskon, referensi payment gateway, idempotency)
  - `class_enrollments` (Lifetime vs Limited Access 30/90/180/custom hari, manual enrollment + audit log)
  - `class_learning_progress` (`last_position_sec`, `completion_status`, `completed_at`, sinkron lintas perangkat)
- [ ] Tulis tes RLS (konten & media kelas berbayar tidak bisa diakses tanpa enrollment aktif dan belum kedaluwarsa)

### 3.2 User Side (Katalog, Pembelian, My Learning, Learning Room)
- [ ] **Writing Class Landing Page** (kartu kelas, label FREE/NEW/BEST SELLER/POPULAR/PREMIUM/COMING SOON, search, filter kategori/format/level/harga, sorting)
- [ ] **Class Detail Page** (info instruktur, *What You Will Learn*, Curriculum Preview dengan indikator Preview/Locked, info harga & diskon promo, tombol Beli / Mulai Belajar / Lanjutkan Belajar)
- [ ] **Purchase & Enrollment Flow** (terintegrasi gateway pembayaran + webhook verifikasi server-side / fallback manual sesuai keputusan client, riwayat pembelian)
- [ ] **My Learning** (tab All / In Progress / Completed, progress bar, penanganan status Limited Access expired)
- [ ] **Learning Room** (layout 2 kolom: Curriculum Sidebar + Learning Content Area, **Video Player** & **Audio Player** dengan playback speed 0.75x–2x, resume playback otomatis, auto-complete ≥90% durasi + tombol selesai manual, file pendukung, Previous/Next Lesson)

### 3.3 Admin Dashboard Writing Class
- [ ] **Class Overview** (metrik kelas, peserta, enrollment, penjualan bruto/bersih, filter periode)
- [ ] **Create / Edit Class Wizard (6 Step):** Basic Info → Learning Format → **Curriculum Builder** (CRUD & reorder Module/Lesson, upload Video/Audio & Supporting Materials) → Pricing & Access (diskon, Lifetime/Limited) → Certificate toggle (persiapan Phase 2) → Publishing (Draft / Preview / Publish / Schedule / Archive)
- [ ] **Student List**, **Transaction List**, dan **Manual Enrollment** (dengan catatan alasan, masa berlaku, & audit log)
- [ ] Unit test, RLS test, & PR ke `develop` → UAT di `dev.ranahmenulis.com`

---

## Tahap 4 — Writing Review / Ulas Karya (`feat/writing-review`) — *Opsional, Menunggu Konfirmasi Client*

**Acuan:** [PRD Writing Review](prd/prd-writing-review.md) (Bagian 15 — Must Have)

- [ ] Migrasi DB + RLS (`writing_reviews`, `writing_review_categories`, `writing_review_feedback`, `writing_review_helpful` dengan unique `feedback_id + user_id`, serta integrasi laporan moderasi)
- [ ] Tab **Writing Review** di Ranah Community (Hero, 4 manfaat, filter kategori dinamis, sorting Terbaru / Paling Banyak Diulas / Pilihan Editor, kartu feed)
- [ ] **Submission Form** (Judul, Kategori, Isi Karya pakai editor tersedia, Sinopsis opsional, multi-select 6 Aspek Feedback, Jenis Ulasan, checkbox pedoman, Simpan Draft / Publikasikan, tutup ulasan)
- [ ] **Review Detail Page & Structured Review Form** (Aspek diulas, Kekuatan tulisan, Apa yang bisa dikembangkan, Saran perbaikan, Penilaian umum opsional, tombol **Membantu**, balas ulasan pakai komentar Community, apresiasi/bookmark/share)
- [ ] Integrasi notifikasi, statistik dasar di User Profile, dan **Admin Panel** (moderasi karya/ulasan, Pilihan Editor, CRUD kategori, penanganan laporan)
- [ ] Unit test, RLS test, & PR ke `develop` → UAT di `dev.ranahmenulis.com`

---

## Tahap 5 — UAT Staging & Rilis ke Produksi (`develop` → `main`)

- [ ] Eksekusi UAT end-to-end seluruh fitur baru di `https://dev.ranahmenulis.com` (desktop & mobile) bersama client
- [ ] Perbaiki seluruh temuan UAT di branch `develop` hingga 0 bug kritis/tinggi
- [ ] Backup database produksi (`hejuhznagqeayrmautqh`) sebelum menerapkan migrasi baru
- [ ] Terapkan migrasi `0031+` ke Supabase produksi & tambahkan env baru (`CRON_SECRET`, `MEDIA_STREAM_*`) di Vercel Production
- [ ] Merge PR `develop` → `main`, verifikasi CI & live smoke test di `https://www.ranahmenulis.com`, lalu buat tag rilis `v2.0.0`
