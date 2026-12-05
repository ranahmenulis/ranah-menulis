# Catatan Development RanahMenulis (Backend)

Sumber status terkini untuk pekerjaan backend (Supabase). Pekerjaan UI ada di [catatan-development-fe.md](catatan-development-fe.md). **Wajib dibaca di awal setiap permintaan yang menyentuh backend.** Perbarui di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`) & [monitoring-feedback.csv](monitoring-feedback.csv).

Terakhir diperbarui: **5 Desember 2026** (staging `ranahmenulis-dev` aktif, migrasi `0001`–`0031` tersinkron). Catatan ini sengaja ringkas; riwayat migrasi lama (`0001`–`0030`, Fase 0–5, audit `0025`, RM-08, `0029`, `0030`) ada di [arsip/log-be.md](arsip/log-be.md), tidak dimuat otomatis.

## 1. Posisi sekarang

- **Supabase Staging (`ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`) & Environment `develop` aktif (5 Desember 2026):** Project cloud staging terpisah sudah dibuat, seluruh migrasi `0001`–`0031` diterapkan via `npx supabase db push --remote --yes` (termasuk `0031_explicit_table_grants.sql` untuk memulihkan `GRANT` eksplisit pada `profiles`, 5 tabel Community/Lingkar, dan `service_role` di project Supabase baru; `tests/rls/profiles.test.ts` **16/16 lulus**), `supabase/.temp/project-ref` lokal sudah dialihkan ke `ornpdovsasjtfpvvaflv`, `.env` lokal diarahkan ke staging (blok produksi di-comment out), dan 8 env Vercel scope **`Preview (develop)`** (`NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL=https://dev.ranahmenulis.com`, `GOOGLE_CLIENT_*`, `RESEND_*`) sudah terpasang & ter-redeploy. **Migrasi berikutnya untuk Fase 2: `0032`** (seluruh skema Writing Challenge / Writing Class / Writing Review wajib diuji di staging dulu sebelum produksi).
- **Baseline Produksi v1.0.0-mvp (`hejuhznagqeayrmautqh`, 5 Desember 2026, `856ce96`, tag `v1.0.0-mvp`):** Migrasi terakhir di produksi `0030_community_drafts_owner_only.sql` (termasuk `0028` hide group secrets — **kolom baru di `writing_groups` wajib di-grant SELECT eksplisit**, `0029` blokir tulis akun tertangguh, dan `0030` isolasi draf Community). Resend Custom SMTP & Google OAuth langsung aktif; data uji seed produksi sudah dibersihkan.
- Entri migrasi lebih lama (`0028`–`0030`, `0025` RM-01/02/03/06, RM-26, `0024`, `0018`–`0023`, QRIS, Fase 0–5) ada di [arsip/log-be.md](arsip/log-be.md).

**Ditunda / terbuka:**
- **Fase 2 Backend (rincian di [docs/fase-2/TODO-fase-2.md](fase-2/TODO-fase-2.md)):** skema & RLS Writing Challenge (Word Count/Anti-Cheat Engine, Freeze per periode + cron harian), Writing Class LMS (private video/audio signed URL, enrollment Lifetime/Limited, transaksi/webhook), dan opsional Writing Review.
- **QRIS milik RanahMenulis (`ranah-pay`):** instans terpisah di VPS sudah disiapkan (`/home/ubuntu/ranah-pay`, Caddy `ranah-pay.43-156-115-161.sslip.io`), masih menunggu `session.json` Shopee client (`tokensession.exe`) untuk aktivasi live & uji bayar Rp1.000.
- **RM-11 (repo GitHub privat): ditunda.** Selama repo publik: jangan commit celah belum ditambal, IP, atau kredensial; pastikan `docs/audit/` tidak mengandung rahasia.
- **RM-16 (backup): ditunda.** Paket Supabase & backup harian produksi perlu diverifikasi sebelum rilis Fase 2 (`v2.0.0`).
- **RM-27:** penulis postingan yang "menghapus"/"menyembunyikan" komentar orang lain hanya menyimpan mark pribadi; butuh fungsi `SECURITY DEFINER`, keputusan produk, dan migrasi.
- **Temuan audit lain** (RM-04, 05, 12, 13, 14, 15, 23, 25, dst.): belum dikerjakan; rincian di `docs/audit/audit-keamanan-2026-12.md`.

## 2. Lingkungan dan cara kerja

- **Pemisahan Database Cloud (wajib):**
  - **Staging / Dev (aktif saat ini di `.env` & `supabase/.temp/project-ref`):** `ranahmenulis-dev` (`ornpdovsasjtfpvvaflv`) — dipakai oleh lokal (`npm run dev`, `npm run test:rls`) dan Vercel branch `develop` (`https://dev.ranahmenulis.com`).
  - **Production (JANGAN disentuh saat dev Fase 2):** `hejuhznagqeayrmautqh` — hanya dipakai `main` (`https://www.ranahmenulis.com`). Selalu cek isi `supabase/.temp/project-ref` sebelum menjalankan `db push`.
- **CLI di agent mode menolak mengubah database hosted tanpa `--yes`.** Pakai `--yes` hanya setelah user menyetujui secara eksplisit. Query baca-saja: `npx supabase db query --remote --read-only "<sql>"`.
- **`--remote` wajib** untuk `db push`, `db query`, dan `migration list` (default CLI v3 adalah lokal). Koneksi lewat pooler IPv4 (`supabase/.temp/pooler-url`); jaringan ini tidak punya IPv6.
- **Project Free Tier yang lama tidak aktif bisa di-pause (`INACTIVE`)** dan harus di-restore dari dasbor Supabase oleh user.
- **Semua perubahan skema wajib lewat berkas di `supabase/migrations/`** (jangan ubah skema langsung lewat SQL Editor dasbor).
- **Tes RLS** (`npm run test:rls`, `vitest.rls.config.mts`, `tests/rls/`): berjalan ke database cloud yang aktif di `.env` (saat ini staging `ranahmenulis-dev`), bukan bagian `npm test` atau CI. Tambah tes setiap kali migrasi mengubah tabel atau policy.
- **Rahasia:** `.env*` jangan dicetak atau di-commit. `SUPABASE_SECRET_KEY` hanya untuk kode server dan tes RLS.

### Pelajaran kerja yang berulang

- **Berkas env** proyek ini `.env` (bukan `.env.local`). Jangan mencetak isinya (termasuk `.env.seed`); skrip memuatnya lewat `process.loadEnvFile(".env")`.
- **Sesi di server:** `await connection()` sebelum membaca sesi (Next 16 menolaknya saat prerender). Kode server tidak boleh mengimpor nilai dari modul `"use client"`.
- **Store dokumen:** `studioStore` (Proxy di `storage/remote/switching-store.ts`) memilih akun atau perangkat per panggilan lewat `client.auth.getSession()`, bukan React. Id bukan UUID (mis. `baru`) dibaca null. Tes komponen yang memakai `studioStore` me-mock modulnya; tes yang memuat `AuthProvider` me-mock `@/features/account/delete-account`.
- **Uji Chrome (CDP)** dengan skrip sementara di scratchpad (bukan di repo): Node bawaan (`WebSocket`, `fetch`), Chrome headless di port khusus (hentikan per PID, jangan `taskkill /IM node.exe`), `next dev -p 3056` cukup. Panggil `Target.activateTarget` sebelum memakai tiap tab; tunggu ±5 detik hidrasi sebelum mengetik di form; klik lewat `Input.dispatchMouseEvent` setelah `scrollIntoView({behavior:'instant'})`; Enter dengan `text: String.fromCharCode(13)`; akun uji dibersihkan di `finally`.
- **Tes:** pernyataan fokus pakai `waitFor`; peringatan kompleksitas ESLint 15 dihindari dengan memindah kondisi `&&` ke prop (`===` tidak dihitung). Tes penuh `--maxWorkers=2 --reporter=dot` ±20 menit di latar, jangan bersamaan dengan `build`.

## 3. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-be.md](arsip/log-be.md). **Tidak dimuat otomatis; baca hanya bila perlu**, dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
