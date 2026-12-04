# Catatan Development RanahMenulis (Backend)

Sumber status terkini untuk pekerjaan backend (Supabase). Pekerjaan UI dan data dummy ada di [catatan-development-fe.md](catatan-development-fe.md). **Wajib dibaca di awal setiap permintaan yang menyentuh backend.** Perbarui di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`) & [monitoring-feedback.csv](monitoring-feedback.csv).

Terakhir diperbarui: **3 Desember 2026** (paling akhir: migrasi `0025` dan RM-26; sebelumnya `0024`, `0018`–`0023`, serta fase 0–5 selesai dan `be/supabase` digabung ke `main` pada 29 November).

## 1. Posisi sekarang

- **RM-08 selesai; migrasi `0028` DITERAPKAN ke produksi lewat `db push` (4 Desember 2026), kode klien belum di-commit/push.** Migrasi `0028_writing_groups_hide_secrets.sql`: SELECT `writing_groups` dibatasi per kolom (tanpa `code` dan `invite_token`) dan RPC `get_my_group_access()` mengembalikan keduanya hanya untuk admin lingkar, pembuat, atau Admin RM. Klien: `load()` memakai daftar kolom eksplisit + RPC; `syncGroupRow` hanya menulis `code` bila berubah. SQL sudah divalidasi `begin…rollback` di produksi; tes RLS `tests/rls/group-secrets.test.ts` (4) lulus, `npm run test:rls` penuh 13 berkas 109 tes lulus. **Catatan:** `0028` diterapkan sebelum klien baru di-deploy (tidak ada database dev, keputusan user); klien lama memakai `select *` pada `writing_groups` dan akan gagal memuat Lingkar sampai klien baru ter-deploy, jadi push segera. Kolom baru di `writing_groups` wajib di-grant eksplisit.
- **RM-26 selesai dan di-commit (3 Desember 2026, belum di-push), tanpa migrasi.** "Hapus komentar" benar-benar menghapus komentar milik sendiri lewat `UPDATE` oleh penulis (tidak ada grant/policy DELETE di `community_comments`): tanpa balasan = `text=' '` + `deleted_at`; sudah dibalas = hanya `text=' '` (tombstone, layar menulis "Komentar ini sudah dihapus penulisnya."). `PostStore.deleteComment(id, "remove" | "tombstone")` di empat adaptor. Tes: `tests/rls/comment-delete.test.ts` (4), `own-comment-delete.test.tsx`, `supabase-post-store.test.ts`, uji Chrome 20/20.
- **Migrasi `0025` diterapkan ke produksi (3 Desember 2026, audit keamanan RM-01/02/03/06).** `lock_identity_columns` pada `group_members`, `event_participants`, `class_assignments`, `community_comments`; `community_comments_update` hanya untuk penulis; trigger `guard_submission_insert/update` menegakkan aturan kiriman di database. **Untuk kode baru:** proyek yang menerima karya wajib punya `submission_rules`; tes kiriman wajib membuat pendaftaran `terdaftar` dulu; perubahan status oleh penulis wajib menambah tepat satu entri `status_log` `by: "peserta"`. Tes: `tests/rls/audit-fixes.test.ts`. Migrasi `0026` (FB-0312-16, guard Tantangan Admin RM) sudah diterapkan menurut catatan FE.
- Entri sebelumnya (tes `profiles.test.ts`, penomoran `0026`, QRIS, `0024`, `0018`, dst.) ada di [arsip/log-be.md](arsip/log-be.md).

**Ditunda / terbuka (jangan hilang):**
- **RM-11 (repo GitHub privat): ditunda.** Repo milik akun organisasi `ranahmenulis`, commit dari kontributor `Aditya Imam`; bila privat, deploy otomatis Vercel menolak commit kontributor non-anggota. Repo tetap publik: **jangan commit celah yang belum ditambal, IP, atau kredensial**; `docs/audit/` tidak boleh di-stage. Opsi nanti: tambah kontributor ke tim Vercel (seat berbayar), pindah repo ke akun yang sama dengan project Vercel, atau deploy via GitHub Actions + Vercel CLI.
- **RM-16 (backup): ditunda.** Paket Supabase dan backup harian belum diverifikasi; belum ada backup manual.
- **RM-27:** penulis postingan yang "menghapus"/"menyembunyikan" komentar orang lain (BR-COM-03) hanya menyimpan mark pribadi `cd:`/`ch:`; butuh fungsi `SECURITY DEFINER`, keputusan produk, dan migrasi.
- **Temuan audit lain** (RM-04 dan seterusnya, termasuk RM-08 kode undangan lingkar terbaca tamu): belum dikerjakan; rincian di `docs/audit/audit-keamanan-2026-12.md` (jangan di-commit).
- **QRIS:** masih PaymentGT instans beyond-studio; rencana instans terpisah untuk RanahMenulis menunggu sesi login client (rincian di Fase 5 di bawah dan arsip).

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

## 3. Checklist backend

Satu daftar untuk semua fase. Centang `[x]` beserta tanggal dan commit saat selesai. Gate tiap sub-langkah: `tsc`, ESLint, Prettier, tes terarah (dan `npm run test:rls` bila skema atau policy berubah); `npm run check` dan `npm run build` sekali di akhir fase. Tanda **(?)** = menunggu keputusan user.

### Fase 0, fondasi (selesai 25 November 2026)
- [x] Pasang Supabase CLI (devDependency) dan `supabase init`
- [x] Tautkan ke project `hejuhznagqeayrmautqh`
- [x] Terapkan migrasi 0001 dan 0002, catat riwayat
- [x] Tes RLS awal: profil, role, audit log, daftar tunggu (20 tes) dan `npm run test:rls`
- [x] Pisah catatan development menjadi FE dan BE

### Fase 1, Auth email dan sandi, profil
Keputusan: foto profil ikut Fase 1 (bucket `avatars`); email verifikasi memakai email bawaan Supabase dengan konfirmasi menyala (kuota kecil dan mungkin hanya ke alamat tim: perlu diuji di 1c, cadangan = matikan konfirmasi sementara). Masih (?): saklar peran demo untuk peran Kelola nonplatform dipertahankan sampai Fase 4 (dipakai sebagai bawaan); pengaturan Auth hosted dilakukan user (Site URL dan Redirect URLs untuk domain Vercel dan localhost, kebijakan sandi minimal 8 dengan huruf dan angka).

- [x] **1a. Migrasi 0003 dan tes RLS** (selesai 25 November 2026)
  - [x] Kolom `profiles.prefs jsonb` (objek, maks. 8 KB) dan `profiles.onboarded_at`; `avatar_path` hanya boleh di folder pemilik
  - [x] Bucket `avatars` (publik, 256 KB, webp/jpeg/png) dengan policy baca publik dan tulis hanya di folder sendiri
  - [x] Diterapkan ke database dengan persetujuan user dan tercatat di riwayat
  - [x] Tes RLS: `prefs`, `onboarded_at`, `avatar_path`, bucket (32 tes lulus, 4 berkas)
- [x] **1b. Sesi dan gateway (tanpa perubahan layar)** (selesai 25 November 2026)
  - [x] `AccountGateway` (tulis profil; Supabase di produksi, tiruan di tes). `AuthGateway` (masuk, keluar, daftar) menyusul di 1c bersama layarnya
  - [x] Layout root: `AuthRoot` (server) membaca sesi lewat `getClaims`, profil, dan `platform_roles` dengan sesi pengguna (RLS berlaku), lalu `AuthProvider` (klien) memegang akunnya
  - [x] `useViewer` dan `readViewerNow` mengikuti sesi bila ada provider; `?sebagai=` tidak bisa memasukkan atau mengeluarkan siapa pun. Tanpa provider (tes) perilaku lama
  - [x] `useAccount`/`readAccount` bersumber dari akun sesi; `saveAccount` tetap sinkron (optimistis, tulis di belakang, kembali bila ditolak) dan ada `saveAccountAsync` yang menunggu hasil. Layar yang perlu menampilkan kegagalan pindah ke versi async di 1d
  - [x] Peran platform dari database digabung ke `useEffectiveRoles` (`administrator`, `super-admin`)
  - [x] Tes: pemetaan profil, `readSession` (dengan tiruan), `AuthProvider`, peran. Uji end-to-end terhadap `next start` dengan akun uji dan cookie sesi: nama, email, dan peran terbaca di server, tamu tidak melihatnya
- [x] **1c. Masuk, Daftar, Keluar, Verifikasi, Lupa dan Atur ulang sandi** (selesai di kode 25 November 2026; menunggu pengaturan Auth hosted dari user untuk tautan email)
  - [x] Route handler `/auth/callback` (PKCE): tukar kode dengan sesi, lalu ke `next`; kode hilang, ditolak, atau galat ke `fail`; `next` dan `fail` hanya jalur dalam aplikasi (`internalPath`)
  - [x] `AuthGateway` (`auth-gateway.ts`): `supabaseAuthGateway` di aplikasi, `dummyAuthGateway` bila tanpa provider (tes). Masuk, Daftar, Keluar, kirim ulang verifikasi, minta tautan sandi, ganti sandi. Galat dipetakan ke kode (`credentials`, `unverified`, `exists`, `password`, `same`, `expired`, `limit`, `network`)
  - [x] Daftar: alamat terdaftar baru diketahui saat kirim (Supabase tidak membocorkannya; deteksi lewat `identities` kosong), lalu kembali ke langkah 1 dengan pesan; Verifikasi menyebut alamat dari `sessionStorage` tab (`pending-email.ts`)
  - [x] Lupa sandi menjawab sama untuk alamat terdaftar atau tidak; Atur ulang sandi menampilkan "kedaluwarsa" bila tautan tidak menghasilkan sesi, dan keluar setelah berhasil
  - [x] Tombol Google disembunyikan sampai Google sungguhan ada (Fase 5); tombol contoh di Verifikasi dan Lupa sandi hanya untuk gateway simulasi
  - [x] Keluar di Pengaturan memakai gateway lalu `router.refresh()`
  - [x] Tes: tes form lama diperbarui menjadi async, `real-auth.test.tsx` (gateway nyata di semua form), `supabase-auth-gateway.test.ts` (pemetaan galat), `tests/app/auth/callback.test.ts`, `internalPath`
  - [x] Uji Chrome nyata terhadap Supabase (8 dari 8): sandi salah, masuk ke Mulai dengan tujuan terjaga, Pengaturan menampilkan email akun, Keluar, setelah Keluar akun tidak tampil, Daftar ke Verifikasi (email asli terkirim ke `AUTH_TEST_EMAIL`), tanpa tautan contoh, tanpa tombol Google
  - [ ] Pengaturan Auth hosted oleh user (daftar di bagian "Pengaturan Auth hosted" di bawah); setelahnya uji tautan email dari awal sampai akhir (klik tautan di kotak masuk)
- [x] **1d. Mulai dan Pengaturan** (selesai 25 November 2026)
  - [x] Profil dibaca dan ditulis ke database lewat `AuthProvider`/`live-account.ts`: tampil seketika, ditulis di belakang, dikembalikan bila ditolak; hasil simpan rinci (`ok`, `username-taken`, `photo-failed`, `failed`)
  - [x] Username unik: galat 23505 dari database (`username-taken`) kembali ke kolomnya di Mulai dan Pengaturan dan hilang saat username diubah; handle penulis fixture tetap dicadangkan (`useProfileForm`)
  - [x] Mulai menandai profil selesai (`profiles.onboarded_at`); pengunjung tanpa akun di Mulai diarahkan ke Masuk dengan tujuan terjaga
  - [x] Preferensi (notifikasi, streak, menulis, sematan kata) ikut `prefs`; Pengaturan Menulis dan sematan kata di Editor menunggu hasil sungguhan (`saveAccountAsync`) sehingga kegagalan terlihat
  - [x] Foto profil: dikecilkan 256 px WebP di klien, diunggah ke `avatars/<id>/avatar.webp` (ganti = timpa), lalu `avatar_path` ditulis; hapus foto menghapus berkas dan path. Foto diunggah lebih dulu agar baris tidak menunjuk berkas yang tidak ada
  - [x] Ganti sandi: sandi lama dibuktikan dulu (`signInWithPassword`), baru `updateUser`; salah, sama dengan yang lama, lemah, dan gangguan koneksi punya pesan sendiri
  - [x] Hapus akun: Server Action `deleteOwnAccount` (identitas dari sesi terverifikasi, tanpa argumen), klien admin menghapus berkas foto, menulis satu baris audit `account.delete` (hanya id), menghapus pengguna (profil dan peran ikut lewat cascade), lalu mengakhiri sesi
  - [x] Tes: `live-account`, `supabase-account-gateway`, `supabase-auth-gateway` (ganti sandi, hapus), `delete-account`, `photo-blob`, `profile-real` (Mulai, ganti sandi, hapus dengan gateway nyata), tes Mulai dan Pengaturan lama dijadikan async
  - [x] Uji Chrome nyata terhadap Supabase (21 dari 21): masuk ke Mulai, foto dipilih lewat input berkas, username terpakai ditolak di kolomnya tanpa menyimpan apa pun, username sendiri tersimpan, baris profil berisi nama dan `onboarded_at` dan `avatar_path`, berkas foto ada di Storage dan terbaca publik, Pengaturan menyimpan dan nama bertahan setelah muat ulang, sandi lama salah ditolak lalu yang benar mengubah (sandi baru berfungsi, lama tidak), hapus akun (akun, profil, foto hilang, satu baris audit, tampilan masuk hilang)
- [x] **1e. Bersih-bersih dan akun dummy** (selesai 25 November 2026)
  - [x] Hapus `dummy-auth`, bypass login, tombol "simulasi" di Verifikasi dan Lupa sandi, `ViewerSync`, flag `simulated`. `usernameTaken` pindah ke `reserved-usernames.ts`
  - [x] Saklar `NEXT_PUBLIC_DEMO_ROLES` dan `?sebagai=` dicabut seluruhnya di branch ini (keputusan user; `main` tetap sampai akun dummy berperan siap). Peran Kelola nonplatform kelak dari akun dummy berperan (Fase 4)
  - [x] `scripts/seed-test-accounts.mjs` (penulis, Administrator, Super Admin; `--cleanup`; sandi acak ke `.env.seed`). Sudah dijalankan: tiga akun `seed-*@seed.ranahmenulis.test` ada di database
  - [x] Gateway memori `src/test/memory-auth-gateway.ts` dipasang lewat `tests/setup.ts` (`setFallbackAuthGateway`); tes recovery-flow ditulis ulang, tes lain tetap
  - [x] Aturan sandi aplikasi disamakan dengan pengaturan Supabase (huruf kecil, huruf besar, angka, simbol; `PASSWORD_PARTS` di `validation.ts`, ceklis lima aturan di Daftar)
- [x] **1f. Verifikasi dan serah** (selesai 25 November 2026; tautan email dari awal sampai akhir belum diuji)
  - [x] `format:check`, `lint` (satu peringatan lama), `typecheck`, tes penuh (297 berkas, 2.341 tes; tujuh yang gagal karena contoh sandi lama sudah diperbaiki dan diulang: tes akun 240 lulus), `npm run build`, `npm run test:rls` (32 lulus)
  - [x] Uji Chrome nyata terhadap Supabase, 19 dari 19: sandi salah, masuk lewat Enter ke tujuan tersimpan, nama dan email dari database, sesi bertahan setelah muat ulang, Keluar dengan klik mouse, ceklis aturan sandi, validasi Lupa sandi, Atur ulang tanpa tautan (kedaluwarsa), hapus akun sementara lewat UI (akun dan profil hilang), nol error JS
  - [ ] Perbarui panduan uji PDF dan uji di preview Vercel `be/supabase` setelah push (butuh persetujuan user)
  - [ ] Uji tautan email (Daftar dan Lupa sandi) dengan alamat tim

### Fase 2, Studio (dokumen)
Keputusan user (25 November 2026, semua rekomendasi): impor data lokal lewat tombol sekali jalan, isi dokumen maks. 2 MB, log harian disimpan sebagai tanggal menurut zona profil saat itu, sampul di bucket privat `studio-covers`, push `be/supabase` setelah Fase 2 lulus, seed dibiarkan sampai Fase 4.
- [x] Migrasi 0004 (`studio_folders`, `studio_documents`, `studio_versions`, `studio_daily_log`, fungsi `studio_*`, bucket `studio-covers`) dan tes RLS `tests/rls/studio.test.ts` (selesai 25 November 2026; diterapkan, 47 tes RLS lulus). Klien hanya membaca tabel dokumen, versi, dan log; penulisan lewat fungsi security definer.
- [x] `DocumentStore` versi Supabase (selesai 25 November 2026, `storage/remote/`: `supabase-store`, `row-mapping`, `save-plan`, `switching-store`, `import-local`; `studioStore` memilih per panggilan: akun bila ada sesi, perangkat bila tamu). Sampul masih berkas lokal (belum Storage).
- [x] Fungsi impor data lokal ke akun (`importFromDevice`, aman diulang) dan banner di tab Naskah (26 November 2026)
- [x] **Fase 2 selesai di kode dan gate (26 November 2026):** sampul lewat bucket `studio-covers` (`src/lib/files/supabase-file-store.ts`, `src/features/studio/storage/cover-store.ts`, `useBookCover`, `FolderCover`, dan `importFromDevice` ikut mengunggah sampul lokal; kompresi otomatis WebP lewat `compressImage`), target harian (`dailyTargets`) ikut `profiles.prefs` saat masuk (`account-model.ts`, `useStreakData`, `useDailyTarget`), tes unit baru (`supabase-file-store`, `import-local`, `use-streak-data`), `npm run test:rls` 60 lulus, `format:check`, `lint` (0 error, 1 warning lama), `typecheck`, `npm run build` (71 halaman, Partial Prerender), dan tes penuh 305 berkas 2.383 tes lulus. Menunggu persetujuan user untuk commit, push `be/supabase`, uji preview Vercel, dan uji tautan email.

### Fase 3, Community (selesai di kode, gate, dan uji browser nyata 26 November 2026)
- [x] Migrasi `0005_community.sql` dan `0006_community_draft_rls_fix.sql`: postingan, komentar, marks (`community_post_counts`), lingkar menulis (grup, anggota, undangan, permintaan gabung, leaderboard, sembunyi), event, laporan, moderasi, kurasi `editor_picks`, dan bucket publik `community-images` (maks. 2 MB WebP); tes RLS `tests/rls/community.test.ts` (7 berkas, 65 tes RLS lulus). `deleteOwnAccount` ikut membersihkan `community-images`.
- [x] `PostStore` versi Supabase (`community/storage/remote/`: `supabase-post-store`, `row-mapping`, `switching-post-store`) + unggah gambar WebP ke `community-images` di `usePostImage`.
- [x] Privasi lingkar, leaderboard, event, kurasi, dan moderasi di server (`createLocalListStore` dengan `RemoteListSync` di `remote-community-lists.ts`, plus sinkronisasi `event-store.ts`).
- [x] Notifikasi Community dari server (`useCommunityNotifications` tersambung ke store Supabase).
- [x] Uji browser nyata 3 akun (Chrome CDP terhadap Supabase cloud, 18 dari 18 lulus, nol error JS): buat lingkar privat, unggah gambar WebP ke `community-images`, terbit tulisan publik & grup privat, isolasi grup privat dari Akun B (Jelajahi & URL langsung), komentar/apresiasi/simpan/lapor Akun B, moderasi Admin (`/kelola/admin/moderasi` sembunyikan → tulisan hilang dari Akun B), `/notifikasi` Admin, dan bersih total. Temuan & perbaikan: `row-mapping.ts`, `remote-community-lists.ts`, dan `event-store.ts` sebelumnya memetakan pengguna saat ini ke `"me"` alih-alih `ME_ID` (`"rinjani-putri"`), sehingga keanggotaan grup tidak tersimpan/terbaca di `/tulis`; sudah diperbaiki.

### Fase 4, Projects dan Kelola
Keputusan user (26 November 2026): pembayaran QRIS sementara memakai gateway self-hosted **PaymentGT** (pola sama dengan `beyond-studio`: `PAYMENTGT_BASE_URL`, `PAYMENTGT_API_TOKEN`, `PAYMENTGT_WEBHOOK_SECRET`, webhook HMAC-SHA256 `X-PaymentGT-Signature` + polling cadangan); pembagian sub-langkah 4a → 4b → 4c → 4d disetujui.
- [x] **4a.** Migrasi `0007_projects_dan_kelola.sql`: proyek, pendaftaran, kiriman, tugas, tahap Solo, penilaian, penugasan peran, pembayaran, audit, bucket `project-posters` & `project-files`; tes RLS per peran (`projects.test.ts` 6 + `kelola.test.ts` 4; total `npm run test:rls` 9 berkas, 75 tes lulus, 26 November 2026)
- [x] **4b.** Penggantian store: `SubmissionStore` (`supabase-submission-store`), `AssignmentStore` (`supabase-assignment-store`), `SoloStore` (`supabase-solo-store`), `FileStore` (`project-posters` & `project-files` + bersih di `deleteOwnAccount`), serta sinkronisasi `registration-store`, `material-progress`, `mentor-task-store`, `stage-store`, dan store Kelola/Support (`remote-project-lists`, `remote-project-maps`, `remote-kelola-lists`, `remote-support-lists`) (26 November 2026)
- [x] **4c.** Pembayaran QRIS via PaymentGT (`src/lib/paymentgt.ts`, `POST/GET /api/payments/qris`, `POST /api/paymentgt/webhook` dengan HMAC-SHA256 & polling cadangan, `QrisChargeCard` di `PayWaiting`, `.env.example` & `env.server.ts`), pembacaan `staff_roles` & `account_suspensions` di `readSession` (`session.ts`), perluasan `scripts/seed-test-accounts.mjs` untuk peran `organizer`, `editor`, `mentor`, `juri`, dan tes unit PaymentGT/webhook/session (26 November 2026)
- [x] **4d.** Gate Fase 4 lulus (26 November 2026): `format:check`, `lint` (0 error, 1 warning lama), `typecheck`, `npm run build` (73 rute termasuk `/api/payments/qris` & `/api/paymentgt/webhook`, Partial Prerender), `npm run test:rls` (9 berkas, 75 tes), dan tes Projects/Kelola (104 berkas, 947 tes lulus). Uji Chrome CDP lintas peran terhadap Supabase cloud lulus **14/14** (26 November 2026): menemukan & memperbaiki constraint `project_submissions_status_check` (`0008_fix_submission_status_check.sql`, `'peninjauan'` alih-alih `'ditinjau'`) serta menyambungkan `jury_submissions` RPC di `SubmissionStore.listForJudge` / `useJudgeData`.

### Fase 5, penutup
- [x] Login Google (selesai di kode 26 November 2026: `continueWithGoogle` di `supabase-auth-gateway.ts` memakai `signInWithOAuth({ provider: "google" })`, `/auth/callback` memeriksa `onboarding=1` untuk mengarahkan pengguna baru ke `/mulai` dengan `lanjut` terjaga; tes unit 26 berkas 255 tes lulus)
- [ ] Email lewat Resend (env `.env.example` & panduan disiapkan; ditunda sampai domain dibeli)
- [x] Audit keamanan penuh & hardening (`0009_security_hardening.sql`, `0010_fix_rls_helpers.sql`, verifikasi harga QRIS di server, proteksi CSRF/SSRF/path-traversal/XSS/RLS, header `next.config.ts`)
- [x] Gate penuh lulus (26 November 2026): `format:check`, `lint` (0 error), `typecheck`, `npm test` (310 berkas, 2.406 tes), `npm run build` (73 rute), dan `npm run test:rls` (9 berkas, 77 tes)
- [x] Push `be/supabase` (sudah di remote, `19638eb`)
- [x] Merge `be/supabase` ke `main` (29 November 2026, fast-forward ke `9740409`)
- [ ] QRIS milik RanahMenulis menggantikan QR beyond-studio: keputusan user 27 November 2026 = tetap PaymentGT, **instans terpisah** di VPS yang sama dengan beyond-studio (`43.156.115.161`, Docker Compose + Caddy, kode di `/opt/qris-gateway-shopee`; sumber lokal `C:\Users\toxix\OneDrive\Documents\GitHub\beyond-studio\paymentgt`, remote `adityaimamz/qris-gateway-shopee`). Satu instans = satu `STATIC_QRIS` + satu sesi Shopee Merchant, jadi RanahMenulis butuh sesi login OTP sendiri. Rencana menunggu persetujuan. **Akses SSH (27 November 2026):** key lama `beyondStudio.pem` hilang (Lighthouse tidak bisa mengunduh ulang), key baru `C:\Users\toxix\.ssh\lighthouse_sg` (ed25519, `laptop-aditya`) ditambahkan user ke `authorized_keys` lewat OrcaTerm; login `ubuntu@43.156.115.161` berhasil. **Isi VPS (Tencent Lighthouse Ubuntu-dpn8, 2 vCPU, 2 GB, disk 26% terpakai):** `deploy-gateway-1` + `deploy-caddy-1` (beyond-studio, Shopee, `/opt/qris-gateway-shopee`, commit 4627dfe), `celestial-pay` (CelestialScrolls, GoPay, `/home/ubuntu/celestial-pay`, image `celestial-pay:827087e`, gateway saja di network `deploy_default`, `mem_limit 160m`, situs `pay.celestialscrolls.site` sebagai blok kedua di Caddyfile beyond-studio). Instans RanahMenulis meniru pola celestial-pay. **Progres 27 November 2026 (izin user):** payload QRIS didekode dari gambar client (acquirer Shopee, NMID cocok, statis, CRC benar); `/home/ubuntu/ranah-pay` dibuat (compose service/container `ranah-pay`, image `ranah-pay:4627dfe` = tag ulang `deploy-gateway:latest`, `.env` 600 berisi `DOMAIN`, `STATIC_QRIS`, token API dan webhook secret acak yang tidak pernah dicetak, Telegram kosong; `data/` milik 10001 izin 700; `scripts/restart.sh` dan `watchdog.sh`). Caddyfile beyond dicadangkan ke `Caddyfile.bak-20261127-ranah`, blok `ranah-pay.43-156-115-161.sslip.io` (tanpa DNS, keputusan user) ditambahkan, divalidasi, di-reload; sertifikat terbit, `pay.beyondstudio.site` dan `pay.celestialscrolls.site` tetap 200, domain baru 502 sampai container jalan (server keluar tanpa `session.json`). **Ganti cara login (permintaan user, login OTP lewat CLI dulu gagal untuk beyond):** sesi dibuat dari cookie browser seperti beyond. Yang benar-benar dipakai gateway hanya cookie `__shopee_partner_website_x_token_live` (JWT; milik beyond berlaku ±3 tahun, `exp` Juli 2029) + ID merchant dan toko; cookie domain akun hanya untuk `RefreshSession`, yang memang tidak jalan tanpa `switchCredential`, jadi restart 6 jam tidak memperpanjang apa pun. Alat `tokensession.exe` (sumber `scratchpad/qris/tokensession-main.go`, dibuild dari modul paymentgt) menyusun `session.json` dari nilai cookie itu: membaca ID merchant lewat GetUserInfo, profil, dan daftar toko, lalu mencetak nama dan ID saja. Belum diuji dengan token sungguhan. **Berikutnya:** client login di Chrome lalu mengirim nilai cookie itu; `tokensession.exe` membuat `session.json`; setelah itu unggah ke `data/` (10001, 600), `docker compose up -d`, unit `ranah-pay-restart` (6 jam) dan `ranah-pay-watchdog` (5 menit), uji `/health`, 401, tagihan Rp1.000 dan bayar sungguhan, isi env Vercel `be/supabase`. Batal: `docker compose down`, kembalikan Caddyfile cadangan lalu `caddy reload`.

### Pengaturan Auth hosted (dilakukan user di dasbor Supabase)

Authentication, URL Configuration:
- **Site URL:** `https://ranah-menulis.vercel.app` (alamat produksi).
- **Redirect URLs** (tambahkan semuanya; `/**` mengizinkan jalur apa pun di bawahnya): `https://ranah-menulis.vercel.app/**`, `http://localhost:3000/**`, `http://localhost:3001/**`, dan untuk preview Vercel pola `https://*.vercel.app/**` (bila ingin menguji dari preview).
- Tanpa daftar ini Supabase mengabaikan `redirectTo` dan tautan email berujung di Site URL.

Authentication, sign-in/providers, Email:
- **Confirm email:** tetap menyala.
- **Minimum password length:** 8. **Password requirements:** huruf dan angka (aplikasi memeriksa hal yang sama sebelum mengirim; aturan server hanya cadangan).

Opsional: Authentication, Email Templates, terjemahkan templat ke bahasa Indonesia (templat bawaan berbahasa Inggris dan polos). Jangan mengubah variabel `{{ .ConfirmationURL }}`.

## 4. Keputusan user

- 25 November 2026: branch baru `be/supabase` untuk semua backend, `main` dibiarkan dummy FE sampai backend matang; pakai project Supabase cloud (bukan Docker lokal); login email dan sandi dulu, Google menyusul; akun dummy disiapkan untuk pengujian (bukan impor data lokal); feedback front-end berjalan paralel (user meminta tester menguji lagi dan akan memberi tahu hasilnya); gate setiap fase = tes RLS dan tes terarah, `npm run check` dan `build` sekali di akhir fase.


## 5. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-be.md](arsip/log-be.md). **Tidak dimuat otomatis; baca hanya bila perlu**, dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
