# TODO Pengembangan Fase 2 / Revisi Besar Pasca-BAST v1.0

Dokumen ini menjadi checklist kerja terpadu pada branch **`develop`** (staging: `https://dev.ranahmenulis.com`, DB: `ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`), dicerminkan di Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ) tab **`Fase 2 - Progress`**.

> **Keputusan Client (5 Desember 2026):**
> - **Batch aktif (2 kuota revisi besar, sisa 1):** Fokus **Writing Challenge (Phase 1 MVP)** & **Writing Class LMS (Phase 1 MVP)**.
> - **Solo, Antologi, Lomba:** **di-hide via feature flag** (`LEGACY_PROJECTS_ENABLED = false`), tidak dihapus permanen agar sewaktu-waktu dapat diaktifkan kembali.
> - **Model Event / Season:** Writing Challenge memakai sistem **Season 1, 2, dst.**; baik Challenge maupun Class **hanya tampil ketika dimunculkan/dipublikasikan Admin**.
> - **Writing Review (Ulas Karya) = nama baru *"Roast My Writing"*:** dikerjakan terpisah sebagai **add-on berbayar** di luar batch ini.
> - **Media Video/Audio MVP:** default gratis **Cloudflare R2 Private Bucket + S3 Presigned URL** (`ClassMediaProvider` adapter, siap swap ke Bunny Stream / Mux saat ramai).

---

## Acuan Dokumen

- [PRD Writing Challenge](prd/prd-writing-challenge.md) — Ranah Project (15-Day & 60-Day Unified Season Engine)
- [PRD Writing Class](prd/prd-writing-class.md) — Ranah Project (Digital Learning Platform / LMS Video & Audio)
- [PRD Writing Review](prd/prd-writing-review.md) — Ranah Community (*Ulas Karya / pengganti Roast My Writing*, add-on terpisah)
- [Panduan Setup Staging](setup-staging.md) — Arsitektur branch, Supabase staging, Vercel, & OAuth

---

## Tahap 0 — Pra-Kickoff, Setup Staging & Keputusan Client

- [x] Bekukan baseline produksi di `main` dengan tag `v1.0.0-mvp`
- [x] Buat branch `develop`, tambahkan trigger CI `develop`, dan header `X-Robots-Tag: noindex, nofollow`
- [x] Siapkan Supabase Staging (`ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`) & jalankan migrasi `0001`–`0031` (termasuk `0031_explicit_table_grants.sql`)
- [x] Hubungkan subdomain `dev.ranahmenulis.com` ke branch `develop` + pasang 8 env Vercel `Preview (develop)`
- [x] Impor 3 PRD dari Google Drive ke `docs/fase-2/prd/`
- [x] Kunci jawaban klarifikasi dari Feysal Wafiy (batch 2 fitur, hide legacy via flag, sistem Season & event-driven Admin, Writing Review = Roast My Writing add-on terpisah, R2 Free Tier)
- [ ] Selesaikan tanda tangan & pelunasan **BAST v1.0** dengan client
- [ ] Koordinasi Agile Fahmi untuk akun Cloudflare R2 (atau konfirmasi provider media) & jadwal aktivasi `ranah-pay`

---

## Tahap 1 — Hide 3 Modul Lama via Feature Flag (`feat/hide-legacy-projects`)

**Tujuan:** Menyembunyikan **Solo**, **Antologi**, dan **Lomba** dari UI & navigasi tanpa menghapus kode maupun tabel DB lama.

- [x] Tambahkan `src/features/projects/legacy-flag.ts` (`LEGACY_PROJECTS_ENABLED = false`, bisa dioverride via `NEXT_PUBLIC_ENABLE_LEGACY_PROJECTS=true`)
- [x] Sembunyikan chip filter & kartu Solo, Antologi, Lomba di katalog `/projects` serta siapkan tampilan slot **Writing Challenge** & **Writing Class** (hanya tampil saat Admin mempublikasikan)
- [x] Sembunyikan tab/menu khusus **Editor** & **Juri** serta opsi pembuatan Solo/Antologi/Lomba di `/kelola` saat flag mati
- [x] Sembunyikan aksi *"Kirim ke proyek"* di Studio yang hanya menargetkan Solo/Antologi/Lomba saat flag mati
- [ ] Sesuaikan teks Product Tour Projects (`src/features/tour/`) & kamus `ID`/`EN` *(disesuaikan saat Challenge & Class aktif di Tahap 2–3)*
- [x] Tambahkan unit test untuk `legacy-flag` dan pastikan seluruh suite tes terkait tetap hijau
- [x] Merge ke `develop` → CI & verifikasi di `dev.ranahmenulis.com`

---

## Tahap 2 — Writing Challenge — Phase 1 MVP (`feat/writing-challenge`)

**Acuan:** [PRD Writing Challenge](prd/prd-writing-challenge.md) (Bagian 13 — Phase 1) + sistem **Season 1, 2, dst.**

### 2.1 Database, RLS & Cron (`supabase/migrations/0032_writing_challenge.sql`)
- [ ] Buat 7 tabel inti + RLS ketat + `GRANT` eksplisit (`authenticated`, `anon`, `service_role`) + `not public.is_suspended()`:
  - `challenges` (dukungan `season_number`, `published` event-driven, durasi 15/60/custom, target harian, mode badge, aturan freeze per periode, `circle_id`)
  - `challenge_badges` (`15-Day Writer` `#AAB6C2`; `Bronze` `#CD7F32` / `Silver` `#C0C0C0` / `Gold` `#D4AF37`)
  - `challenge_enrollments` (progres hanya ditulis server/RPC, bukan klien)
  - `challenge_freeze_periods` (15-Day = 1 freeze total; 60-Day = 3 periode 20 hari × 2 freeze, tidak dirapel, hangus otomatis)
  - `challenge_daily_activities`, `challenge_activity_events` (idempotency & flag mencurigakan), `user_challenge_achievements`
- [ ] Tulis tes RLS `tests/rls/writing-challenge.test.ts` terhadap staging `ranahmenulis-dev`

### 2.2 Backend Engine & Scheduled Job
- [ ] Integrasi **Word Count & Activity Validation Engine** dengan simpan dokumen Ranah Studio (akumulasi lintas dokumen per hari lokal peserta, Net Word Delta, idempotency, deteksi lonjakan/paste massal)
- [ ] Implementasi **End-of-Day Cron Job** (`/api/cron/challenge-daily` + `CRON_SECRET`): auto-freeze periode aktif, hanguskan sisa freeze saat periode 20 hari berakhir, rollback `current_active_days` ke `highest_locked_milestone` & reset streak jika freeze habis, terbitkan badge permanen

### 2.3 UI Peserta, Circle & Admin
- [ ] **Challenge Listing & Detail** di `/projects` & `/projects/challenge/[slug]` (Season badge, status program, ketentuan, enrollment + auto-join Circle)
- [ ] **Challenge Dashboard** (`/projects/challenge/[slug]/dasbor`: Overview, Progress, Kalender Aktivitas Harian, Badge, Status Freeze per periode + hangus, Leaderboard Preview)
- [ ] Integrasi **Ranah Circle** (Circle Feed Challenge read-only: Admin Announcements + Automatic Member Updates tanpa posting bebas, Full Leaderboard per `challenge_id`)
- [ ] **Challenge Badges** permanen di User Profile & notifikasi dasar
- [ ] **Admin Challenge Management** (`/kelola/admin/challenge`: CRUD Season Challenge, toggle tampilkan/sembunyikan, daftar peserta & review aktivitas mencurigakan)
- [ ] Unit test, RLS test, & PR ke `develop` → UAT di `dev.ranahmenulis.com`

---

## Tahap 3 — Writing Class (LMS) — Phase 1 MVP (`feat/writing-class`)

**Acuan:** [PRD Writing Class](prd/prd-writing-class.md) (Bagian 16 — Phase 1) + **Cloudflare R2 Free Tier**

### 3.1 Database, Media Protection & RLS (`supabase/migrations/0033_writing_class.sql`)
- [ ] Implementasi `ClassMediaProvider` adapter (`r2-provider.ts` memakai Cloudflare R2 Private Bucket + S3 Presigned URL berbatas waktu, siap swap ke Mux/Bunny via env)
- [ ] Buat 9 tabel inti (`class_categories`, `classes`, `class_modules`, `class_lessons`, `class_materials`, `class_transactions`, `class_enrollments`, `class_learning_progress`, `class_audit_logs`) + RLS ketat + `GRANT` eksplisit
- [ ] Tulis tes RLS `tests/rls/writing-class.test.ts` terhadap staging `ranahmenulis-dev`

### 3.2 User Side (Katalog, Pembelian, My Learning, Learning Room)
- [ ] **Writing Class Landing** (hanya tampil saat dipublikasikan Admin; kartu kelas, label, search, filter kategori/format/level/harga, sorting)
- [ ] **Class Detail** (`/projects/kelas/[slug]`: instruktur, *What You Will Learn*, Curriculum Preview Preview/Locked, harga & diskon promo, tombol Beli / Mulai / Lanjutkan)
- [ ] **Purchase & Enrollment Flow** (support webhook otomatis `ranah-pay` idempoten + fallback konfirmasi manual Admin)
- [ ] **My Learning** (`/projects/belajar`: All / In Progress / Completed, progress bar, Limited Access expired)
- [ ] **Learning Room** (`/projects/kelas/[slug]/belajar/[lessonId]`: Curriculum Sidebar + Video/Audio Player speed 0.75x–2x, resume playback otomatis lintas perangkat, auto-complete ≥90% + manual, file pendukung, Previous/Next Lesson)

### 3.3 Admin Dashboard Writing Class (`/kelola/admin/kelas`)
- [ ] **Class Overview** (metrik kelas, peserta, enrollment, penjualan bruto/bersih, filter periode)
- [ ] **Create / Edit Class 6-Step Wizard** (Basic Info → Format → **Curriculum Builder** + upload ke R2 → Pricing & Access → Certificate Toggle → Publishing Draft/Preview/Publish/Schedule/Archive)
- [ ] **Student List**, **Transaction List**, & **Manual Enrollment** (alasan, masa berlaku, audit log)
- [ ] Unit test, RLS test, & PR ke `develop` → UAT di `dev.ranahmenulis.com`

---

## Tahap 4 — UAT Staging & Rilis ke Produksi (`develop` → `main`)

- [ ] Eksekusi UAT end-to-end Milestone 1–3 di `https://dev.ranahmenulis.com` (desktop & mobile) bersama client
- [ ] Perbaiki seluruh temuan UAT di branch `develop` hingga 0 bug kritis/tinggi
- [ ] Backup database produksi (`hejuhznagqeayrmautqh`) sebelum menerapkan migrasi `0031`–`0033`
- [ ] Pasang env Fase 2 (`CRON_SECRET`, `MEDIA_STREAM_*` R2) di Vercel Production & merge PR `develop` → `main` (tag `v2.0.0`)

---

## Backlog Terpisah (Add-on Berbayar — Di Luar Batch 2 Kuota Ini)

- [ ] **Writing Review / Ulas Karya** *(pengganti nama *"Roast My Writing"*, acuan [prd-writing-review.md](prd/prd-writing-review.md))* — tab baru di Ranah Community (Word Space, Writing Review, Writing Circle). Estimasi biaya & jadwal disepakati terpisah dengan client.
