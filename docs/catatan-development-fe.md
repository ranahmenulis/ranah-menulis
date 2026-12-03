# Catatan Development RanahMenulis (Front-end)

Sumber status terkini. **Wajib dibaca di awal setiap permintaan, sebelum menyentuh apa pun.** Jangan menebak posisi proyek: kalau yang dicari tidak ada di sini, baca [Catatan Slicing](desain/Catatan%20Slicing.md) (arsip fase slicing) atau tanyakan. Perbarui berkas ini di akhir setiap sesi yang mengubah status.

**Source of truth pelacakan feedback development:** Google Sheets [**RanahMenulis - Monitoring Feedback**](https://docs.google.com/spreadsheets/d/1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ/edit?gid=0#gid=0) (ID: `1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`, tab `Feedback`), dicerminkan di [monitoring-feedback.csv](monitoring-feedback.csv). Setiap butir feedback yang dikerjakan wajib diperbarui status dan catatan commit-nya di Google Sheets (via CLI `gsheets`) dan CSV.

Terakhir diperbarui: **4 Desember 2026** (paling akhir: `FB-0312-20` & `FB-0312-21` selesai di lokal; `FB-0312-19` selesai & di-push ke `main` `6650ff8`; sebelumnya `FB-0312-15` s.d. `18`).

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

- **`FB-0312-15` s.d. `FB-0312-18`** (3 Desember 2026, Feysal Wafiy & Agile Fahmi): selesai di lokal, **belum di-commit/push**; migrasi `0026_writing_groups_challenge_guard.sql` sudah diterapkan ke production. Favicon `R` hitam lebih kecil (`icon.png`); Lingkar Tantangan khusus Admin RM dengan durasi `30/45/60/90` atau 1–365 hari; bagian `Anggota` disembunyikan dan Leaderboard memakai foto + `@username` yang bisa diklik; login Google langsung lewat `/api/auth/google` (fallback ke Supabase OAuth bila env kosong). Tindak lanjut: lihat Backlog bagian "Tindak lanjut terbuka".
- **`FB-0312-13` & `FB-0312-14`** (3 Desember 2026): selesai di lokal, **belum di-commit/push**; migrasi `0024` sudah diterapkan ke production. Halaman `/pedoman-komunitas` dan `/syarat-ketentuan` (id/en), seksi *Tentang RanahMenulis* di `/pengaturan`, checkbox persetujuan di `/daftar` dan `/mulai`, `locale` dan `termsAcceptedAt` di `profiles.prefs`, tour `ecosystem` di `/beranda`, `SUPPORT_EMAIL`. Gate: format, lint, typecheck, Vitest akun/i18n/tour/legal lulus. Tindak lanjut: lihat Backlog.
- Entri `FB-0312-06`, `09`, `10`, `11` dan sebelumnya ada di [arsip/log-fe.md](arsip/log-fe.md).
- **Produksi:** `https://ranah-menulis.vercel.app`. Branch `main`; cek `git status` dan `git log origin/main..` untuk posisi terhadap remote (angka commit di catatan cepat usang).
- **Hook git:** `pre-commit` = lint-staged; `pre-push` = `typecheck` saja. Tes penuh lewat `npm run check` dan CI.
- **Panduan uji:** `docs/panduan-uji/panduan-uji-pengguna.md` (juga `.html`, `.pdf`), versi web `/panduan-uji.html`, berkas contoh `/contoh-naskah.txt` dan `.pdf`. Diuji di Vercel lewat Chrome CDP pada 21 November 2026. Perbarui panduan bila alur atau nama tombol berubah.
## 2. Sudah selesai (ringkas)

Landing; Beranda; Studio (Dokumen, Editor, Streak, Statistik, riwayat versi, target, sprint, pencarian, arsip, jenis dan tag); Community (rename dari Jelajahi, detail artikel, Tulis postingan, unggah gambar); Grup; Event umum; Projects semua kategori (daftar, QRIS contoh, kirim karya, revisi, dasbor Kelas dan Solo, hasil Lomba, batal daftar, kelas berjalan, testimoni); Profil; Tersimpan dan Notifikasi (termasuk preferensi dan notifikasi pengelola); Akun dan Pengaturan (tanpa backend); semua area Kelola (Editor, Mentor, Organizer, Juri, Admin: pengguna, moderasi, audit, kurasi, pengaturan, grup). Rincian per fitur ada di CLAUDE.md dan Catatan Slicing.

## 3. Backlog dekat (belum dikerjakan)

**Tindak lanjut terbuka (dari entri Posisi yang dipangkas, 3–4 Desember 2026):**
- `FB-0312-20` & `FB-0312-21`: selesai di lokal (**belum di-commit/push**); terapkan migrasi `0027_community_post_edit_window.sql` ke Supabase production setelah persetujuan user.
- Aktivasi login Google langsung di produksi: isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di Vercel, daftarkan `https://www.ranahmenulis.com/api/auth/google/callback` di Google Cloud Console.
- `FB-0312-10`: minta Feysal Wafiy mengulang "Ikuti" di profil privat lewat Android Chrome (perbaikan `0023` sudah di production, tes RLS 8/8).
- `FB-0312-13/14`: `npm run build` di luar sandbox, verifikasi visual di browser, naskah final Terms of Service dari client, lalu commit dan push `FB-0312-13` s.d. `18`.


000. **(SELESAI 29 November 2026, belum di-commit; sisa: keadaan kosong Event dan Lingkar yang mengulang hero, lihat Posisi sekarang)** Enhancement tampilan hasil masukan Wafiy 29 November: yang baru dibuat sengaja polos dan terasa generik. Tombol tulis melayang (`WriteButton`), form Tulis postingan (lembar tulis, penghitung 500 kata yang bergerak, keadaan kosong berilustrasi unik dan berwarna, pratinjau pembaca, layar sukses berperayaan), tiga tab Community, dan ruang kosong di halaman Lingkar setelah kartu Tulisan dihapus. Aturan: token warna saja, id dan en, tanpa fitur baru, rencana dan persetujuan dulu, uji klik dan keyboard di Chrome (1280 dan 390, terang dan gelap), perbarui DESIGN.md 6.3 dan 6.8. Rincian di `docs/desain/Prompt Lanjut Slicing.md`.

00. **Masukan client setelah uji (22 November 2026)**: rincian dan jawaban client di `docs/catatan-keputusan-client.md` bagian "Masukan client setelah uji". Kesimpulan dan solusi (keputusan user, 22 November 2026). Urutan kerja yang disarankan: 1 sampai 4, lalu 5, lalu 7 sampai 10, lalu 6, lalu 12 dan 13 bersama backend. Butir yang menyentuh lebih dari 5 berkas wajib rencana dan persetujuan dulu.
    1. **Tahanan kuota 24 jam menjadi 2 jam**: `HOLD_MS` kini 2 jam; teks di formulir daftar, panduan uji (md, manual, html), dan tes disesuaikan. **Selesai 22 November 2026**, belum di-commit.
    2. **Hapus tab Profil dari bilah bawah ponsel** (empat tab + tombol Tulis): Avatar ternyata hanya tautan ke Pengaturan, jadi kini menu (`app-shell/account-menu.tsx`: Profil saya, Tersimpan, Pengaturan akun) di semua lebar layar; bilah bawah empat kolom. **Selesai 22 November 2026**, belum di-commit. Belum dilihat di ponsel nyata.
    3. **Chip kategori Community disembunyikan dulu** (Trending Today dan seterusnya; diganti fitur roasting dan writer battle di Fase 2). Catatan: kurasi Editor's Picks kehilangan tempat tampil publik selama chip tersembunyi. Dilakukan lewat `CATEGORY_CHIPS_VISIBLE = false` di `community/categories.ts` (kategori dan aturannya tetap di kode). **Selesai 22 November 2026**, belum di-commit.
    4. **Grup Penulis, Event, dan undangan grup pindah dari Beranda ke Community**: hapus blok "Bersama penulis lain" dan undangan di `home/home-rail.tsx`, pasang tautannya di Community. "Fitur tersembunyi" dibaca: bila ditaruh di Beranda ia sulit ditemukan, jadi dipindah supaya terlihat. **Selesai 22 November 2026**, belum di-commit: `community-links.tsx` di Community (Event, Grup Penulis, undangan); Beranda tinggal Tulis postingan dan tautan komunitas luar. Notifikasi "diundang ke grup" belum ada (usulan butir terpisah).
    5. **Multi bahasa Indonesia dan Inggris dilengkapi di semua halaman** (rencana bertahap disetujui 22 November 2026: fase 1 dasar, 1b judul tab, lalu Beranda/Tersimpan/Notifikasi/Profil, Community, Studio, Projects, Kelola; semua area wajib punya Inggris, tanggal dan angka mengikuti bahasa, judul tab ikut diterjemahkan, review bahasa Inggris diajukan ke user/client setelah fase 2). **Fase 1 selesai (belum di-commit)**: `lib/i18n/format.ts` dan `use-format.ts`, `components/ui/common-text.tsx`, kamus `common` (loading, retry, notifications, closeNotification), `states.tsx`/`toast.tsx`/`count-up.tsx`/`top-bar.tsx`/`studio-mockup.tsx`/`format-size.ts` memakai kamus atau helper locale, Server Action daftar tunggu mengembalikan kode galat (`nameRequired`, `emailRequired`, `emailInvalid`) yang dipetakan `landing.waitlist.form.errors`. **Fase 1b selesai (belum di-commit)**: judul tab diterjemahkan. `lib/i18n/titles/{id,en}.ts` (±60 nama halaman), `lib/i18n/metadata.ts` (`pageTitle(...keys)` dan `titleWith(lead, keys, prefix?)`), 51 halaman diganti dari `export const metadata` ke `generateMetadata` lewat skrip, lima halaman proyek dinamis (bayar, daftar, dasbor, hasil, kirim) dengan awalan terjemahan; format tetap "Nama halaman · RanahMenulis". Uji coba dua halaman dan build produksi lulus lebih dulu (halaman tetap Partial Prerender). Dikecualikan: `sistem-desain` (hanya development) dan judul bawaan di root layout. Tes baru `tests/lib/i18n/metadata.test.ts`. **Fase 3 selesai (belum di-commit, 22 November 2026, sesi lanjutan)**: Community dua bahasa. Kamus baru di `features/community/copy/` (`shared`, `discover`, `post`, `compose`, `groups`, `events`, tiap `-id` dan `-en`), terdaftar di `dictionaries.ts`; `postLabel(post, labels?)` dan hook `usePostLabel` (label jenis dan genre diterjemahkan, nilai tersimpan tetap Indonesia); semua pemanggil `formatAgo`/`formatDay`/`formatAbsolute` memakai locale; hasil aksi Grup dan Event membawa `code` (`groups/group-messages.ts`, `events/event-messages.ts`; `message` tetap teks Indonesia sebagai cadangan, layar menerjemahkan lewat `groupMessage` dan `eventMessage`); `groupErrors` kini mengembalikan kode; `missingHint(state, copy, locale)`; `event-face` dan `formatEventTime` menerima `locale`; producer notifikasi Community (laporan baru, Editor's Picks, tulisan atau komentar disembunyikan) memakai `message`; `ReasonDialog` (Kelola) dan `GroupManagement` ikut dua bahasa karena tampil di halaman Grup; `DirectEditor` dipasang ulang saat bahasa berganti (kunci memuat locale). Sisa utang: `problemText` di `lib/files` (pesan unggahan gambar, dipakai juga Projects dan Organizer) dan `RESTORE_ARCHIVED_MESSAGE` Studio masih Indonesia di jalur selain Community, `moderation/reasons.ts` dan layar moderasi Admin (fase 6), `categories.ts` (chip disembunyikan; teksnya sudah di kamus `discover.categories`), halaman Organizer Event (fase 6). Semula: audit teks yang masih Indonesia saja (Beranda, Studio, Community, Projects, Akun; Kelola terakhir; teks contoh fixture boleh tetap), lalu pindah per fitur ke kamus. Perlu rencana bertahap. Belum.
    6. **Demo Studio sebelum daftar (A1)**: editor Tiptap ringkas di landing tanpa akun, tidak tersimpan, dengan ajakan daftar. Usulan tim, client belum menjawab. Belum. **24 November 2026: user memutuskan tautan "Jelajahi Studio" (poin 6 masukan Wafiy) mengarah ke demo ini; digarap sesi berikutnya bersama masukan isi landing (butir 16).**
    16. **Masukan isi landing dari Wafiy (24 November 2026)**: **selesai di kode** (empat commit lokal, lihat Posisi sekarang); foto diganti komponen dan ilustrasi aplikasi. Sisa: demo Studio (butir 6), tinjauan client dan bahasa Inggris.
    7. **Studio, folder dan dokumen dipisah**: sebagian besar sudah ada (folder satu tingkat, pindah dokumen); cek membuat dokumen langsung di dalam folder. Belum.
    8. **Studio, folder = naskah buku** dengan judul dan cover (opsional; unggah gambar atau otomatis dari judul), dokumen = bab, urutan bab manual, total kata buku. `StudioFolder` kini hanya `id`, `name`, `createdAt`. Belum, perlu rencana.
    7 dan 8 **selesai di kode 23 November 2026** (di-commit): dokumen baru dari dalam folder ditambahkan di `6ccab15`; folder = naskah buku dengan judul, sampul opsional (unggah dari awal), bab berurutan, total kata. Rincian di CLAUDE.md butir "Naskah buku". Uji Chrome klik mouse dan keyboard sungguhan lulus 21 dari 21 (dialog sampul, validasi, urutan bab, fokus, muat ulang, 375 px); sempat menemukan fokus yang hilang di ujung daftar, sudah diperbaiki. Butir 10 (kirim buku utuh ke Solo) selesai dan diuji di Chrome (menu folder buku, dialog hanya Solo, formulir terisi, kiriman 22.000 kata dengan dua bab tersimpan, tinjauan Editor menampilkan bab). Belum: hapus folder, mode terang dan ponsel fisik, tes penuh. Tes `my-projects-view` ("names the revision deadline") flaky sejak sebelum perubahan ini (gagal 1 dari 3 di commit bersih).
    9. **Bab dan subbab**: **diputuskan user 22 November 2026: satu tingkat** (dokumen = bab, subbab = judul di dalam dokumen); dua tingkat folder bisa menyusul bila client minta. Client belum menjawab.
    10. **(SELESAI 23 November 2026, `b1d046f`)** **Kirim buku utuh** dari folder: bab digabung berurutan menjadi satu versi beku (kata dijumlah, hash baru). Solo jelas; Antologi tetap batas per karya. Belum.
    11. **Folder Studio tidak menyimpan berkas lain** (keputusan tim, bukan permintaan client): hanya dokumen teks; cover buku satu-satunya gambar; impor .docx Fase 2 (N26).
    12. **Login Google masuk MVP** (Supabase Auth, butuh OAuth client Google Cloud). Tahap backend.
    13. **Email verifikasi**: bawaan Supabase dulu, Resend setelah domain dibeli. Peringatan (belum diverifikasi di dokumentasi Supabase): email bawaan hanya untuk uji, kuota kecil dan hanya ke alamat tim proyek, jadi pendaftar umum mungkin belum menerima email sebelum Resend; login Google tidak terpengaruh. Tahap backend.
    15. **Format dokumen Studio** (client, 22 November 2026): **selesai dan di-commit (`4f5ce95`)**. Keputusan di `catatan-keputusan-client.md` (bagian terakhir), menggantikan s21. Per dokumen, perkiraan halaman, daftar font Times New Roman, Inter, Merriweather. Belum: tebal dan miring di PDF, rata teks di daftar dan kutipan, layout ikut versi beku kiriman.
    14. **Poster proyek opsional** (client: admin perlu mengunggah gambar seperti poster; sampul otomatis jadi cadangan): **selesai dan di-commit 22 November 2026**. Poster proyek dulu, event tidak; dipotong 4:5; teks alternatif wajib. Belum diuji di peramban. Lihat Log sesi 22 November.
    - Jawaban untuk client sudah dibuat: A1 demo, A2 Google, A3 email, dan klarifikasi unggah gambar.

0. **Lanjutan perombakan UI** (rencana disetujui 21 November 2026, monokrom tetap, gerak tidak dibatasi): fase 4a sampai 6 dan pelonggaran (hati, tekan tombol) selesai lokal; berikutnya uji ponsel (termasuk keputusan bilah navigasi yang bersembunyi di halaman baca), mode gelap, dan klik/keyboard sungguhan untuk semua layar yang diubah, lalu push setelah user setuju. Fase 3 selesai (Beranda dan Dokumen dikerjakan 21 November 2026, belum di-commit). Gerak, hover, dan keyboard belum diuji dengan klik sungguhan.
0a. **Poles layar yang tertinggal** (audit 21 November 2026). Butir 1, 2, dan 3 **selesai** 21 November 2026 (lihat arsip log-fe.md). Catatan asli:
    1. **Alur Projects** (satu paket): Daftar (`register-view`), Kirim karya (`submit-view`), Revisi (`revise-view`), Bayar (`payment-view`), dan halaman Tugas Kelas (`kelas/components/assignment-view`) polos (tautan kembali, judul, kotak info, formulir). Beri kepala kecil berisi `ProjectCover` ukuran kecil, kategori, dan judul proyek, memakai komponen yang ada; layar sebelumnya (detail) dan sesudahnya (`MilestoneHero`) sudah berjangkar.
    2. **Dasbor Kelas** (`kelas/components/class-dashboard.tsx`) dan **dasbor Solo** (`solo/components/solo-dashboard.tsx`): tanpa sampul atau pita sama sekali (grep 0). Usul pita gelap `app-band` berisi sampul dan angka bergulung (progres kelas, tahap Solo yang berjalan). Belum pernah dilihat di peramban karena butuh pendaftaran: isi data localStorage dulu (pendaftaran `terdaftar` untuk `kelas-cerpen-untuk-pemula` dan `solo-penerbitan-buku-sendiri`, serta kiriman Solo Diterima) agar bisa dipotret. Layar detail kiriman dan Tugas juga belum pernah dilihat.
    3. **Pengaturan akun** (selesai; prioritas rendah, opsional): formulir panjang tanpa kepala; usul kepala foto besar, nama serif, username seperti kepala profil.
    - **Sengaja polos, jangan dipoles:** Editor Studio, Tulis postingan, layar dalam Kelola (tinjauan, detail kelas, form skor, detail Organizer, Buat event, Buat proyek).
    - Setelah itu: uji klik dan keyboard sungguhan di semua layar yang diubah 21 November 2026, perangkat ponsel fisik, lalu `npm run check` dan `npm run build` sebelum push (tes penuh belum dijalankan sejak commit `8d4ef34`; ada satu tes rapuh `studio-search-dialog.test.tsx` saat seluruh tes berjalan bersamaan).
1. **N10** daftar pintasan keyboard (kecil, sudah disetujui client).
2. Ganti kata "galat" menjadi "error" di teks aplikasi (baru panduan yang diganti). Perlu cakupan jelas lebih dulu: kamus `id` dan `en` serta teks di komponen.
3. **N9** gambar kutipan dan **N21** kartu progres: opsional, user belum memintanya, **prioritas paling akhir**.
4. **N26** impor .docx: Fase 2.
5. Cek manual dua hal yang belum terbukti di Vercel: (a) setelah mengisi Peringkat 1 dan Simpan hasil di tab Tahap lomba, layar hasil sempat menulis "1 finalis, 0 pemenang"; kemungkinan isian dari skrip uji tidak terbaca, bisa juga bug; (b) Simpan tautan komunitas di Admin tidak muncul di audit log (mungkin skrip uji).
6. Belum diuji di peramban: buat proyek Organizer sampai Terbitkan, buat event, beri role, tunjuk Admin Grup, tampilan ponsel sungguhan, mode terang di beberapa layar, keyboard N24a.

## 4. Backend (belum dimulai, butuh rencana dan persetujuan)

Menurut CLAUDE.md aturan 3 dan 7: tampilkan rencana lalu tunggu persetujuan; tanya dulu sebelum membuat atau mengubah project Supabase, menjalankan migrasi ke database non-lokal, dan sebelum deploy.

Isi pekerjaannya (urutan belum diputuskan):
- Supabase Auth menggantikan bypass login dan `dummy-auth`; hapus saklar demo peran.
- Migrasi skema dengan RLS di setiap tabel dan **tes RLS** (butuh Supabase lokal, belum ada). Migrasi 0002 belum diterapkan.
- Mengganti tiap store lokal lewat antarmuka yang sudah disiapkan (`DocumentStore`, `PostStore`, `SubmissionStore`, `AssignmentStore`, `SoloStore`, `FileStore`, `local-list-store`) tanpa mengubah layar.
- Supabase Storage untuk unggahan, pembayaran QRIS sungguhan, email dan notifikasi dari server, data bersama antar pengguna.
- Pengujian menyeluruh sebelum rilis.

## 5. Utang dan hal yang menunggu client

- Butir bertanda [usulan] atau [konfirmasi] di PRD belum semuanya disetujui client. Landing belum boleh tayang sebelum butir di Catatan Slicing "Utang sebelum langkah 3" disetujui.
- Konfirmasi client: gambar postingan dan batas unggah 10 MB (`FILE_MAX_BYTES`), baris serif hero, font mono, pita gelap landing, sumber angka social proof, alamat media sosial.
- Nama "Roast My Writing" akan diganti; client minta menunggu sampai pekerjaan selesai. Jangan diganti sekarang.
- Utang teknis: `simplify` untuk 6g-1 dan 6g-2; audit belum mencatat pembayaran, keputusan submission, dan penilaian (SEC-10); video hero versi Indonesia; tab Proyek di profil (butuh persetujuan penulis); bukti transfer, harga ringgit, dan refund; audit aksesibilitas dan alur menyeluruh; tinjauan UI/UX (masukan Fahmi: Beranda, alur dasbor, garis pemisah).
- Hal yang "perlu dibahas" client tidak boleh dibangun (lihat CLAUDE.md, Keputusan Lembar Novlr).


## 6. Log sesi dan posisi lama (arsip)

Log sesi dan entri "Posisi sekarang" yang lebih lama ada di [arsip/log-fe.md](arsip/log-fe.md). **Tidak dimuat otomatis; baca hanya bila perlu** (mis. menelusuri alasan sebuah keputusan), dan cari dengan grep dulu. Di berkas ini simpan paling banyak 2 entri "Posisi sekarang" terbaru; saat menambah entri baru, pindahkan yang paling lama ke arsip. Log sesi baru: tulis satu blok singkat di bagian atas arsip.
