# Audit Keamanan, Performa, dan Infrastruktur RanahMenulis

Mulai dan selesai: 3 Desember 2026. Status: **laporan lengkap (Fase 1–13)**. Tidak ada kode, data, atau konfigurasi yang diubah selama audit. **Pembaruan 3 Desember 2026:** RM-01, RM-02, RM-03, dan RM-06 diperbaiki lewat migrasi `0025_audit_fixes_rm01_rm03.sql` (diterapkan ke produksi atas persetujuan user, lihat bagian J); **Pembaruan 4 Desember 2026:** RM-08 diperbaiki lewat migrasi `0028_writing_groups_hide_secrets.sql` (lihat bagian J); sisanya belum.

> **Jangan commit berkas ini selama repositori GitHub masih publik** (lihat RM-11). Isinya peta celah yang belum ditambal.

## Ringkasan temuan

"Terkonfirmasi" = dibuktikan dengan uji dinamis atau query katalog produksi. "Potensial" = bukti dari isi policy/kode, belum dieksploitasi. "Belum terverifikasi" = butuh akses dashboard.

| ID | Judul | Severity | Status |
|---|---|---|---|
| RM-01 | Anggota bisa masuk ke Lingkar Menulis privat mana pun dengan mengubah `group_id` baris keanggotaannya sendiri | **HIGH** | **Diperbaiki (0025)** |
| RM-02 | Kiriman karya bisa dibuat tanpa pendaftaran/pembayaran; penulis bisa memalsukan `status_log` dan status kiriman | **HIGH** | **Diperbaiki (0025)** |
| RM-15 | Community memuat seluruh data ke peramban dengan batas global (200 postingan, **500 komentar untuk seluruh situs**); data hilang diam-diam saat tumbuh | **HIGH** (skalabilitas dan kebenaran data) | Terkonfirmasi (kode) |
| RM-03 | Penulis postingan bisa mengubah isi komentar orang lain | MEDIUM | **Diperbaiki (0025)** |
| RM-11 | Repositori GitHub publik; `docs/` memuat catatan internal (IP VPS pembayaran, arsitektur, nama client, arsip feedback) | MEDIUM | Terkonfirmasi |
| RM-12 | Environment Preview Vercel memakai database produksi, service role key, dan secret PaymentGT | MEDIUM | Terkonfirmasi |
| RM-13 | Hapus akun menghapus data bersama: keputusan moderasi Admin, lingkar milik semua anggota, proyek Organizer, catatan pembayaran | MEDIUM | Terkonfirmasi (katalog FK) |
| RM-14 | Kolom JSON tanpa batas ukuran (`versions`, `status_log`, `solo_progress.log/files`, `event_participants.entry`); tanpa batas jumlah dokumen | MEDIUM | Terkonfirmasi (katalog) |
| RM-16 | Produksi kemungkinan di compute terkecil/paket Free; backup, PITR, dan cadangan Storage belum terbukti | MEDIUM | Belum terverifikasi (indikasi kuat) |
| RM-04 | Peserta Solo bisa menulis `solo_progress` sendiri (memajukan tahap, menambah pratinjau) | MEDIUM | Potensial |
| RM-05 | Editor satu proyek bisa membaca berkas `project-files` penulis dari proyek lain | MEDIUM | Potensial |
| RM-06 | Pola: UPDATE oleh pemilik tidak mengunci kolom kunci (`slug`, `event_id`, `group_id`) | MEDIUM | **Diperbaiki (0025)** untuk keempat tabel |
| RM-07 | Semua pengguna masuk bisa membaca semua `event_participants` | LOW–MEDIUM | Potensial |
| RM-08 | `code` dan `invite_token` Lingkar privat terbaca tamu | LOW | **Diperbaiki (0028)** |
| RM-09 | Grant bawaan `anon`/`authenticated` penuh di 38 tabel; policy satu-satunya penjaga | LOW | Terkonfirmasi |
| RM-10 | `account_suspensions` terbaca semua Organizer | LOW | Potensial |
| RM-17 | Tes RLS dan akun uji berjalan di Auth produksi (±635 akun dibuat, 577 dihapus); tanpa staging | LOW | Terkonfirmasi |
| RM-18 | CSP tanpa `script-src`; cookie sesi Supabase bisa dibaca JS, jadi satu XSS berarti pengambilalihan akun | LOW (saat ini tidak ditemukan XSS) | Terkonfirmasi |
| RM-19 | URL gambar dari pengguna (`logo_url`, gambar postingan) tidak dibatasi ke Storage sendiri, bisa jadi piksel pelacak IP | LOW | Potensial |
| RM-20 | `folder_id` di `studio_save_document`, `studio_insert_copy`, `studio_update_meta` tidak dicek kepemilikannya | LOW | Potensial |
| RM-21 | Angka kata leaderboard dan statistik ditulis klien; mudah dicurangi | LOW | Potensial |
| RM-22 | Tidak ada rate limiting di level aplikasi (daftar tunggu, laporan, komentar, permintaan bergabung) | LOW | Potensial |
| RM-23 | Tanpa halaman Kebijakan Privasi, tanpa monitoring error/uptime | INFO / gap kepatuhan | Terkonfirmasi |
| RM-24 | Cloudflare (proxy) di depan Vercel; konfigurasi WAF belum diketahui | INFO | Terkonfirmasi (header) |
| RM-26 | "Hapus komentar" hanya menyembunyikan komentar dari tampilan penulisnya; baris tetap ada dan terbaca semua pembaca, padahal dialog menyebut komentar hilang | MEDIUM (privasi dan kejujuran UI) | Terkonfirmasi (uji Chrome) |
| RM-25 | Fungsi Vercel di `iad1` (AS) sementara database di Sydney dan pengguna di Indonesia | MEDIUM (performa) | Terkonfirmasi (header) |

Aturan audit: mulai baca-saja; tidak mengubah kode, data, atau migrasi produksi; tidak mencetak secret. Izin dari user (3 Desember 2026):

1. Query katalog **baca-saja** ke database produksi (`supabase db query --remote --read-only`), hanya metadata (policy, grant, status RLS, bucket), bukan data pengguna: **diizinkan**.
2. Pengujian dinamis memakai akun seed atau akun sementara di project yang sama (tidak ada staging), lalu dibersihkan: **diizinkan**.

---

## Fase 1: Pemetaan arsitektur

### 1.1 Gambaran arsitektur

RanahMenulis adalah satu aplikasi Next.js di Vercel. Temuan arsitektur terpenting: **sebagian besar data tidak lewat server Next.js.** Peramban berbicara langsung ke Supabase (PostgREST, RPC, Storage) dengan *publishable key* dan JWT pengguna. Karena itu **RLS dan fungsi `SECURITY DEFINER` adalah batas otorisasi utama**, bukan kode aplikasi.

```
Peramban ──(HTML/RSC)──► Vercel: Next.js 16 (proxy.ts menyegarkan sesi)
   │                          ├─ Server Components: readSession() → profiles, peran (RLS berlaku)
   │                          ├─ 3 Route Handler ─┬─ /auth/callback (PKCE)
   │                          │                   ├─ /api/payments/qris ──► service role + PaymentGT (VPS)
   │                          │                   └─ /api/paymentgt/webhook ◄── PaymentGT (HMAC)
   │                          └─ 3 Server Action  (hapus akun [service role], daftar tunggu [service role], locale)
   │
   └──(langsung, JWT pengguna)──► Supabase
                                   ├─ PostgREST: 46 tabel (semua ber-RLS di migrasi)
                                   ├─ RPC: ±60 fungsi (banyak SECURITY DEFINER)
                                   ├─ Storage: 5 bucket
                                   └─ Auth: email+sandi, Google OAuth
```

**Batas kepercayaan (trust boundary)**

1. Peramban → Supabase API: **batas utama**; semua pembatasan bergantung pada RLS dan fungsi definer.
2. Peramban → Next.js: hanya 3 route handler dan 3 server action yang berisi logika server.
3. Next.js → Supabase dengan service role (melewati RLS): `api/payments/qris`, `api/paymentgt/webhook`, `features/account/delete-account.ts`, `features/landing/waitlist/actions.ts`.
4. PaymentGT (VPS yang dikelola sendiri) → webhook.
5. Konten buatan pengguna yang dirender untuk pengguna lain: postingan, komentar, profil, berkas impor `.docx`/HTML.

### 1.2 Inventaris teknologi (versi dari `package-lock.json`)

| Komponen | Versi / temuan |
|---|---|
| Next.js | 16.4.6, App Router, `cacheComponents` dan `partialPrefetching` aktif, middleware bernama `src/proxy.ts` |
| React | 19.3.1 (Server dan Client Components) |
| Supabase | `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.119.0; tanpa ORM, tanpa koneksi Postgres langsung dari aplikasi |
| TypeScript | 5.9.3 |
| Pemroses dokumen | Tiptap 3.33, `mammoth` 1.13 (impor .docx), `jspdf` 4.2.1, `docx` 9.16; semuanya berjalan di klien |
| Pembayaran | PaymentGT self-hosted (VPS Tencent; lihat `docs/catatan-development-be.md`) |
| Email | Bawaan Supabase; `RESEND_*` ada di `.env.example` tetapi belum aktif |
| CI | GitHub Actions (`.github/workflows/ci.yml`): format, lint, typecheck, test, `npm audit --omit=dev --audit-level=high`, build. Tanpa SAST dan secret scanning |
| `vercel.json` | Tidak ada; region, timeout, dan memori mengikuti bawaan dashboard |
| Cron / background job | Tidak ada. Notifikasi dibuat trigger database; ekspor PDF/DOCX di klien |
| Header keamanan (`next.config.ts`) | HSTS, nosniff, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP. CSP hanya `frame-ancestors`, `base-uri`, `object-src`, `form-action`; **tanpa `script-src`** |

### 1.3 Inventaris endpoint

| Entry point | Jenis | Klien Supabase |
|---|---|---|
| `src/app/auth/callback/route.ts` | GET, tukar kode PKCE | sesi pengguna |
| `src/app/api/payments/qris/route.ts` | POST/GET, buat dan cek tagihan QRIS | **service role** + sesi |
| `src/app/api/paymentgt/webhook/route.ts` | POST, pelunasan | **service role** |
| `src/features/account/delete-account.ts` | Server Action | **service role** |
| `src/features/landing/waitlist/actions.ts` | Server Action | **service role** |
| `src/lib/i18n/actions.ts` | Server Action, set cookie locale | tanpa DB |
| `src/proxy.ts` | semua rute kecuali aset statis | publishable key, hanya penyegaran sesi |
| ±60 RPC Postgres dan 46 tabel lewat PostgREST | dipanggil langsung dari peramban | JWT pengguna |

Permukaan serangan terbesar ada di lapisan PostgREST/RPC, bukan di enam endpoint Next.js.

Modul klien yang mengakses Supabase langsung (`storage/remote/`): `features/studio/storage/remote/*`, `features/community/storage/remote/*`, `features/projects/storage/remote/*`, `features/projects/kelas/storage/remote/*`, `features/projects/solo/storage/remote/*`, ditambah store daftar Kelola dan Support.

### 1.4 Inventaris tabel (46 tabel, 24 migrasi `0001`–`0024`)

Setiap tabel memiliki `enable row level security` dan setidaknya satu policy **di berkas migrasi**. Dikelompokkan menurut sensitivitas:

- **Karya privat (paling sensitif):** `studio_documents`, `studio_versions`, `studio_folders`, `studio_daily_log`
- **Identitas dan akses:** `profiles` (+ view `public_profiles`), `platform_roles`, `staff_roles`, `staff_assignments`, `account_suspensions`, `audit_log`
- **Community:** `community_posts`, `community_comments`, `community_marks`, `community_reports`, `moderation_decisions`, `editor_picks`, `follow_requests`, `user_notifications`
- **Lingkar Menulis:** `writing_groups`, `group_members`, `group_invites`, `group_join_requests`, `group_board_words`, `group_hidden_posts`
- **Projects, pembayaran, penilaian:** `projects`, `project_registrations`, `project_submissions`, `payment_events`, `registration_cancellations`, `class_assignments`, `class_material_progress`, `class_testimonials`, `testimonial_decisions`, `mentor_tasks`, `solo_progress`, `jury_scores`, `judging_log`, `contest_results`, `contest_stages`, `featured_projects`
- **Lainnya:** `writing_events`, `event_participants`, `bug_reports`, `bug_report_log`, `platform_settings`, `waitlist_signups`

### 1.5 Inventaris bucket Storage

| Bucket | Publik | Batas | Isi |
|---|---|---|---|
| `avatars` | ya | 256 KB, gambar | foto profil |
| `community-images` | ya | 2 MB, gambar | gambar postingan |
| `project-posters` | ya | 2 MB, gambar | poster proyek |
| `studio-covers` | **tidak** | 2 MB, gambar | sampul buku |
| `project-files` | **tidak** | 10 MB | naskah Solo dan pratinjau |

Kode tidak memakai `createSignedUrl`; berkas privat diunduh lewat API Storage dengan JWT pengguna. Akses ditentukan policy `storage.objects`.

### 1.6 Alur autentikasi

1. Masuk/daftar lewat `supabase.auth` dari peramban (email+sandi atau Google OAuth). `/auth/callback` menukar kode PKCE dan memasang cookie `sb-*`.
2. `src/proxy.ts` memverifikasi JWT secara lokal (`getClaims`) dan hanya memanggil `getUser()` ke server Auth bila token hilang atau tinggal kurang dari 5 menit. Prefetch dan pengunjung tanpa cookie `sb-*` dilewati.
3. Layout root (`AuthRoot`, `readSession` di `features/account/session.ts`) membaca profil dan peran dengan sesi pengguna. Peran Kelola di UI hanya untuk tampilan; penegakannya di RLS.

### 1.7 Alur deploy

Push ke `main` → Vercel build produksi (integrasi Git). CI berjalan paralel di GitHub, bukan gerbang wajib sebelum deploy kecuali branch protection mengaturnya (belum diverifikasi). Migrasi diterapkan **manual** ke project produksi lewat `supabase db push --remote`. **Tidak ada staging**: project Supabase `hejuhznagqeayrmautqh` dipakai produksi sekaligus tes RLS, dan tes RLS membuat akun `rls-test-*` di database produksi.

### 1.8 Yang belum bisa diverifikasi pada Fase 1

| Komponen | Kenapa | Yang dibutuhkan |
|---|---|---|
| Status RLS, policy, grant, dan fungsi di **database sungguhan** | Fase 1 hanya membaca migrasi | Query katalog baca-saja (diizinkan, dikerjakan di Fase 3) |
| Pengaturan Auth (rate limit, MFA, proteksi sandi bocor, masa sesi, Redirect URLs) | Hanya di dashboard | Akses dashboard Supabase atau tangkapan layar |
| Backup, PITR, paket Supabase, retensi | Hanya di dashboard | Sama |
| Region fungsi Vercel, WAF/Firewall, Deployment Protection, env Preview vs Production | Tidak ada `vercel.json` | `vercel` CLI (hanya nama variabel) atau dashboard |
| Branch protection GitHub, Dependabot alerts | Di luar repo | `gh api` baca-saja |
| CDN/WAF di depan domain, DNS `ranahmenulis.com` | Butuh pengecekan pasif ke produksi | Izin pengecekan header dan DNS |
| VPS PaymentGT | Di luar cakupan repo | Keputusan user |

### 1.9 Pemeriksaan yang sudah bersih

- Berkas `client_secret_*.json` (OAuth Google) di root repo **di-ignore (`.gitignore` baris 35) dan tidak pernah ada di riwayat git** (`git log --all` kosong). Isinya tidak dibuka.
- `.env*` di-ignore; yang dilacak hanya `.env.example`.
- Service role hanya dipakai di modul `server-only` (`src/lib/supabase/admin.ts`); secret tidak memakai prefiks `NEXT_PUBLIC_`.

### 1.10 Titik periksa untuk Fase 2 dan 3 (belum menjadi temuan)

- CSP tanpa `script-src`, bersama tiga pemakaian `dangerouslySetInnerHTML` (`src/app/layout.tsx`, `src/app/page.tsx`, `src/features/studio/components/preview/flow-content.tsx`).
- `isSameOriginPost` di `api/payments/qris/route.ts` menerima request tanpa header `Origin`.
- Belum terlihat rate limiting di level aplikasi.
- Isi naskah privat dibaca dan ditulis langsung lewat PostgREST/RPC, jadi policy `studio_*` dan ±60 fungsi definer adalah prioritas pertama.
- Tidak ada staging terpisah; tes RLS berjalan terhadap database produksi.

---

## Fase 3 (sebagian): Verifikasi database produksi dan RLS

Dikerjakan 3 Desember 2026. Sumber: query katalog baca-saja ke project `hejuhznagqeayrmautqh` (`pg_class`, `pg_policies`, `pg_trigger`, `pg_proc`, `information_schema`), lalu uji dinamis dengan dua akun sementara (`rls-test-audit-*`) yang dihapus di akhir. Pembersihan diverifikasi: 0 profil dan 0 lingkar uji tersisa.

### 3.1 Database sesuai migrasi

- **RLS aktif di 46 dari 46 tabel** produksi; 136 policy di `public` dan `storage`. `waitlist_signups` tanpa policy dan tanpa grant (hanya service role, sesuai desain).
- View `public_profiles`: `anon` hanya SELECT, tidak bisa menulis (sesuai `0018`).
- Tabel Studio (`studio_documents`, `studio_versions`, `studio_folders`, `studio_daily_log`), `audit_log`, dan `platform_roles` **tanpa grant ke `anon`**. Policy Studio hanya mengizinkan pemilik (`auth.uid() = owner_id`); penulisan dokumen lewat fungsi definer.
- Fungsi pembantu RLS (`is_group_member`, `is_group_admin`, `can_manage_project`, `is_assigned_staff`, `is_paid_registration`) adalah `SECURITY DEFINER` dengan `search_path = ''`, dan parameter pengguna lain hanya berlaku untuk Administrator. **Tidak ada fungsi definer tanpa `search_path` tetap.**
- Trigger produksi hanya `touch_updated_at`, notifikasi, dan dua guard `writing_groups`. **Tidak ada trigger yang menjaga transisi status atau kolom kunci**, jadi semua penjagaan ada di policy.
- Tidak ada grant per kolom: UPDATE yang lolos policy boleh mengubah **semua kolom** baris itu. Ini akar RM-01, RM-02, dan RM-06.
- Storage: bucket privat `studio-covers` hanya untuk pemilik folder; penulisan di empat bucket lain dibatasi ke folder `auth.uid()`; poster hanya untuk Organizer/Administrator.

### 3.2 Matriks tabel berisiko

| Tabel | RLS | Policy | Risiko |
|---|---|---|---|
| `group_members` | ya | 4 | **RM-01**: UPDATE oleh pemilik baris tidak mengunci `group_id` |
| `project_submissions` | ya | 3 | **RM-02**: INSERT tanpa cek pendaftaran; UPDATE oleh penulis bebas mengubah `status_log`, `versions`, `slug` |
| `community_comments` | ya | 3 | **RM-03**: UPDATE oleh penulis postingan tidak dibatasi ke `hidden_by_author` |
| `solo_progress` | ya | 3 | RM-04: penulis boleh INSERT/UPDATE `log` dan `files` |
| `class_assignments` | ya | 3 | RM-06: penulis bisa memindah `slug`; INSERT tanpa cek pendaftaran kelas |
| `event_participants` | ya | 4 | RM-06 (`event_id` bisa diganti), RM-07 (SELECT `true` untuk pengguna masuk), INSERT tanpa cek kapasitas atau jadwal |
| `project_registrations` | ya | 4 | Baik: penulis tidak bisa menandai lunas; `is_paid_registration` menolak paket tak dikenal di Solo |
| `writing_groups` | ya | 4 | RM-08 |
| `account_suspensions` | ya | 1 | RM-10 |
| `storage.objects` (`project-files`) | ya | 4 | RM-05 |

### 3.3 Temuan rinci

#### RM-01: Masuk ke Lingkar Menulis privat lewat UPDATE `group_id`
- **Severity:** HIGH. **Confidence:** terkonfirmasi.
- **Komponen:** tabel `public.group_members`, policy `group_members_update` (versi terakhir dari `0012_fix_group_members_update_rls.sql`).
- **Bukti:** `USING (user_id = auth.uid() OR is_group_admin(group_id) OR is_admin())` dan `CHECK (is_admin() OR (user_id = auth.uid() AND is_admin = is_group_admin(group_id)) OR ...)`. Tidak ada yang melarang `group_id` berubah. Uji dinamis: akun B bergabung ke lingkar publik, lalu `update group_members set group_id = <lingkar privat A>` mengembalikan 1 baris. B tercatat sebagai anggota lingkar privat dan **bisa membaca postingan khusus lingkar milik A**.
- **Dampak:** privasi Lingkar Menulis privat runtuh. Siapa pun yang tahu id lingkar (id lingkar Private-Discoverable terlihat di Jelajahi) bisa masuk tanpa persetujuan admin dan membaca tulisan khusus anggota, leaderboard, dan daftar anggota. Untuk lingkar Unlisted mekanismenya sama, tetapi id-nya tidak terlihat oleh bukan anggota; belum diuji karena hanya Admin RM yang bisa membuatnya.
- **Perbaikan:** larang perubahan `group_id`, `user_id`, `membership_id` lewat trigger `BEFORE UPDATE` yang menolak bila kolom itu berbeda dari baris lama. Alternatif: cabut UPDATE tingkat tabel dan beri grant per kolom (`is_admin`, `board`, `board_since`, `linked_work_*`). Tambahkan tes RLS untuk kasus ini.
- **Verifikasi:** ulangi uji: UPDATE harus gagal atau 0 baris, dan B tidak bisa membaca postingan lingkar.

#### RM-02: Kiriman tanpa pendaftaran dan `status_log` yang bisa dipalsukan
- **Severity:** HIGH (integritas program berbayar dan keputusan Editor). **Confidence:** terkonfirmasi.
- **Komponen:** `public.project_submissions`, policy `project_submissions_insert` dan `project_submissions_update` (`0007`, `0009`, `0010`).
- **Bukti:** INSERT hanya memeriksa `author_id = auth.uid()`, akun tidak ditangguhkan, dan `status = 'terkirim'`; **tidak ada `is_registered_participant(slug)` atau cek tenggat**. UPDATE oleh penulis hanya memeriksa status baru `revisi-terkirim` atau `ditarik`, tidak status lama. Uji dinamis: B membuat kiriman ke slug yang tidak ia daftari, lalu menulis entri palsu `{status: "diterima", by: "editor"}` ke `status_log`. Keduanya berhasil.
- **Dampak:** program berbayar (Antologi, Lomba, Solo) bisa menerima kiriman tanpa bayar dan tanpa terdaftar, lalu masuk antrean Editor dan Juri; batas karya dan tenggat terlewati. Penulis juga bisa menghidupkan kembali kiriman Ditolak menjadi "Revisi Terkirim", atau menulis riwayat keputusan palsu yang tampil di layar status dan notifikasi (notifikasi diturunkan dari `status_log`).
- **Perbaikan:** pindahkan kirim, revisi, dan tarik ke fungsi `SECURITY DEFINER` yang memeriksa pendaftaran `terdaftar`, tenggat, batas karya, transisi dari status lama, dan hanya menambahkan entri log baru; lalu cabut INSERT/UPDATE langsung untuk penulis. Minimal: tambahkan `is_registered_participant(slug)` ke INSERT dan trigger yang menolak perubahan `slug`, `author_id`, dan entri log lama.
- **Verifikasi:** tes RLS: INSERT ke proyek tanpa pendaftaran ditolak; UPDATE dari `ditolak` atau `diterima` ditolak; mengubah entri log lama ditolak.

#### RM-03: Penulis postingan bisa mengubah isi komentar orang lain
- **Severity:** MEDIUM. **Confidence:** terkonfirmasi.
- **Komponen:** `public.community_comments`, policy `community_comments_update`.
- **Bukti:** penulis postingan lolos lewat cabang `EXISTS (... p.author_id = auth.uid())` di USING dan CHECK tanpa batasan kolom. Uji dinamis: A mengubah `text` komentar B menjadi "diubah oleh A"; 1 baris berubah.
- **Dampak:** pemalsuan ucapan orang lain atas nama mereka (impersonasi, fitnah) tanpa sepengetahuan pemilik komentar.
- **Perbaikan:** penulis postingan hanya boleh mengubah `hidden_by_author`. Pakai trigger yang menolak perubahan kolom lain bila `auth.uid()` bukan `old.author_id`, atau fungsi definer `hide_comment(id)`.

#### RM-04: `solo_progress` bisa ditulis penulis (potensial)
- **Bukti:** `solo_progress_insert/update` mengizinkan penulis kiriman menulis seluruh `log` dan `files`, padahal layar menganggap entri log sebagai langkah tim.
- **Dampak:** penulis bisa memajukan tahap penerbitan sendiri atau menambahkan pratinjau palsu, sehingga tim bisa tertipu bahwa tahap sudah disetujui. Ini soal integritas, bukan kebocoran.
- **Perbaikan:** fungsi definer untuk aksi penulis (setujui final, minta perubahan) yang hanya menambah satu entri yang sah; tulis langsung hanya untuk `can_manage_project`.

#### RM-05: `project-files` lintas proyek (potensial)
- **Bukti:** `project_files_read` mengizinkan pembacaan folder penulis X bila X punya **satu** kiriman di proyek yang dikelola pembaca atau ditugaskan kepadanya. Folder = id penulis, bukan id proyek.
- **Dampak:** Editor atau Organizer proyek P1 bisa membaca naskah X yang dikirim ke proyek P2, bila mengetahui nama berkasnya. Nama berkas memakai UUID acak, jadi dampaknya terbatas.
- **Perbaikan:** path `<author>/<slug>/<file>` dan cek `slug` di policy, atau cocokkan path dengan `versions[].file` kiriman di proyek pembaca.

#### RM-06: Kolom kunci tidak dikunci pada UPDATE oleh pemilik (pola)
Pola yang sama juga ada di `event_participants` (`event_id`), `class_assignments` (`slug`), dan `project_submissions` (`slug`). Akarnya sama dengan RM-01: policy menilai baris baru tanpa membandingkannya dengan baris lama, dan tidak ada grant per kolom. Rekomendasi umum: trigger `BEFORE UPDATE` per tabel yang membuat kolom identitas tidak bisa diubah, ditambah tes RLS.

#### RM-07: `event_participants` terbaca semua pengguna masuk
`event_participants_select` = `true`. Grant `anon` sudah dicabut, jadi tamu ditolak (terverifikasi). Keputusan client: nama peserta hanya untuk anggota lingkar yang sama, sedangkan publik hanya jumlah. Policy ini memberi `user_id` dan `entry` semua peserta ke semua akun. **Perbaikan:** batasi ke pemilik baris, pemilik event, Administrator, dan sesama anggota lingkar; jumlah peserta lewat fungsi agregat.

#### RM-08: Kode dan token undangan Lingkar privat terbaca tamu
**Status: diperbaiki (4 Desember 2026, migrasi `0028`, commit `6599a36`).** Teks di bawah adalah temuan aslinya.
Terkonfirmasi. Dampaknya kecil karena untuk lingkar privat, token dan kode hanya membuat **permintaan** bergabung (dicek di `join_group_by_invite_token`), dan lingkar Unlisted tidak terlihat oleh bukan anggota. **Perbaikan:** cabut SELECT kolom `code` dan `invite_token` untuk `anon`/`authenticated`, lalu ambil lewat fungsi yang memeriksa `is_group_admin`.

#### RM-09: Grant bawaan masih penuh
38 tabel masih memberi `anon` SELECT/INSERT (dan `authenticated` UPDATE/DELETE) lewat grant bawaan Supabase. Selama policy benar, ini tidak bocor, tetapi satu policy yang longgar langsung terbuka ke tamu. **Rekomendasi:** cabut grant `anon` di tabel yang tidak dibaca tamu (mis. `bug_reports`, `payment_events`, `jury_scores`, `mentor_tasks`).

#### RM-10: `account_suspensions` terbaca semua Organizer
Organizer bisa membaca semua penangguhan akun, termasuk akun yang bukan peserta proyeknya. **Perbaikan:** batasi ke Administrator dan pemilik baris, atau ke peserta proyek milik Organizer itu.

### 3.4 Fungsi `SECURITY DEFINER` (57 fungsi, semua dibaca)

- Semua memakai `SET search_path = ''`. Fungsi tulis memeriksa `auth.uid()` dan menolak tamu. Fungsi peran (`grant_*`, `revoke_*`, `suspend_account`, `restore_account`) memeriksa Administrator/Super Admin, menjaga Super Admin terakhir, dan menulis `audit_log`.
- `studio_*` memeriksa `owner_id = auth.uid()` sebelum membaca atau menulis dokumen; `studio_put_version` dan `studio_prune_versions` tidak bisa dipanggil langsung (tanpa EXECUTE). `studio_save_document` membatasi tanggal log ±2 hari dan kata 0–10 juta.
- `join_group_by_code` / `join_group_by_invite_token` langsung memasukkan anggota ke lingkar Unlisted dan Publik, dan membuat permintaan untuk lingkar Privat. Kode dibuat dengan 12 karakter heksadesimal acak (48 bit) di `group-actions.ts`, jadi tidak realistis ditebak; token minimal 12 karakter.
- `community_follow_list` hanya untuk pemilik sendiri (`0022`). `community_follow_counts` dan `community_post_counts` terbuka untuk siapa saja; isinya hanya angka (wajar).
- Celah kecil: RM-20 (`folder_id` tanpa cek kepemilikan). Dampaknya hanya dokumen penyerang tercatat di folder milik orang lain; isi tidak terlihat oleh korban.

### 3.5 Uji dinamis Studio lintas akun (terkonfirmasi aman)

Dengan dua akun sementara (dibersihkan, 0 tersisa): B membaca dokumen dan versi A → 0 baris; B menimpa lewat `studio_save_document` → `42501`; `studio_update_meta` → `null`; `studio_add_version` → `42501`; `studio_duplicate_active` → `null`; tamu → `permission denied`. Dokumen A tetap versi 1. **Isolasi naskah privat terbukti.**

### 3.6 Integritas data

- Batas ukuran ada untuk dokumen Studio (2 MB per isi, 2 KB layout), postingan (512 KB), komentar (2.000 karakter), profil (`prefs` 8 KB). **Tidak ada** untuk `project_submissions.versions/status_log`, `solo_progress.log/files`, `class_assignments.versions`, `event_participants.entry`, `user_notifications` (RM-14).
- Tidak ada trigger penjaga transisi status. Transisi kiriman, tugas, dan tahap Solo hanya dijaga kode klien (RM-02, RM-04).
- 41 kolom foreign key tanpa indeks (mis. `community_comments.author_id`, `community_posts.group_id`, `group_members.user_id`, `user_notifications.post_id`). Belum berdampak pada data sekecil ini, tetapi memperlambat hapus akun (cascade ke 50 tabel) dan penyaringan saat data tumbuh.
- Cascade hapus akun: lihat RM-13.

---

## Fase 2: Keamanan aplikasi (kode)

### 2.1 Matriks endpoint server

| Endpoint | Autentikasi | Otorisasi | Validasi input | Hasil |
|---|---|---|---|---|
| `POST /api/payments/qris` | `getClaims()` | baris `project_registrations` milik `sub` | slug string; nominal dihitung server dari `projects` (bukan dari klien); `Content-Type: application/json` wajib | Baik. Request tanpa `Origin` diterima, tetapi JSON lintas situs butuh preflight CORS, jadi CSRF praktis tertutup |
| `GET /api/payments/qris` | `getClaims()` | baris milik `sub` | slug | Baik. Menandai lunas hanya bila PaymentGT berkata `paid` untuk `paymentgt_id` yang ditulis server |
| `POST /api/paymentgt/webhook` | HMAC-SHA256 + stempel waktu (toleransi `WEBHOOK_MAX_AGE_SECONDS`) dengan `timingSafeEqual` | `payment_id` dan nominal unik harus cocok dengan baris | batas body 64 KB, JSON | Baik. Event dicatat ke `payment_events`; pembaruan idempoten (`eq status menunggu`) |
| `GET /auth/callback` | PKCE atau `token_hash` | — | `next`/`fail` lewat `internalPath` (menolak `//`, `\`, karakter kontrol) | Baik, tidak ada open redirect |
| Server Action `deleteOwnAccount` | `getClaims()` | hanya akun sendiri (tanpa argumen) | — | Baik; lihat RM-13 untuk efek cascade |
| Server Action `joinWaitlist` | publik | — | panjang, pola email, allowlist negara/minat, honeypot | Baik; tanpa rate limit dan membedakan email terdaftar (RM-22) |
| Server Action `setLocale` | publik | — | allowlist | Baik |
| ±50 RPC dan 46 tabel via PostgREST | JWT | RLS dan fungsi definer | constraint DB (sebagian) | Lihat Fase 3 |

### 2.2 Temuan per kategori

- **Broken access control / IDOR:** temuan utama ada di lapisan database (RM-01 sampai RM-07). Naskah Studio aman (3.5).
- **SQL injection:** tidak ada SQL mentah di aplikasi; semua lewat PostgREST/RPC berparameter. Fungsi definer tidak memakai `EXECUTE` dinamis. Tidak ditemukan.
- **XSS:** tiga `dangerouslySetInnerHTML`: dua skrip statis (`layout.tsx`, `page.tsx`), satu HTML naskah milik sendiri dari `editor.getHTML()` yang disanitasi (`flow-content.tsx`; sanitizer berbasis regex, tetapi sumbernya sudah di-escape Tiptap dan hanya pemilik yang melihat). Postingan dan komentar dirender sebagai teks React. URL tautan komunitas dibatasi `https:`. **Tidak ditemukan XSS tersimpan.** Dampak bila suatu saat ada XSS tinggi, lihat RM-18.
- **Autentikasi dan sesi:** Supabase Auth dengan PKCE; server memakai `getClaims()` (verifikasi JWT) lalu membaca peran dengan sesi pengguna; penangguhan menonaktifkan peran di `is_admin()` dan `has_staff_role()`. Cookie `sb-*` diatur `@supabase/ssr` (bukan HttpOnly, karena klien membacanya; Secure dan SameSite=Lax mengikuti bawaan). Pengaturan rate limit Auth, MFA, proteksi sandi bocor, dan masa sesi **belum terverifikasi** (dashboard).
- **CSRF:** Server Action dilindungi pemeriksaan origin bawaan Next.js; route QRIS mewajibkan JSON. Penulisan data lain lewat PostgREST dengan header `Authorization`, bukan cookie, jadi tidak terkena CSRF.
- **SSRF:** satu-satunya fetch server ke luar adalah PaymentGT (URL dari env, catatan BE menyebut pengaman IP dan `redirect: "error"`).
- **Upload:** tipe asli diperiksa dari byte awal (`lib/files/sniff.ts`), gambar dikompres ulang ke WebP di klien, bucket membatasi MIME dan ukuran (256 KB–10 MB), path per folder `auth.uid()`. Pemeriksaan tipe di klien bisa dilewati lewat API Storage langsung, tetapi batas MIME bucket tetap berlaku (`image/*` saja untuk bucket publik; SVG tidak diizinkan). Impor `.docx`/HTML diproses di klien dan dikonversi ke JSON Tiptap.
- **Misconfiguration:** header keamanan baik (HSTS, XFO, nosniff, Referrer-Policy, Permissions-Policy, COOP). Source map tidak tersaji (403 di produksi). `/sistem-desain` 404 di produksi. CSP minimal (RM-18).

---

## Fase 4: Storage

| Bucket | Publik | Baca | Tulis/ubah/hapus | Catatan |
|---|---|---|---|---|
| `avatars` | ya | semua | folder sendiri | sesuai fungsi |
| `community-images` | ya | semua | folder sendiri | gambar postingan grup tetap publik bila URL-nya bocor (path UUID acak) |
| `project-posters` | ya | semua | Organizer/Administrator, folder sendiri | sesuai fungsi |
| `studio-covers` | tidak | pemilik folder | pemilik folder | baik |
| `project-files` | tidak | pemilik, Administrator, Organizer/Editor proyek | pemilik folder | RM-05 |

- Tanpa signed URL; berkas privat diunduh dengan JWT (tidak ada URL berumur panjang yang bisa bocor).
- Semua objek tersimpan satu tingkat (`<uid>/<file>`), jadi `deleteOwnAccount` membersihkan semuanya (terverifikasi: 0 objek bersarang).
- Berkas gambar postingan yang postingannya dihapus tidak ikut dihapus (sisa berkas yatim; kecil).
- **Backup database Supabase tidak mencakup objek Storage.** Belum ada cadangan terpisah untuk berkas (RM-16).

---

## Fase 5: Next.js

- Next.js 16.4.6, App Router, `cacheComponents`. **Tidak ada `"use cache"`, `unstable_cache`, atau `revalidate`** di kode, jadi tidak ada risiko data pribadi tersimpan di cache bersama. `readSession` memakai `React.cache` per request dan `connection()`.
- Landing tersaji dari cache Vercel (`x-vercel-cache: HIT`); isinya publik, dan bagian bergantung sesi berjalan di klien. Aman.
- Data pribadi tidak dirender di server selain profil sendiri, jadi kebocoran lewat RSC payload kecil kemungkinannya.
- `proxy.ts` hanya menyegarkan sesi; tidak dipakai untuk otorisasi (benar).
- Secret: hanya `SUPABASE_SECRET_KEY` dan `PAYMENTGT_*` di server; modul `server-only`; tidak ada prefiks `NEXT_PUBLIC_` untuk secret. Riwayat git dipindai untuk pola kunci Supabase, JWT, Google OAuth, Resend, AWS, private key: **0 hasil**.

---

## Fase 6: Vercel dan perimeter

- Env (nama saja, lewat `vercel env ls`): `SUPABASE_SECRET_KEY`, `PAYMENTGT_API_TOKEN`, `PAYMENTGT_WEBHOOK_SECRET`, `NEXT_PUBLIC_SUPABASE_*`, `PAYMENTGT_BASE_URL` berlaku untuk **Production dan Preview** (RM-12). `AUTH_TEST_EMAIL` ada di Production dan Preview padahal hanya untuk skrip lokal.
- DNS `www.ranahmenulis.com` ke Cloudflare (proxy aktif, `server: cloudflare`, `cf-cache-status: DYNAMIC`), lalu ke edge Vercel `sin1` (Singapura). Apex dialihkan 308 ke `www`.
- **Region fungsi Vercel = `iad1` (Washington, AS)**, terbukti dari `x-vercel-id: sin1::iad1::…` pada route dinamis `/auth/callback`. Supabase ada di `ap-southeast-2` (Sydney, menurut catatan BE). Setiap render halaman yang membaca sesi berjalan Indonesia → Singapura → AS → Sydney → AS → Indonesia. `readSession` menjalankan 4 query paralel, jadi menambah ±1 round trip AS–Sydney (±200 ms) per halaman, ditambah perjalanan pengguna ke AS (RM-25).
- Belum terverifikasi (butuh dashboard): Deployment Protection untuk Preview, Vercel Firewall/WAF, aturan Cloudflare (WAF, rate limit, bot), timeout dan memori fungsi.

---

## Fase 7: Skalabilitas dan performa

Kondisi sekarang: database 17 MB, 58 profil, 63 dokumen, 33 postingan; query rata-rata < 15 ms (`pg_stat_statements`); compute `max_connections = 60`. **Tidak ada load test yang dijalankan** (dilarang ke produksi; tidak ada staging).

| Area | Risiko | Titik patah |
|---|---|---|
| Community (RM-15) | Satu request memuat 200 postingan beserta `blocks` (≤512 KB per postingan), **500 komentar untuk seluruh situs**, semua lingkar, anggota, undangan, permintaan, kata leaderboard, keputusan moderasi, dan laporan; penyaringan di JavaScript | Komentar ke-501 dan postingan ke-201 tidak terlihat (diam-diam). Batas PostgREST 1.000 baris membuat tabel lain terpotong. Ukuran unduhan per halaman tumbuh linear dengan jumlah pengguna |
| Studio autosave | Debounce 800 ms; tiap simpan mengirim **seluruh isi dokumen** (hingga 2 MB) + 3 pembacaan kecil + RPC | Novel panjang (±100 ribu kata ≈ 0,7 MB JSON) mengirim ratusan KB tiap jeda mengetik; boros egress dan waktu tulis |
| Riwayat versi | Hingga 100 versi × 2 MB per dokumen, tanpa batas jumlah dokumen (RM-14) | Penyimpanan dan biaya |
| Koneksi DB | Klien memakai REST, bukan koneksi langsung, jadi pooling bukan masalah | — |
| Background job | Tidak ada; notifikasi lewat trigger, ekspor di klien | Email dan notifikasi massal kelak butuh antrean |
| Indeks | 41 FK tanpa indeks (3.6) | Mulai terasa di ribuan baris |

---

## Fase 8: Backup dan pemulihan bencana

- `max_connections = 60` dan catatan BE ("project yang di-pause berstatus INACTIVE... paket gratis mem-pause project yang lama tidak aktif") menunjukkan produksi **kemungkinan masih di paket Free / compute Nano**. Di paket itu, backup harian terkelola dan PITR tidak tersedia atau sangat terbatas, dan project bisa di-pause otomatis. **Belum terverifikasi; periksa di dashboard Billing dan Database → Backups.**
- Objek Storage tidak tercakup backup database.
- Migrasi dijalankan manual ke produksi tanpa staging dan tanpa uji pemulihan.
- Tidak ada prosedur restore, RPO, RTO, atau runbook insiden tertulis.

---

## Fase 9: Monitoring

Tidak ada Sentry, Vercel Analytics/Speed Insights, OpenTelemetry, atau logger terstruktur di `package.json`; tidak ada uptime monitor yang tercatat. Kegagalan autosave hanya terlihat di layar pengguna. Satu-satunya log audit adalah `audit_log` (aksi Admin). Supabase menyediakan log dan metrik bawaan di dashboard (belum diperiksa).

---

## Fase 10: CI/CD dan dependensi

- CI: format, lint, typecheck, tes, `npm audit --omit=dev --audit-level=high`, build. `npm audit --omit=dev` lokal: **0 kerentanan**. Dependabot mingguan (npm dan Actions), `min-release-age=7`.
- Tidak ada SAST (CodeQL/Semgrep), secret scanning (Gitleaks), atau tes RLS di CI. Tes RLS berjalan manual terhadap produksi (RM-17).
- Deploy Vercel tidak menunggu CI. Branch protection belum terverifikasi (`gh` tidak terpasang).
- Migrasi tidak divalidasi otomatis sebelum diterapkan.

---

## Fase 11: Privasi dan UU PDP (No. 27/2022)

Ini identifikasi gap teknis, bukan pendapat hukum.

- **Tidak ada halaman Kebijakan Privasi**, padahal kotak persetujuan di formulir menyebut "kebijakan privasi RanahMenulis". Syarat dan Ketentuan masih placeholder.
- Data pribadi yang diproses: email, nama, username, foto, bio, zona waktu, negara, naskah (bisa sangat pribadi), aktivitas menulis per jam, data pembayaran (nominal, status), laporan masalah (alamat halaman, peramban), IP (log Supabase dan Vercel).
- Prosesor pihak ketiga: Supabase (Sydney), Vercel (Singapura), Cloudflare, PaymentGT (VPS sendiri dengan sesi merchant Shopee), Google (OAuth). Data disimpan di luar Indonesia; perlu disebut di kebijakan privasi.
- Hapus akun: segera dan menyeluruh (baik untuk hak hapus), tetapi menghapus catatan pembayaran yang mungkin wajib disimpan, dan data milik orang lain (RM-13). Belum ada ekspor data pengguna (hak akses/portabilitas) selain ekspor naskah per dokumen.
- Tidak ada prosedur respons insiden dan notifikasi kebocoran (UU PDP: pemberitahuan tertulis paling lambat 3×24 jam).
- Repositori publik memuat nama client dan arsip feedback (RM-11).

---

## Fase 13: Laporan

### A. Ringkasan eksekutif

Fondasi keamanannya lebih baik daripada rata-rata aplikasi tahap ini. RLS aktif di semua tabel, naskah privat Studio terbukti terisolasi antarakun, fungsi database ditulis dengan pola aman, pembayaran QRIS menghitung harga di server dan memverifikasi webhook, tidak ada secret di riwayat git, dan dependensi produksi bersih.

Risiko terbesar ada di **aturan tulis database untuk fitur kolaboratif**. Karena peramban menulis langsung ke database, setiap aturan yang hanya memeriksa "baris milik saya" tanpa membatasi kolom yang diubah menjadi celah. Dua di antaranya sudah terbukti berdampak tinggi: masuk ke Lingkar privat tanpa izin (RM-01), serta kirim karya tanpa bayar dan pemalsuan status (RM-02).

Kesiapan tumbuh: **belum siap untuk promosi besar.**
- Community akan kehilangan data secara diam-diam setelah ±500 komentar (RM-15).
- Produksi kemungkinan di paket Free tanpa backup yang terbukti (RM-16).
- Tidak ada monitoring.
- Tidak ada staging, jadi perbaikan database langsung diuji di produksi.

### B. Arsitektur

Lihat Fase 1 (peta, batas kepercayaan, inventaris). Kandidat bottleneck: pemuatan Community penuh di klien, autosave seluruh dokumen, fungsi Vercel di AS (`iad1`) sementara Supabase di Sydney (RM-25), compute database terkecil.

### C. Laporan kerentanan

Rincian RM-01 sampai RM-10 ada di Fase 3.3. Sisanya:

#### RM-11: Repositori publik membuka catatan internal
- **Severity:** MEDIUM. **Bukti:** `https://api.github.com/repos/ranahmenulis/ranah-menulis` menjawab 200 tanpa autentikasi. `docs/catatan-development-be.md` memuat IP VPS PaymentGT, susunan container, dan path kunci SSH lokal; `docs/catatan-keputusan-client.md` dan `docs/monitoring-feedback.csv` memuat nama client dan isi percakapan; migrasi publik memudahkan penyerang menemukan RM-01/RM-02; `docs/referensi/novlr/novlr-ss/*.jpg` berisi tangkapan layar aplikasi berbayar pihak lain.
- **Perbaikan:** jadikan repositori privat (paling sederhana), atau pindahkan `docs/` internal ke tempat privat. Setelah privat, aktifkan secret scanning. Riwayat lama tetap ada di salinan yang sudah di-clone; anggap informasi itu sudah publik (rotasi tidak perlu karena tidak ada secret).

#### RM-12: Preview memakai produksi
- **Severity:** MEDIUM. **Bukti:** `vercel env ls`: `SUPABASE_SECRET_KEY`, `PAYMENTGT_API_TOKEN`, `PAYMENTGT_WEBHOOK_SECRET` di "Production, Preview". **Dampak:** setiap deployment Preview (setiap branch atau PR, termasuk dependabot) berjalan dengan service role produksi; kode eksperimen bisa merusak data nyata, dan URL Preview bisa diakses bila Deployment Protection mati. **Perbaikan:** project Supabase terpisah untuk Preview/staging, secret Preview berbeda, aktifkan Deployment Protection.

#### RM-13: Cascade hapus akun merusak data bersama
- **Severity:** MEDIUM. **Bukti:** 50 FK `on delete cascade` ke `auth.users`, termasuk `moderation_decisions.decided_by`, `judging_log.actor_id`, `jury_scores.judge_id`, `writing_groups.created_by`, `projects.owner_id`, `testimonial_decisions.decided_by`, `editor_picks.picked_by`; `payment_events` ikut terhapus lewat `project_registrations`. **Dampak:** Admin yang menghapus akunnya membuat konten yang disembunyikannya tampil lagi; pembuat lingkar yang keluar menghapus lingkar semua anggota; Organizer yang menghapus akun menghapus proyek beserta data peserta; catatan pembayaran hilang. **Perbaikan:** `on delete set null` untuk kolom pelaku (`decided_by`, `actor_id`, `judge_id`, `picked_by`); pindahkan kepemilikan lingkar ke admin lain atau blokir penghapusan; blokir hapus akun Organizer yang masih punya proyek aktif; simpan catatan pembayaran tanpa identitas.

#### RM-14: Kolom tanpa batas ukuran
- **Severity:** MEDIUM. Lihat 3.6. **Perbaikan:** `check (octet_length(x::text) <= N)` per kolom JSON; batas jumlah versi beku per kiriman; batas jumlah dokumen (menunggu angka dari client).

#### RM-15: Community memuat semua data ke klien
- **Severity:** HIGH untuk skalabilitas dan kebenaran data (bukan celah keamanan). **Bukti:** `supabase-post-store.ts` baris 48–51 (`select("*")`, `limit(200)`) dan 98–101 (komentar seluruh situs, `limit(500)`); `remote-community-lists.ts` baris 149–154 (semua tabel lingkar tanpa batas). **Perbaikan:** paginasi per halaman (keyset `created_at`), komentar per postingan, lingkar per id, kolom terpilih (tanpa `blocks` di daftar), agregat leaderboard di database.

#### RM-16: Backup dan paket
- **Severity:** MEDIUM. **Perbaikan:** pastikan paket (Pro bila produksi), aktifkan backup harian (dan PITR bila RPO < 24 jam diperlukan), cadangkan Storage terpisah (mis. sinkron berkala ke bucket lain), uji restore ke project terpisah.

#### RM-26: "Hapus komentar" tidak menghapus
- **Bukti:** uji Chrome setelah 0025 (akun seed penulis): menekan Hapus komentar di dialog "Komentar hilang dari tulisan dan tidak bisa dikembalikan" hanya menyimpan mark pribadi `cd:<id>` di `community_marks` (`comments-section.tsx`, `mark.deleted`). Baris `community_comments` tetap ada dan tampil ke semua pembaca lain. (Koreksi 3 Desember 2026: ternyata **tidak ada** grant maupun policy DELETE untuk `authenticated` di `community_comments`; perbaikannya memakai UPDATE `text`/`deleted_at` oleh penulis, lihat catatan BE.)
- **Dampak:** penulis tidak bisa menarik komentarnya sendiri; ucapan yang ingin dihapus tetap publik, sementara layar meyakinkan sebaliknya.
- **Perbaikan:** Hapus komentar memanggil `delete` pada `community_comments` (policy sudah ada); balasan ikut atau tampil sebagai "komentar dihapus" (keputusan produk). Mark `cd:` tetap untuk menyembunyikan lokal saja.

#### RM-17 sampai RM-24
Ringkas di tabel ringkasan. Perbaikan: staging untuk tes RLS (RM-17); `default-src 'self'` dan `script-src` dengan hash skrip inline statis (RM-18); batasi URL gambar ke domain Storage proyek (RM-19); cek `folder_id` milik pemanggil (RM-20); hitung kata leaderboard dari log Studio di server (RM-21); rate limit di Cloudflare atau Vercel Firewall untuk `/api/*` dan Server Action, serta lewat database untuk laporan dan komentar (RM-22); Kebijakan Privasi, Sentry, dan uptime monitor (RM-23); pilih satu lapisan WAF (RM-24).

### D. Matriks Supabase
Lihat 3.1, 3.2 (tabel berisiko), dan Fase 4 (bucket).

### E. Matriks endpoint
Lihat 2.1.

### F. Skalabilitas
Lihat Fase 7.

### G. Backup dan DR
Lihat Fase 8. Rekomendasi: **RPO ≤ 24 jam** (backup harian) untuk peluncuran, turunkan ke ≤ 1 jam (PITR) sebelum program berbayar besar. **RTO ≤ 4 jam.** Uji restore tiap kuartal: pulihkan backup ke project kosong, jalankan tes RLS, bandingkan jumlah baris tabel utama, buka 5 naskah acak.

### H. Roadmap perbaikan

| Prioritas | Tindakan | Alasan | Komponen | Ukuran | Prasyarat | Kriteria selesai |
|---|---|---|---|---|---|---|
| P0 | Jadikan repositori GitHub privat | RM-11; memperlambat penemuan RM-01/02 | GitHub | S | keputusan pemilik | API publik menjawab 404 |
| P0 (**selesai, 0025**) | Kunci kolom identitas pada UPDATE (`group_members`, `event_participants`, `class_assignments`, `project_submissions`) | RM-01, RM-06 | migrasi | S–M | rencana disetujui | uji RM-01 gagal; tes RLS baru lulus |
| P0 (**selesai, 0025**, lewat trigger penjaga) | Kirim/revisi/tarik karya lewat fungsi definer dengan cek pendaftaran, tenggat, transisi | RM-02 | migrasi + `projects/storage/remote` | M | rencana disetujui | kiriman tanpa pendaftaran ditolak; log lama tidak bisa diubah |
| P0 (**selesai, 0025**) | Batasi UPDATE komentar oleh penulis postingan ke `hidden_by_author` | RM-03 | migrasi | S | — | uji RM-03 gagal |
| P0 | Pastikan backup aktif dan unduh satu backup manual | RM-16 | dashboard Supabase | S | akses dashboard | backup terbaru < 24 jam terlihat |
| P1 | Hapus komentar sungguhan | RM-26 | `community/components/post`, `storage/remote` | S | keputusan balasan | baris hilang untuk pembaca lain |
| P1 | Pisahkan Preview dari produksi; Deployment Protection | RM-12, RM-17 | Vercel, Supabase | M | project Supabase kedua | Preview tidak punya secret produksi |
| P1 | Ubah cascade kolom pelaku menjadi `set null`; aturan hapus akun Organizer/pembuat lingkar | RM-13 | migrasi | M | keputusan produk | hapus akun Admin tidak menghapus keputusan moderasi |
| P1 | Batas ukuran kolom JSON | RM-14 | migrasi | S | — | insert > batas ditolak |
| P1 | `solo_progress` dan `project-files` diperketat | RM-04, RM-05 | migrasi | M | — | tes RLS |
| P1 | Kebijakan Privasi, prosedur insiden | RM-23, UU PDP | konten + dokumen | M | tinjauan hukum | halaman tayang, tautan di form daftar |
| P1 | Sentry + uptime monitor + alert | RM-23 | aplikasi | S | akun layanan | alert uji terkirim |
| P1 | Pindahkan region fungsi Vercel ke `syd1` (sebelah database) atau `sin1` | RM-25 | Vercel project settings | S | akses dashboard | `x-vercel-id` route dinamis menunjukkan region baru; TTFB halaman masuk turun |
| P2 | Paginasi Community dan komentar per postingan | RM-15 | `community/storage/remote` | L | — | 1.000 komentar uji tampil benar |
| P2 | Indeks FK yang dipakai penyaringan dan cascade | 3.6 | migrasi | S | — | `EXPLAIN` memakai indeks |
| P2 | Autosave: kirim hanya bila berubah, `maxWait`, pertimbangkan debounce lebih panjang untuk dokumen besar | Fase 7 | Studio | M | — | egress per menit menulis turun |
| P2 | Rate limit (Cloudflare/Vercel Firewall) dan batas laporan/komentar per menit | RM-22 | perimeter, migrasi | M | — | burst diblokir |
| P2 | Load test di staging (k6) | Fase 7 | staging | M | staging ada | p95 tercatat |
| P3 | CSP lengkap, tes RLS di CI, SAST, cadangan Storage terjadwal, region Vercel = region Supabase | RM-18, RM-17, RM-16 | infra | M–L | staging | — |

### I. Ringkasan manajemen

**Sepuluh risiko terbesar**
1. RM-01: Lingkar privat bisa dimasuki tanpa izin; tulisan khusus anggota terbaca.
2. RM-02: Kiriman ke program berbayar tanpa bayar; riwayat keputusan bisa dipalsukan.
3. RM-15: Community kehilangan komentar dan postingan diam-diam saat tumbuh.
4. RM-16: Backup belum terbukti; produksi kemungkinan di paket Free yang bisa di-pause.
5. RM-12: Preview berjalan dengan kunci produksi.
6. RM-11: Repositori dan catatan internal publik.
7. RM-13: Hapus akun menghapus data orang lain dan keputusan moderasi.
8. RM-03: Pemalsuan isi komentar orang lain.
9. RM-23: Tanpa monitoring dan tanpa Kebijakan Privasi.
10. RM-14: Penyimpanan bisa dibanjiri lewat kolom tanpa batas.

**Sepuluh perbaikan paling mendesak:** baris P0 dan P1 pada roadmap di atas, sesuai urutan.

**Lima pengujian sebelum promosi besar**
1. Tes RLS untuk RM-01 sampai RM-07 (harus gagal semua) di staging.
2. Restore backup ke project kosong.
3. Load test Community dengan 10.000 postingan dan 50.000 komentar.
4. Load test autosave: 200 penulis aktif bersamaan dengan dokumen 100 ribu kata.
5. Alur pembayaran QRIS dari awal sampai akhir dengan nominal kecil, termasuk webhook terlambat dan tagihan kedaluwarsa.

**Belum terverifikasi:** paket dan backup Supabase, pengaturan Auth (rate limit, MFA, sandi bocor), Vercel Deployment Protection/Firewall, aturan Cloudflare, branch protection GitHub, keamanan VPS PaymentGT, perilaku di lingkar Unlisted (RM-01 diuji di lingkar Privat).

**Keputusan arsitektur yang sebaiknya dipertahankan:** monolith Next.js + Supabase dengan RLS sebagai batas utama; fungsi definer untuk operasi atomik Studio; harga dihitung di server; tanpa cache data pribadi; ekspor dokumen di klien.

**Hanya ditingkatkan saat metrik menunjukkan kebutuhan:** Redis/cache bersama, antrean dan worker terpisah, read replica, compute database yang lebih besar, edge function. Tidak ada bukti kebutuhannya pada skala sekarang (17 MB, query < 15 ms).

### J. Perbaikan yang sudah diterapkan

**Migrasi `0025_audit_fixes_rm01_rm03.sql`** (3 Desember 2026; diuji dalam transaksi yang dibatalkan, lalu `db push` ke produksi atas izin user).

- **RM-01 dan RM-06:** trigger `lock_identity_columns` (security definer, berlaku hanya bila ada `auth.uid()`) menolak perubahan kolom identitas:
  - `group_members`: `group_id`, `user_id`, `membership_id`, `joined_at`;
  - `event_participants`: `event_id`, `user_id`, `joined_at`;
  - `class_assignments`: `id`, `slug`, `user_id`, `assignment_id`;
  - `community_comments`: `post_id`, `author_id`, `parent_id`.
- **RM-03:** `community_comments_update` hanya untuk penulis komentar, dan komentar harus tetap di postingan yang bisa ia baca. Aplikasi menyembunyikan komentar lewat mark pribadi, jadi tidak ada alur yang berubah.
- **RM-02:** trigger `guard_submission_insert` dan `guard_submission_update` mencerminkan aturan `submission-status.ts`:
  - kiriman hanya ke proyek terbit yang menerima karya, oleh peserta `terdaftar`, sebelum `closes_at` (toleransi 5 menit);
  - satu dokumen sekali, maksimal `maxWorks` karya aktif (dikunci advisory lock);
  - identitas dan riwayat (`status_log`, `versions`) hanya boleh bertambah;
  - penulis hanya boleh menarik (dari Terkirim atau Perlu Revisi) atau mengirim revisi (dari Perlu Revisi, maksimal 2 putaran, sebelum `dueAt` + 5 menit), masing-masing tepat satu entri `by: peserta`;
  - staf (Organizer proyek, Administrator, Editor yang ditugaskan) tetap bebas memutuskan.

**Verifikasi:**
- `npm run test:rls`: 99 dari 100 lulus, termasuk `tests/rls/audit-fixes.test.ts` yang baru. Satu yang gagal (`profiles.test.ts`, bio profil privat terbaca pemiliknya lewat `public_profiles`) sudah gagal sebelum 0025: view sejak `0019` sengaja membuka bio untuk pemilik.
- Skrip serangan audit diulang: ketiga serangan ditolak (`42501`).
- Uji Chrome dengan akun seed penulis: masuk, terbitkan tulisan, kirim komentar, Hapus komentar, 8 dari 8 lulus, nol error JS, data uji dibersihkan. Uji ini menemukan RM-26.
- Tidak ada perubahan kode aplikasi: klien tidak pernah menulis kolom yang dikunci. Produksi punya 0 baris `project_submissions`, jadi tidak perlu backfill.

**Cara membatalkan:** `drop trigger` keenam trigger, `drop function` keempat fungsi, dan buat ulang `community_comments_update` dengan cabang penulis postingan dari `0005`.

**Migrasi `0028_writing_groups_hide_secrets.sql`** (4 Desember 2026, RM-08; diuji dalam transaksi yang dibatalkan, lalu `db push` ke produksi atas izin user).

- `revoke select` pada `writing_groups` untuk `anon` dan `authenticated`, lalu `grant select` per kolom tanpa `code` dan `invite_token`. Kolom baru di tabel ini harus di-grant eksplisit.
- RPC `get_my_group_access()` (`SECURITY DEFINER`, hanya `authenticated`) mengembalikan `code` dan `invite_token` untuk lingkar yang dikelola pemanggil (admin lingkar, pembuat, atau Admin RM).
- Klien: `load()` memakai daftar kolom eksplisit dan RPC; `syncGroupRow` hanya menulis `code` bila berubah.
- Verifikasi: `tests/rls/group-secrets.test.ts` (4) lulus; `npm run test:rls` penuh 13 berkas, 109 tes lulus; tes unit `group-sync-secrets.test.ts`.
- Catatan rilis: migrasi diterapkan sebelum klien baru di-deploy (tidak ada database dev), sehingga klien lama yang memakai `select *` gagal memuat Lingkar sampai deploy.
- **Cara membatalkan:** `grant select on public.writing_groups to anon, authenticated;` dan `drop function public.get_my_group_access();`.
