# Catatan Development RanahMenulis (Backend)

Sumber status terkini untuk pekerjaan backend (Supabase). Pekerjaan UI dan data dummy ada di [catatan-development-fe.md](catatan-development-fe.md). **Wajib dibaca di awal setiap permintaan yang menyentuh backend.** Perbarui di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`) & [monitoring-feedback.csv](monitoring-feedback.csv).

Terakhir diperbarui: **5 Desember 2026** (`FB-0412-05`, migrasi `0030`). Catatan ini sengaja ringkas; yang sudah selesai (checklist Fase 0 sampai 5, pengaturan Auth hosted, keputusan 25 November) ada di [arsip/log-be.md](arsip/log-be.md), tidak dimuat otomatis.

## 1. Posisi sekarang

- **Isolasi draf postingan Community (`FB-0412-05`, 5 Desember 2026, `0f24f1f`, sudah di `origin/main`).** Migrasi `0030_community_drafts_owner_only.sql` diterapkan ke produksi (`hejuhznagqeayrmautqh`): memperbarui `community_posts_select` dan `public.can_read_post()` agar `public.is_admin()` hanya berlaku untuk `status = 'published'`, sehingga draf (`status = 'draft'`) tetap privat milik `author_id` sendiri dan tidak bocor ke layar `/tulis` Admin. Tes RLS: `tests/rls/community.test.ts` (**9/9 lulus**, termasuk verifikasi Admin tidak membaca draf pengguna lain). Migrasi terakhir di produksi: `0030`; berikutnya `0031`.
- **Blokir tulis akun tertangguh (`UAT-ADM-03` / `FB-UAT-06`, 4 Desember 2026, `14aa449`, sudah di `origin/main`).** Migrasi `0029_block_suspended_writes.sql` diterapkan ke produksi (`hejuhznagqeayrmautqh`): menambahkan `not public.is_suspended()` pada policy tulis `community_posts` (tetap menjaga batas edit 10 menit `0027`), `community_comments`, `community_marks` (tetap menjaga `is_private_profile` `0020`), `follow_requests`, `community_reports`, seluruh tabel tulis `writing_groups`/`group_*` & RPC gabung lingkar, `class_testimonials`, serta bucket `community-images`; `bug_reports` tetap diizinkan agar akun tertangguh dapat menghubungi dukungan. Tes RLS: `tests/rls/suspension-writes.test.ts` (1/1) & `tests/rls/community.test.ts` (9/9) lulus.
- **RM-08 selesai (4 Desember 2026, `6599a36`, sudah di `origin/main`).** Migrasi `0028_writing_groups_hide_secrets.sql` diterapkan ke produksi: `code` dan `invite_token` Lingkar tidak terbaca klien (SELECT per kolom); RPC `get_my_group_access()` memberikannya hanya ke admin lingkar, pembuat, atau Admin RM. **Kolom baru di `writing_groups` wajib di-grant SELECT eksplisit.** Tes: `tests/rls/group-secrets.test.ts`, `npm run test:rls` 13 berkas 109 tes lulus.
- **Email lewat Resend (aktif sejak 2 Desember 2026):** domain `ranahmenulis.com` berstatus *Verified* di Resend, Custom SMTP Supabase Auth aktif dan tercatat *Delivered* untuk verifikasi pendaftaran & reset sandi (ke alamat tim dan Gmail), serta `RESEND_API_KEY` sudah diunggah sebagai *Secret* di Vercel (`Production` & `Preview`; `RESEND_FROM_EMAIL` memakai default `RanahMenulis <noreply@ranahmenulis.com>`).
- Entri lebih lama (`0025` RM-01/02/03/06, RM-26, `0024`, `0018`–`0023`, QRIS, Fase 0–5) ada di [arsip/log-be.md](arsip/log-be.md).

**Ditunda / terbuka:**
- **RM-11 (repo GitHub privat): ditunda.** Commit dari kontributor `Aditya Imam` membuat Vercel menolak deploy otomatis bila repo privat. Selama publik: jangan commit celah belum ditambal, IP, atau kredensial; `docs/audit/` tidak boleh di-stage. Opsi nanti: tambah kontributor ke tim Vercel, pindah repo, atau deploy via GitHub Actions + Vercel CLI.
- **RM-16 (backup): ditunda.** Paket Supabase dan backup harian belum diverifikasi.
- **RM-27:** penulis postingan yang "menghapus"/"menyembunyikan" komentar orang lain hanya menyimpan mark pribadi; butuh fungsi `SECURITY DEFINER`, keputusan produk, dan migrasi.
- **Temuan audit lain** (RM-04, 05, 12, 13, 14, 15, 23, 25, dst.): belum dikerjakan; rincian di `docs/audit/audit-keamanan-2026-12.md` (jangan di-commit).
- **QRIS milik RanahMenulis:** masih PaymentGT instans beyond-studio; instans terpisah di VPS yang sama sudah disiapkan (`/home/ubuntu/ranah-pay`, Caddy `ranah-pay.43-156-115-161.sslip.io`) tapi menunggu `session.json` dari cookie login Shopee client (alat `tokensession.exe`), lalu `docker compose up -d`, unit restart/watchdog, uji bayar Rp1.000, isi env Vercel. Rincian dan cara batal di [arsip/log-be.md](arsip/log-be.md) (Fase 5).

## 2. Lingkungan dan cara kerja

- **Database yang dipakai: project cloud di atas, bukan Docker lokal** (keputusan user 25 November 2026; Docker Desktop tidak dipakai). CLI menandainya `production`, dan project ini sekaligus dipakai produksi Vercel (form daftar tunggu). User mengonfirmasi isinya kosong saat Fase 0.
- **CLI di agent mode menolak mengubah database hosted tanpa `--yes`.** Pakai `--yes` hanya setelah user menyetujui secara eksplisit di percakapan. Query baca-saja: `npx supabase db query --remote --read-only "<sql>"`.
- **`--remote` wajib** untuk `db push`, `db query`, dan `migration list` (bawaan CLI ini adalah database lokal). Koneksi lewat pooler IPv4 (`supabase/.temp/pooler-url`, dibuat saat `link` setelah project aktif); jaringan ini tidak punya IPv6.
- **Sebuah project yang di-pause berstatus `INACTIVE`** dan harus di-restore dari dasbor oleh user (dibutuhkan beberapa menit: `COMING_UP`, `RESTORING`, lalu `ACTIVE_HEALTHY`). Paket gratis mem-pause project yang lama tidak aktif.
- **Riwayat migrasi:** migrasi 0001 sempat dijalankan manual lewat SQL Editor sebelum ada CLI, sehingga riwayatnya kosong; dicatat dengan `migration repair --status applied 0001`. Jangan ubah skema lewat dasbor; semua lewat berkas di `supabase/migrations/`.
- **Tes RLS** (`npm run test:rls`, `vitest.rls.config.mts`, `tests/rls/`): berjalan ke database cloud, bukan bagian `npm test` atau CI. Membuat akun uji berawalan `rls-test-` lewat service role dan membersihkannya (termasuk baris audit yang ditimbulkannya). Kunci diambil dari `.env.local` atau `.env` saat berjalan; jangan dibaca atau ditampilkan. Tambah tes setiap kali migrasi mengubah tabel atau policy.
- **Rahasia:** `.env*` jangan dibaca atau disalin. `SUPABASE_SECRET_KEY` hanya untuk kode server dan tes RLS.

### Pelajaran kerja yang berulang

- **Berkas env** proyek ini `.env` (bukan `.env.local`). Jangan membaca atau mencetak isinya (termasuk `.env.seed`); skrip memuatnya lewat `process.loadEnvFile(".env")`.
- **Sesi di server:** `await connection()` sebelum membaca sesi (jam dibaca saat verifikasi token; Next 16 menolaknya saat prerender). Kode server tidak boleh mengimpor nilai dari modul `"use client"`.
- **Store dokumen:** `studioStore` (Proxy di `storage/remote/switching-store.ts`) memilih akun atau perangkat per panggilan lewat `client.auth.getSession()`, bukan React (efek anak berjalan sebelum efek provider). Id bukan UUID (mis. `baru`) dibaca null. Tes komponen yang memakai `studioStore` me-mock modulnya; tes yang memuat `AuthProvider` me-mock `@/features/account/delete-account`.
- **Uji Chrome (CDP)** dengan skrip sementara di scratchpad (bukan di repo): Node bawaan (`WebSocket`, `fetch`), Chrome headless di port khusus (cek `netstat` dulu untuk sisa Chrome atau server lama, hentikan per PID, jangan `taskkill /IM node.exe`), `next dev -p 3056` cukup. Panggil `Target.activateTarget` sebelum memakai tiap tab; tunggu ±5 detik hidrasi sebelum mengetik di form; klik lewat `Input.dispatchMouseEvent` setelah `scrollIntoView({behavior:'instant'})`; Enter dengan `text: String.fromCharCode(13)` (`
` di skrip yang dibuat lewat Python atau heredoc menjadi karakter asli dan merusak sintaks); akun uji lewat klien admin dan dibersihkan di `finally`.
- **Tes:** pernyataan fokus pakai `waitFor`; peringatan kompleksitas ESLint 15 dihindari dengan memindah kondisi `&&` ke prop (`===` tidak dihitung). Tes penuh `--maxWorkers=2 --reporter=dot` ±20 menit di latar, jangan bersamaan dengan `build`.

## 3. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-be.md](arsip/log-be.md). **Tidak dimuat otomatis; baca hanya bila perlu**, dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
