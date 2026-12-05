# Dokumen User Acceptance Testing (UAT) — RanahMenulis

## 1. Kontrol Dokumen

| Atribut | Keterangan |
| --- | --- |
| **Nama Proyek** | RanahMenulis (Ekosistem Digital Penulis, Komunitas Literasi & Penerbitan Buku) |
| **Kode / Versi Dokumen** | `RM-UAT-v1.0` (Versi 1.0) |
| **Tanggal Dokumen** | 4 Desember 2026 |
| **Target Lingkungan Uji** | Produksi: <https://www.ranahmenulis.com> (cermin Vercel: <https://ranah-menulis.vercel.app>) |
| **Acuan Dokumen & Feedback** | Keputusan Client, PRD v0.2, Scope MVP, serta Feedback s.d. `FB-0312-21` & `RM-26` |
| **Penyusun** | Tim Pengembang RanahMenulis |
| **Target Penguji** | Client (Mas Wafiy), Tim QA / Tester, dan Perwakilan Pengguna |

### Prasyarat Sinkronisasi Lingkungan (Penting Sebelum Pengujian Dimulai)

Sebelum mengeksekusi UAT di `https://www.ranahmenulis.com`, pastikan kondisi rilis berikut sudah aktif di lingkungan produksi:

| Item Prasyarat | Keterangan | Dampak jika Belum Terpasang |
| --- | --- | --- |
| **Deploy commit lokal terbaru** | Mencakup `FB-0312-13` s.d. `18`, `FB-0312-20`, `FB-0312-21`, `RM-26`, dan `40e3961` | Kasus uji terkait fitur tersebut ditandai `Blocked` sampai deploy selesai |
| **Migrasi DB `0027_community_post_edit_window.sql`** | Mendukung jendela edit postingan 10 menit (`FB-0312-20`) | `UAT-COM-03` ditandai `Blocked` hingga migrasi diterapkan |
| **Env Google OAuth langsung** | `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` di Vercel + callback `/api/auth/google/callback` di Google Cloud Console | Login Google otomatis jatuh ke Supabase OAuth (tetap berfungsi, hanya tampilan domain consent berbeda) |
| **Gateway QRIS (`ranah-pay`)** | Instans PaymentGT milik RanahMenulis | Jika belum aktif, halaman `/bayar` menampilkan kode QRIS contoh berlabel; verifikasi pembayaran tetap diuji lewat panel Organizer |

---

## 2. Ruang Lingkup & Kriteria Kelulusan UAT

### 2.1 Ruang Lingkup (*Scope*)

- **Masuk Cakupan (In-Scope):**
  1. Landing, pemilih bahasa kunjungan pertama, halaman legal (`/pedoman-komunitas`, `/syarat-ketentuan`), dan seluruh alur Autentikasi & Akun (email, Google, verifikasi, onboarding, pengaturan, lapor masalah, hapus akun).
  2. Beranda, *Product Tour* (8 panduan interaktif), dan Pencarian Penulis.
  3. Ranah Studio (editor rich text, format & tata letak dokumen, Page Preview A5, Mode Fokus, sprint timer, riwayat versi 3 hari, ekspor PDF/DOCX, impor `.docx`, Buku & urutan bab, arsip/sampah, salin naskah tamu, sinkron lintas perangkat, konflik dua tab), Streak, dan Statistik.
  4. Ranah Community (Ruang Kata, tulis/edit/hapus postingan, apresiasi, simpan, komentar/balasan/hapus komentar, lapor konten), Profil publik/privat (termasuk persetujuan permintaan mengikuti), Tersimpan, dan Notifikasi.
  5. Lingkar Menulis (publik, privat, unlisted, Tantangan Admin RM 30/45/60/90/kustom hari, leaderboard otomatis, hubungkan naskah Studio).
  6. Ranah Projects end-to-end untuk **Kelas Menulis** (termasuk pembayaran tahanan kuota 2 jam dan alur pengelola **Organizer** & **Mentor**). *(Catatan `FB-0412-03`: kategori **Antologi**, **Solo**, dan **Lomba** dikecualikan karena akan diganti menjadi Writing Challenge & Writing Class).*
  7. Panel **Administrator** & **Super Admin** (manajemen peran, penangguhan akun, moderasi, kurasi, pengaturan platform, kelola lingkar, laporan masalah, audit log).
  8. Pengujian keamanan akses negatif (*negative testing*), responsif ponsel (`390 px`), mode terang/gelap, dan multi-bahasa (`ID` / `EN`).
- **Di Luar Cakupan (Out-of-Scope):**
  1. Fitur **Event Umum** (`/event`) — sementara disembunyikan dan hanya diverifikasi menampilkan halaman *Segera hadir* (`UAT-COM-10`).
  2. Modul **Marketplace** (dijadwalkan Fase 2 pasca-MVP).
  3. Fitur AI di dalam aplikasi (sesuai keputusan client: tidak dibangun).
  4. Pembayaran mata uang Ringgit (`MYR`) & pengembalian dana otomatis (Fase 2).
  5. Modul **Solo**, **Antologi**, dan **Lomba** (`UAT-PRJ-07`, `08`, `10`–`14`, `UAT-SEC-05`) — dikecualikan dari UAT saat ini (`N/A`) sesuai keputusan client (`FB-0412-03`) untuk diganti menjadi **Writing Challenge** dan **Writing Class**.

### 2.2 Kriteria Kelulusan (*Acceptance Criteria*)

1. Seluruh skenario berprioritas **Blocker / Kritis** (Auth, penyimpanan Studio, privasi & keamanan akses/RLS, alur inti Community & Projects) berstatus **Pass**.
2. Tidak ada temuan cacat (*defect*) dengan tingkat keparahan **Blocker** atau **Major** yang masih terbuka (*Open*).
3. Temuan **Minor / Kosmetik** yang disepakati dapat ditunda dicatat di *Defect Log* beserta rencana tindak lanjutnya sebelum lembar *Sign-Off* ditandatangani.

---

## 3. Lingkungan, Akun Uji & Aturan Pengujian

### 3.1 Daftar Akun Uji

1. **Akun Penulis Baru (Pribadi / Tester):** daftar baru saat menguji `UAT-ACC-03` menggunakan alamat email aktif milik penguji dan akun Google uji untuk `UAT-ACC-09`. Untuk menguji interaksi antar-akun tanpa akun seed, siapkan 1 akun penulis tambahan (atau pakai `seed-penulis`).
2. **Akun Peran Contoh (`seed-*@seed.ranahmenulis.test`):** domain fiktif (tidak mengirim email); kata sandi diberikan tim secara privat.

| Peran | Email | Digunakan Pada Bagian |
| --- | --- | --- |
| Penulis kedua | `seed-penulis@seed.ranahmenulis.test` | `UAT-COM-*`, `UAT-GRP-*`, `UAT-SEC-*` |
| Organizer | `seed-organizer@seed.ranahmenulis.test` | `UAT-PRJ-02..05`, `UAT-PRJ-12..13`, `UAT-PRJ-17` |
| Editor | `seed-editor@seed.ranahmenulis.test` | `UAT-PRJ-10..12`, `UAT-SEC-02` |
| Mentor | `seed-mentor@seed.ranahmenulis.test` | `UAT-PRJ-16`, `UAT-SEC-02` |
| Juri | `seed-juri@seed.ranahmenulis.test` | `UAT-PRJ-13`, `UAT-SEC-05` |
| Administrator | `seed-administrator@seed.ranahmenulis.test` | `UAT-GRP-02`, `UAT-ADM-02..09` |
| Super Admin | `seed-superadmin@seed.ranahmenulis.test` | `UAT-ADM-01` |

### 3.2 Data Uji & Catatan Penting

- **Berkas Naskah Contoh:** gunakan [contoh-naskah.txt](https://www.ranahmenulis.com/contoh-naskah.txt) (±1.100 kata), [contoh-naskah.pdf](https://www.ranahmenulis.com/contoh-naskah.pdf), serta 1 berkas `.docx` contoh dan 1 gambar JPG/PNG (< 10 MB) untuk uji unggah sampul/poster/postingan.
- **Katalog Projects Awal Kosong (`FB-0212-05`):** proyek dummy sudah dihapus dari katalog publik. Pengujian modul Projects wajib dimulai dari langkah `UAT-PRJ-02` & `UAT-PRJ-03` agar Organizer membuat dan menerbitkan 4 proyek uji terlebih dahulu.
- **Pembayaran QRIS:** **jangan melakukan transfer uang sungguhan** kecuali tim mengonfirmasi instans `ranah-pay` produksi sudah aktif untuk pengujian nominal kecil. Gunakan konfirmasi pembayaran di panel Organizer (`UAT-PRJ-05`).
- **Pencatatan Hasil:** isi kolom `Hasil Aktual`, `Status` (`Pass` / `Fail` / `Blocked` / `N/A`), dan `Catatan / Bukti`. Setiap status `Fail` wajib dicatat di **Section 5 (Defect Log)** dengan ID Kasus Uji dan tangkapan layar.

---

## 4. Matriks Kasus Uji (*Test Cases*)

### Bagian A — Landing, Pemilih Bahasa, Legal & Autentikasi (`UAT-ACC`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-ACC-01` | Pemilih Bahasa Awal (`FB-0312-12`) | Peramban baru / mode samaran tanpa cookie `locale` | 1. Buka `https://www.ranahmenulis.com/`.<br>2. Perhatikan modal pilih bahasa.<br>3. Pilih **Bahasa Indonesia** lalu muat ulang halaman. | Modal pilihan bahasa tampil pada kunjungan pertama. Setelah memilih bahasa, seluruh antarmuka mengikuti pilihan tersebut dan modal tidak muncul lagi saat muat ulang. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-02` | Landing Page (`/`) | Pengunjung (tamu) | 1. Gulir dari hero hingga footer.<br>2. Uji ganti tema terang/gelap dan ganti bahasa `ID`/`EN`.<br>3. Coba kirim formulir daftar tunggu dengan email kosong lalu email valid. | Seluruh bagian (hero, pratinjau Studio/modul, 4 jalur penerbitan, FAQ, daftar tunggu) tampil utuh di terang/gelap dan `ID`/`EN`. Validasi daftar tunggu menolak input kosong dan menerima email valid. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-03` | Daftar Email (`/daftar`) | Akun email aktif belum terdaftar | 1. Buka `/daftar`.<br>2. Coba masukkan email yang sudah terdaftar.<br>3. Masukkan email baru, klik Lanjutkan, isi sandi lemah lalu sandi valid (min 8 karakter, huruf kecil, besar, angka, simbol). | Email terdaftar ditolak di langkah 1. Ceklis 5 aturan sandi bereaksi langsung saat mengetik; tombol Daftar memproses tanpa macet. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-04` | Persetujuan Legal di `/daftar` (`FB-0312-13`) | Sedang di `/daftar` langkah 2 | 1. Coba klik **Daftar** tanpa mencentang kotak persetujuan.<br>2. Klik tautan **Terms of Service** dan **Community Guidelines**.<br>3. Centang kotak persetujuan lalu klik **Daftar**. | Sistem menolak pengajuan jika kotak belum dicentang. Kedua tautan membuka `/syarat-ketentuan` dan `/pedoman-komunitas`. Setelah dicentang, pendaftaran berlanjut ke `/verifikasi`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-05` | Verifikasi Email (`/verifikasi`, `/auth/callback`) | Email verifikasi diterima di kotak masuk | 1. Periksa layar `/verifikasi` menampilkan alamat email pendaftar.<br>2. Buka email verifikasi (cek Spam bila perlu) dan klik tautannya. | Akun terverifikasi dan pengguna otomatis masuk lalu diarahkan ke `/mulai`. (Bila tautan kedaluwarsa, tombol kirim ulang berfungsi). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-06` | Onboarding Profil (`/mulai`, `FB-3011-18`) | Akun baru terverifikasi di `/mulai` | 1. Pastikan tidak ada kolom pilihan **Negara**.<br>2. Coba klik logo RanahMenulis di header.<br>3. Isi nama, coba username yang sudah terpakai (mis. `nuraisyah`), lalu ganti dengan username unik.<br>4. Unggah foto profil (< 2 MB), isi bio & zona waktu, simpan. | Tidak ada input Negara; klik logo tidak memulangkan ke landing. Username terpakai ditolak tepat di kolomnya. Setelah valid, profil & foto tersimpan dan masuk ke `/beranda`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-07` | Masuk Email & Sandi (`/masuk`) | Sudah keluar di `/masuk` | 1. Masukkan email terdaftar dengan sandi salah.<br>2. Masukkan sandi yang benar dan tekan Enter/Masuk.<br>3. Muat ulang halaman `/beranda`. | Sandi salah ditolak dengan pesan jelas. Sandi benar membawa masuk ke `/beranda` (bukan landing) dan sesi tetap bertahan setelah muat ulang. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-08` | Lupa & Atur Ulang Sandi (`/lupa-sandi`, `/atur-ulang-sandi`) | Di halaman `/masuk` sebagai tamu | 1. Klik **Lupa kata sandi?**, uji email tidak terdaftar lalu email terdaftar.<br>2. Buka tautan atur ulang dari email.<br>3. Buat sandi baru, lalu masuk kembali dengan sandi baru dan uji sandi lama. | Jawaban untuk email terdaftar dan tidak terdaftar sama (tidak membocorkan akun). Sandi baru berhasil masuk; sandi lama ditolak. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-09` | Login Google (`select_account`, `FB-0212-09`, `FB-0312-18`) | Belum masuk di `/masuk` atau `/daftar` | 1. Klik **Masuk dengan Google**.<br>2. Periksa kemunculan layar pilih akun Google.<br>3. Pilih akun Google baru → lengkapi `/mulai` (termasuk centang persetujuan ToS/Pedoman).<br>4. Keluar dan masuk ulang dengan akun Google yang sama. | Selalu memunculkan pemilih akun Google (tidak auto-login satu akun). Akun Google baru diarahkan ke `/mulai` dengan checkbox legal; akun Google lama langsung ke `/beranda`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-10` | Halaman Legal & Kontak (`FB-0312-13`, `FB-0312-14`) | Dapat diakses tamu maupun akun masuk | 1. Buka `/pedoman-komunitas` dan `/syarat-ketentuan`.<br>2. Uji pergantian bahasa `ID` dan `EN`.<br>3. Periksa alamat email kontak dukungan. | Kedua halaman memuat seluruh poin aturan resmi dengan rapi dalam `ID` dan `EN` serta menampilkan `support@ranahmenulis.com`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-11` | Pengaturan Akun (`/pengaturan`, `FB-0312-13`) | Sudah masuk dengan akun uji | 1. Buka `/pengaturan` dari menu avatar.<br>2. Ubah bio, preferensi menulis (mode mesin tik, kutip melengkung), notifikasi, dan bahasa.<br>3. Periksa seksi **Tentang RanahMenulis** (`#about`).<br>4. Ubah kata sandi (uji sandi lama salah dulu), lalu klik **Keluar**. | Semua perubahan tersimpan (bahasa tersinkron di profil), seksi *Tentang RanahMenulis* menampilkan status persetujuan + tautan legal + `support@ranahmenulis.com`, sandi lama salah ditolak, dan Keluar mengakhiri sesi. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-12` | Laporkan Masalah (`support@ranahmenulis.com`) | Sudah masuk di `/beranda` atau Editor | 1. Buka menu avatar → **Laporkan masalah**.<br>2. Coba kirim dalam keadaan kosong.<br>3. Pilih jenis masalah, isi deskripsi, periksa pratinjau info teknis, lalu kirim. | Validasi menolak form kosong. Pengiriman berhasil dengan pesan konfirmasi; info teknis yang dilampirkan tidak memuat isi tulisan/naskah pribadi pengguna. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-13` | Hapus Akun (`/pengaturan`) | **Gunakan akun uji sekali pakai** | 1. Gulir ke **Zona bahaya** di `/pengaturan`.<br>2. Klik Hapus akun dan ketik konfirmasi `HAPUS`.<br>3. Coba masuk ulang dengan email tersebut. | Akun, profil, dan sesi dihapus; pengguna keluar otomatis dan email tersebut tidak bisa masuk kembali. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ACC-14` | Favicon & Branding Tab (`FB-0312-15`) | Buka tab browser desktop | 1. Buka `https://www.ranahmenulis.com/` dan `/beranda`.<br>2. Amati ikon pada tab browser. | Ikon monogram `R` berwarna hitam tampil proporsional (tidak terlalu besar/terpotong) pada tab browser. | | ☐ Pass ☐ Fail ☐ Blocked | |

---

### Bagian B — Beranda, Product Tour & Pencarian Penulis (`UAT-HME`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-HME-01` | Product Tour & Menu Panduan (`FB-0312-04`, `FB-0312-13`, `40e3961`) | Akun baru pertama kali masuk ke `/beranda` | 1. Amati munculnya slide *Menjaga ekosistem RanahMenulis* saat pertama membuka `/beranda`.<br>2. Buka `/studio`, `/studio/streak`, `/studio/statistik`, `/jelajahi`, `/grup`, dan `/projects` pertama kali untuk mengecek tur otomatis.<br>3. Klik menu Avatar → **Panduan** lalu pilih salah satu panduan dari halaman lain. | Tur ekosistem & 7 tur fitur muncul otomatis sekali, menyorot elemen target, memiliki tombol Kembali/Lanjut/Lewati. Memilih panduan dari menu **Panduan** langsung menavigasi ke halaman targetnya. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-HME-02` | Tata Letak Beranda & Tombol Lanjutkan (`FB-0312-01`, `FB-3011-02`) | Sudah masuk di `/beranda` | 1. Periksa logo RM lengkap (`ikon + ranahmenulis`) di bilah atas.<br>2. Periksa kartu hero **Hari ini**.<br>3. Klik tombol **Lanjutkan** (atau mulai menulis). | Logo RM lengkap tampil. Tombol **Lanjutkan** berada rapi di dalam kartu hero di bawah teks (bukan di luar kartu) dan mengarah ke editor naskah terakhir. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-HME-03` | Ringkasan Progres & Blok Proyek Saya | Sudah menulis minimal 1 dokumen di Studio | 1. Buka `/beranda`.<br>2. Periksa angka kata hari ini, ringkasan 7 hari, serta blok Perlu perhatian / Proyek saya. | Angka progres sesuai aktivitas Studio dan blok terkait menampilkan data milik akun sendiri (tidak ada blok Lingkar Menulis di Beranda). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-HME-04` | Feed Beranda & Tombol Bagikan (`FB-3011-15`) | Ada postingan di Community | 1. Gulir ke feed Beranda.<br>2. Ganti tab **Mengikuti** dan **Community**.<br>3. Klik tombol **Bagikan** pada salah satu kartu feed. | Kedua tab memuat daftar sesuai konteks. Tombol Bagikan berfungsi menyalin tautan/membuka menu bagikan tanpa error. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-HME-05` | Cari Penulis di Bilah Atas (`FB-0312-06`, `FB-3011-09`) | Sudah masuk di `/beranda` | 1. Klik ikon **Cari penulis** di bilah atas (atau `Ctrl+K` di luar Studio).<br>2. Ketik nama atau `@username` penulis terdaftar (mis. `nuraisyah` atau akun uji lain).<br>3. Klik hasil pencarian. | Hanya tombol **Cari penulis** yang aktif (pencarian umum non-aktif sudah dihapus). Hasil menampilkan penulis cocok dan mengarah ke `/penulis/[handle]`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-HME-06` | Tautan Komunitas Eksternal | Sudah diatur Admin di `UAT-ADM-06` | 1. Buka `/beranda` dan periksa sidebar.<br>2. Klik tautan komunitas luar yang ditampilkan. | Tautan komunitas luar tampil di sidebar dan Beranda, serta membuka URL eksternal yang benar di tab baru. | | ☐ Pass ☐ Fail ☐ Blocked | |

---

### Bagian C — Ranah Studio, Buku & Streak (`UAT-STD`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-STD-01` | Daftar Naskah & Dokumen Baru (`FB-3011-22`) | Sudah masuk di `/studio` | 1. Klik **Naskah baru** → pilih **Dokumen**.<br>2. Isi nama dokumen, lanjutkan ke editor `/studio/[id]`.<br>3. Ketik judul tulisan berbeda di dalam kanvas editor. | Nama dokumen (untuk daftar tabel) dan judul tulisan di dalam kanvas dapat berbeda dan tersimpan independen tanpa menimpa dokumen lain. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-02` | Editor Rich Text, Perataan Judul & Autosave (`FB-0112-18`) | Editor terbuka (`/studio/[id]`) | 1. Tempel isi dari `contoh-naskah.txt` (±1.100 kata).<br>2. Letakkan kursor di judul tulisan, uji perataan **kiri, tengah, kanan** (pastikan rata kiri-kanan nonaktif pada judul).<br>3. Uji format tebal, miring, judul bagian, kutipan, daftar, dan klik penghitung `"N kata"`. | Semua format berlaku; perataan judul tersimpan; autosave menampilkan status **Tersimpan**; popup jumlah kata menampilkan kata, karakter, paragraf, dan waktu baca. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-03` | Tata Letak Dokumen & Page Preview A5 | Dokumen ±1.100 kata terbuka di editor | 1. Ganti font (Times New Roman / Inter / Merriweather), ukuran (10–16 pt), spasi, dan margin (menu `⋯` → **Tata letak halaman**).<br>2. Alihkan mode tampilan dari **Writing** ke **Pages**. | Pengaturan tata letak berlaku khusus dokumen ini saja. Mode **Pages** memecah teks per halaman A5 berlabel *perkiraan*; kembali ke **Writing** utuh tanpa teks hilang. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-04` | Mode Fokus (`FB-3011-01`) | Editor terbuka | 1. Klik ikon **Mode fokus**.<br>2. Uji kontrol ukuran teks, font, tebal, dan miring di dalam Mode Fokus.<br>3. Ketik beberapa kalimat lalu tekan `Esc` / tombol keluar. | Distraksi hilang; kontrol font, ukuran, tebal, miring berfungsi di Mode Fokus; keluar dengan `Esc` mulus dan teks tersimpan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-05` | Timer Sprint | Editor terbuka | 1. Buka kontrol **Sprint**, pilih durasi 1 menit.<br>2. Menulis sampai waktu habis. | Timer menghitung mundur tanpa mengganggu kanvas dan menampilkan ringkasan `"N kata dalam M menit"` di akhir. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-06` | Target Dokumen & Riwayat Versi | Dokumen sudah diedit beberapa kali | 1. Atur **Target dokumen** (jumlah kata & tenggat) lewat menu `⋯`.<br>2. Buka **Riwayat versi** (3 hari), pilih satu versi lama, dan pulihkan. | Progres target tampil di bilah editor; riwayat versi memuat cuplikan 3 hari terakhir dan pemulihan mengembalikan isi tanpa menghilangkan versi terbaru dari riwayat. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-07` | Ekspor PDF & DOCX (`FB-3011-13`) | Dokumen dengan format & perataan judul | 1. Buka menu `⋯` → **Ekspor**.<br>2. Unduh format **PDF** dan format **DOCX**.<br>3. Buka kedua berkas hasil unduhan. | Kedua file terunduh tanpa error; isi teks dan perataan judul terbaca rapi di PDF maupun DOCX. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-08` | Impor `.docx` (`FB-3011-14`) | Siapkan 1 berkas `.docx` contoh | 1. Di `/studio`, klik **Naskah baru** → pilih **Impor**.<br>2. Pilih berkas `.docx` dan konfirmasi impor. | Isi dokumen Word terimpor menjadi dokumen baru di Studio, muncul di daftar Naskah, dan tidak merusak statistik harian Streak. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-09` | Detail Dokumen, Jenis, Tag & Duplikat | Kembali ke tabel `/studio` | 1. Klik judul kolom tabel untuk mengurutkan.<br>2. Pada menu `⋯` baris dokumen, pilih **Detail dokumen**, atur **Jenis dan tag**, lalu coba **Duplikat**. | Pengurutan berfungsi; Detail dokumen menampilkan tab Ringkasan & Isi; Jenis/Tag terpasang; salinan dokumen terbuat tanpa menghitung ulang log kata harian. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-10` | Buku Baru, Sampul & Urutan Bab (`FB-3011-08`) | Di `/studio` | 1. Klik **Naskah baru** → **Buku**, isi judul, jenis, sinopsis, dan unggah sampul gambar (JPG/PNG/WebP).<br>2. Buka buku, tambahkan 2 bab, tulis teks di keduanya.<br>3. Ubah urutan bab memakai tombol **Naikkan** / **Turunkan**. | Sampul berhasil dikompresi & diunggah tanpa error *"Gambar ini tidak bisa dibaca"*; total kata buku menjumlah seluruh bab; urutan bab tersimpan setelah muat ulang. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-11` | Pencarian Studio (`Ctrl+K`) & Filter | Di `/studio` dengan ≥ 2 dokumen | 1. Tekan `Ctrl+K` (atau klik ikon cari Studio) dan cari satu kata unik di dalam isi naskah.<br>2. Uji filter menurut **Jenis** dan **Tag**. | Pencarian menemukan dokumen berdasarkan isi maupun judul; filter menyaring daftar tabel sesuai pilihan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-12` | Arsip, Sampah & Toast 2 Detik (`FB-0212-06`) | Di `/studio` | 1. Arsipkan 1 dokumen → cek tab **Arsip** → pulihkan.<br>2. Pindahkan 1 dokumen ke **Sampah**, perhatikan toast *"Dokumen dipindah ke Sampah. Urungkan"* (~2 detik).<br>3. Uji juga menghapus folder/buku ke Sampah atau hapus permanen. | Arsip & pulih bekerja. Toast pindah ke Sampah muncul singkat (±2 detik) dengan tombol **Urungkan** yang berfungsi membatalkan pemindahan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-13` | Salin Naskah Tamu ke Akun (`importFromDevice`) | Keluar dulu (posisi tamu) | 1. Sebagai tamu, buka `/studio/baru` dan tulis 1 paragraf.<br>2. Masuk kembali ke akun uji, lalu buka `/studio`.<br>3. Periksa banner *"Ada naskah di perangkat ini"*, uji **Nanti saja** lalu klik **Salin ke akun**. | Banner muncul; "Nanti saja" melipat banner menjadi tautan kecil; "Salin ke akun" memindahkan naskah tamu ke tabel Naskah akun (aman bila diulang). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-14` | Sinkronisasi Lintas Perangkat | Dua perangkat atau dua peramban terpisah | 1. Masuk dengan akun yang sama di perangkat/peramban ke-2.<br>2. Buka `/studio` dan sunting dokumen dari `UAT-STD-02`.<br>3. Muat ulang dokumen di perangkat pertama. | Seluruh naskah dan perubahan terbaru tersinkronisasi melalui database Supabase di kedua perangkat. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-15` | Deteksi Konflik Dua Tab | Satu dokumen terbuka di Tab A dan Tab B | 1. Ketik kalimat di Tab A sampai tersimpan.<br>2. Tanpa memuat ulang Tab B, ketik kalimat berbeda di Tab B. | Tab B memunculkan dialog konflik versi dan mencegah tulisan di Tab A tertimpa diam-diam. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-16` | Streak & Target Harian Langsung Berlaku (`FB-3011-10`) | Buka `/studio/streak` | 1. Atur atau ubah target kata harian (mis. menjadi 200 kata).<br>2. Periksa langsung apakah target baru berlaku hari ini.<br>3. Tulis kata di Studio hingga melewati target hari ini, lalu kembali ke Streak. | Target harian baru langsung berlaku pada hari yang sama (tidak menunggu besok). Progres hari ini terisi, streak bertambah, dan hari ini mendapat penanda di kalender. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-17` | Notifikasi Target Harian Streak (`FB-0312-21`) | Target harian sudah disetel di `UAT-STD-16` | 1. Saat target hari ini belum tercapai, buka `/notifikasi`.<br>2. Setelah target hari ini tercapai, buka kembali `/notifikasi`.<br>3. Cek sakelar notifikasi Streak/Target Harian di `/pengaturan`. | Muncul notifikasi pengingat sisa kata menuju target harian (mengarah ke editor), dan berubah menjadi notifikasi target tercapai setelah memenuhi target. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-STD-18` | Statistik Menulis (`/studio/statistik`) | Memiliki riwayat kata di Studio | 1. Buka `/studio/statistik`.<br>2. Ganti periode **Harian**, **Mingguan**, dan **Bulanan**.<br>3. Arahkan kursor/ketuk batang grafik dan cek tabel di bawahnya. | Grafik batang, total kata, rata-rata, tempo, jam favorit, dan tabel nilai terisi akurat sesuai aktivitas menulis di Studio. | | ☐ Pass ☐ Fail ☐ Blocked | |

---

### Bagian D — Community, Ruang Kata, Komentar & Profil (`UAT-COM`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-COM-01` | Ruang Kata & FAB Tulis (`FB-3011-02`, `FB-3011-16`) | Sudah masuk di `/jelajahi` | 1. Periksa header menampilkan teks **"Community"**.<br>2. Periksa tab hanya **Ruang Kata** dan **Lingkar Menulis** (tanpa tab Event dan tanpa chip kategori).<br>3. Cek keberadaan tombol pensil bulat melayang (FAB) di tab Ruang Kata vs Lingkar Menulis.<br>4. Klik **Muat lebih banyak**. | Header menampilkan *Community*; FAB pensil bulat hanya tampil di tab **Ruang Kata** (hilang di Lingkar Menulis dan bagi tamu); tombol Muat lebih banyak menambah ubin tulisan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-02` | Tulis Postingan Maks 2.000 Karakter (`/tulis`, `FB-0312-19`, `FB-0412-06`) | Klik FAB Tulis → `/tulis` | 1. Pastikan tidak ada pilihan jenis/genre/audiens dan tidak ada panel pratinjau bawah (`FB-3011-06`).<br>2. Tempel teks > 2.000 karakter; amati penghitung dan tombol Terbitkan.<br>3. Uji simpan sebagai draf saat teks > 2.000 karakter.<br>4. Kurangi teks ≤ 2.000 karakter, unggah 1 gambar + isi teks alternatif wajib, lalu klik **Terbitkan**. | Tombol Terbitkan nonaktif & peringatan batas `2.000` karakter tampil saat berlebih (namun **Simpan draf** tetap diizinkan). Setelah ≤ 2.000 karakter + alt text terisi, postingan terbit publik. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-03` | Edit Postingan 10 Menit & Label "Diedit" (`FB-0312-20`) | Postingan dari `UAT-COM-02` baru terbit (< 10 menit) | 1. Buka menu `⋯` pada postingan tersebut → pilih **Edit tulisan**.<br>2. Ubah sebagian teks, lalu klik **Simpan perubahan**.<br>3. Periksa tampilan di `/jelajahi` dan `/postingan/[id]`.<br>4. Setelah > 10 menit sejak terbit, cek ulang menu `⋯` / buka URL editnya. | Dalam 10 menit, postingan dapat diedit dan menampilkan keterangan **"Diedit"** (*Edited*) di kartu feed dan detail. Lewat 10 menit, opsi edit tidak tersedia / halaman edit menampilkan *"Waktu edit sudah habis"*. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-04` | Hapus Postingan Sendiri | Postingan uji milik sendiri | 1. Buat 1 postingan uji tambahan atau gunakan postingan uji.<br>2. Buka menu `⋯` → **Hapus tulisan**, konfirmasi penghapusan. | Postingan terhapus dari database, langsung hilang dari `/jelajahi` dan tab Karya di profil. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-05` | Kelengkapan Kartu Feed Ruang Kata (`FB-0212-03`, `40e3961`) | Buka `/jelajahi` | 1. Periksa komponen pada kartu feed penulis lain.<br>2. Cek tombol **Ikuti**, **Apresiasi**, **Komentar**, **Bagikan**, **Simpan**, menu `⋯`, dan waktu terbit. | Seluruh tombol aksi dan waktu terbit pada kartu feed luar sama lengkapnya dengan halaman detail postingan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-06` | Apresiasi, Simpan & Bagikan Antar-Akun (`FB-0312-03`) | Masuk sebagai `seed-penulis` | 1. Buka postingan Akun A dari `UAT-COM-02`.<br>2. Klik **Apresiasi**, **Simpan**, dan **Bagikan** (salin tautan).<br>3. Muat ulang halaman. | Tidak muncul toast error *"Apresiasi belum tersimpan"*; angka apresiasi bertambah, status simpan & apresiasi bertahan setelah muat ulang. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-07` | Komentar & Balasan Ponsel (`FB-0312-07`, `FB-0312-08`) | Masih sebagai `seed-penulis` di postingan Akun A | 1. Tulis komentar baru pada postingan.<br>2. Klik **Balas** pada komentar tersebut (cek apakah input bebas dari auto-`@username`).<br>3. Periksa lebar input & tombol Batal/Kirim pada viewport ponsel `390 px`. | Balasan tidak memaksa auto-mention `@username`. Pada layar 390 px, kotak input komentar memakai lebar penuh dan tombol Batal/Kirim rapi di baris bawah tanpa terhimpit. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-08` | Hapus Komentar Sendiri (`RM-26`) | Sebagai `seed-penulis` punya komentar tanpa balasan & komentar yang sudah dibalas | 1. Hapus komentar yang **belum memiliki balasan**.<br>2. Hapus komentar yang **sudah memiliki balasan**.<br>3. Muat ulang halaman. | Komentar tanpa balasan terhapus penuh dari daftar. Komentar berbalasan berubah menjadi *tombstone* *"Komentar ini sudah dihapus penulisnya."* sementara balasannya tetap utuh. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-09` | Laporkan Konten | Masih sebagai `seed-penulis` | 1. Klik menu `⋯` pada postingan uji → pilih **Laporkan**.<br>2. Pilih alasan laporan dan kirim. | Konfirmasi laporan terkirim muncul; laporan masuk ke antrean moderasi Administrator (`UAT-ADM-04`). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-10` | Event Umum — Status Segera Hadir (`FB-3011-03`) | Buka URL langsung `https://www.ranahmenulis.com/event` | 1. Akses `/event` secara langsung dari address bar. | Halaman menampilkan ilustrasi dan pesan jelas bahwa Event **Segera hadir** dengan tombol kembali ke Ruang Kata (tanpa error 404/crash). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-11` | Profil Penulis Publik (`/penulis/[handle]`, `FB-0312-11`) | Masuk dengan akun uji | 1. Buka `/penulis/nuraisyah` atau profil akun penulis lain yang bersifat publik.<br>2. Periksa foto, bio, jumlah pengikut/mengikuti, serta tab **Karya** & **Tentang**. | Foto profil, bio penulis lain, jumlah pengikut/mengikuti nyata, dan karya publik tampil lengkap. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-12` | Profil Privat & Persetujuan Follow (`FB-0212-04`, `FB-0312-06`, `FB-0312-10`) | Akun A menyalakan **Profil privat** di `/pengaturan` | 1. Masuk sebagai `seed-penulis` (atau Akun B), buka profil Akun A.<br>2. Cek foto profil & tanda gembok, lalu klik **Ikuti**.<br>3. Kembali ke Akun A, buka `/notifikasi`, klik **Terima** pada permintaan follow.<br>4. Cek ulang profil Akun A dari Akun B. | Foto profil tetap tampil walau akun privat, sedangkan bio/karya tersembunyi. Klik **Ikuti** berubah stabil ke **Diminta** (tidak otomatis batal). Setelah Akun A klik **Terima**, Akun B menjadi pengikut dan dapat melihat isi profil Akun A. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-13` | Modal Pengikut & Mengikuti Khusus Profil Sendiri (`FB-0312-09`) | Akun A punya min. 1 pengikut/mengikuti | 1. Buka profil sendiri (`/penulis/<handle_sendiri>`), klik angka **Pengikut** dan **Mengikuti**.<br>2. Buka profil penulis lain, coba klik angka Pengikut/Mengikuti. | Di profil sendiri, modal daftar Pengikut/Mengikuti terbuka dengan daftar akun. Di profil orang lain, angka tidak dapat diklik (tidak membuka daftar). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-14` | Halaman Tersimpan (`/tersimpan`) | Memiliki postingan tersimpan dari `UAT-COM-06` | 1. Buka `/tersimpan` (di ponsel lewat menu avatar).<br>2. Buka postingan dari daftar, lalu uji hapus dari Tersimpan. | Daftar postingan tersimpan tampil akurat dan terhapus saat bookmark dilepas. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-COM-15` | Notifikasi Aktivitas (`/notifikasi`, `FB-0312-06`, `FB-0312-09`) | Kembali ke Akun A setelah interaksi `seed-penulis` | 1. Buka `/notifikasi` dan klik ikon lonceng.<br>2. Periksa notifikasi apresiasi, komentar, follow, dan tandai dibaca. | Semua aktivitas nyata tampil dengan aktor yang benar, bisa diklik ke targetnya, dan status terbaca bertahan setelah muat ulang. | | ☐ Pass ☐ Fail ☐ Blocked | |

---

### Bagian E — Lingkar Menulis (`/grup`) (`UAT-GRP`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-GRP-01` | Buat Lingkar Tetap (Non-Admin, `FB-0312-16`) | Masuk dengan akun penulis biasa | 1. Buka `/grup` → klik **Buat lingkar**.<br>2. Periksa pilihan jenis lingkar yang muncul.<br>3. Buat 1 lingkar **Privat** (nama maks 40, deskripsi maks 240) dan catat kode akses / tautan undangannya. | Pengguna non-admin **tidak** melihat opsi Tantangan (hanya Lingkar tetap). Lingkar privat terbentuk dengan pembuat sebagai Admin Lingkar. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-GRP-02` | Buat Lingkar Tantangan oleh Admin RM (`FB-0312-16`) | Masuk sebagai `seed-administrator` | 1. Buka `/grup` → **Buat lingkar**.<br>2. Pilih jenis **Tantangan**, uji preset `30 / 45 / 60 / 90` hari serta input angka kustom (mis. `14` hari), isi tanggal mulai.<br>3. Simpan lingkar Publik. | Opsi Tantangan tersedia khusus Admin RM; preset dan input 1–365 hari menghitung tanggal akhir otomatis dan menampilkan label `Tantangan N Hari`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-GRP-03` | Gabung Lingkar Publik & Privat (`FB-3011-05`) | Masuk kembali dengan akun penulis biasa / `seed-penulis` | 1. Di `/grup`, gabung ke lingkar Publik dari `UAT-GRP-01/02`.<br>2. Klik **Gabung dengan kode** (atau buka tautan `/grup/undangan/[token]`) untuk lingkar Privat.<br>3. Cek dialog kelola anggota lingkar (pastikan tidak ada dropdown `Pilih penulis`). | Lingkar Publik langsung bergabung. Lingkar Privat mengirim permintaan *"Menunggu persetujuan"* sampai Admin Lingkar menyetujuinya. Tidak ada dropdown semua penulis. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-GRP-04` | Detail Lingkar & Anggota Tersembunyi (`FB-0312-17`) | Sudah bergabung ke lingkar (`/grup/[id]`) | 1. Buka halaman detail lingkar.<br>2. Periksa susunan kolom dan kartu yang tampil. | Bagian/kartu daftar **Anggota** tidak tampil di halaman utama lingkar; fokus pada Ringkasan lingkar, Naskah terhubung, dan Leaderboard. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-GRP-05` | Leaderboard Otomatis, Foto & `@username` (`FB-0212-02`, `FB-0212-10`, `FB-0312-17`) | Lingkar memiliki ≥ 2 anggota (minimal 2 masih 0 kata) | 1. Periksa apakah semua anggota otomatis masuk leaderboard tanpa tombol opt-in.<br>2. Periksa nomor peringkat anggota dengan `0` kata.<br>3. Klik `@username` salah satu anggota di leaderboard. | Semua anggota langsung muncul di leaderboard; anggota 0 kata mendapat nomor urut berurutan (`1, 2, 3...`, bukan peringkat kembar); setiap baris punya foto profil & `@username` yang menuju `/penulis/[handle]`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-GRP-06` | Hubungkan Naskah Studio ke Leaderboard | Anggota lingkar memiliki dokumen/buku di Studio | 1. Pada kartu *Naskah untuk leaderboard*, klik **Hubungkan naskah** dan pilih 1 dokumen atau buku.<br>2. Tulis beberapa puluh kata baru di Studio pada naskah tersebut, lalu kembali ke `/grup/[id]`.<br>3. Uji klik **Ganti** dan **Lepas**. | Kata baru dari naskah terhubung langsung menambah skor di leaderboard & total kata lingkar; melepas naskah mengurangi skor lingkar tanpa menghapus dokumen Studio. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-GRP-07` | Terima Permintaan Gabung & Keluar Lingkar | Admin Lingkar + akun anggota | 1. Sebagai Admin Lingkar, terima permintaan gabung dari `UAT-GRP-03` dan uji nonaktifkan/salin kode akses.<br>2. Sebagai anggota biasa, klik **Keluar dari lingkar** dan konfirmasi. | Permintaan diterima dan anggota baru masuk ke leaderboard; anggota yang keluar terlepas dari lingkar. | | ☐ Pass ☐ Fail ☐ Blocked | |

---

### Bagian F — Ranah Projects & Pengelola End-to-End (`UAT-PRJ`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-PRJ-01` | Katalog Projects & Filter (`/projects`, `FB-0212-05`) | Masuk atau tamu di `/projects` | 1. Pastikan katalog awal tidak memuat proyek dummy bawaan (atau hanya proyek asli yang diterbitkan tim).<br>2. Uji chip kategori, filter Status & Biaya, dan muat ulang halaman. | Tidak ada fixture lama yang menyaru sebagai proyek aktif; parameter filter tersimpan di query URL dan bertahan saat dimuat ulang. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-02` | Organizer Buat & Terbitkan 4 Proyek Uji (`/kelola/organizer/baru`) | Masuk sebagai `seed-organizer` | 1. Buat & terbitkan 4 proyek uji:<br>   - **Antologi** (biaya Rp75.000, kuota mis. 20)<br>   - **Solo** (3 paket, min. paket Rp1.500.000)<br>   - **Kelas Menulis** (Gratis, dengan ≥ 2 materi & 1 tugas)<br>   - **Lomba Anonim** (biaya Rp35.000, kriteria nilai)<br>2. Unggah poster 4:5 + alt text pada minimal 1 proyek. | Keempat proyek berstatus terbit, tampil di katalog `/projects` bagi seluruh akun, dan poster terpotong 4:5 rapi. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-03` | Organizer Penugasan Staf (`?tab=penugasan`) | Proyek uji `UAT-PRJ-02` sudah terbit | 1. Buka tab **Penugasan** pada proyek Antologi & Solo → tugaskan `seed-editor`.<br>2. Pada Kelas → tugaskan `seed-mentor`.<br>3. Pada Lomba → tugaskan `seed-juri`. | Masing-masing staf muncul sebagai penanggung jawab dan proyek tampil di dasbor `/kelola` mereka. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-04` | Daftar Proyek Berbayar & Tahanan Kursi 2 Jam (`/daftar`, `/bayar`) | Masuk dengan akun penulis uji | 1. Buka Lomba & Antologi uji → klik Daftar, centang ketentuan hak cipta, kirim.<br>2. Buka `/bayar` untuk Lomba uji (**jangan bayar sungguhan**). | Status menjadi **Menunggu pembayaran**. Halaman `/bayar` menampilkan nominal IDR, hitung mundur sisa waktu **2 jam**, serta kode QRIS (atau QR contoh berlabel bila gateway off). | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-05` | Konfirmasi Pembayaran oleh Organizer (`?tab=pembayaran`) | Masuk sebagai `seed-organizer` | 1. Buka tab **Pembayaran** untuk Lomba, Antologi, dan Solo (setelah peserta daftar Solo di `UAT-PRJ-08`).<br>2. Klik **Konfirmasi pembayaran** lalu konfirmasi di dialog. | Status tagihan menjadi **Lunas** dan status peserta otomatis berubah menjadi **Terdaftar**. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-06` | Daftar Proyek Gratis & Batalkan Pendaftaran | Akun penulis uji di katalog `/projects` | 1. Daftar pada proyek gratis (mis. Kelas atau buat proyek gratis sementara).<br>2. Sebelum mengirim karya, klik **Batalkan pendaftaran**.<br>3. Periksa proyek berbayar yang sudah lunas untuk memastikan tidak ada tombol batal. | Pendaftaran proyek gratis dapat dibatalkan dan kuota kembali; proyek berbayar tidak menampilkan tombol batal. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-07` | Peserta Kirim Karya ke Lomba & Antologi (`/kirim`) | Kembali ke akun penulis uji (status `Terdaftar`) | 1. Buka Lomba uji → **Kirim karya**, pilih dokumen Studio (±1.100 kata dari `UAT-STD-02`), isi judul & genre, centang pernyataan.<br>2. Ulangi untuk Antologi uji. | Keduanya menampilkan konfirmasi *"Karyamu terkirim"* dan status menjadi **Terkirim** beserta pratinjau versi beku. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-08` | Peserta Daftar & Kirim Naskah Solo | Akun penulis uji | 1. Daftar Solo uji (pilih paket), lalu konfirmasi lunas lewat `seed-organizer` (`UAT-PRJ-05`).<br>2. Di `/projects/[slug]/kirim`, unggah `contoh-naskah.pdf` (atau `.docx`) atau kirim buku utuh dari Studio, isi judul, jenis buku, sinopsis, dan kirim. | Berkas terunggah bersih ke penyimpanan aman, status menjadi **Terkirim**. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-09` | Halaman Proyek Saya (`/projects/saya`) | Akun penulis uji | 1. Buka `/projects/saya`. | Menampilkan seluruh riwayat pendaftaran, status pembayaran, dan status kiriman terkini. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-10` | Editor Tinjau & Minta Revisi Antologi (`/kelola/editor`) | Masuk sebagai `seed-editor` | 1. Buka antrean Editor, pilih kiriman Antologi peserta.<br>2. Periksa naskah beku & riwayat status.<br>3. Klik **Mulai tinjau** → **Minta revisi** dengan catatan revisi. | Status berubah menjadi **Perlu revisi** dan peserta menerima notifikasi serta tenggat revisi. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-11` | Peserta Kirim Revisi & Editor Terima Karya | Akun penulis uji → lalu `seed-editor` | 1. Sebagai peserta, buka `/kiriman/[id]/revisi`, pilih versi terbaru/perbaikan, kirim.<br>2. Sebagai `seed-editor`, tinjau revisi lalu klik **Terima** + alasan. | Revisi tercatat dengan nomor versi baru; setelah Editor menerima, status akhir menjadi **Diterima**. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-12` | Alur Solo (Editor → Organizer Pratinjau → Persetujuan Penulis) | `seed-editor` → `seed-organizer` → Akun penulis uji | 1. `seed-editor` membuka kiriman Solo → **Mulai tinjau** → **Terima**.<br>2. `seed-organizer` buka `?tab=tahap` Solo → majukan tahap hingga persetujuan final → unggah **Pratinjau Sampul** (gambar) & **Pratinjau Isi Buku** (PDF).<br>3. Penulis buka `/dasbor` Solo → periksa kedua pratinjau → klik **Setujui dan mulai produksi**. | Tahap Solo maju berurutan; kedua pratinjau dapat diunduh/dilihat penulis; setelah klik Setujui & mulai produksi, status produksi aktif dan tidak dapat dibatalkan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-13` | Alur Lomba (Organizer → Juri Anonim → Pengumuman) | `seed-organizer` → `seed-juri` → `seed-organizer` | 1. `seed-organizer` di `?tab=tahap` Lomba klik **Tutup penerimaan, mulai dinilai**.<br>2. `seed-juri` buka `/kelola/juri/[slug]`, isi skor 1–10 tiap kriteria, simpan.<br>3. `seed-organizer` klik **Tutup penilaian**, centang Finalis, isi Peringkat 1 + catatan juri, klik **Simpan hasil**, lalu **Umumkan finalis** & **Umumkan pemenang**. | Juri hanya melihat `Karya N` (anonim). Setelah penilaian ditutup, skor terkunci; setelah diumumkan, tahap menjadi **Pemenang diumumkan**. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-14` | Halaman Hasil Lomba (`/projects/[slug]/hasil`) | Buka oleh peserta dan tanpa login (tamu) | 1. Buka halaman `/hasil` Lomba uji.<br>2. Uji juga di jendela samaran (tamu). | Finalis, peringkat pemenang, hadiah, dan catatan juri tampil rapi bagi peserta maupun pengunjung publik. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-15` | Dasbor Kelas Peserta (`/dasbor` & `/tugas/[id]`) | Akun penulis uji mendaftar Kelas uji | 1. Buka `/dasbor` Kelas.<br>2. Tandai 1 materi selesai dan muat ulang.<br>3. Salin latihan ke Studio.<br>4. Buka tugas pertama, kirim jawaban teks langsung. | Materi tetap tercentang setelah muat ulang; latihan menjadi dokumen baru di Studio; status tugas menjadi **Dikumpulkan**. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-16` | Kelola Kelas oleh Mentor (`/kelola/mentor/[slug]`) | Masuk sebagai `seed-mentor` | 1. Buka tab **Pengumpulan**, buka tugas peserta, beri feedback dan klik **Tandai selesai**.<br>2. Buka tab **Tugas** → klik **Buat tugas**, isi dan simpan. | Status tugas peserta menjadi **Selesai** & progres kelas naik; tugas baru langsung muncul di dasbor peserta. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-17` | Testimoni Kelas (Peserta & Organizer) | Kembali ke akun penulis uji → lalu `seed-organizer` | 1. Sebagai peserta di `/dasbor` Kelas, kirim 1 testimoni.<br>2. Sebagai `seed-organizer`, buka `?tab=testimoni` Kelas uji. | Testimoni tersimpan, tampil di detail kelas/Organizer, dan dapat dikelola oleh Organizer. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-PRJ-18` | Pembayaran QRIS Otomatis (Opsional Gateway Aktif) | **Hanya jika tim mengaktifkan `ranah-pay` produksi** | 1. Daftar proyek berbayar nominal kecil.<br>2. Scan & bayar QRIS di `/bayar`. | Webhook PaymentGT / polling otomatis mengubah status dari Menunggu pembayaran menjadi **Terdaftar (Lunas)** tanpa aksi Organizer. *(Jika gateway belum aktif: tandai `N/A`)*. | | ☐ Pass ☐ Fail ☐ N/A | |

---

### Bagian G — Panel Administrator & Super Admin (`/kelola/admin`) (`UAT-ADM`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-ADM-01` | Manajemen Role Administrator oleh Super Admin | Masuk sebagai `seed-superadmin` | 1. Buka `/kelola/admin` → pilih akun pengguna uji.<br>2. Berikan role `Administrator`, verifikasi tampil, lalu cabut kembali beserta alasan. | Super Admin berhasil memberi dan mencabut role `Administrator` beserta pencatatan alasan. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-02` | Manajemen Role Pengelola oleh Administrator | Masuk sebagai `seed-administrator` | 1. Buka `/kelola/admin` → pilih akun pengguna uji.<br>2. Berikan lalu cabut role `Editor` atau `Organizer`.<br>3. Periksa opsi pemberian/pencabutan role `Administrator` / `Super Admin`. | Administrator dapat mengelola role Organizer/Editor/Mentor/Juri, tetapi **tidak** bisa memberi atau mencabut role `Administrator`/`Super Admin`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-03` | Tangguhkan & Pulihkan Akun | `seed-administrator` terhadap **akun uji** | 1. Buka detail pengguna uji → klik **Tangguhkan** dengan alasan.<br>2. Masuk dengan akun uji tersebut dan coba tulis postingan/buka Studio/Kelola.<br>3. Kembali ke `seed-administrator` dan **Pulihkan** akun uji. | Akun tertangguh tidak dapat menulis ke data bersama dan kehilangan akses Kelola. Setelah dipulihkan, seluruh fungsi kembali normal. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-04` | Moderasi Laporan Konten (`/kelola/admin/moderasi`) | `seed-administrator`; ada laporan dari `UAT-COM-09` | 1. Buka antrean Moderasi → pilih kasus laporan dari `UAT-COM-09`.<br>2. Periksa informasi yang tampil (pastikan identitas pelapor tidak bocor).<br>3. Pilih **Sembunyikan** dan isi alasan. | Konten tersembunyi dan tidak lagi muncul di `/jelajahi` maupun profil di akun lain; identitas pelapor terlindungi. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-05` | Kurasi Editor's Picks & Proyek Unggulan (`/kelola/admin/kurasi`) | `seed-administrator` | 1. Buka halaman Kurasi.<br>2. Tambahkan 1 postingan ke *Editor's Picks* dan 1 proyek ke Unggulan. | Postingan & proyek unggulan tersimpan dan tampil pada blok kurasi publik bagi semua akun. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-06` | Pengaturan Platform — Tautan Komunitas (`/kelola/admin/pengaturan`) | `seed-administrator` | 1. Isi URL tautan komunitas eksternal yang valid (`https://...`) lalu Simpan.<br>2. Cek di `/beranda` & sidebar akun lain. | Tautan tersimpan dan muncul konsisten di sidebar & Beranda seluruh pengguna. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-07` | Kelola Lingkar Menulis Admin (`/kelola/admin/grup`) | `seed-administrator` | 1. Buka daftar Lingkar Menulis.<br>2. Tunjuk Admin Lingkar, uji toggle badge **Official**, dan jawab permintaan bergabung bila ada. | Perubahan Admin Lingkar, status Official, dan persetujuan anggota tersimpan dan langsung berlaku di `/grup/[id]`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-08` | Kelola Laporan Masalah (`/kelola/admin/laporan`) | `seed-administrator`; ada laporan dari `UAT-ACC-12` | 1. Buka antrean **Laporan masalah**, buka laporan dari `UAT-ACC-12`.<br>2. Ubah status ke **Diproses** lalu **Selesai** dengan catatan opsional. | Status bergerak maju berurutan, nama pelapor terlihat oleh Admin, dan perubahan tercatat. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-ADM-09` | Audit Log (`/kelola/admin/audit`) | `seed-administrator` | 1. Buka `/kelola/admin/audit` setelah menjalankan `UAT-ADM-01` s.d. `08`. | Seluruh tindakan administratif tercatat berurutan dari yang paling baru dan hanya bersifat baca-saja (tidak bisa diedit/dihapus). | | ☐ Pass ☐ Fail ☐ Blocked | |

---

### Bagian H — Keamanan Akses (Negative Testing), Responsif, Tema & Multi-Bahasa (`UAT-SEC`)

| ID | Fitur / Ref | Prasyarat | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Catatan / Bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UAT-SEC-01` | Blokir `/kelola` dari Tamu & Penulis Biasa | Mode samaran (tamu) & akun penulis biasa | 1. Buka `/kelola` dan `/kelola/admin` tanpa login.<br>2. Masuk sebagai `seed-penulis`, periksa sidebar/menu avatar dan buka langsung `/kelola`. | Menu Kelola tidak muncul. Akses URL langsung menampilkan layar *"tidak punya akses"* beserta jalan keluar aman tanpa membocorkan data. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-02` | Isolasi Peran Pengelola | Masuk sebagai `seed-editor`, lalu `seed-mentor` | 1. Sebagai `seed-editor`, buka `/kelola/admin` dan `/kelola/mentor`.<br>2. Sebagai `seed-mentor`, buka `/kelola/editor` dan `/kelola/juri`. | Semua rute di luar peran yang dimiliki ditolak aksesnya. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-03` | Isolasi Naskah Studio Antar-Akun | URL `/studio/[id]` milik Akun A | 1. Salin URL naskah Akun A.<br>2. Masuk sebagai `seed-penulis`, buka URL tersebut dan cari judulnya di pencarian Studio (`Ctrl+K`). | Naskah Akun A gagal dibuka/tidak ditemukan dan tidak pernah muncul di daftar atau pencarian `seed-penulis`. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-04` | Isolasi Lingkar Privat & Unlisted | URL `/grup/[id]` lingkar privat/unlisted | 1. Masuk sebagai akun yang **bukan anggota** lingkar tersebut.<br>2. Buka langsung URL `/grup/[id]`. | Konten internal, progres, dan leaderboard tersembunyi/tidak tersedia bagi non-anggota. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-05` | Anonimitas Juri Lomba | Masuk sebagai `seed-juri` pada lomba anonim | 1. Buka `/kelola/juri/[slug]` dan buka karya peserta. | Juri hanya melihat kode `Karya N` tanpa nama, username, maupun profil peserta. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-06` | Proteksi Profil Privat | Akun A berstatus Profil privat; Akun C belum disetujui | 1. Sebagai Akun C (atau tamu), buka `/penulis/<handle_A>`. | Karya privat, bio detail, dan daftar pengikut/mengikuti tidak terbuka ke publik/non-pengikut. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-07` | Responsif Ponsel (`390 px`) | Peramban ponsel / DevTools `390×844` | 1. Telusuri `/`, `/beranda`, `/studio`, `/studio/[id]`, `/jelajahi`, `/tulis`, `/grup`, `/projects`, dan `/pengaturan`.<br>2. Uji bilah bawah 4 tab, menu avatar, dialog laci bawah, dan komposer balasan komentar. | Tidak ada geser samping (*horizontal overflow*), bilah bawah menampilkan tepat 4 tab + tombol Tulis, dialog muncul rapi dari bawah, menu tampilan tidak tertutup bilah bawah. | | ☐ Pass ☐ Fail ☐ Blocked | |
| `UAT-SEC-08` | Konsistensi Tema Terang/Gelap & Bahasa `ID`/`EN` | Di perangkat desktop & ponsel | 1. Ubah tema ke **Gelap** lalu **Terang**.<br>2. Ubah bahasa ke **English** lalu kembali ke **Bahasa Indonesia**.<br>3. Cek halaman utama, judul tab browser, toast, dan dialog. | Kontras teks terbaca baik di mode terang & gelap; seluruh label UI, tanggal, pesan error, dan judul tab ikut berganti ke bahasa aktif tanpa teks mentah/kode kunci. | | ☐ Pass ☐ Fail ☐ Blocked | |

---

## 5. Ringkasan Eksekusi & Log Temuan (*Defect Log*)

### 5.1 Rekapitulasi Hasil Pengujian

| Bagian | Modul | Total Kasus | Pass | Fail | Blocked | N/A |
| --- | --- | :---: | :---: | :---: | :---: | :---: |
| **A** | Landing, Bahasa, Legal & Autentikasi (`UAT-ACC`) | 14 | | | | |
| **B** | Beranda, Product Tour & Pencarian Penulis (`UAT-HME`) | 6 | | | | |
| **C** | Ranah Studio, Buku & Streak (`UAT-STD`) | 18 | | | | |
| **D** | Community, Ruang Kata, Komentar & Profil (`UAT-COM`) | 15 | | | | |
| **E** | Lingkar Menulis (`UAT-GRP`) | 7 | | | | |
| **F** | Ranah Projects & Pengelola (`UAT-PRJ`) | 18 | | | | |
| **G** | Panel Administrator & Super Admin (`UAT-ADM`) | 9 | | | | |
| **H** | Keamanan Akses, Responsif, Tema & i18n (`UAT-SEC`) | 8 | | | | |
| **Total** | **Seluruh Modul MVP** | **95** | | | | |

### 5.2 Log Temuan / Cacat (*Defect Log*)

Catat setiap hasil `Fail` atau temuan perbaikan pada tabel di bawah ini:

| ID Temuan | ID Kasus Uji | Severity (`Blocker/Major/Minor`) | Deskripsi Masalah & Langkah Reproduksi | Bukti / Screenshot | Status Perbaikan |
| --- | --- | --- | --- | --- | --- |
| `BUG-01` | | | | | ☐ Open ☐ Fixed ☐ Closed |
| `BUG-02` | | | | | ☐ Open ☐ Fixed ☐ Closed |
| `BUG-03` | | | | | ☐ Open ☐ Fixed ☐ Closed |

---

## 6. Berita Acara & Lembar Persetujuan (*UAT Sign-Off*)

Dengan menandatangani dokumen ini, para pihak menyatakan bahwa pengujian **User Acceptance Testing (UAT)** pada aplikasi **RanahMenulis** (`https://www.ranahmenulis.com`) telah dilaksanakan sesuai skenario di atas dengan keputusan akhir sebagai berikut:

- **Keputusan Akhir:** ☐ **Diterima (Accepted)** · ☐ **Diterima dengan Catatan Minor (Accepted with Minor Notes)** · ☐ **Ditolak / Perlu Perbaikan (Rejected)**
- **Ringkasan Catatan / Tindak Lanjut:**
  ........................................................................................................................................
  ........................................................................................................................................

| Peran | Nama Lengkap | Jabatan / Pihak | Tanda Tangan | Tanggal |
| --- | --- | --- | --- | --- |
| **Perwakilan Client / Product Owner** | | RanahMenulis | | |
| **Penguji / QA** | | Tim QA / Penguji | | |
| **Perwakilan Tim Pengembang** | | Engineering RanahMenulis | | |
