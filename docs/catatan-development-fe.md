# Catatan Development RanahMenulis (Front-end)

Sumber status terkini. **Wajib dibaca di awal setiap permintaan, sebelum menyentuh apa pun.** Jangan menebak posisi proyek: kalau yang dicari tidak ada di sini, baca [Catatan Slicing](desain/Catatan%20Slicing.md) (arsip fase slicing) atau tanyakan. Perbarui berkas ini di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`), dicerminkan di [monitoring-feedback.csv](monitoring-feedback.csv). Setiap butir feedback yang dikerjakan wajib diperbarui status dan catatan commit-nya di Google Sheets (via CLI `gsheets`) dan CSV.

Terakhir diperbarui: **5 Desember 2026**. Catatan ini sengaja ringkas; entri lama, backlog yang sudah selesai, dan catatan Backend lama ada di [arsip/log-fe.md](arsip/log-fe.md), tidak dimuat otomatis.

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

- **Perbaikan 6 temuan Fail UAT non-Solo/Antologi/Lomba & temuan minor `FB-UAT-01` selesai & terverifikasi di produksi (4–5 Desember 2026, commit `14aa449` + `04beffe` + migrasi `0029_block_suspended_writes.sql`):** seluruh 6 kasus Fail (`UAT-COM-03`/`FB-UAT-02`, `UAT-COM-06`/`FB-UAT-03`, `UAT-PRJ-05`/`FB-UAT-04` diuji khusus Kelas berbayar, `UAT-PRJ-17`/`FB-UAT-05`, `UAT-ADM-03`/`FB-UAT-06`, `UAT-ADM-08`/`FB-UAT-07`) serta temuan minor `FB-UAT-01` (`UAT-HME-05` pencarian penulis mengandung `_` di `author-lookup.ts` -> commit `04beffe`, `author-lookup.test.ts` 5/5 & re-UAT produksi Pass) kini seluruhnya **Pass & Closed (0 bug terbuka)** di `https://www.ranahmenulis.com`. Delapan kasus khusus Solo/Antologi/Lomba (`UAT-PRJ-07`, `08`, `10`–`14`, `UAT-SEC-05`) ditandai **`N/A` (Out-of-Scope per `FB-0412-03`)**. **Rekap UAT terbaru: 86 Pass, 0 Fail, 0 Blocked, 9 N/A (100% Pass pada 86 kasus aktif)** — Bagian A 14/14, B 6/6, C 18/18, D 15/15, E 7/7, F 10/10 aktif (8 N/A), G 9/9, H 7/7 aktif (1 N/A). Google Sheets (`Feedback` & `UAT - Test Cases`), `docs/monitoring-feedback.csv`, `docs/uat/uat-ranahmenulis.*`, dan `docs/bast/bast-ranahmenulis.*` sudah diperbarui.
- **Perbaikan feedback WA lanjutan (`FB-0412-05`, `FB-0412-06`) selesai & live di produksi (5 Desember 2026, commit `0f24f1f` + migrasi `0030_community_drafts_owner_only.sql`):** (1) `FB-0412-05` (bug draf `/tulis` "Tulisan orang lari ke saya" saat Admin membuka `/tulis`): migrasi `0030` membatasi akses baca `is_admin()` hanya pada `status = 'published'` di `community_posts_select` & `can_read_post()`, serta `useCommunity`/`supabasePostStore.getPost` memfilter draf khusus `authorId` sendiri (`community.test.ts` 9/9 & Vitest lulus); (2) `FB-0412-06`: menaikkan `MAX_POST_CHARS` postingan Community dari `1.500` menjadi `2.000` karakter (`post-model.ts`, `compose-state.test.ts`, `compose-view.test.tsx`).
- **Perbaikan feedback WA 4 Desember 2026 (`FB-0412-01`, `FB-0412-02`, `FB-0412-04`) selesai & live di produksi (commit `205df6c`):** (1) `FB-0412-01` (Google OAuth): `resolveGoogleOAuthOrigin()` di `google-oauth.ts` + route `/api/auth/google` & callback kini menormalisasi apex (`ranahmenulis.com`) dan alias (`ranah-menulis.vercel.app`) ke canonical `NEXT_PUBLIC_SITE_URL` (`https://www.ranahmenulis.com/api/auth/google/callback`) — terverifikasi `308`/`307` di produksi (pastikan URI tersebut juga terdaftar di Google Cloud Console untuk client ID `705642723433-a2cgpijpk0llffogr950jabds8vlqnac`); (2) `FB-0412-02` (Mobile bottom bar Chrome iOS 26): rombak struktural lepas dari `position: fixed` & `transform-gpu` memakai `max-md:h-dvh max-md:overflow-hidden` + inner scroll `[data-app-scroll]` + bottom `<nav>` `shrink-0` pada `AppShell` dan `/tulis` (`ComposeView`/`ComposeForm`) + `useScrollCollapse` mendukung `[data-app-scroll]` — terverifikasi Playwright `390×844` di produksi (menunggu konfirmasi perangkat iPhone fisik); (3) `FB-0412-04` (tautan "Komunitas" sidebar): sudah kosong di `public.platform_settings` produksi sehingga tidak tampil. **`FB-0412-03` (Solo/Antologi/Lomba -> Writing Challenge & Writing Class dari 2 PRD Google Drive) masih `Belum` di sesi terpisah.**
- **UAT end-to-end penuh awal di produksi selesai (4 Desember 2026, 95/95 kasus teruji)** memakai akun seed `.env.seed` dan Playwright (rekap awal 80 Pass, 6 Fail, 8 Blocked, 1 N/A — seluruh 6 Fail kini selesai di `14aa449`, dan 8 kasus Solo/Antologi/Lomba menjadi `N/A` per `FB-0412-03`). **Seluruh data uji buatan akun seed di produksi** (postingan, komentar, marks, laporan/moderasi, naskah Studio, lingkar uji, proyek uji `uat-*-7957`, notifikasi, `audit_log` uji, file storage, & akun sisa `spot-test-*`) **telah dibersihkan pada 5 Desember 2026**, sambil mempertahankan 7 akun `seed-*` utama dalam keadaan bersih/kosong (tautan komunitas Discord dari `UAT-ADM-06` juga tetap nonaktif). Entri `FB-0312-13` s.d. `FB-0312-21` dan riwayat sebelumnya ada di [arsip/log-fe.md](arsip/log-fe.md).
- **Produksi:** `https://ranah-menulis.vercel.app` (domain `www.ranahmenulis.com`). Branch `main`; cek `git status` dan `git log origin/main..` untuk posisi terhadap remote.
- **Hook git:** `pre-commit` = lint-staged; `pre-push` = `typecheck` saja. Tes penuh lewat `npm run check` dan CI.
- **Panduan uji:** `docs/panduan-uji/panduan-uji-pengguna.md` (juga `.html`, `.pdf`), versi web `/panduan-uji.html`. Perbarui bila alur atau nama tombol berubah.
- **Dokumen UAT formal:** `docs/uat/uat-ranahmenulis.md` (`.html`, `.pdf`, `.xlsx`), 95 kasus uji untuk `https://www.ranahmenulis.com` (`RM-UAT-v1.0`, `0` bug terbuka, terisi lengkap & sinkron dengan Google Sheets `UAT - Test Cases`, BAST `001/BAST/RM/XII/2026`, serta pembaruan s.d. `04beffe` & `RM-26`).
- **Dokumen BAST formal:** `docs/bast/bast-ranahmenulis.md` (`.html`, `.pdf`, `.docx`), berita acara serah terima lengkap pasca-UAT (`001/BAST/RM/XII/2026` / `RM-BAST-v1.0`, Yogyakarta, 5 Desember 2026 — Aditya Imam Zuhdi / Beyond Studio ke Feysal Wafiy / RanahMenulis, garansi 6 bulan 3x revisi besar & unlimited perbaikan kecil).

## 2. Sudah selesai (ringkas)

Landing; Beranda; Studio (Dokumen, Editor, Streak, Statistik, riwayat versi, target, sprint, pencarian, arsip, jenis dan tag); Community (rename dari Jelajahi, detail artikel, Tulis postingan, unggah gambar); Grup; Event umum; Projects semua kategori (daftar, QRIS contoh, kirim karya, revisi, dasbor Kelas dan Solo, hasil Lomba, batal daftar, kelas berjalan, testimoni); Profil; Tersimpan dan Notifikasi (termasuk preferensi dan notifikasi pengelola); Akun dan Pengaturan (tanpa backend); semua area Kelola (Editor, Mentor, Organizer, Juri, Admin: pengguna, moderasi, audit, kurasi, pengaturan, grup). Rincian per fitur ada di CLAUDE.md dan Catatan Slicing.

## 3. Backlog dekat (belum dikerjakan)

**Tindak lanjut terbuka:**
- Aktivasi login Google langsung di produksi: isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di Vercel, daftarkan `https://www.ranahmenulis.com/api/auth/google/callback` di Google Cloud Console.
- `FB-0312-10`: minta Feysal Wafiy mengulang "Ikuti" di profil privat lewat Android Chrome (perbaikan `0023` sudah di produksi).
- `FB-0312-13/14`: verifikasi visual di browser dan naskah final Terms of Service dari client.
- Demo Studio sebelum daftar (A1): editor Tiptap ringkas di landing tanpa akun; tautan "Jelajahi Studio" mengarah ke sini (keputusan user 24 November 2026). Belum.
- Sisa dari perombakan UI: uji ponsel fisik, mode gelap, dan klik/keyboard sungguhan di layar yang diubah; `npm run check` dan `npm run build` penuh sebelum rilis besar (satu tes rapuh `studio-search-dialog.test.tsx`, dan `my-projects-view` "names the revision deadline" flaky).
- Sisa Event dan Lingkar: keadaan kosong yang mengulang hero. Multi bahasa: sisa utang di `problemText` (`lib/files`), `RESTORE_ARCHIVED_MESSAGE`, `moderation/reasons.ts`, halaman Organizer Event.

1. **N10** daftar pintasan keyboard (kecil, sudah disetujui client).
2. Ganti kata "galat" menjadi "error" di teks aplikasi (baru panduan yang diganti). Perlu cakupan jelas lebih dulu: kamus `id` dan `en` serta teks di komponen.
3. **N9** gambar kutipan dan **N21** kartu progres: opsional, user belum memintanya, **prioritas paling akhir**.
4. **N26** impor .docx: Fase 2.
5. Cek manual dua hal yang belum terbukti di Vercel: (a) setelah mengisi Peringkat 1 dan Simpan hasil di tab Tahap lomba, layar hasil sempat menulis "1 finalis, 0 pemenang"; kemungkinan isian dari skrip uji tidak terbaca, bisa juga bug; (b) Simpan tautan komunitas di Admin tidak muncul di audit log (mungkin skrip uji).
6. Belum diuji di peramban: buat proyek Organizer sampai Terbitkan, buat event, beri role, tunjuk Admin Grup, tampilan ponsel sungguhan, mode terang di beberapa layar, keyboard N24a.

## 4. Utang dan hal yang menunggu client

- Butir bertanda [usulan] atau [konfirmasi] di PRD belum semuanya disetujui client. Landing belum boleh tayang sebelum butir di Catatan Slicing "Utang sebelum langkah 3" disetujui.
- Konfirmasi client: gambar postingan dan batas unggah 10 MB (`FILE_MAX_BYTES`), baris serif hero, font mono, pita gelap landing, sumber angka social proof, alamat media sosial.
- Nama "Roast My Writing" akan diganti; client minta menunggu sampai pekerjaan selesai. Jangan diganti sekarang.
- Utang teknis: `simplify` untuk 6g-1 dan 6g-2; audit belum mencatat pembayaran, keputusan submission, dan penilaian (SEC-10); video hero versi Indonesia; tab Proyek di profil (butuh persetujuan penulis); bukti transfer, harga ringgit, dan refund; audit aksesibilitas dan alur menyeluruh; tinjauan UI/UX (masukan Fahmi: Beranda, alur dasbor, garis pemisah).
- Hal yang "perlu dibahas" client tidak boleh dibangun (lihat CLAUDE.md, Keputusan Lembar Novlr).


## 5. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-fe.md](arsip/log-fe.md). **Tidak dimuat otomatis; baca hanya bila perlu** (mis. menelusuri alasan sebuah keputusan), dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
