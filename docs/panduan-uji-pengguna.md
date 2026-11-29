# Panduan Uji RanahMenulis

**Untuk:** penguji dan client · **Per:** 29 November 2026

Tujuan: memastikan semua layar dan alur berjalan benar dengan **akun dan database sungguhan**. Ikuti urutan dari atas ke bawah, klik tautan di setiap langkah, lakukan yang diminta, lalu centang ☐ jika hasilnya sesuai. Catat apa pun yang terasa membingungkan, janggal, kurang, atau hilang.

## Baca dulu (2 menit)

- **Data sekarang tersimpan di akun, bukan di peramban.** Naskah, pendaftaran, kiriman, dan pengaturan Anda tetap ada setelah Keluar lalu Masuk lagi, dan muncul di perangkat lain (ponsel, laptop) bila masuk dengan akun yang sama. Tamu (belum masuk) hanya menyimpan naskah di perangkat itu.
- **Akun baru mulai kosong.** Tidak ada tulisan, pengikut, atau notifikasi bawaan. Isi yang tampil di Community, katalog Projects, dan Event adalah data contoh bersama yang sengaja disiapkan.
- **Masuk dan daftar:** dengan email dan sandi, atau tombol **Lanjutkan dengan Google** di [Masuk](https://ranah-menulis.vercel.app/masuk) atau [Daftar](https://ranah-menulis.vercel.app/daftar). Aturan sandi: minimal 8 karakter, ada huruf kecil, huruf besar, angka, dan simbol (mis. `Rahasia123!`). Pengguna baru otomatis diarahkan ke pengenalan profil.
- **Email verifikasi** dikirim lewat layanan bawaan Supabase: kuotanya kecil, bisa terlambat beberapa menit, dan kadang masuk ke Spam. Buka tautannya **di peramban yang sama** dengan tempat Anda mendaftar. Bila email tak kunjung datang, catat sebagai temuan dan lanjutkan dengan Google atau akun contoh di bawah.
- **Peran pengelola tidak lagi lewat tautan `?sebagai=`.** Peran diberikan lewat database. Untuk Bagian 2 pakai **akun contoh** di bawah: **Keluar**, lalu masuk dengan akun peran yang diminta. Sandi akun contoh diberikan tim secara pribadi. Jangan dibagikan dan jangan dipakai untuk data sungguhan.
- **Pembayaran QRIS (penting):** proyek berbayar menampilkan kode QRIS dari gateway pembayaran dan terkonfirmasi sendiri bila dibayar. **Jangan membayar sungguhan** kecuali tim menyatakan boleh: kode QR saat ini masih milik merchant sementara. Untuk menguji, selesaikan pembayaran lewat Organizer (langkah 2.A). Bila gateway belum aktif, layar menampilkan kode contoh berlabel. Itu juga wajar. Pendaftaran berbayar menahan satu kursi **2 jam**.
- Coba juga di ponsel dan mode gelap (tombol tema di bilah atas).
- **Cara mencatat temuan:** tulis nomor langkah (misal *1.C3*) dan apa yang terasa kurang sesuai.

## Akun contoh (untuk Bagian 2 dan 3)

Alamat email berbentuk `seed-<peran>@seed.ranahmenulis.test` (domain fiktif, tidak ada email yang dikirim).

| Peran | Email | Dipakai untuk |
|---|---|---|
| Penulis biasa | `seed-penulis@seed.ranahmenulis.test` | Peserta kedua, cek akses antarakun |
| Organizer | `seed-organizer@seed.ranahmenulis.test` | Proyek, pembayaran, tahap, event |
| Editor | `seed-editor@seed.ranahmenulis.test` | Antrean Antologi dan Solo |
| Mentor | `seed-mentor@seed.ranahmenulis.test` | Kelas |
| Juri | `seed-juri@seed.ranahmenulis.test` | Penilaian lomba |
| Administrator | `seed-administrator@seed.ranahmenulis.test` | Moderasi, kurasi, pengaturan, audit |
| Super Admin | `seed-superadmin@seed.ranahmenulis.test` | Memberi dan mencabut role |

Editor, Mentor, dan Juri contoh sudah ditugaskan pada proyek contoh (Antologi, Solo, Kelas Cerpen, Lomba Cerpen Hujan). Bila layar menyebut "tidak ditugaskan", Organizer menugaskannya di tab **Penugasan** proyek itu.

---

# Bagian 1. Penulis dan peserta

Pakai **akun Anda sendiri** (daftar baru di langkah A2). Alamat dasar: [ranah-menulis.vercel.app](https://ranah-menulis.vercel.app/)

## 1.A Mulai

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| A1 | [Halaman awal](https://ranah-menulis.vercel.app/) | Gulir sampai bawah, ganti bahasa dan tema. | Judul dua baris, contoh editor Studio, lima bagian ekosistem, jalur penerbitan, FAQ, form daftar tunggu. Tampil utuh di terang, gelap, Indonesia, dan Inggris. ☐ |
| A2 | [Daftar](https://ranah-menulis.vercel.app/daftar) | Isi email asli yang bisa Anda buka, sandi sesuai aturan, centang ketentuan. Coba dulu email yang sudah terdaftar. | Email terdaftar ditolak di langkah pertama dengan pesan jelas. Email baru lanjut ke layar Verifikasi yang menyebut alamat Anda. ☐ |
| A3 | Kotak masuk email | Buka email dari RanahMenulis (cek Spam) dan klik tautannya di peramban yang sama. | Email terverifikasi, Anda otomatis masuk dan diarahkan ke pengenalan profil. ☐ |
| A4 | [Mulai](https://ranah-menulis.vercel.app/mulai) | Isi nama, username (coba username yang sudah dipakai orang lain), bio, zona waktu, genre, dan foto. | Username terpakai ditolak di kolomnya. Setelah selesai profil tersimpan dan foto tampil. ☐ |
| A5 | [Beranda](https://ranah-menulis.vercel.app/beranda) | Perhatikan susunan, lalu tutup panduan awal. | Satu kartu "Hari ini" dengan satu tombol utama, tanpa data milik orang lain. Jelas harus mulai dari mana? ☐ |
| A6 | [Pengaturan](https://ranah-menulis.vercel.app/pengaturan) | Klik **Keluar**, lalu [Masuk](https://ranah-menulis.vercel.app/masuk) lagi. Coba sandi salah dulu. | Sandi salah ditolak dengan pesan jelas. Setelah masuk, profil Anda tetap sama. ☐ |
| A7 | [Lupa sandi](https://ranah-menulis.vercel.app/lupa-sandi) | Minta tautan atur ulang sandi untuk email Anda, klik tautan di email, buat sandi baru, masuk dengan sandi itu. | Sandi baru berlaku, sandi lama tidak. Alamat yang tidak terdaftar mendapat jawaban yang sama (tidak membocorkan siapa yang terdaftar). ☐ |
| A8 | [Masuk](https://ranah-menulis.vercel.app/masuk) | Keluar, lalu coba **Lanjutkan dengan Google**. | Masuk dengan akun Google. Pengguna baru diarahkan ke Mulai, pengguna lama ke Beranda. ☐ |

## 1.B Menulis di Studio

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| B1 | [Studio](https://ranah-menulis.vercel.app/studio) | Perhatikan tab **Naskah** (daftar berbentuk tabel), lalu klik **Naskah baru** dan pilih **Catatan**. | Editor penuh layar terbuka. Judul bisa diketik langsung di bilah atas editor. ☐ |
| B2 | [Editor baru](https://ranah-menulis.vercel.app/studio/baru) | Ketik judul, lalu tempel (paste) [naskah contoh](https://ranah-menulis.vercel.app/contoh-naskah.txt) sekitar 1.100 kata (dibutuhkan agar bisa dikirim ke lomba dan antologi). Pakai tebal, miring, judul, kutipan, daftar. | Format berlaku, jumlah kata bertambah, tersimpan otomatis. ☐ |
| B3 | [Studio](https://ranah-menulis.vercel.app/studio) (buka dokumen dari B2) | Klik "N kata". | Kata, karakter, paragraf, waktu baca. ☐ |
| B4 | [Studio](https://ranah-menulis.vercel.app/studio) (buka dokumen dari B2) | Nyalakan mode fokus, lalu keluar. | Tampilan bersih. ☐ |
| B5 | [Studio](https://ranah-menulis.vercel.app/studio) (buka dokumen dari B2) | Jalankan timer sprint 1 menit sambil menulis. | Hasil "N kata dalam M menit" di akhir. ☐ |
| B6 | [Studio](https://ranah-menulis.vercel.app/studio) (editor, menu ⋯) | Atur Target dokumen, lihat Riwayat versi, Ekspor PDF. | Target tampil di jumlah kata, riwayat bisa dibuka, PDF terunduh. ☐ |
| B7 | [Studio](https://ranah-menulis.vercel.app/studio) (panah kembali dari editor) | Kembali ke daftar. | Naskah ada di tabel (Judul, Kata, Jenis, Tag, Diubah, Dibuat). Klik judul kolom untuk mengurutkan. Beri jenis dan tag lewat menu ⋯. ☐ |
| B8 | [Studio](https://ranah-menulis.vercel.app/studio) | Buat folder, duplikat dokumen, tekan Ctrl+K dan cari satu kata dari tulisan. | Pencarian menemukan dokumen. ☐ |
| B9 | [Streak](https://ranah-menulis.vercel.app/studio/streak) | Atur target harian. | Kalender, streak, dan progres hari ini tampil. Target bertahan setelah muat ulang. ☐ |
| B10 | [Statistik](https://ranah-menulis.vercel.app/studio/statistik) | Ganti Harian, Mingguan, Bulanan. | Grafik terisi. ☐ |
| B11 | [Beranda](https://ranah-menulis.vercel.app/beranda) | Kembali. | Kata hari ini, ringkasan minggu, dan tombol Lanjutkan menulis terisi. ☐ |
| B12 | [Studio](https://ranah-menulis.vercel.app/studio) (buka naskah dari B2) | Di editor, ganti font, ukuran, rata teks, dan gaya paragraf lewat bilah format. Buka menu ⋯ → **Tata letak halaman**, ubah margin dan jarak baris. | Perubahan berlaku seketika pada naskah itu saja. ☐ |
| B13 | [Studio](https://ranah-menulis.vercel.app/studio) (editor) | Pindah dari **Writing** ke **Pages** (Page Preview). | Teks terbagi per halaman A5 dengan label "perkiraan". Kembali ke Writing tanpa ada teks yang hilang. ☐ |
| B14 | [Studio](https://ranah-menulis.vercel.app/studio) | Ketuk catatan di tabel (langsung membuka editor). Lalu menu ⋯ → **Detail catatan**. | Halaman naskah dengan tab **Ringkasan** (sampul, sinopsis, target, bab terakhir dikerjakan) dan **Isi**. ☐ |
| B15 | [Studio](https://ranah-menulis.vercel.app/studio) | Klik **Naskah baru** → **Buku**, beri judul, jenis, sinopsis, dan unggah sampul (opsional). Tambahkan dua bab, lalu ubah urutannya dengan tombol Naikkan dan Turunkan. | Total kata buku bertambah, urutan bab tersimpan, fokus tidak hilang setelah memindah bab. ☐ |
| B16 | [Studio](https://ranah-menulis.vercel.app/studio) | Keluar, buka [editor baru](https://ranah-menulis.vercel.app/studio/baru) **sebagai tamu**, tulis beberapa kalimat. Lalu Masuk lagi dan buka Studio. | Muncul banner "Ada naskah di perangkat ini". **Salin ke akun** memindahkannya ke tabel Naskah. "Nanti saja" melipat banner jadi tautan kecil. ☐ |
| B17 | Perangkat kedua (ponsel) | Masuk dengan akun yang sama, buka Studio. | Naskah dari B2 ada di sini juga. Perubahan di satu perangkat muncul di perangkat lain setelah muat ulang. ☐ |
| B18 | Dua tab | Buka naskah yang sama di dua tab, ketik di tab pertama, lalu ketik di tab kedua yang belum dimuat ulang. | Tab kedua menampilkan dialog konflik, tulisan tab pertama tidak tertimpa. ☐ |

## 1.C Community

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| C1 | [Community](https://ranah-menulis.vercel.app/jelajahi) | Klik "Muat lebih banyak". | Tulisan tampil sebagai ubin. ☐ |
| C2 | [Contoh tulisan](https://ranah-menulis.vercel.app/postingan/hujan-pertama-bulan-november) | Beri apresiasi, simpan, tulis komentar dan balasan. | Hitungan bertambah, komentar muncul, dan tetap ada setelah muat ulang. ☐ |
| C3 | [Profil penulis](https://ranah-menulis.vercel.app/penulis/nuraisyah) | Klik Ikuti, buka tab Karya dan Tentang. | Tombol berubah jadi Mengikuti. ☐ |
| C4 | [Tersimpan](https://ranah-menulis.vercel.app/tersimpan) | Buka. | Tulisan dari C2 ada di sini. ☐ |
| C5 | [Tulis postingan](https://ranah-menulis.vercel.app/tulis) | Pilih dokumen dari B2, centang bagian yang dibagikan, isi judul dan genre, unggah gambar sampul (beri teks alternatif), pilih **Publik**, terbitkan. | Hanya teks yang dipilih menjadi publik. Tulisan muncul di Community dan profil Anda. ☐ |
| C6 | Akun kedua | Keluar, masuk sebagai **Seed Penulis**, buka tulisan dari C5, beri apresiasi dan komentar. Lalu kembali ke akun Anda. | Tulisan terlihat orang lain. Komentar dan apresiasi Seed Penulis muncul di akun Anda, dan [Notifikasi](https://ranah-menulis.vercel.app/notifikasi) menampilkannya. ☐ |
| C7 | [Tulis postingan](https://ranah-menulis.vercel.app/tulis) | Terbitkan satu tulisan dengan audiens **Lingkar** (setelah D1). Lalu masuk sebagai Seed Penulis. | Tulisan lingkar tidak tampil di Community maupun lewat alamat langsungnya bagi yang bukan anggota. ☐ |

## 1.D Lingkar Menulis dan Event

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| D1 | [Lingkar Menulis](https://ranah-menulis.vercel.app/grup) | Klik **Buat lingkar**. Coba jenis **Tantangan 45 Hari** dan isi tanggal mulai. | Anda menjadi Admin Lingkar. Tanggal berakhir otomatis hari ke-45. Jenis dan tanggal tidak bisa diubah setelah dibuat. ☐ |
| D2 | [Lingkar contoh](https://ranah-menulis.vercel.app/grup/penulis-pesisir) | Lihat anggota, bagikan progres menulis. | Progres tampil setelah persetujuan. Halaman selebar halaman Community lain dengan dua kolom. ☐ |
| D3 | [Lingkar contoh](https://ranah-menulis.vercel.app/grup/penulis-pesisir) | Di ringkasan, nyalakan **Ikut leaderboard**, lalu tulis beberapa kata di Studio dan buka halaman ini lagi. | Anda masuk peringkat. Baris anggota lain berlabel "Contoh". Peringkat hanya terlihat anggota lingkar. ☐ |
| D4 | [Lingkar](https://ranah-menulis.vercel.app/grup) | Klik **Masukkan kode** dan masukkan kode lingkar privat dari Admin Lingkar (contoh: `PESISIR26`, hanya bila Anda belum anggota). | Muncul "Permintaan bergabung dikirim". Anda belum menjadi anggota sampai dijawab. Jawab di Bagian 2.F (langkah F5) dengan **Terima**. ☐ |
| D5 | [Event](https://ranah-menulis.vercel.app/event/cerita-selama-sepekan) | Buka. | Event contoh **sudah selesai** (berakhir 25 November 2026), jadi tombol Gabung nonaktif dan alasannya tampil. ☐ |
| D6 | [Daftar event](https://ranah-menulis.vercel.app/event) | Setelah Organizer membuat event baru (Bagian 2.A, langkah A6), buka, gabung dengan satu dokumen, tulis di Studio, kembali. | Jumlah peserta tampil untuk semua. Progres event bertambah. ☐ |

## 1.E Projects: dari daftar sampai hasil

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| E1 | [Katalog](https://ranah-menulis.vercel.app/projects) | Ganti kategori, filter Status dan Biaya. | Daftar proyek berubah, filter tersimpan di alamat. ☐ |
| E2 | [Lomba berbayar](https://ranah-menulis.vercel.app/projects/lomba-cerpen-hujan-2026) | Baca detail, klik Daftar, centang ketentuan, Daftar. | Status "Menunggu pembayaran". Pengiriman karya menyusul setelah pembayaran dikonfirmasi di Bagian 2. ☐ |
| E3 | [Bayar](https://ranah-menulis.vercel.app/projects/lomba-cerpen-hujan-2026/bayar) | Lihat halaman pembayaran. **Jangan membayar.** | Kode QRIS (atau kode contoh berlabel), jumlah, dan sisa waktu 2 jam tampil. Tidak ada gambar kosong tanpa penjelasan. ☐ |
| E4 | [Lomba gratis](https://ranah-menulis.vercel.app/projects/lomba-esai-literasi-remaja) | Daftar, lalu klik Kirim karya, pilih dokumen dari B2. | Status "Terkirim". ☐ |
| E5 | [Proyek saya](https://ranah-menulis.vercel.app/projects/saya) | Buka. | Pendaftaran dan kiriman terlihat dengan statusnya. ☐ |
| E6 | [Kelas berjalan](https://ranah-menulis.vercel.app/projects/kelas-cerpen-untuk-pemula) | Daftar (gratis), klik Buka dasbor kelas. | Jadwal, materi, tugas, progres. ☐ |
| E7 | [Dasbor kelas](https://ranah-menulis.vercel.app/projects/kelas-cerpen-untuk-pemula/dasbor) | Tandai satu materi selesai, klik Lanjutkan, salin latihan ke Studio. | Latihan menjadi dokumen baru di Studio. Materi yang ditandai tetap tercentang setelah muat ulang. ☐ |
| E8 | [Tugas pertama](https://ranah-menulis.vercel.app/projects/kelas-cerpen-untuk-pemula/tugas/tugas-1) | Kumpulkan tugas dengan teks langsung. | Status "Dikumpulkan". Dinilai di Bagian 2. ☐ |
| E9 | [Solo](https://ranah-menulis.vercel.app/projects/solo-penerbitan-buku-sendiri) | Pilih paket "Terbit dan Produksi", centang ketentuan, Daftar. | Status "Menunggu pembayaran". Kirim naskah menyusul di Bagian 2. ☐ |
| E10 | [Hasil lomba selesai](https://ranah-menulis.vercel.app/projects/lomba-cerita-mini-pesisir-2026/hasil) | Buka. | Pemenang, hadiah, catatan juri. Halaman terbuka juga tanpa masuk. ☐ |
| E11 | [Proyek gratis](https://ranah-menulis.vercel.app/projects/lomba-esai-literasi-remaja) | Coba **Batalkan pendaftaran** pada proyek gratis yang belum ada kirimannya. | Kuota kembali. Proyek berbayar tidak punya tombol batal. ☐ |

## 1.F Notifikasi, pengaturan, dan ponsel

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| F1 | [Notifikasi](https://ranah-menulis.vercel.app/notifikasi) | Buka. | Pemberitahuan pendaftaran dan kiriman dari bagian E. ☐ |
| F2 | [Pengaturan](https://ranah-menulis.vercel.app/pengaturan) | Ubah tampilan, menulis, dan pilihan notifikasi. Simpan. | Perubahan berlaku dan bertahan setelah Keluar lalu Masuk. ☐ |
| F3 | [Pengaturan](https://ranah-menulis.vercel.app/pengaturan) | Ganti sandi (sandi lama salah dulu). | Sandi lama salah ditolak. Sandi baru berlaku saat masuk berikutnya. ☐ |
| F4 | Ponsel | Ulangi beberapa langkah di ponsel dan mode gelap. | Bilah bawah punya empat tab dan tombol Tulis, dialog muncul dari bawah, tidak ada halaman yang bergeser ke samping. Menu Tampilan dan bahasa terbaca penuh dan tidak tertutup bilah bawah. ☐ |
| F5 | [Beranda](https://ranah-menulis.vercel.app/beranda) | Klik avatar, pilih **Laporkan masalah**. Kirim kosong dulu, lalu isi jenis dan penjelasan dan kirim. | Pesan kesalahan muncul untuk isian kosong. Setelah terkirim muncul "Laporan diterima". Info teknis ditampilkan penuh dan tidak memuat isi tulisan. ☐ |
| F6 | [Pengaturan](https://ranah-menulis.vercel.app/pengaturan) | **Hanya dengan akun uji yang dibuat khusus untuk ini:** gulir ke Zona bahaya, Hapus akun (ketik HAPUS). | Akun hilang, Anda keluar, dan email itu tidak bisa masuk lagi. Jangan lakukan di akun yang masih dipakai. ☐ |

---

# Bagian 2. Semua role pengelola (satu cerita)

**Persiapan:** kerjakan **Bagian 1 bagian B dan E** lebih dulu dengan akun Anda: naskah contoh, daftar lomba berbayar, daftar kelas dan kumpulkan tugas, serta daftar Solo. Lalu untuk tiap bagian di bawah, **Keluar** dan masuk dengan akun contoh peran itu (lihat tabel di atas). Karena data kini bersama, pendaftaran dan kiriman Anda terlihat oleh akun pengelola. Tombol yang sama muncul dua kali (di layar lalu di dialog konfirmasi); klik tombol di dialog untuk menyelesaikan. Menu **Kelola** muncul di sidebar (di ponsel: menu avatar) hanya bagi pemegang peran.

## 2.A Organizer: menyiapkan proyek dan konfirmasi pembayaran

Masuk sebagai **Seed Organizer**.

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| A1 | [Daftar proyek Organizer](https://ranah-menulis.vercel.app/kelola/organizer) | Buka. | Proyek yang dikelola tampil. ☐ |
| A2 | [Buat proyek](https://ranah-menulis.vercel.app/kelola/organizer/baru) | Pilih Antologi, isi judul dan data lain (unggah poster dengan teks alternatif bila mau), klik Buat draf, lalu Terbitkan. | Proyek muncul di [katalog](https://ranah-menulis.vercel.app/projects), juga bagi akun lain. ☐ |
| A3 | [Pembayaran lomba](https://ranah-menulis.vercel.app/kelola/organizer/lomba-cerpen-hujan-2026?tab=pembayaran) | Klik Konfirmasi pembayaran untuk pendaftaran Anda dari E2, lalu konfirmasi di dialog. | Status "Lunas". Di akun peserta, pendaftaran menjadi "Terdaftar". ☐ |
| A4 | [Pembayaran antologi](https://ranah-menulis.vercel.app/kelola/organizer/antologi-surat-yang-tidak-pernah-terkirim?tab=pembayaran) | Peserta (akun Anda) mendaftar dulu di [halaman daftar](https://ranah-menulis.vercel.app/projects/antologi-surat-yang-tidak-pernah-terkirim/daftar) (Rp75.000), lalu konfirmasi seperti A3. | Status "Lunas". ☐ |
| A5 | [Pembayaran Solo](https://ranah-menulis.vercel.app/kelola/organizer/solo-penerbitan-buku-sendiri?tab=pembayaran) | Konfirmasi seperti A3. | Status "Lunas". ☐ |
| A6 | [Event baru](https://ranah-menulis.vercel.app/kelola/organizer/event/baru) | Isi event yang sedang berjalan, klik Buat event. | Event tampil di [daftar event](https://ranah-menulis.vercel.app/event) untuk semua akun. ☐ |

## 2.B Peserta: kirim karya

Kembali ke **akun Anda**.

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| B1 | [Kirim ke lomba](https://ranah-menulis.vercel.app/projects/lomba-cerpen-hujan-2026/kirim) | Pilih dokumen naskah contoh, isi judul dan genre, centang pernyataan, Kirim karya. | "Karyamu terkirim", status Terkirim. ☐ |
| B2 | [Kirim ke antologi](https://ranah-menulis.vercel.app/projects/antologi-surat-yang-tidak-pernah-terkirim/kirim) | Sama seperti B1. | Status Terkirim. ☐ |
| B3 | [Kirim naskah Solo](https://ranah-menulis.vercel.app/projects/solo-penerbitan-buku-sendiri/kirim) | Unggah [naskah contoh PDF](https://ranah-menulis.vercel.app/contoh-naskah.pdf) lewat tombol "Unggah PDF atau DOCX" (unduh dulu), isi judul, jenis buku, sinopsis, Kirim karya. | Status Terkirim. ☐ |

## 2.C Lomba: dari penerimaan sampai pemenang

| # | Buka (akun) | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| C1 | [Tahap lomba](https://ranah-menulis.vercel.app/kelola/organizer/lomba-cerpen-hujan-2026?tab=tahap) (Organizer) | Klik "Tutup penerimaan, mulai dinilai" lalu konfirmasi. | Tahap berubah menjadi "Sedang dinilai". Juri baru bisa menilai setelah ini. ☐ |
| C2 | [Panel Juri](https://ranah-menulis.vercel.app/kelola/juri/lomba-cerpen-hujan-2026) (Juri) | Buka "Karya 1", isi skor 1 sampai 10 tiap kriteria, Simpan penilaian. | Naskah tampil tanpa nama penulis. Karya masuk "Sudah dinilai". ☐ |
| C3 | [Tahap lomba](https://ranah-menulis.vercel.app/kelola/organizer/lomba-cerpen-hujan-2026?tab=tahap) (Organizer) | Klik Tutup penilaian, konfirmasi. | "Penilaian ditutup. Skor tidak bisa diubah lagi." ☐ |
| C4 | [Tahap lomba](https://ranah-menulis.vercel.app/kelola/organizer/lomba-cerpen-hujan-2026?tab=tahap) (Organizer) | Centang Finalis, isi Peringkat 1 dan catatan juri, klik Simpan hasil. Lalu klik Umumkan finalis dan Umumkan pemenang (konfirmasi tiap kali). | Tahap berubah menjadi "Pemenang diumumkan". ☐ |
| C5 | [Hasil lomba](https://ranah-menulis.vercel.app/projects/lomba-cerpen-hujan-2026/hasil) (akun Anda) | Buka sebagai peserta. | Finalis dan pemenang tampil beserta catatan juri. ☐ |

## 2.D Editor: antologi dan Solo

Masuk sebagai **Seed Editor**.

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| D1 | [Antrean Editor](https://ranah-menulis.vercel.app/kelola/editor) | Buka kiriman Antologi. | Naskah beku dan riwayat status tampil. ☐ |
| D2 | [Antrean Editor](https://ranah-menulis.vercel.app/kelola/editor), kiriman Antologi | Klik Mulai tinjau, lalu Terima dan isi alasan. | Status Diterima. ☐ |
| D3 | [Antrean Editor](https://ranah-menulis.vercel.app/kelola/editor), kiriman Solo | Klik Mulai tinjau, lalu Terima dan isi alasan. | Status Diterima. ☐ |
| D4 | [Tahap Solo](https://ranah-menulis.vercel.app/kelola/organizer/solo-penerbitan-buku-sendiri?tab=tahap) (Organizer) | Klik "Lanjut ke ..." (konfirmasi Lanjutkan) sampai persetujuan final. Klik "Tambah pratinjau sampul" dan "Tambah pratinjau isi buku", pilih berkas gambar atau PDF, Tambahkan. | Tahap maju, dua pratinjau tersimpan. ☐ |
| D5 | [Dasbor Solo](https://ranah-menulis.vercel.app/projects/solo-penerbitan-buku-sendiri/dasbor) (akun Anda) | Sebagai penulis, lihat pratinjau, klik Setujui, lalu "Setujui dan mulai produksi". | Tahap Produksi dimulai, tidak bisa dibatalkan. ☐ |
| D6 | [Notifikasi](https://ranah-menulis.vercel.app/notifikasi) (akun Anda) | Buka. | Pemberitahuan Diterima, tahap Solo, dan pratinjau. ☐ |

## 2.E Mentor: kelas

| # | Buka (akun) | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| E1 | [Kelola kelas](https://ranah-menulis.vercel.app/kelola/mentor/kelas-cerpen-untuk-pemula) (Mentor) | Buka tab Pengumpulan, buka tugas "Kerangka cerpenmu" milik Anda. | Tugas dan versi tampil. ☐ |
| E2 | [Pengumpulan](https://ranah-menulis.vercel.app/kelola/mentor/kelas-cerpen-untuk-pemula) (Mentor, tugas dari E1) | Klik Tandai selesai, konfirmasi. | Status "Selesai". ☐ |
| E3 | [Tab Tugas](https://ranah-menulis.vercel.app/kelola/mentor/kelas-cerpen-untuk-pemula?tab=tugas) (Mentor) | Klik Buat tugas, isi, simpan. | Tugas baru tampil di dasbor peserta. ☐ |
| E4 | [Dasbor kelas](https://ranah-menulis.vercel.app/projects/kelas-cerpen-untuk-pemula/dasbor) (akun Anda) | Lihat progres dan tugas baru. Tulis satu testimoni. | Progres naik. ☐ |
| E5 | [Testimoni, Organizer](https://ranah-menulis.vercel.app/kelola/organizer/kelas-cerpen-untuk-pemula?tab=testimoni) (Organizer) | Lihat testimoni. | Testimoni tampil dan dapat dikelola. ☐ |

## 2.F Administrator dan Super Admin

| # | Buka (akun) | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| F1 | [Pengguna dan role](https://ranah-menulis.vercel.app/kelola/admin) (Super Admin) | Buka satu pengguna, klik Beri pada satu role, lalu Cabut lagi dengan alasan. | Role tampil di detail pengguna lalu hilang. Hanya Super Admin yang bisa memberi atau mencabut Administrator. ☐ |
| F2 | [Moderasi](https://ranah-menulis.vercel.app/kelola/admin/moderasi) (Administrator) | Buka laporan dari C6 atau laporan contoh, pilih Sembunyikan dan isi alasan. | Konten hilang dari layar pembaca di akun lain. Identitas pelapor tidak tampil. ☐ |
| F3 | [Kurasi](https://ranah-menulis.vercel.app/kelola/admin/kurasi) (Administrator) | Klik Tambah pada satu tulisan (Editor's Picks) dan satu proyek unggulan. | Tampil di Community dan katalog bagi semua akun. ☐ |
| F4 | [Pengaturan](https://ranah-menulis.vercel.app/kelola/admin/pengaturan) (Administrator) | Isi tautan komunitas luar (`https://...`), Simpan. | Tautan tampil di sidebar dan Beranda semua akun. ☐ |
| F5 | [Lingkar](https://ranah-menulis.vercel.app/kelola/admin/grup) (Administrator) | Buka satu lingkar, tunjuk Admin Lingkar, jawab permintaan bergabung dari D4. | Admin Lingkar berubah dan permintaan terjawab. ☐ |
| F6 | [Audit log](https://ranah-menulis.vercel.app/kelola/admin/audit) (Administrator) | Buka. | Tindakan F1 sampai F5 tercatat, terbaru dulu, hanya bisa dibaca. Konfirmasi pembayaran dan keputusan submission belum dicatat di sini. ☐ |
| F7 | [Laporan masalah](https://ranah-menulis.vercel.app/kelola/admin/laporan) (Administrator) | Buka laporan dari 1.F5, ubah status ke Diproses lalu Selesai (catatan opsional). | Status hanya maju, nama pelapor terlihat, tindakan tercatat di audit. ☐ |
| F8 | [Pengguna dan role](https://ranah-menulis.vercel.app/kelola/admin) (Administrator) | Tangguhkan akun Anda (akun uji) dengan alasan, lalu coba masuk dan buka Studio. Pulihkan lagi. | Akun tertangguh tidak bisa menulis ke data bersama dan tidak melihat menu Kelola. Setelah dipulihkan semua normal. ☐ |

---

# Bagian 3. Pemeriksaan akses (keamanan)

Tujuannya memastikan orang hanya melihat yang berhak. Cukup dengan **akun Anda** dan **Seed Penulis**.

| # | Buka | Lakukan | Hasil yang diharapkan |
|---|---|---|---|
| G1 | [Kelola](https://ranah-menulis.vercel.app/kelola) | Buka tanpa masuk (jendela samaran), lalu dengan akun penulis biasa. | Layar "tidak punya akses" dengan jalan keluar, bukan data. Menu Kelola tidak ada. ☐ |
| G2 | [Admin](https://ranah-menulis.vercel.app/kelola/admin) | Buka dengan Seed Editor dan Seed Mentor. | Ditolak. Editor hanya masuk area Editor, Mentor hanya Mentor. ☐ |
| G3 | [Studio](https://ranah-menulis.vercel.app/studio) | Salin alamat sebuah naskah milik akun Anda, buka sebagai Seed Penulis. | Naskah orang lain tidak terbuka dan tidak muncul di daftar maupun pencarian Seed Penulis. ☐ |
| G4 | [Lingkar](https://ranah-menulis.vercel.app/grup) | Buka lingkar privat buatan Anda (D1) sebagai Seed Penulis lewat alamatnya. | "Tidak tersedia". Isi dan anggotanya tidak terlihat. ☐ |
| G5 | [Hasil lomba](https://ranah-menulis.vercel.app/projects/lomba-cerpen-hujan-2026/hasil) | Buka panel Juri pada lomba anonim. | Juri hanya melihat "Karya N" tanpa nama atau judul peserta. ☐ |
| G6 | [Penulis](https://ranah-menulis.vercel.app/penulis/nuraisyah) | Buka tanpa masuk. | Profil dan tulisan publik terbuka. Tombol Ikuti, Apresiasi, dan Komentar meminta Masuk. ☐ |

---

## Lembar masukan

| Pertanyaan | Jawaban |
|---|---|
| Layar mana yang paling membingungkan? | |
| Fitur apa yang kurang atau berlebih? | |
| Apakah alur dari daftar sampai hasil terasa wajar? | |
| Apakah ada data yang hilang, tidak sinkron antar perangkat, atau terlihat orang yang tidak berhak? | |
| Apakah email verifikasi dan tautan sandi datang tepat waktu? | |
| Teks atau istilah mana yang perlu diubah? | |
| Siap dipakai pengguna umum? | Ya / Belum, karena: |
