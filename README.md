# RanahMenulis

Ekosistem digital untuk menulis, komunitas literasi, dan penerbitan buku (Indonesia dan Malaysia).
Next.js 16 (monolith, App Router) + TypeScript + Tailwind CSS v4 + Supabase.

Produksi: <https://ranah-menulis.vercel.app>. Cabang utama: `main`.

## Status

Fitur MVP sudah dibangun dan tersambung ke Supabase (Auth email dan Google, Studio, Community, Projects, Kelola, pembayaran QRIS lewat PaymentGT). Pekerjaan sekarang berupa perbaikan dari feedback tester dan client. Status terkini dan antrean tugas ada di [`docs/catatan-development-fe.md`](docs/catatan-development-fe.md) (front-end) dan [`docs/catatan-development-be.md`](docs/catatan-development-be.md) (backend). Pelacakan feedback: [`docs/monitoring-feedback.csv`](docs/monitoring-feedback.csv).

## Dokumentasi

Peta isi lengkap: [`docs/README.md`](docs/README.md).

| Dokumen | Isi |
| --- | --- |
| [`docs/catatan-keputusan-client.md`](docs/catatan-keputusan-client.md) | Keputusan client, sumber kebenaran pertama |
| [`docs/prd/`](docs/prd) | PRD v0.2 (sumber per bagian dan berkas gabungan) |
| [`docs/produk/`](docs/produk) | PRD ringkas, MVP scope, brief desain, copy landing |
| [`docs/panduan-uji/`](docs/panduan-uji) | Panduan uji untuk tester dan client |
| [`DESIGN.md`](DESIGN.md) | Aturan desain |
| [`CLAUDE.md`](CLAUDE.md) dan [`AGENTS.md`](AGENTS.md) | Aturan kerja untuk pengembang dan agen AI |

## Mulai

Prasyarat: Node sesuai [`.nvmrc`](.nvmrc) (26 LTS; minimal 24).

```bash
nvm use                        # atau pasang Node sesuai .nvmrc
npm install                    # juga memasang hook git (pre-commit dan pre-push)
cp .env.example .env.local     # isi kunci Supabase (lihat bagian Environment)
npm run dev
```

## Perintah

| Perintah                | Fungsi                                                  |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | Dev server di `localhost:3000`                          |
| `npm run build`         | Build produksi                                          |
| `npm run start`         | Jalankan hasil build                                    |
| `npm run check`         | Semua gate cepat: format, lint, typecheck, tes          |
| `npm run lint`          | ESLint                                                  |
| `npm run typecheck`     | `tsc --noEmit`                                          |
| `npm run format`        | Rapikan kode dengan Prettier                            |
| `npm test`              | Tes Vitest sekali jalan (`npm run test:watch` untuk watch) |
| `npm run test:changed`  | Hanya tes yang terkait perubahan (untuk iterasi)        |
| `npm run test:coverage` | Tes dengan laporan coverage (HTML di `coverage/`)       |
| `npm run test:rls`      | Tes RLS terhadap database Supabase (lihat bagian Supabase) |

Hook git: `pre-commit` merapikan dan me-lint berkas yang di-stage; `pre-push` menjalankan typecheck. Tes penuh dijalankan CI (`.github/workflows/ci.yml`) bersama format, lint, audit dependensi produksi, dan build.

## Environment

Semua variabel dibaca lewat `src/lib/env.ts` dan `src/lib/env.server.ts`; daftar lengkap dan penjelasannya ada di [`.env.example`](.env.example). Kelompok utamanya:

- **Supabase**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, dan `SUPABASE_SECRET_KEY` (hanya server).
- **`NEXT_PUBLIC_SITE_URL`**: alamat publik situs.
- **PaymentGT (QRIS)**: `PAYMENTGT_*`, opsional; tanpa ini layar bayar menampilkan contoh.
- **Resend**: `RESEND_*`, untuk email transaksional.

`.env*` tidak masuk git. Jangan membagikan atau mengomit isinya.

## Struktur

- `src/app/` routing saja (page, layout, route handler)
- `src/features/<domain>/` kode milik satu fitur (studio, community, projects, kelola, account, landing, dan lain-lain); tesnya ada di `tests/features/<domain>/`
- `src/components/ui/` komponen dasar lintas fitur
- `src/lib/` infrastruktur bersama: klien Supabase (`supabase/`), validasi env, i18n, tema
- `src/proxy.ts` penyegaran sesi (di Next.js 16, proxy menggantikan middleware)
- `supabase/migrations/` skema dan kebijakan RLS
- `scripts/` skrip bantu: akun seed untuk pengujian dan uji email Auth
- `tests/` tes Vitest, struktur mencerminkan `src/`; `tests/rls/` untuk tes RLS
- `docs/` PRD, keputusan client, catatan development, panduan uji, dan arsip desain

Satu berkas maksimal 300 baris (ditegakkan ESLint). Aplikasi dua bahasa (Indonesia dan Inggris); teks antarmuka baru wajib masuk kamus keduanya. Aturan lengkap ada di `CLAUDE.md`.

## Supabase

Skema dikelola lewat berkas migrasi berurutan di `supabase/migrations/` (bukan perubahan manual di dasbor), supaya database mudah dipindah ke VPS kelak (PRD 19.3).

Terapkan migrasi dengan Supabase CLI: `npx supabase link`, lalu `npx supabase db push`. Project yang tertaut adalah database cloud, bukan Docker lokal, jadi tanyakan dulu sebelum menjalankan migrasi.

Tes RLS (`npm run test:rls`) berjalan ke database itu, membuat akun uji berawalan `rls-test-`, lalu membersihkannya. Tambahkan tes setiap migrasi yang mengubah tabel atau policy.

Akun contoh untuk pengujian dibuat dengan `node scripts/seed-test-accounts.mjs` (`--cleanup` untuk menghapus). Super Admin pertama dibuat lewat SQL setelah akunnya terdaftar; petunjuknya ada di akhir `0001_fondasi_akun_dan_role.sql`.

Aturan: data sensitif diakses lewat server, RLS aktif di setiap tabel, kunci `SUPABASE_SECRET_KEY` tidak pernah dikirim ke browser.
