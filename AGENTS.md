<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Panduan Proyek RanahMenulis (untuk Antigravity & Agen AI)

Dokumen ini disinkronkan dengan `CLAUDE.md`. **Wajib baca `docs/catatan-development-fe.md`, `docs/catatan-development-be.md`, dan `docs/fase-2/TODO-fase-2.md` di awal setiap sesi sebelum menyentuh kode.**

## Ringkasan proyek & status

- **Apa ini**: RanahMenulis, ekosistem digital untuk menulis, komunitas literasi, dan penerbitan buku (Indonesia dan Malaysia). Monolith Next.js 16 (App Router, TypeScript) + Tailwind CSS v4 + Supabase.
- **Status**: MVP v1.0 selesai UAT & BAST, dibekukan di branch `main` (tag `v1.0.0-mvp`, produksi `https://www.ranahmenulis.com`, Supabase Prod `hejuhznagqeayrmautqh`). Pengembangan **Fase 2 / Revisi Besar** berjalan di branch **`develop`** (staging `https://dev.ranahmenulis.com`, Supabase Staging `ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`). Status terkini, antrean, dan utang ada di `docs/catatan-development-fe.md` dan `-be.md` (wajib dibaca, lihat Aturan kerja 0). Roadmap & 3 PRD Fase 2 ada di `docs/fase-2/TODO-fase-2.md` dan `docs/fase-2/prd/`. Claude Design tidak dipakai lagi: layar dibangun langsung di kode.
- **Detail per fitur** (nama berkas, alur, aturan [usulan] tiap fitur) diarsipkan di `docs/arsitektur-fitur.md`. Tidak dimuat otomatis: baca bagian yang relevan sebelum mengubah fitur itu.
- **Sumber kebenaran** (urutan prioritas bila bertentangan): keputusan client (`docs/catatan-keputusan-client.md`) → PRD Fase 2 (`docs/fase-2/prd/`, untuk fitur baru) & PRD v0.2 (`docs/prd/`) → `DESIGN.md` → salinan artifact di `docs/desain/` (arsip). Butir bertanda `[usulan]` atau `[konfirmasi]` belum disetujui client.
- **Pelacakan feedback development**: Google Sheets **"RanahMenulis - Monitoring Feedback"** (`https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`), dicerminkan di `docs/monitoring-feedback.csv`. Baca di awal sesi; perbarui keduanya (`gsheets` CLI + CSV) tiap ada butir yang selesai atau berubah status. Pengambilan feedback WhatsApp via Chrome CDP: ikuti `docs/catatan-development-fe.md` bagian **0**.
- **Acuan desain produk**: `docs/referensi/novlr/novlr-isi-dalam-aplikasi.md` (lebih tepercaya, menang bila bertentangan), `novlr-referensi-desain-produk.md`, dan peta gap `novlr-vs-ranahmenulis-gap.md`. Yang diadopsi dari Novlr tetap `[usulan]` sampai client menyetujui.
- **Keputusan client yang mengikat kode** (17 November 2026, rinci di `docs/catatan-keputusan-client.md` bagian 8): target hanya harian, ditambah target kata dan tenggat per dokumen; riwayat versi 3 hari; jenis dokumen dan tag, tanpa status dokumen; satu gaya tulis; tema hanya terang dan gelap; Beranda satu susunan tetap; pendaftaran hanya bisa dibatalkan untuk proyek gratis; peserta Event umum hanya jumlah; **tanpa chat realtime di Community**; Marketplace di luar MVP. Batas dokumen akun gratis belum ada angkanya: jangan mengarang. **Jangan dibangun** (masih "perlu dibahas"): pemeriksa tata bahasa, cadangan Drive/Dropbox, pemutar materi mengambang, situs penulis, kartu paket buram, undang teman, chat dukungan. **Nama "Roast My Writing" akan diganti tetapi client meminta menunggu sampai pekerjaan selesai; jangan diganti sekarang.**
- **Dokumen lain**: `docs/fase-2/setup-staging.md`, `docs/bast/`, `docs/uat/`, `docs/produk/Brief Desain RanahMenulis.md`, `MVP Scope RanahMenulis.md`, `Copy Landing RanahMenulis.md`.

## Perintah

```bash
npm install
cp .env.example .env           # isi kunci Supabase staging (ranahmenulis-dev); berkas env proyek ini `.env` (lihat aturan rahasia)
npm run dev                    # dev server di localhost:3000
npm run build                  # build produksi
npm run start                  # jalankan hasil build
npm run lint                   # ESLint (eslint.config.mjs)
npm run typecheck              # tsc --noEmit
npm run format                 # Prettier tulis; format:check hanya memeriksa
npm run check                  # format:check + lint + typecheck + tes (gate cepat, tanpa build)
npm run test:coverage          # tes + laporan coverage (HTML di coverage/); belum ada ambang batas
npm test                       # Vitest, sekali jalan (semua tes)
npm run test:watch             # Vitest mode watch
npm run test:changed           # hanya tes yang terkait berkas yang berubah (belum di-commit); untuk iterasi
npx vitest run tests/lib/cn.test.ts      # satu berkas tes
npx vitest run -t "nama tes"           # tes berdasarkan nama
```

- **Tes**: Vitest + jsdom + Testing Library, dikonfigurasi di `vitest.config.mts` (alias `@` → `src`). Berkas tes berada di folder `tests/` di root, struktur foldernya mencerminkan `src/` (mis. `src/lib/cn.ts` → `tests/lib/cn.test.ts`), dengan nama `*.test.ts` atau `*.test.tsx`. Impor kode yang diuji lewat alias `@/` (bukan path relatif). Impor `describe`, `it`, `expect` secara eksplisit dari `vitest` (tidak ada globals). Panggil `cleanup` dari Testing Library di `afterEach` pada tes komponen. Server action diuji dengan me-mock `@/lib/supabase/admin` (lihat `tests/features/landing/waitlist/actions.test.ts`).
- **Tes RLS** (`npm run test:rls`, `vitest.rls.config.mts`, `tests/rls/`): berjalan ke database cloud **staging** (`ranahmenulis-dev` / `ornpdovsasjtfpvvaflv` yang aktif di `.env`), bukan bagian `npm test` atau CI. Membuat akun uji `rls-test-*` lewat service role dan membersihkannya. Tambahkan setiap kali ada migrasi yang mengubah tabel atau policy: pengguna A tidak boleh membaca data pengguna B, dan role tanpa policy tidak boleh mengakses apa pun. Migrasi baru: **selalu pastikan `supabase/.temp/project-ref` menunjuk ke `ornpdovsasjtfpvvaflv` (staging, bukan produksi `hejuhznagqeayrmautqh`)**, uji dulu dengan `begin ... rollback` lewat `npx supabase db query --remote -f`, lalu `npx supabase db push --remote` (butuh izin user, lihat catatan BE).
- **Lint** mengabaikan `ranahmenulis/`, `.agents/`, dan `.claude/` karena bukan bagian repo ini.
- **Migrasi database**: `supabase/migrations/` berisi SQL berurutan (terakhir `0030`, berikutnya `0031`). Terapkan lewat Supabase CLI (`npx supabase db push --remote`). Jangan ubah skema lewat dasbor secara manual.

## Arsitektur (gambaran besar)

Detail per fitur ada di `docs/arsitektur-fitur.md`. Di sini hanya peta dan jebakan yang tidak terlihat dari kode.

### Fondasi

- **Next.js 16**: Baca `node_modules/next/dist/docs/` sebelum menulis kode Next.js (API dan konvensi memiliki breaking changes). Middleware bernama `proxy` (`src/proxy.ts`). `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching`: perhatikan caching sebelum mengubah pengambilan data. Halaman sebelumnya disimpan tersembunyi oleh cache rute, jadi: efek dan modal di halaman tersembunyi tetap hidup (modal terbuka membuat halaman tujuan inert; `Dialog` dan `Drawer` menutup `<dialog>` di cleanup efek; dialog yang memanggil `router.push/back` menutup dirinya dulu), dan state formulir harus direset di efek saat halaman tersembunyi.
- **Jangan memanggil `new Date()` / `Date.now()` saat render komponen klien** (prerender menolak). Baca di efek. `useCountUp` dan hook serupa menunggu hidrasi supaya angka server sama dengan klien. Landing memakai `SAMPLE_NOW` tetap dan zona tetap (`SAMPLE_ZONE`) agar tidak ada galat hidrasi.
- **Kode server tidak boleh mengimpor nilai dari modul `"use client"`** (jadi referensi buram; tes Vitest tidak menangkapnya). Pisahkan bagian murni ke modul tanpa direktif. Verifikasi pembacaan sesi di server lewat `next start` dengan cookie nyata. `await connection()` sebelum membaca sesi.
- **Root layout** (`src/app/layout.tsx`): `lang="id"`, font **Inter** (antarmuka, landing) dan **Merriweather** (editor, teks karya, kutipan), `viewport = { viewportFit: "cover" }`, `data-scroll-behavior="smooth"` (wajib di Next 16). Setelah mengubah `@utility` di `globals.css`, server dev bisa menyajikan utilitas lama: verifikasi lewat `npm run build` + `next start` atau mulai ulang server dev.
- **Token desain** (`src/app/globals.css`): warna dan spasi sebagai CSS variable di `:root`, mode gelap lewat `prefers-color-scheme` dan `[data-theme]`. Pakai token (`bg-canvas`, `text-ink`, `bg-subtle`, `bg-accent`, `text-accent-ink`, `text-danger`, dst.); **jangan menambah warna di luar token**. Palet slate dengan satu aksen biru slate; merah hanya untuk error dan aksi berbahaya. Radius: `rounded-lg` input dan menu, `rounded-2xl` kartu dan dialog, `rounded-full` tombol dan chip. Kartu = `rounded-2xl border border-line bg-surface shadow-card` (`components/ui/card.ts`). Rincian visual: `DESIGN.md`.
- **Komponen dasar** (`src/components/ui/`): Button (`primary`, `secondary`, `text`, `danger`, `danger-text`), IconButton, Field, Tabs, Avatar, Chip, status state; overlay `dialog.tsx`, `drawer.tsx`, `menu.tsx`, `popover.tsx`, `toast.tsx` (`useToast()`, bukan untuk indikator simpan). Gaya lewat Tailwind + `cn()` dari `src/lib/cn.ts`. Animasi memakai transition dan `starting:` (bukan keyframes); `use-dismiss.ts` menangani Escape dan klik luar. **Jangan memasang `transform` pada pembungkus `Menu`, `Dialog`, atau `Drawer`** (menjadi acuan posisi elemen `fixed`, merusak lembar bawah di ponsel). Tes komponen yang memakai `<dialog>` memanggil `installDialogShim()` dari `src/test/dialog-shim.ts`.
- **Ponsel dan safe-area**: bilah yang menempel di atas wajib memakai `--safe-top` (`pt-(--safe-top)`, tinggi `calc(...+var(--safe-top))`); yang di bawah memakai `env(safe-area-inset-bottom)`. Bottom bar mobile memakai flex-column `h-dvh overflow-hidden` + inner scroll `[data-app-scroll]` + bottom nav `shrink-0` (bukan `position: fixed`, untuk mencegah bug Chrome iOS 26). `theme-color` diatur `themeScript` + `applyTheme` (bukan `viewport.themeColor`); warnanya `THEME_COLORS` di `lib/theme/theme.ts`, dijaga sama dengan `--canvas` oleh tes. Gerak gulir halus hanya di bawah `prefers-reduced-motion: no-preference`; uji CDP wajib `scrollIntoView({behavior:'instant'})`.
- **Environment** (`src/lib/env.ts`, `env.server.ts`): semua variabel dibaca lewat modul ini, bukan `process.env.X!`. `NEXT_PUBLIC_*` harus ditulis literal. Variabel baru ditambahkan ke modul ini, `.env.example`, dan tesnya.
- **Supabase** (`src/lib/supabase/`): `client.ts` (browser, publishable key), `server.ts` (cookie, RLS berlaku), `admin.ts` (service role, `server-only`, melewati RLS; hanya kode server tepercaya). `src/proxy.ts` menyegarkan sesi; bila env kosong proxy melewatinya.
- **Pola database** (`supabase/migrations/`): RLS aktif di setiap tabel, tabel tanpa policy tidak bisa diakses, role platform hanya lewat fungsi atau service role, audit log hanya bisa ditambah. Sejak `0025`: policy RLS hanya menilai baris baru, jadi kolom identitas yang tidak boleh berubah dikunci trigger `lock_identity_columns(...)`, dan aturan alur yang ditulis langsung dari peramban ditegakkan trigger penjaga di database. Sejak `0028`: **kolom baru di `writing_groups` wajib di-grant SELECT eksplisit**. Sejak `0029`: seluruh policy tulis wajib memeriksa `not public.is_suspended()`. Tabel baru yang ditulis klien wajib ikut pola ini. View untuk data publik: `public_profiles` (profil orang lain hanya dibaca lewat view ini, bukan tabel `profiles`).
- **i18n dan tema** (`src/lib/i18n/`, `src/lib/theme/`): `id` (sumber bentuk kamus) dan `en`; URL tetap. Locale dari cookie `locale`, lalu `Accept-Language`, lalu `id`. Kamus digabung di `dictionaries.ts` dari `common/` dan `features/*/copy/`; `en` bertipe `typeof` sumber `id`, tes memeriksa kunci dan placeholder `{x}`. Server: `getDictionary()` (di bawah `<Suspense>`); klien: `useT()`, `useLocale()`, `useFormat()`. **Aturan: teks antarmuka baru wajib masuk kamus `id` dan `en` sekaligus**; jangan menulis `"id-ID"` langsung (pakai `lib/i18n/format.ts`); judul tab lewat `generateMetadata` + `lib/i18n/metadata.ts`, bukan `export const metadata`; Server Action mengembalikan **kode** galat, bukan kalimat; notifikasi baru memakai `message` (`{ key, params }`), bukan `text`. Nilai yang disimpan ke database memakai nama Indonesia kanonik. Tema `light`/`dark` di cookie `theme`, dipasang skrip di `<head>`. Kunjungan pertama menampilkan `language-choice.tsx` (dua bahasa tetap, bukan dari kamus).
- **Unggahan** (`src/lib/files/`): tipe asli dari byte (`sniff.ts`), `validate-upload.ts`, `FILE_MAX_BYTES` 10 MB sementara, `compress-image.ts` (WebP; tidak bisa dites di jsdom), `FileStore` (IndexedDB untuk tamu, Supabase Storage untuk akun).
- **Pratinjau**: `src/app/sistem-desain/` (komponen terang/gelap, galeri overlay, lembar ilustrasi); 404 di produksi.

### Fitur (peta singkat)

Tiap butir: lokasi, pola yang menentukan, jebakan. Selebihnya di arsip.

- **Kerangka aplikasi** (`features/app-shell/`, grup `(app)`): bilah atas, sidebar (lg), rail (md), bilah bawah empat tab + tombol Tulis (ponsel). Editor `/studio/[id]` dan `/tulis` sengaja di luar grup (layar penuh) dan wajib punya jalan keluar yang terlihat. `(app)/layout.tsx` membungkus `AppShell` dengan `<Suspense>`.
- **Studio** (`features/studio/`): Tiptap dengan format dibatasi (STD-01). Penyimpanan lewat antarmuka `DocumentStore` (IndexedDB untuk tamu, Supabase untuk akun; `studioStore` memilih per panggilan); `commitSave` memeriksa nomor versi (konflik antar tab). **Judul, target, layout ikut jalur simpan (`SaveInput`), jangan memakai `updateMeta` dari editor yang terbuka** (menaikkan versi, memicu konflik). Salinan (`duplicate`, impor) tidak boleh masuk log kata. `indexeddb-store.ts` tidak bisa dites di jsdom. Naskah: dokumen lepas = "catatan" (buka editor langsung), folder `kind: "book"` = buku dengan bab satu tingkat; halaman naskah `/studio/naskah/[id]`. Format dokumen per dokumen (`document-layout.ts`, A5, Times 12 pt). Streak, Statistik (`statistics*.ts`, hanya statistik menulis), Pencarian (Ctrl+K), Arsip, jenis dan tag, riwayat versi (3 hari), sprint, ekspor PDF/DOCX, impor `.docx`.
- **Community** (`features/community/`): Ruang Kata (`/jelajahi`), Event (`/event`, saat ini "segera hadir"), Lingkar Menulis (`/grup`; nama kode tetap `group`). Tulis postingan disederhanakan: tanpa judul, teks maks. **2.000 karakter** (`MAX_POST_CHARS` di `post-model.ts`) + satu gambar opsional, edit setelah terbit maks. 10 menit (`0027`), draf terisolasi per pemilik (`0030`); `kind` selalu `"prolog"`, `genre` null (constraint database). Penyimpanan lewat `PostStore` (IndexedDB tamu, Supabase akun). Leaderboard Lingkar: hanya kata dari naskah yang dihubungkan, semua anggota otomatis ikut, peringkat hanya terlihat anggota. Visibilitas lingkar tiga mode (publik, privat-discoverable, unlisted khusus Admin RM). *(Fase 2 opsional: tab Writing Review / Ulas Karya).*
- **Projects** (`features/projects/`): saat ini memuat katalog, detail, pendaftaran, pembayaran QRIS (PaymentGT, nominal dihitung di server), dan Kelas Menulis. Modul **Solo, Antologi, dan Lomba** dijadwalkan dihapus dan digantikan oleh **Writing Challenge** serta **Writing Class (LMS)** pada Fase 2 (`docs/fase-2/TODO-fase-2.md`). Katalog = buatan Organizer lewat `use-catalog.ts`; fungsi murni menerima `catalog` sebagai parameter, jangan memakai `projectFixtures` langsung. Konten contoh hanya tampil bila `showsSampleContent()` (aktif otomatis di tes lewat `tests/setup.ts`). Tahanan kursi pembayaran 2 jam.
- **Kelola** (`features/kelola/`, `/kelola/[area]`): Organizer, Editor, Juri, Mentor, Admin. **Pakai `useEffectiveRoles`, bukan `useRoles` dari `lib/viewer`.** Menyembunyikan butir atau menolak layar hanya soal tampilan; penegakan sebenarnya RLS. Aksi destruktif membaca ulang peran dan data saat tombol ditekan, dan menulis audit sebelum perubahan.
- **Akun** (`features/account/`): `/masuk`, `/daftar`, `/verifikasi`, `/lupa-sandi`, `/atur-ulang-sandi`, `/mulai` di grup `(auth)`; `/pengaturan` di `(app)`. Sesi dari Supabase (`AuthProvider`, `useSession`); `AccountGateway` dan `AuthGateway` (gateway memori untuk tes dipasang `tests/setup.ts`). Google OAuth langsung lewat `/api/auth/google` + `/api/auth/google/callback` (kanonisasi origin `NEXT_PUBLIC_SITE_URL`). Profil orang lain hanya lewat `public_profiles`; profil privat menampilkan `PrivateProfile`. Aturan sandi: huruf kecil, huruf besar, angka, simbol (sama dengan server). Akun baru mulai kosong (`showsSampleWorld`).
- **Beranda, Profil, Tersimpan, Notifikasi, Panduan produk** (`features/home|profile|saved|notifications|tour/`): Beranda tiga kolom; notifikasi follow, komentar, like dari tabel `user_notifications` (preferensi di `account.prefs.notifications`; notifikasi baru yang boleh dimatikan wajib dipetakan di `eventOf`); panduan produk di `Account.prefs.tours`, elemen disorot lewat atribut `data-tour` (tes menjaga peta `tour-targets.ts` sejajar dengan elemen).
- **Landing** (`features/landing/`, rute `/`): isi pratinjau memakai komponen aplikasi asli dengan data contoh (`sample-data.ts`), dibungkus `inert`; komponen yang dipakai landing harus bisa dirender dengan props saja (tanpa store, router, IndexedDB).
- **Dukungan** (`features/support/`): laporan masalah dari menu avatar dan Editor, dikelola Administrator di Kelola → Admin; email `support@ranahmenulis.com` (`SUPPORT_EMAIL`). Halaman hukum `/pedoman-komunitas` dan `/syarat-ketentuan` (`features/legal/`).

## Struktur folder dan batas ukuran

```
src/
├── app/                  # routing saja: page, layout, route handler (tipis)
├── features/<domain>/    # components/, actions, queries, schema, milik fitur itu (tesnya di `tests/features/<domain>/`)
├── components/ui/        # komponen dasar lintas fitur
└── lib/                  # infrastruktur bersama (supabase, cn)
```

- Kode milik satu fitur diletakkan di `src/features/<domain>/`; hanya yang dipakai lebih dari satu fitur naik ke `components/ui` atau `lib`.
- Impor langsung dari berkas sumbernya. Jangan membuat berkas `index.ts` (barrel) yang menggabungkan ekspor.
- ESLint menegakkan `max-lines` 300 baris per berkas (tidak menghitung baris kosong dan komentar) sebagai **error** untuk `src/`; berkas `tests/**` diizinkan 500 baris. `complexity` 15 dan `max-depth` 4 adalah peringatan. Pecah berkas per tanggung jawab (satu section atau satu komponen per berkas), jangan menaikkan batasnya.
- Prettier (lebar 100, plugin Tailwind mengurutkan kelas) memegang format; `eslint-config-prettier` mematikan aturan format ESLint. Jangan memformat manual.

## Dependensi, Node, dan keamanan

- Node mengikuti `.nvmrc` (26 LTS); `engines` mensyaratkan `>=24` dan `.npmrc` memakai `engine-strict`. `@types/node` sengaja `^24`, versi terendah yang didukung, agar tidak memakai API yang tidak ada di Node 24.
- `.npmrc` berisi `min-release-age=7`: npm menolak memasang versi yang dirilis kurang dari 7 hari lalu. Jika sebuah instal gagal karena ini, itu disengaja; tunggu atau minta persetujuan pengguna sebelum menimpanya.
- **TypeScript ditahan di 5.9**: `typescript-eslint` hanya mendukung `<6.1`, jadi TypeScript 7 akan merusak lint. Cek ulang sebelum menaikkan.
- `npm audit` penuh masih melaporkan temuan moderate `minimatch` di dalam `typescript-eslint` (dipin oleh `eslint-config-next`, hanya tooling lint). Diterima sampai upstream memperbaiki; yang wajib bersih adalah `npm audit --omit=dev --audit-level=high` (dijalankan CI).
- **Hook git** (`simple-git-hooks`, dipasang oleh `npm install` lewat script `prepare`): `pre-commit` menjalankan `lint-staged` (ESLint `--fix` dan Prettier pada berkas yang di-stage); `pre-push` hanya menjalankan `typecheck` (tes penuh ±19 menit dipindah ke CI dan `npm run check`, keputusan user 21 November 2026). Jangan mem-bypass hook dengan `--no-verify`; perbaiki penyebab kegagalannya.
- **Akhir baris**: `.gitattributes` memaksa LF dan `.editorconfig` menyeragamkan editor. Jangan mengubah `core.autocrlf` untuk repo ini.
- CI (`.github/workflows/ci.yml`) berjalan pada `main`, `develop`, dan PR — menjalankan format:check, lint, typecheck, tes, audit produksi, dan build. Dependabot (`.github/dependabot.yml`) memperbarui mingguan dengan jeda 7 hari.
- Header keamanan statis ada di `next.config.ts` (termasuk `X-Robots-Tag: noindex, nofollow` otomatis pada deployment non-produksi seperti `dev.ranahmenulis.com`). CSP berbasis nonce sengaja belum dipasang karena memaksa render dinamis dan bertentangan dengan `cacheComponents`. Baca `node_modules/next/dist/docs/01-app/02-guides/data-security.md` sebelum menulis Server Action atau akses data.
- Server Action dan Route Handler diperlakukan sebagai endpoint publik: validasi input di dalamnya dan jangan mengandalkan `proxy.ts` untuk otorisasi. Penegakan sebenarnya di RLS.

## Aturan kerja

0. **Baca catatan development dulu (wajib, setiap permintaan)**: `docs/catatan-development-fe.md` (UI, backlog, utang) dan `docs/catatan-development-be.md` (Supabase staging/prod, Auth, migrasi, RLS, store) serta `docs/fase-2/TODO-fase-2.md` (untuk pekerjaan Fase 2). Pekerjaan UI dicatat di FE, backend di BE, yang menyentuh keduanya di keduanya. Jangan menebak sampai mana pekerjaan: kalau tidak ada di sana, cari di arsip (`docs/arsip/log-fe.md`, `log-be.md`; **tidak dimuat otomatis, bisa usang, grep dulu**), lalu Catatan Slicing, atau tanyakan. Di akhir sesi yang mengubah status (fitur selesai, commit atau push, keputusan user, temuan baru), perbarui catatan yang relevan.
   - **Jaga catatan tetap ringkas** (target masing-masing di bawah ±10 KB karena dimuat otomatis): saat memperbarui, pangkas sekalian tanpa menunggu diminta. Simpan paling banyak 2 entri Posisi sekarang per berkas. Semua yang sudah selesai atau tidak relevan dipindah **apa adanya** ke bagian atas/bawah arsip dengan judul bertanggal; log sesi juga ke arsip.
   - **Periksa status sebelum menyalinnya**: `git log origin/develop..` (atau `origin/main..`) dan `npx supabase migration list --remote` untuk klaim seperti "belum di-push" atau "belum diterapkan".
1. **Bahasa**: jawab dan jelaskan dalam Bahasa Indonesia yang profesional. Kode, nama identifier, komentar kode, dan nama tes ditulis dalam **English**. Teks yang tampil ke pembaca (copy UI) tetap Bahasa Indonesia sesuai `docs/`. Sebagian komentar lama di repo masih berbahasa Indonesia; terjemahkan ke English hanya pada berkas yang sedang kamu ubah.
2. **Klarifikasi sebelum eksekusi (wajib)**: untuk fitur baru, perubahan UI/UX, atau perubahan perilaku, pastikan requirement jelas dulu. Ajukan pertanyaan terarah tentang alur (siapa yang melakukan, aksi lanjutan), state kosong dan gagal, batas, dan privasi (siapa boleh membaca data pengguna). Sertakan opsi konkret dengan rekomendasi. Jika jawabannya sudah ada di `docs/catatan-keputusan-client.md` atau PRD, rujuk saja dan jangan ditanyakan lagi.
   - **Jika permintaan punya lebih dari satu tafsiran yang hasilnya berbeda** (lokasi berkas, nama, struktur folder, pendekatan), tanyakan dulu. Jangan memilih sendiri lalu mengerjakannya.
   - Pengecualian hanya untuk perbaikan kecil yang jelas: satu berkas atau satu fungsi, satu tafsiran, tidak mengubah konvensi, struktur, atau konfigurasi. Jika ragu apakah sebuah perubahan termasuk kecil, anggap tidak kecil.
3. **Rencana sebelum perubahan besar (wajib, tunggu persetujuan)**: tampilkan rencana dan **berhenti sampai pengguna menyetujui secara eksplisit**. Jangan mengubah berkas apa pun sebelum itu. Perubahan besar mencakup:
   - perubahan database (sertakan SQL migrasi dan policy RLS di dalam rencana);
   - perubahan yang menyentuh lebih dari satu modul atau lebih dari 5 berkas, termasuk memindahkan atau mengganti nama berkas secara massal;
   - perubahan arsitektur, struktur folder, konvensi proyek, atau konfigurasi (`vitest.config.mts`, `tsconfig.json`, `eslint.config.mjs`, `next.config.ts`, `package.json`, CI);
   - perubahan yang bertentangan dengan aturan atau konvensi yang tertulis di `CLAUDE.md` / `AGENTS.md` ini.

   Rencana memuat: tujuan, daftar berkas yang terdampak, langkah, risiko, cara membatalkan, dan pertanyaan terbuka. Persetujuan untuk satu rencana tidak berlaku untuk rencana lain. Bila instruksi pengguna terdengar sederhana tetapi memenuhi salah satu kriteria di atas, tetap ajukan rencana; kata "pindahkan", "rapikan", atau "refactor" bukan alasan melewatinya.
4. **Dokumentasi**: saat fitur dibuat atau diubah, perbarui `docs/catatan-development-fe.md` atau `-be.md` dan dokumen yang relevan (`DESIGN.md` untuk keputusan desain, `docs/` untuk fitur) dan peta di `CLAUDE.md` & `AGENTS.md`. Catat variabel lingkungan baru di `.env.example`. **Temuan audit keamanan (RM-xx) yang selesai diperbaiki langsung dicatat di `docs/audit/audit-keamanan-2026-12.md` pada sesi yang sama** supaya sesi audit berikutnya tahu posisinya. Berkas itu jangan mengandung rahasia selama repo GitHub publik.
5. **Quality gate sebelum dianggap selesai**: `npm run format:check`, `npm run lint`, `npm run typecheck`, dan `npm test` harus lolos (jalankan `npm run build` untuk perubahan yang menyentuh routing, config, atau server). Perubahan perilaku harus disertai tes baru atau pembaruan tes yang ada. Perubahan database harus disertai tes RLS. Laporkan hasilnya apa adanya; jika ada yang gagal atau dilewati, sebutkan.
   - **Tes terarah saat iterasi (disetujui user 17 November 2026)**: tes penuh lambat (±19 menit, sebagian besar waktu menyalakan jsdom per berkas; jalankan di latar dan jangan bersamaan dengan `build`). Selama mengerjakan sub-langkah, jalankan `tsc`, ESLint pada berkas yang disentuh, dan hanya tes terkait (`npm run test:changed`, `npx vitest related <berkas> --run`, atau satu folder). **Tes penuh dijalankan sekali saat menutup pekerjaan atau sebelum push** dan wajib lolos sebelum menyebut sesuatu selesai. Laporan harus jelas tes mana yang dijalankan: tes terarah tidak boleh disebut "semua tes lolos".
   - **Alur dan aksesibilitas**: setiap layar penuh di luar kerangka aplikasi (Editor, `/tulis`, Kirim karya, dst.) wajib punya jalan keluar yang terlihat. Uji sebagai **alur lintas layar** di peramban nyata dengan klik mouse sungguhan (`Input.dispatchMouseEvent`) **dan** keyboard saja (Tab, Enter, Escape; fokus kembali ke pemicu setelah dialog). Dialog modal yang diikuti `router.push/back` menutup dirinya dulu. Utang placeholder ditutup saat penggantinya ada.
6. **Rekomendasi commit**: di akhir tugas, berikan pesan commit dalam Conventional Commits (`feat`, `fix`, `refactor`, `style`, `chore`, `docs`), bahasa Inggris, dengan blok PowerShell siap pakai:
   ```
   git add <files>
   git commit -m "<title>" -m "- <point 1>" -m "- <point 2>"
   ```
   Jangan commit atau push sendiri kecuali diminta.
7. **Tindakan sulit dibatalkan atau keluar dari mesin**: tanyakan dulu sebelum push, deploy, membuat atau mengubah project di Supabase atau layanan eksternal lain, dan menjalankan migrasi ke database yang bukan lokal (terutama jangan pernah menyentuh produksi `hejuhznagqeayrmautqh` tanpa persetujuan eksplisit).
8. **Jangan mengarang**: nilai kunci, URL project, kredensial, harga, dan kontak darurat tidak boleh dibuat-buat. Gunakan placeholder yang jelas dan minta nilainya ke pengguna.

## Rahasia

- `.env*` di-ignore git. Jangan menampilkan atau menyalin isinya ke respons, dokumen, atau commit.
- `SUPABASE_SECRET_KEY` (service role) hanya boleh dipakai di kode server. Jangan beri prefiks `NEXT_PUBLIC_`.
- Data sensitif diakses lewat server dengan RLS aktif. Jangan mengandalkan penyembunyian di UI sebagai pengganti pembatasan di database.
