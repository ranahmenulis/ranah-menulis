# Berita Acara Serah Terima (BAST) Pekerjaan — RanahMenulis

## 1. Kontrol & Identitas Dokumen

| Atribut | Keterangan |
| --- | --- |
| **Nomor Dokumen** | `001/BAST/RM/XII/2026` |
| **Kode / Versi Dokumen** | `RM-BAST-v1.0` (Versi 1.0) |
| **Tanggal Serah Terima** | Sabtu, 5 Desember 2026 |
| **Nama Proyek** | RanahMenulis (Ekosistem Digital Penulis, Komunitas Literasi & Penerbitan Buku) |
| **Alamat Produksi** | <https://www.ranahmenulis.com> (cermin Vercel: <https://ranah-menulis.vercel.app>) |
| **Dokumen Acuan** | Keputusan Client (`catatan-keputusan-client.md`), PRD v0.2, MVP Scope, dan UAT `RM-UAT-v1.0` |
| **Dasar Kontrak / SPK** | Kesepakatan Pengerjaan & Pembayaran Uang Muka (DP) QRIS BCA Syariah tanggal **13 November 2026** kepada **Beyond Studio** (No. Ref. `BCA090873095`, nominal Rp1.000.000,00; tanggal mulai pengerjaan: **13 November 2026**) |

---

## 2. Identitas Para Pihak

Pada hari ini, **Sabtu**, tanggal **5**, bulan **Desember**, tahun **2026**, bertempat di **Yogyakarta**, kami yang bertanda tangan di bawah ini:

### Pihak Pertama (Tim Pengembang / Penyedia Jasa)

| Atribut | Keterangan |
| --- | --- |
| **Nama Lengkap** | Aditya Imam Zuhdi |
| **Jabatan / Peran** | Founder / Lead Developer |
| **Instansi / Tim** | Beyond Studio *(Tim Pengembang RanahMenulis)* |
| **Alamat** | Jl. Kusuma No.IV / 616, Baciro, Kec. Gondokusuman, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55225 |
| **Nomor Telepon** | `081927070239` |

*Selanjutnya disebut sebagai **PIHAK PERTAMA**.*

### Pihak Kedua (Pemberi Kerja / Client)

| Atribut | Keterangan |
| --- | --- |
| **Nama Lengkap** | Feysal Wafiy & Agile Fahmi |
| **Jabatan / Peran** | Founder / Product Owner & Perwakilan RanahMenulis |
| **Instansi / Entitas** | RanahMenulis *(pembayaran DP tercatat atas nama Muhammad Agil Fahmi)* |
| **Kontak** | Feysal Wafiy (`+971 54 218 7975`) · Agile Fahmi (`+62 898-1543-434`) · `support@ranahmenulis.com` |

*Selanjutnya disebut sebagai **PIHAK KEDUA**.*

---

## 3. Pernyataan Penyelesaian, Hasil UAT & Serah Terima

1. **PIHAK PERTAMA** telah melaksanakan pengembangan aplikasi web **RanahMenulis (MVP)** sejak tanggal **13 November 2026**, meliputi sistem web, basis data, kode sumber, serta dokumentasi pengujian dan teknis sesuai kesepakatan ruang lingkup proyek.
2. **Tim QA Beyond Studio (`Beyond Studio Tester`)** telah melaksanakan pengujian penerimaan pengguna *end-to-end* (*User Acceptance Testing* / UAT) di lingkungan produksi berdasarkan dokumen **`RM-UAT-v1.0`** ([`uat-ranahmenulis.md`](../uat/uat-ranahmenulis.md)) yang mencakup **95 kasus uji** pada **8 bagian pengujian** (`UAT-ACC`, `UAT-HME`, `UAT-STD`, `UAT-COM`, `UAT-GRP`, `UAT-PRJ`, `UAT-ADM`, dan `UAT-SEC`). Pihak **PIHAK KEDUA** tidak terlibat langsung dalam eksekusi pengujian E2E tersebut; laporan lengkap beserta bukti tangkapan layar diserahkan untuk ditinjau dan diterima oleh **PIHAK KEDUA**.
3. Berdasarkan hasil pelaksanaan UAT di produksi serta pemutakhiran ruang lingkup pasca-UAT (pengecualian modul **Solo**, **Antologi**, dan **Lomba** sesuai `FB-0412-03`), para pihak menyatakan status penerimaan pekerjaan sebagai berikut:

| Parameter Penerimaan UAT | Hasil |
| --- | --- |
| **Acuan Dokumen UAT** | `RM-UAT-v1.0` — Eksekusi & Re-UAT Produksi: **4 Desember 2026** *(Pemutakhiran cakupan: 5 Desember 2026)* |
| **Pelaksana Uji E2E (Tester)** | **Beyond Studio Tester** *(Tim QA Beyond Studio — pihak Client tidak ikut mengeksekusi pengujian E2E UAT)* |
| **Rekapitulasi Kasus Uji (95 Kasus)** | **Pass: 86 · Fail: 0 · Blocked: 0 · N/A: 9** *(100% Pass pada 86 kasus aktif; 8 kasus Solo/Antologi/Lomba menjadi `N/A` sesuai `FB-0412-03` + 1 kasus `N/A` QRIS otomatis opsional)* |
| **Keputusan Akhir UAT** | ☐ **Diterima (Accepted)** · ☑ **Diterima dengan Catatan Minor (Accepted with Minor Notes)** |
| **Catatan Persetujuan** | Seluruh 7 temuan UAT (`FB-UAT-02`–`07` pada `14aa449` + migrasi `0029` & temuan minor `FB-UAT-01`/`UAT-HME-05` pada `04beffe`) telah diperbaiki & lulus re-UAT (**0 bug terbuka**), seluruh feedback WA s.d. `FB-0412-06` selesai (`0f24f1f` + migrasi `0030`), seluruh data uji akun seed telah dibersihkan (5 Desember 2026), dan 2 butir tindak lanjut pasca-rilis tercatat pada **Bagian 6.3**. |

4. Dengan ditandatanganinya Berita Acara Serah Terima ini, **PIHAK PERTAMA** menyerahkan seluruh hasil pekerjaan sebagaimana tercantum pada **Bagian 4** dan **Bagian 5** kepada **PIHAK KEDUA**, dan **PIHAK KEDUA** menerima hasil pekerjaan tersebut dalam kondisi baik dan berfungsi sesuai ruang lingkup MVP yang disepakati.

---

## 4. Rincian Hasil Pekerjaan (*Deliverables*) yang Diserahterimakan

| No | Kategori Deliverable | Rincian & Spesifikasi Teknis | Lokasi / Referensi | Status |
| :---: | --- | --- | --- | :---: |
| **1** | **Aplikasi Web Produksi (MVP)** | Aplikasi monolith **Next.js 16** (App Router, TypeScript) + **Tailwind CSS v4** + **Supabase**, mencakup:<br>• **Autentikasi & Legal:** Landing, pemilih bahasa pertama (`ID`/`EN`), halaman `/pedoman-komunitas` & `/syarat-ketentuan`, daftar/masuk email & Google OAuth (dengan kanonisasi origin `NEXT_PUBLIC_SITE_URL`), verifikasi, `/mulai`, `/pengaturan`, lapor masalah (tersinkron ke Supabase), dan hapus akun.<br>• **Beranda & Navigasi:** Beranda 3 kolom, *Product Tour* (8 panduan), Pencarian Penulis (`Ctrl+K`), responsif desktop/ponsel (bottom bar mobile non-`fixed` dalam kontainer `h-dvh`), mode terang & gelap, dwibahasa `ID`/`EN`.<br>• **Ranah Studio & Streak:** Editor Tiptap rich text, tata letak per dokumen (A5, Times New Roman/Inter/Merriweather), Page Preview A5, Mode Fokus, sprint timer, riwayat versi 3 hari, ekspor PDF/DOCX, impor `.docx`, Buku & urutan bab, arsip/sampah, sinkronisasi lintas perangkat, deteksi konflik 2 tab, Streak & notifikasi target harian, serta Statistik menulis.<br>• **Ranah Community & Lingkar Menulis:** Ruang Kata (tulis/edit 10 menit/hapus postingan maks. 2.000 karakter + 1 gambar, isolasi draf per penulis), apresiasi, simpan, komentar/balasan/tombstone, lapor konten, Profil publik/privat + persetujuan follow, Tersimpan, Notifikasi, serta Lingkar Menulis (publik, privat, unlisted, Tantangan Admin RM, leaderboard otomatis, hubungkan naskah).<br>• **Ranah Projects & Pengelola:** Katalog & alur *end-to-end* untuk **Kelas Menulis**, pembayaran QRIS tahanan kursi 2 jam, serta dasbor **Organizer** (konfirmasi pembayaran lintas akun & kurasi testimoni) dan **Mentor** *(kategori Antologi, Solo, & Lomba dikecualikan per `FB-0412-03`)*.<br>• **Panel Administrator & Super Admin:** Manajemen peran, penangguhan akun (UI & RLS), moderasi laporan, kurasi, pengaturan tautan komunitas (kosong secara default), kelola lingkar, laporan masalah, dan audit log baca-saja. | Produksi: <https://www.ranahmenulis.com><br>Cermin: <https://ranah-menulis.vercel.app> | ☐ Diterima |
| **2** | **Kode Sumber (*Source Code*)** | Repositori Git branch `main` (commit kode aplikasi **`04beffe`**), meliputi:<br>• Kode aplikasi `src/` dengan batas struktur & aturan kualitas (`ESLint`, `Prettier`, `TypeScript`).<br>• Skrip bantu: `scripts/seed-test-accounts.mjs` & `scripts/auth-email-check.mjs`.<br>• Suite pengujian otomatis (`Vitest` unit/komponen & tes RLS `tests/rls/`).<br>• Pipeline CI (`.github/workflows/ci.yml`). | Repositori Git (`main`)<br><https://github.com/ranahmenulis/ranah-menulis> | ☐ Diterima |
| **3** | **Basis Data & Skema Supabase** | Proyek database **Supabase** terkelola melalui migrasi SQL berurutan **`0001` s.d. `0030_community_drafts_owner_only.sql`**, mencakup:<br>• Skema seluruh tabel inti, trigger penjaga integritas, RPC aman, dan view publik (`public_profiles`).<br>• Kebijakan *Row Level Security* (RLS) aktif pada seluruh tabel & penyimpanan (*Storage*), termasuk pemblokiran penulisan untuk akun tertangguh (`0029`) dan isolasi draf postingan per pemilik (`0030`). | `supabase/migrations/` (`0001`–`0030`)<br>Project ID: `hejuhznagqeayrmautqh` | ☐ Diterima |
| **4** | **Dokumentasi Produk, Teknis & Pengujian** | Paket dokumentasi lengkap di dalam repositori:<br>• **Arsitektur & Panduan Dev:** `README.md`, `CLAUDE.md`, `DESIGN.md`, `docs/arsitektur-fitur.md`.<br>• **Produk & Keputusan:** `docs/catatan-keputusan-client.md`, `docs/prd/` (PRD v0.2), `docs/produk/` (PRD Ringkas, MVP Scope, Brief Desain, Copy Landing).<br>• **Panduan Uji:** `docs/panduan-uji/` (`.md`, `.html`, `.pdf`) & `/panduan-uji.html`.<br>• **UAT Formal:** `docs/uat/uat-ranahmenulis.{md,html,pdf,xlsx}` & `docs/uat/hasil-bagian-*.tsv` (`RM-UAT-v1.0`).<br>• **BAST Formal:** `docs/bast/bast-ranahmenulis.{md,html,pdf,docx}` (`RM-BAST-v1.0`).<br>• **Catatan Dev & Feedback:** `docs/catatan-development-fe.md`, `docs/catatan-development-be.md`, `docs/monitoring-feedback.csv`. | Direktori `docs/` di repositori | ☐ Diterima |

---

## 5. Serah Terima Akses, Akun & Konfigurasi Infrastruktur

*Catatan keamanan: dokumen ini tidak mencantumkan nilai kunci rahasia, kata sandi, atau isi berkas `.env`. Kredensial dan alih kepemilikan akses diserahkan secara terpisah melalui jalur aman.*

| No | Layanan / Aset | Ruang Lingkup Akses & Pengelolaan | Status Serah Terima | Keterangan / PIC |
| :---: | --- | --- | --- | --- |
| **1** | **Repositori GitHub** | Hak akses Admin / Owner repositori `ranahmenulis/ranah-menulis` | ☐ Diserahkan · ☐ Tetap Bersama | Akun GitHub `ranahmenulis` / Client |
| **2** | **Hosting Vercel & Domain** | Akses proyek Vercel `ranahmenulis/ranah-menulis`, domain `www.ranahmenulis.com`, & seluruh env produksi (termasuk `GOOGLE_*`, `NEXT_PUBLIC_SITE_URL`) | ☐ Diserahkan · ☐ Tetap Bersama | Tim Vercel `ranahmenulis` / Client |
| **3** | **Supabase (Database, Auth, Storage)** | Hak akses Owner / Admin pada proyek `hejuhznagqeayrmautqh` & penetapan Super Admin awal | ☐ Diserahkan · ☐ Tetap Bersama | Akun Supabase Client |
| **4** | **VPS & Gateway QRIS (`ranah-pay`)** | Instans PaymentGT (`/home/ubuntu/ranah-pay`, Caddy `ranah-pay.43-156-115-161.sslip.io`) & env `PAYMENTGT_*` | ☐ Diserahkan · ☑ Menunggu Client | Membutuhkan `session.json` Shopee client untuk aktivasi |
| **5** | **Google Cloud Console (OAuth)** | Konfigurasi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, & redirect URI `https://www.ranahmenulis.com/api/auth/google/callback` | ☐ Diserahkan · ☑ Sudah Aktif / Tetap Bersama | Env Vercel & Authorized Redirect URIs Console sudah aktif (`FB-0412-01`) |
| **6** | **Layanan Email (Resend / SMTP)** | Verifikasi domain `ranahmenulis.com` di Resend, pengisian `RESEND_API_KEY` di Vercel, & Custom SMTP di Supabase Dashboard | ☐ Diserahkan · ☑ Sudah Aktif / Tetap Bersama | Domain Verified di Resend, Custom SMTP Supabase aktif (*Delivered* untuk verifikasi & reset sandi), & `RESEND_API_KEY` aktif di Vercel (pengirim default `noreply@ranahmenulis.com`) |
| **7** | **Akun Peran Contoh & Tracker** | 7 akun uji `seed-*@seed.ranahmenulis.test` & akses Google Sheets *Monitoring Feedback & UAT* | ☑ Diserahkan · ☐ Tidak Berlaku | Seluruh data uji seed telah dibersihkan (5 Desember 2026); 7 akun seed disimpan kosong/bersih (bisa dihapus via `--cleanup`) |

---

## 6. Batasan Ruang Lingkup (*Out-of-Scope*) & Tindak Lanjut Terbuka

### 6.1 Butir di Luar Cakupan MVP (Tidak Termasuk Serah Terima Tahap Ini)

Sesuai dokumen keputusan client (`catatan-keputusan-client.md`), `MVP Scope`, `RM-UAT-v1.0`, serta pembaruan ruang lingkup `FB-0412-03`, item berikut berada di luar serah terima MVP tahap ini:

1. **Event Umum** (`/event`) — sengaja disembunyikan dengan tampilan status *Segera hadir*.
2. **Modul Marketplace** — dijadwalkan untuk fase pengembangan pasca-MVP.
3. **Fitur AI di dalam Aplikasi** — tidak dibangun sesuai keputusan client.
4. **Modul Solo, Antologi, dan Lomba (`FB-0412-03`)** — dikecualikan dari cakupan UAT (`N/A`) sesuai keputusan client untuk dihapus dan digantikan dengan **Writing Challenge** serta **Writing Class**.
5. **Pengembangan Fase 2 Lainnya** — pembayaran mata uang Ringgit (`MYR`), pengembalian dana otomatis, sertifikat kelas, catatan riset/profil tokoh, penamaan ulang *"Roast My Writing"* (menunggu keputusan nama pengganti dari client), serta pengemasan aplikasi native Play Store / App Store.

### 6.2 Hal yang Menunggu Tindak Lanjut / Aktivasi Client di Produksi

| No | Item | Kondisi Saat Serah Terima | Langkah Aktivasi oleh Client / Tim |
| :---: | --- | --- | --- |
| **1** | **Sinkronisasi rilis & pembersihan pasca-UAT** | Branch `main` s.d. commit **`04beffe`**, migrasi **`0001`–`0030`** di Supabase produksi, & deploy Vercel `www.ranahmenulis.com` sudah aktif; seluruh temuan UAT `Closed` & data uji seed telah dibersihkan | Rilis & pembersihan database produksi sudah selesai; siap dipakai pengguna nyata |
| **2** | **Login Google Langsung (`FB-0312-18`, `FB-0412-01`)** | Sudah aktif di Vercel (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_SITE_URL`), URI callback sudah terdaftar di Google Cloud Console, & origin apex/alias otomatis dikanonisasi | Sudah siap digunakan di `https://www.ranahmenulis.com/masuk` dan `/daftar` |
| **3** | **Gateway QRIS Mandiri (`ranah-pay`)** | Tanpa `PAYMENTGT_*`, layar `/bayar` menampilkan QR contoh berlabel dan pembayaran diverifikasi manual oleh Organizer | Client menyiapkan `session.json` Shopee lewat `tokensession.exe`, aktifkan kontainer VPS, uji nominal Rp1.000, dan isi `PAYMENTGT_*` di Vercel |
| **4** | **Email Transaksional Mandiri (Resend)** | Domain `ranahmenulis.com` sudah *Verified* di Resend (aktif sejak 2 Desember 2026), Custom SMTP Supabase Auth aktif (*Delivered* untuk verifikasi & reset sandi), dan `RESEND_API_KEY` sudah terpasang di Vercel (`Production` & `Preview`; pengirim default `RanahMenulis <noreply@ranahmenulis.com>`) | Sudah aktif untuk email Auth produksi (verifikasi pendaftaran & reset sandi); `RESEND_FROM_EMAIL` opsional bila ingin mengubah alamat pengirim default |
| **5** | **Naskah Final Terms of Service & Butir `[usulan]`** | `/syarat-ketentuan` memuat draf awal; beberapa batas (mis. batas dokumen akun gratis, `FILE_MAX_BYTES` 10 MB) masih bersifat sementara | Client menyerahkan naskah hukum final Terms of Service dan mengonfirmasi angka batas produk yang diinginkan |

### 6.3 Daftar Tindak Lanjut Pasca-UAT & Garansi (*Open Follow-Ups*)

*(Catatan: seluruh 7 temuan UAT `FB-UAT-01` s.d. `FB-UAT-07` telah diperbaiki dan berstatus `Closed` pada `14aa449` + `04beffe`; `0` bug terbuka).*

| ID Catatan | Referensi UAT / Modul | Deskripsi Tindak Lanjut | Penanggung Jawab | Target Selesai |
| :---: | --- | --- | --- | --- |
| `NOTE-01` | `FB-0412-02` (Mobile UI) | Rombak layout mobile non-`fixed` (`h-dvh`) sudah live (`205df6c`) dan lolos Playwright `390×844`; menunggu konfirmasi uji fisik Chrome iPhone 26 | Client & Beyond Studio | Konfirmasi pasca-rilis |
| `NOTE-02` | `FB-0412-03` (Projects PRD) | Penggantian Solo, Antologi, & Lomba menjadi **Writing Challenge** dan **Writing Class** sesuai 2 PRD di Google Drive (ditindaklanjuti terpisah / kuota revisi besar) | Beyond Studio & Client | Sesuai jadwal kerja lanjutan |

---

## 7. Masa Garansi / Pemeliharaan (*Warranty Period*)

1. **PIHAK PERTAMA** memberikan masa garansi dan pemeliharaan selama **6 (enam) bulan kalender** terhitung sejak tanggal penandatanganan Berita Acara Serah Terima ini (**5 Desember 2026 s.d. 5 Juni 2027**).
2. Ruang lingkup layanan selama masa garansi mencakup:
   - **Perbaikan kecil & perbaikan cacat (*bug fixing*) tanpa batas (*unlimited*):** penanganan *bug/error* fungsional, penyesuaian tampilan minor, serta stabilisasi pada fitur-fitur yang termasuk dalam **Bagian 4** dan telah didefinisikan pada dokumen **`RM-UAT-v1.0`**.
   - **Maksimal 3 (tiga) kali revisi besar:** penyesuaian alur utama, restrukturisasi modul, atau perubahan fitur berskala besar yang disepakati bersama oleh kedua belah pihak dalam periode garansi (perubahan di luar kuota 3x revisi besar dapat diatur melalui kesepakatan kerja terpisah).
3. Garansi **tidak mencakup** gangguan akibat layanan pihak ketiga (Vercel, Supabase, Google OAuth, PaymentGT/Shopee, Resend, penyedia domain/DNS) atau perubahan kode/konfigurasi yang dilakukan di luar sepengetahuan **PIHAK PERTAMA**.

---

## 8. Penutup & Lembar Pengesahan (*Sign-Off*)

Demikian Berita Acara Serah Terima (BAST) ini dibuat dengan sebenar-benarnya dalam rangkap **2 (dua)** yang masing-masing mempunyai kekuatan hukum yang sama, untuk dipergunakan sebagaimana mestinya oleh **PIHAK PERTAMA** dan **PIHAK KEDUA**.

| Peran | Nama Lengkap | Jabatan / Pihak | Tanda Tangan | Tanggal |
| --- | --- | --- | --- | --- |
| **PIHAK PERTAMA**<br>*(Yang Menyerahkan)* | Aditya Imam Zuhdi | Founder / Lead Developer — Beyond Studio (`081927070239`) | | 5 Desember 2026 |
| **PIHAK KEDUA (1)**<br>*(Yang Menerima)* | Feysal Wafiy | Founder / Product Owner — RanahMenulis (`+971 54 218 7975`) | | 5 Desember 2026 |
| **PIHAK KEDUA (2)**<br>*(Yang Menerima)* | Agile Fahmi | Perwakilan RanahMenulis (`+62 898-1543-434`) | | 5 Desember 2026 |
| **Pelaksana QA / Uji E2E** *(Opsional)* | Beyond Studio Tester | Tim QA — Beyond Studio *(Pelaksana UAT E2E)* | | 4 Desember 2026 |
