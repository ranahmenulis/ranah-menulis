PRODUCT REQUIREMENTS DOCUMENT (PRD)

RANAHMENULIS — WRITING REVIEW

Ulas Karya, Bertumbuh Bersama

Product: RanahMenulis  
Feature: Writing Review  
Indonesian Name: Ulas Karya  
Product Category: Writer Development Platform  
Module: Ranah Community  
Document Type: Product Requirements Document  
Status: Proposed — For Developer Handoff  
Priority: High  
Development Approach: Maximum Reuse, Minimum New Development  
Platform: Web Application, Mobile Responsive

\---

1\. EXECUTIVE SUMMARY

1.1. Product Overview

Writing Review merupakan fitur dalam Ranah Community yang memungkinkan penulis membagikan karya untuk mendapatkan ulasan, masukan, kritik konstruktif, dan perspektif baru dari sesama penulis maupun pembaca.

Fitur ini dirancang untuk membantu pengguna meningkatkan kualitas tulisan melalui interaksi dan proses evaluasi karya.

Writing Review bukan sekadar tempat mempublikasikan tulisan. Fitur ini memiliki tujuan yang lebih spesifik, yaitu menciptakan lingkungan belajar bersama bagi penulis.

Pengguna dapat:

\- Mengirimkan karya untuk mendapatkan ulasan.  
\- Menentukan aspek tulisan yang ingin mendapatkan masukan.  
\- Membaca karya penulis lain.  
\- Memberikan ulasan konstruktif.  
\- Mendiskusikan kelebihan dan kekurangan sebuah karya.  
\- Menyimpan ulasan yang dianggap bermanfaat.  
\- Melihat perkembangan kualitas tulisan melalui masukan yang diterima.

1.2. Product Philosophy

Writing Review dibangun berdasarkan prinsip:

Every writer deserves to grow.

Setiap penulis memiliki kesempatan untuk berkembang. Tidak ada tulisan yang harus sempurna sebelum dibagikan. Setiap masukan merupakan kesempatan untuk melihat karya dari perspektif yang berbeda.

1.3. Primary Objectives

1\. Meningkatkan kualitas interaksi di Ranah Community.  
2\. Membantu pengguna mengembangkan kemampuan menulis.  
3\. Mendorong kebiasaan membaca dan memberikan feedback.  
4\. Meningkatkan engagement dan retention pengguna.  
5\. Membangun ekosistem penulis yang saling mendukung.

\---

2\. FEATURE POSITIONING

2.1. Placement

Writing Review ditempatkan di dalam:

Ranah Community → Writing Review

Struktur Ranah Community:

1\. Ruang Kata  
2\. Writing Review  
3\. Writer Battle  
4\. Writer Confess

Writing Review menjadi salah satu subprogram Community, bukan modul baru yang berdiri sendiri.

2.2. Difference Between Ruang Kata and Writing Review

Aspek\| Ruang Kata\| Writing Review  
Tujuan\| Membagikan tulisan\| Mendapatkan ulasan  
Fokus\| Ekspresi dan interaksi\| Pengembangan karya  
Format\| Postingan biasa\| Postingan khusus review  
Feedback\| Komentar umum\| Ulasan terarah  
Orientasi\| Berbagi\| Belajar dan berkembang

Pengguna tetap dapat membagikan karya melalui Ruang Kata tanpa harus meminta ulasan.

Namun, ketika pengguna ingin mendapatkan masukan yang lebih terarah, mereka dapat menggunakan Writing Review.

\---

3\. USER ROLES

3.1. Writer / Submitter

Pengguna yang mengirimkan karya untuk mendapatkan ulasan.

Hak akses:

\- Membuat pengajuan karya.  
\- Mengedit karya sesuai ketentuan.  
\- Menghapus atau menarik pengajuan.  
\- Memilih aspek yang ingin diulas.  
\- Membaca ulasan yang diterima.  
\- Membalas ulasan.  
\- Menandai ulasan sebagai membantu.  
\- Melaporkan ulasan yang tidak pantas.

3.2. Reviewer

Pengguna yang memberikan ulasan terhadap karya orang lain.

Hak akses:

\- Membaca karya yang dipublikasikan.  
\- Memberikan ulasan.  
\- Mengedit ulasan sendiri.  
\- Menghapus ulasan sendiri.  
\- Memberikan apresiasi.  
\- Melaporkan konten yang melanggar aturan.

Semua pengguna terdaftar dapat menjadi reviewer.

Tidak diperlukan pendaftaran reviewer khusus pada MVP.

3.3. Admin / Moderator

Admin bertanggung jawab menjaga kualitas interaksi dan keamanan komunitas.

Hak akses:

\- Melihat seluruh pengajuan karya.  
\- Menghapus konten yang melanggar aturan.  
\- Menyembunyikan ulasan yang tidak pantas.  
\- Mengelola kategori karya.  
\- Mengelola kategori feedback.  
\- Menangani laporan pengguna.  
\- Memberikan status Pilihan Editor.  
\- Melihat statistik aktivitas Writing Review.

\---

4\. USER JOURNEY

4.1. Journey A — Mengirim Karya

1\. Pengguna membuka Ranah Community.  
2\. Memilih tab Writing Review.  
3\. Menekan tombol Kirim Tulisan.  
4\. Sistem menampilkan formulir pengajuan.  
5\. Pengguna mengisi informasi karya.  
6\. Pengguna menentukan aspek yang ingin diulas.  
7\. Pengguna membaca dan menyetujui pedoman komunitas.  
8\. Pengguna menekan Publikasikan.  
9\. Sistem menyimpan dan menampilkan karya di Writing Review.  
10\. Pengguna menerima notifikasi ketika ada ulasan baru.

4.2. Journey B — Memberikan Ulasan

1\. Reviewer membuka Writing Review.  
2\. Reviewer memilih salah satu karya.  
3\. Reviewer membaca karya.  
4\. Reviewer menekan tombol Berikan Ulasan.  
5\. Sistem menampilkan formulir feedback.  
6\. Reviewer memilih aspek yang ingin dikomentari.  
7\. Reviewer menuliskan ulasan.  
8\. Reviewer mengirimkan ulasan.  
9\. Sistem menyimpan ulasan.  
10\. Pemilik karya mendapatkan notifikasi.

4.3. Journey C — Menerima Ulasan

1\. Penulis menerima notifikasi ulasan baru.  
2\. Penulis membuka karya miliknya.  
3\. Penulis membaca ulasan.  
4\. Penulis dapat membalas ulasan.  
5\. Penulis dapat menandai ulasan sebagai Membantu.  
6\. Penulis dapat menggunakan masukan tersebut untuk memperbaiki karya.

\---

5\. USER INTERFACE STRUCTURE

5.1. Main Page — Writing Review

Halaman utama Writing Review terdiri atas:

A. Navigation Tabs

\- Ruang Kata  
\- Writing Review  
\- Writer Battle  
\- Writer Confess

Tab Writing Review memiliki status aktif ketika pengguna berada di halaman tersebut.

B. Hero Section

Title: Writing Review

Subtitle:  
Bagikan tulisanmu, dapatkan ulasan konstruktif, dan lihat karyamu dari perspektif baru.

Primary CTA: \+ Kirim Tulisan

C. Feature Benefits

Menampilkan empat manfaat utama:

1\. Ulasan Konstruktif  
2\. Kembangkan Kualitas Karya  
3\. Belajar dari Penulis Lain  
4\. Ruang Aman dan Suportif

D. Category Section

Kategori karya:

\- Semua  
\- Cerpen  
\- Puisi  
\- Esai  
\- Novel  
\- Artikel  
\- Opini  
\- Lainnya

Kategori dapat dikelola oleh admin.

E. Sorting / Filtering

Tersedia tiga pilihan:

1\. Terbaru  
2\. Paling Banyak Diulas  
3\. Pilihan Editor

Terbaru: menampilkan pengajuan berdasarkan waktu publikasi terbaru.

Paling Banyak Diulas: menampilkan karya berdasarkan jumlah ulasan yang diterima.

Pilihan Editor: menampilkan karya yang telah ditandai oleh admin sebagai Pilihan Editor.

F. Writing Review Feed

Setiap kartu karya menampilkan:

\- Foto profil penulis.  
\- Nama penulis.  
\- Waktu publikasi.  
\- Judul karya.  
\- Cuplikan tulisan.  
\- Kategori karya.  
\- Aspek feedback yang diminta.  
\- Jumlah apresiasi.  
\- Jumlah ulasan.  
\- Tombol Simpan.  
\- Tombol Bagikan.  
\- Tombol Minta Ulasan / Berikan Ulasan sesuai konteks.

\---

6\. SUBMISSION SYSTEM

6.1. Submission Form

Ketika pengguna menekan Kirim Tulisan, sistem menampilkan formulir berikut.

Field 1 — Judul Karya

Input teks.

Required: Yes.

Field 2 — Kategori Karya

Pilihan:

\- Cerpen  
\- Puisi  
\- Esai  
\- Novel  
\- Artikel  
\- Opini  
\- Lainnya

Required: Yes.

Field 3 — Isi Karya

Editor teks yang sudah tersedia di Ranah Studio atau komponen editor yang sudah digunakan dalam Community.

Required: Yes.

Ketentuan:

\- Mendukung paragraf.  
\- Mendukung line break.  
\- Mendukung format dasar tulisan.  
\- Menampilkan jumlah kata.  
\- Menyimpan konten dengan format yang aman.

Field 4 — Sinopsis / Konteks Karya

Input opsional.

Digunakan untuk menjelaskan latar belakang tulisan atau konteks yang perlu diketahui reviewer.

Field 5 — Aspek yang Ingin Diulas

Pengguna dapat memilih satu atau lebih aspek.

Pilihan:

1\. Diksi dan Bahasa  
     
   \- Pemilihan kata.  
   \- Tata bahasa.  
   \- Keefektifan kalimat.

2\. Alur dan Struktur  
     
   \- Alur cerita.  
   \- Transisi.  
   \- Susunan paragraf.  
   \- Konsistensi struktur.

3\. Karakter dan Penokohan  
     
   \- Kedalaman karakter.  
   \- Konsistensi karakter.  
   \- Pengembangan tokoh.

4\. Emosi dan Penyampaian  
     
   \- Kedalaman emosi.  
   \- Keterhubungan dengan pembaca.  
   \- Kekuatan pesan.

5\. Storytelling  
     
   \- Teknik bercerita.  
   \- Narasi.  
   \- Dialog.  
   \- Daya tarik pembukaan.

6\. Penilaian Keseluruhan  
     
   \- Kesan umum.  
   \- Kekuatan tulisan.  
   \- Hal yang perlu diperbaiki.

Pengguna dapat memilih beberapa aspek sekaligus.

Field 6 — Jenis Ulasan yang Diinginkan

Pilihan:

\- Ulasan Umum  
\- Ulasan Mendalam  
\- Fokus pada Aspek Tertentu

Penjelasan:

\- Ulasan Umum: pengguna terbuka terhadap masukan dari berbagai aspek.  
\- Ulasan Mendalam: pengguna mengharapkan feedback yang lebih detail.  
\- Fokus pada Aspek Tertentu: reviewer diarahkan pada aspek yang dipilih.

Field 7 — Persetujuan Pedoman

Checkbox wajib:

"Saya memahami bahwa karya yang saya publikasikan dapat dibaca dan diulas oleh pengguna RanahMenulis. Saya bersedia menerima masukan yang disampaikan secara sopan dan konstruktif."

Button

\- Simpan Draft  
\- Publikasikan

\---

7\. REVIEW SYSTEM

7.1. Review Detail Page

Ketika pengguna membuka salah satu karya, sistem menampilkan halaman detail.

Susunan:

1\. Informasi penulis.  
2\. Judul karya.  
3\. Kategori karya.  
4\. Isi lengkap karya.  
5\. Aspek feedback yang diminta.  
6\. Tombol Berikan Ulasan.  
7\. Daftar ulasan.  
8\. Kolom diskusi atau balasan.

7.2. Review Form

Ketika reviewer menekan Berikan Ulasan, sistem menampilkan formulir berikut.

Field 1 — Aspek yang Diulas

Reviewer dapat memilih aspek yang sedang diberikan feedback.

Pilihan mengikuti kategori aspek pada submission form.

Field 2 — Apa yang Menjadi Kekuatan Tulisan Ini?

Input teks.

Tujuan: mendorong reviewer mengidentifikasi kelebihan karya.

Field 3 — Apa yang Bisa Dikembangkan?

Input teks.

Tujuan: memberikan masukan yang spesifik dan dapat ditindaklanjuti.

Field 4 — Saran Perbaikan

Input teks.

Reviewer dapat memberikan rekomendasi perbaikan.

Field 5 — Penilaian Umum

Pilihan opsional:

\- Sangat Menarik  
\- Menarik  
\- Cukup Menarik  
\- Masih Bisa Dikembangkan

Penilaian ini bukan sistem rating kualitas penulis dan tidak digunakan sebagai penentu ranking.

Button

Kirim Ulasan.

7.3. Review Card

Setiap ulasan menampilkan:

\- Foto profil reviewer.  
\- Nama reviewer.  
\- Waktu ulasan.  
\- Aspek yang diulas.  
\- Kekuatan tulisan.  
\- Hal yang dapat dikembangkan.  
\- Saran perbaikan.  
\- Tombol Membantu.  
\- Jumlah pengguna yang menandai Membantu.  
\- Tombol Balas.  
\- Tombol Laporkan.

7.4. Helpful Review

Pemilik karya dan pengguna lain dapat menandai ulasan sebagai Membantu.

Ketentuan:

\- Satu pengguna hanya dapat memberikan satu tanda Membantu untuk satu ulasan.  
\- Pengguna dapat membatalkan tanda Membantu.  
\- Jumlah tanda Membantu ditampilkan.  
\- Tanda Membantu tidak otomatis menentukan kualitas reviewer.

\---

8\. INTERACTION SYSTEM

Writing Review harus menggunakan sistem interaksi Community yang sudah tersedia.

8.1. Apresiasi

Pengguna dapat memberikan apresiasi pada karya.

Gunakan sistem like/apresiasi yang sudah tersedia.

8.2. Komentar dan Balasan

Gunakan sistem komentar Community yang sudah ada apabila memungkinkan.

Namun, ulasan utama harus memiliki format terstruktur sebagaimana dijelaskan dalam Review System.

Komentar umum tetap dapat digunakan untuk diskusi lanjutan.

8.3. Save / Bookmark

Pengguna dapat menyimpan karya untuk dibaca kembali.

Gunakan sistem bookmark yang sudah tersedia.

8.4. Share

Pengguna dapat membagikan tautan karya melalui fitur share yang sudah tersedia.

\---

9\. WRITING REVIEW STATUS

Setiap pengajuan karya memiliki status:

1\. Published  
     
   \- Karya sudah dipublikasikan.

2\. Under Review  
     
   \- Karya sedang menerima ulasan.  
   \- Status ini bersifat informatif dan tidak berarti sedang dinilai oleh admin.

3\. Closed  
     
   \- Penulis menutup permintaan ulasan.  
   \- Karya tetap dapat dibaca sesuai pengaturan publikasi, tetapi pengguna tidak dapat mengirim ulasan baru.

4\. Draft  
     
   \- Karya belum dipublikasikan.

5\. Hidden  
     
   \- Karya disembunyikan oleh admin karena pelanggaran atau pemeriksaan moderasi.

Default status setelah publikasi adalah Published.

Status Under Review dapat ditampilkan ketika karya menerima ulasan pertama, jika implementasi status tersebut dianggap berguna. Namun, status ini tidak boleh membingungkan pengguna dengan proses editorial profesional.

\---

10\. USER PROFILE INTEGRATION

Aktivitas Writing Review harus terhubung dengan profil pengguna.

Pada profil pengguna, dapat ditampilkan:

\- Jumlah karya yang dikirim melalui Writing Review.  
\- Jumlah ulasan yang diberikan.  
\- Jumlah ulasan yang diterima.  
\- Jumlah ulasan yang dianggap membantu.

Untuk MVP, cukup tampilkan statistik dasar.

Tidak perlu membuat ranking reviewer atau badge khusus pada tahap pertama.

\---

11\. NOTIFICATION SYSTEM

Writing Review menggunakan sistem notifikasi RanahMenulis yang sudah tersedia.

Jenis notifikasi:

Event\| Recipient\| Notification  
Karya berhasil dipublikasikan\| Pemilik karya\| Karyamu berhasil dipublikasikan  
Mendapat ulasan baru\| Pemilik karya\| Karyamu mendapatkan ulasan baru  
Ulasan mendapat balasan\| Reviewer\| Ulasanmu mendapatkan balasan  
Ulasan ditandai Membantu\| Reviewer\| Ulasanmu dianggap membantu  
Karya mendapat apresiasi\| Pemilik karya\| Karyamu mendapatkan apresiasi  
Karya disembunyikan admin\| Pemilik karya\| Karyamu disembunyikan beserta alasan

Notifikasi harus mengarahkan pengguna ke halaman atau konten terkait.

\---

12\. ADMIN PANEL

Admin dapat mengelola Writing Review melalui dashboard admin.

12.1. Content Management

Admin dapat:

\- Melihat semua karya.  
\- Mencari karya berdasarkan judul atau nama pengguna.  
\- Memfilter berdasarkan kategori.  
\- Melihat jumlah ulasan.  
\- Menyembunyikan karya.  
\- Menghapus karya sesuai kebijakan.  
\- Menandai karya sebagai Pilihan Editor.

12.2. Review Moderation

Admin dapat:

\- Melihat seluruh ulasan.  
\- Menyembunyikan ulasan.  
\- Menghapus ulasan yang melanggar aturan.  
\- Menangani laporan pengguna.  
\- Melihat identitas reviewer sesuai hak akses admin.

12.3. Editor's Choice

Admin dapat memilih karya yang dianggap menarik untuk ditampilkan dalam kategori Pilihan Editor.

Ketentuan:

\- Pemilihan dilakukan secara manual.  
\- Admin dapat menambahkan atau menghapus status Pilihan Editor.  
\- Status dapat ditampilkan sebagai label pada kartu karya.  
\- Tidak ada kewajiban memilih karya setiap hari atau minggu.

12.4. Category Management

Admin dapat:

\- Menambah kategori.  
\- Mengubah nama kategori.  
\- Menonaktifkan kategori.  
\- Mengatur urutan kategori.

12.5. Report Management

Admin dapat melihat laporan dengan informasi:

\- Konten yang dilaporkan.  
\- Pelapor.  
\- Alasan laporan.  
\- Waktu laporan.  
\- Status penanganan.

Status laporan:

\- Pending  
\- Reviewed  
\- Resolved  
\- Rejected

\---

13\. COMMUNITY GUIDELINES AND SAFETY

Writing Review harus menjadi ruang yang aman bagi penulis.

Prinsip utama:

Critique the writing, not the writer.

Aturan:

1\. Kritik ditujukan kepada karya, bukan pribadi penulis.  
2\. Tidak diperbolehkan menghina, merendahkan, atau mempermalukan.  
3\. Hindari komentar yang bersifat menyerang identitas pribadi.  
4\. Feedback harus disampaikan secara sopan.  
5\. Tidak diperbolehkan melakukan plagiarisme.  
6\. Tidak diperbolehkan membagikan informasi pribadi tanpa izin.  
7\. Tidak diperbolehkan melakukan spam atau promosi tidak relevan.

Admin memiliki kewenangan menghapus konten yang melanggar aturan.

Pengguna harus dapat melaporkan karya maupun ulasan yang dianggap tidak pantas.

Catatan: Persetujuan pedoman komunitas tidak menggantikan mekanisme moderasi. Admin tetap harus memiliki akses untuk menangani pelanggaran.

\---

14\. TECHNICAL REQUIREMENTS

14.1. Development Principle

Prioritaskan penggunaan kembali sistem yang sudah tersedia.

Developer perlu melakukan audit terhadap modul berikut sebelum memulai implementasi:

\- Community post system.  
\- Comment and reply system.  
\- Like / appreciation system.  
\- Bookmark system.  
\- Share system.  
\- Notification system.  
\- User profile.  
\- Admin moderation.  
\- Rich text editor.

Jangan membuat sistem baru jika fitur yang sama sudah tersedia dan dapat dikembangkan melalui konfigurasi atau penambahan tipe konten.

14.2. Content Type

Writing Review disarankan menggunakan tipe konten khusus pada Community.

Contoh:

"post\_type \= writing\_review"

Tujuannya agar:

\- Dapat dibedakan dari postingan Ruang Kata.  
\- Dapat memiliki field tambahan.  
\- Dapat difilter berdasarkan kategori.  
\- Dapat memiliki halaman detail khusus.  
\- Tetap menggunakan infrastruktur Community.

14.3. Suggested Data Structure

Table: writing\_reviews

Field\| Type\| Description  
id\| UUID / BIGINT\| Primary key  
user\_id\| Foreign Key\| Pemilik karya  
title\| VARCHAR\| Judul karya  
category\_id\| Foreign Key\| Kategori karya  
content\| TEXT / LONGTEXT\| Isi karya  
synopsis\| TEXT\| Konteks karya  
requested\_aspects\| JSON / Relation\| Aspek yang ingin diulas  
review\_type\| ENUM\| General / Detailed / Specific  
status\| ENUM\| Draft / Published / Closed / Hidden  
is\_editor\_choice\| BOOLEAN\| Pilihan Editor  
created\_at\| TIMESTAMP\| Waktu dibuat  
updated\_at\| TIMESTAMP\| Waktu diperbarui

Table: writing\_review\_feedback

Field\| Type\| Description  
id\| UUID / BIGINT\| Primary key  
writing\_review\_id\| Foreign Key\| Karya yang diulas  
reviewer\_id\| Foreign Key\| Pengguna yang mengulas  
aspects\| JSON / Relation\| Aspek yang diulas  
strengths\| TEXT\| Kekuatan tulisan  
improvements\| TEXT\| Hal yang dapat dikembangkan  
suggestions\| TEXT\| Saran perbaikan  
general\_assessment\| ENUM / NULL\| Penilaian umum  
created\_at\| TIMESTAMP\| Waktu dibuat  
updated\_at\| TIMESTAMP\| Waktu diperbarui

Table: writing\_review\_helpful

Field\| Type\| Description  
id\| UUID / BIGINT\| Primary key  
feedback\_id\| Foreign Key\| Ulasan  
user\_id\| Foreign Key\| Pengguna yang menandai  
created\_at\| TIMESTAMP\| Waktu dibuat

Unique constraint:

\- feedback\_id \+ user\_id harus unik.

Table: writing\_review\_reports

Field\| Type\| Description  
id\| UUID / BIGINT\| Primary key  
content\_type\| ENUM\| Work / Feedback  
content\_id\| Foreign Key / ID\| Konten terkait  
reporter\_id\| Foreign Key\| Pelapor  
reason\| VARCHAR\| Alasan  
description\| TEXT\| Detail laporan  
status\| ENUM\| Pending / Reviewed / Resolved / Rejected  
created\_at\| TIMESTAMP\| Waktu laporan

Implementation note: Struktur di atas merupakan rancangan logis, bukan kewajiban menggunakan nama tabel yang sama. Developer boleh menyesuaikannya dengan arsitektur database dan sistem Community yang sudah berjalan. Jangan menduplikasi tabel pengguna, komentar, notifikasi, dan bookmark yang sudah ada.

14.4. API / Backend Logic

Minimal backend operations:

\- Create Writing Review.  
\- Update Writing Review.  
\- Delete / Close Writing Review.  
\- Get Writing Review Feed.  
\- Get Writing Review Detail.  
\- Submit Feedback.  
\- Update Feedback.  
\- Delete Feedback.  
\- Mark Feedback as Helpful.  
\- Remove Helpful Mark.  
\- Report Work or Feedback.  
\- Admin Hide / Restore Content.  
\- Admin Set / Remove Editor's Choice.

Setiap operasi harus memiliki validasi autentikasi dan otorisasi.

14.5. Security and Validation

\- Hanya pengguna terautentikasi yang dapat mengirim karya atau ulasan.  
\- Pengguna hanya dapat mengubah atau menghapus karya miliknya sendiri, kecuali admin.  
\- Reviewer hanya dapat mengubah atau menghapus ulasannya sendiri.  
\- Validasi seluruh input di backend.  
\- Sanitasi konten rich text untuk mencegah XSS.  
\- Batasi ukuran konten sesuai kapasitas sistem.  
\- Terapkan rate limiting untuk mencegah spam.  
\- Pastikan pengguna tidak dapat memanipulasi identitas pemilik karya atau reviewer.

\---

15\. MVP SCOPE

Untuk menjaga pengembangan tetap efisien, berikut fitur yang wajib tersedia pada peluncuran awal.

15.1. Must Have

1\. Tab Writing Review di Ranah Community.  
2\. Hero section dan tombol Kirim Tulisan.  
3\. Form pengajuan karya.  
4\. Kategori karya.  
5\. Pilihan aspek yang ingin diulas.  
6\. Feed karya Writing Review.  
7\. Halaman detail karya.  
8\. Form pemberian ulasan terstruktur.  
9\. Daftar ulasan.  
10\. Balasan ulasan menggunakan sistem komentar yang tersedia.  
11\. Tombol Membantu.  
12\. Apresiasi, bookmark, dan share menggunakan sistem yang tersedia.  
13\. Sorting Terbaru.  
14\. Sorting Paling Banyak Diulas.  
15\. Editor's Choice.  
16\. Notifikasi ulasan baru.  
17\. Moderasi admin.  
18\. Pelaporan konten.

15.2. Should Have

1\. Simpan Draft.  
2\. Statistik karya dan ulasan pada profil.  
3\. Filter kategori.  
4\. Penutupan permintaan ulasan.  
5\. Pilihan Editor pada feed.  
6\. Sorting dan pagination yang optimal.

15.3. Not in Initial Scope

Fitur berikut tidak perlu dibangun pada tahap pertama:

\- AI Writing Reviewer.  
\- AI Grammar Correction.  
\- Sistem Expert Reviewer.  
\- Reviewer berbayar.  
\- Sistem poin reviewer.  
\- Leaderboard reviewer.  
\- Badge khusus reviewer.  
\- Sistem mentoring.  
\- Sistem matching otomatis antara penulis dan reviewer.  
\- Rating reputasi reviewer.  
\- Sistem editorial approval seperti penerbitan buku.

Fitur tersebut dapat dipertimbangkan setelah penggunaan Writing Review tervalidasi.

\---

16\. ACCEPTANCE CRITERIA

Fitur dinyatakan siap diluncurkan apabila memenuhi kriteria berikut.

Submission

\- \[ \] Pengguna dapat membuka formulir pengajuan.  
\- \[ \] Pengguna dapat mengisi judul, kategori, dan isi karya.  
\- \[ \] Pengguna dapat memilih aspek yang ingin diulas.  
\- \[ \] Sistem memvalidasi field wajib.  
\- \[ \] Karya berhasil dipublikasikan dan muncul di feed.  
\- \[ \] Karya terhubung dengan akun pemiliknya.

Review

\- \[ \] Pengguna dapat membuka halaman detail karya.  
\- \[ \] Pengguna dapat memberikan ulasan.  
\- \[ \] Formulir ulasan memiliki field terstruktur.  
\- \[ \] Ulasan berhasil tersimpan.  
\- \[ \] Pemilik karya menerima notifikasi.  
\- \[ \] Ulasan tampil pada halaman detail karya.

Interaction

\- \[ \] Pengguna dapat memberikan apresiasi.  
\- \[ \] Pengguna dapat membalas ulasan.  
\- \[ \] Pengguna dapat menyimpan karya.  
\- \[ \] Pengguna dapat membagikan karya.  
\- \[ \] Pengguna dapat menandai ulasan sebagai Membantu.  
\- \[ \] Pengguna tidak dapat memberikan tanda Membantu berulang pada ulasan yang sama.

Admin

\- \[ \] Admin dapat melihat pengajuan.  
\- \[ \] Admin dapat menyembunyikan karya.  
\- \[ \] Admin dapat menyembunyikan ulasan.  
\- \[ \] Admin dapat mengelola laporan.  
\- \[ \] Admin dapat menetapkan Pilihan Editor.

Security

\- \[ \] Pengguna tidak dapat mengedit karya milik pengguna lain.  
\- \[ \] Pengguna tidak dapat mengedit ulasan milik pengguna lain.  
\- \[ \] Input divalidasi dan disanitasi.  
\- \[ \] Hak akses admin dan pengguna berjalan sesuai ketentuan.

\---

17\. ANALYTICS AND SUCCESS METRICS

Tujuan evaluasi adalah memastikan Writing Review benar-benar digunakan sebagai sarana pengembangan penulis, bukan sekadar halaman tambahan di Community.

17.1. Primary Metrics

1\. Number of Submitted Works  
     
   \- Jumlah karya yang dikirim.

2\. Number of Reviews  
     
   \- Jumlah ulasan yang diberikan.

3\. Review Coverage  
     
   \- Persentase karya yang memperoleh minimal satu ulasan.

4\. Average Reviews per Work  
     
   \- Rata-rata ulasan per karya.

5\. Active Reviewers  
     
   \- Jumlah pengguna unik yang memberikan ulasan.

6\. Repeat Reviewer Rate  
     
   \- Persentase reviewer yang kembali memberikan ulasan.

7\. Repeat Submitter Rate  
     
   \- Persentase penulis yang kembali mengirim karya.

17.2. Recommended Initial Targets

Target berikut merupakan hipotesis awal untuk eksperimen 30 hari, bukan benchmark industri.

Metric\| Initial Target  
Karya mendapatkan minimal 1 ulasan\| ≥ 60%  
Rata-rata ulasan per karya\| ≥ 2  
Karya yang dikirim\| ≥ 100  
Reviewer aktif\| ≥ 30  
Repeat Reviewer Rate\| ≥ 25%

Target harus disesuaikan dengan jumlah pengguna aktif RanahMenulis saat peluncuran.

17.3. Evaluation Period

Evaluasi dilakukan setelah 30 hari sejak peluncuran.

Pertanyaan evaluasi:

\- Apakah penulis tertarik mengirim karya?  
\- Apakah karya mendapatkan ulasan?  
\- Apakah pengguna bersedia mengulas karya orang lain?  
\- Apakah kualitas interaksi sudah sesuai tujuan?  
\- Apakah pengguna kembali menggunakan fitur?  
\- Apakah ada hambatan dalam proses pengiriman atau pemberian ulasan?

\---

18\. DEVELOPMENT ROADMAP

Phase 1 — Technical Audit

\- Audit sistem Community.  
\- Audit editor.  
\- Audit komentar.  
\- Audit notifikasi.  
\- Audit bookmark dan apresiasi.  
\- Menentukan komponen yang dapat digunakan kembali.

Phase 2 — MVP Development

\- Membuat tab Writing Review.  
\- Membuat submission form.  
\- Membuat feed dan detail karya.  
\- Membuat review form.  
\- Mengintegrasikan notifikasi.  
\- Mengintegrasikan admin moderation.

Phase 3 — Internal Testing

\- Menguji pengiriman karya.  
\- Menguji pemberian ulasan.  
\- Menguji interaksi.  
\- Menguji hak akses.  
\- Menguji tampilan mobile.  
\- Menguji keamanan dan moderasi.

Phase 4 — Public Launch

\- Mengaktifkan fitur untuk pengguna.  
\- Menyiapkan panduan penggunaan.  
\- Melakukan promosi melalui akun RanahMenulis.  
\- Mengajak pengguna awal mengirim karya.  
\- Memantau aktivitas harian.

Phase 5 — 30-Day Evaluation

\- Menganalisis metrik.  
\- Mengidentifikasi kendala.  
\- Mengumpulkan feedback pengguna.  
\- Menentukan prioritas pengembangan berikutnya.

\---

19\. DEVELOPMENT PRIORITIES

Developer diharapkan memegang prinsip berikut:

Do not over-engineer the feature.

Writing Review harus memanfaatkan infrastruktur Community yang sudah tersedia.

Prioritas pengembangan:

1\. Sistem pengajuan karya.  
2\. Sistem ulasan terstruktur.  
3\. Feed dan detail karya.  
4\. Integrasi komentar dan notifikasi.  
5\. Moderasi.  
6\. Analytics dasar.

Apabila sistem komentar, apresiasi, bookmark, dan notifikasi sudah tersedia, gunakan sistem tersebut.

Jangan membuat duplikasi fitur hanya karena Writing Review memiliki halaman tersendiri.

\---

20\. FINAL PRODUCT VISION

Writing Review diharapkan menjadi salah satu fitur utama yang membedakan RanahMenulis dari platform komunitas biasa.

Di dalam RanahMenulis, pengguna tidak hanya mendapatkan tempat untuk mempublikasikan tulisan.

Mereka juga mendapatkan kesempatan untuk:

\- Mengetahui kelebihan tulisannya.  
\- Menemukan bagian yang perlu diperbaiki.  
\- Belajar dari perspektif penulis lain.  
\- Memberikan kontribusi bagi perkembangan penulis lain.  
\- Membangun kebiasaan menulis dan mengevaluasi karya.

Writing Review harus menjadi ruang yang mendorong penulis untuk berani membagikan karya, terbuka terhadap masukan, dan terus meningkatkan kualitas tulisannya.

RANAHMENULIS

Write. Share. Review. Grow.

END OF DOCUMENT