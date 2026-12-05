# **PRODUCT REQUIREMENTS DOCUMENT (PRD)**

# **RANAHMENULIS**

## **WRITING CLASS**

### **Digital Learning Platform for Writers**

**Product:** RanahMenulis  
 **Module:** Ranah Project  
 **Feature:** Writing Class  
 **Product Category:** Digital Learning Platform  
 **Document Type:** Product Requirements Document  
 **Status:** Proposed — For Product Discussion & Development  
 **Version:** 1.0

---

# **1\. EXECUTIVE SUMMARY**

## **1.1 Product Overview**

Writing Class merupakan salah satu kategori utama dalam Ranah Project yang menyediakan program pembelajaran digital untuk membantu pengguna mengembangkan keterampilan, pengetahuan, dan kemampuan praktis dalam bidang kepenulisan.

Writing Class memungkinkan pengguna membeli dan mengikuti kelas berbasis video, audio, maupun kombinasi keduanya melalui aplikasi RanahMenulis.

Setiap kelas memiliki kurikulum, modul, materi pembelajaran, instruktur, serta sistem pencatatan progres belajar.

Admin memiliki kemampuan untuk membuat, mengelola, mempublikasikan, dan memantau performa kelas melalui Admin Dashboard tanpa memerlukan intervensi developer untuk setiap pembaruan materi.

Writing Class dirancang sebagai salah satu sumber pendapatan RanahMenulis melalui penjualan kelas digital, bundling kelas, workshop premium, dan kerja sama dengan instruktur eksternal.

## **1.2 Product Vision**

Menjadi platform pembelajaran kepenulisan digital yang membantu setiap orang mengembangkan kemampuan menulis melalui pembelajaran yang terstruktur, praktis, dan terintegrasi dengan ekosistem RanahMenulis.

## **1.3 Product Objectives**

1. Menyediakan fasilitas pembelajaran digital bagi pengguna RanahMenulis.  
2. Memberikan pengalaman belajar yang terstruktur melalui kurikulum dan modul.  
3. Membuka sumber pendapatan baru melalui penjualan kelas digital.  
4. Memfasilitasi kolaborasi antara RanahMenulis dan instruktur eksternal.  
5. Mengintegrasikan proses belajar dengan aktivitas menulis.  
6. Meningkatkan engagement dan retensi pengguna melalui aktivitas pembelajaran.

---

# **2\. POSITIONING DALAM EKOSISTEM RANAHMENULIS**

Writing Class merupakan bagian dari Ranah Project.

Ranah Project memiliki dua kategori utama:

| Category | Description |
| ----- | ----- |
| Writing Class | Program pembelajaran keterampilan menulis |
| Writing Competition | Program kompetisi kepenulisan |

Setiap kategori memiliki sistem operasional yang berbeda, tetapi tetap terintegrasi dalam satu ekosistem RanahMenulis.

## **2.1 Ekosistem Terintegrasi**

Writing Class memiliki hubungan dengan beberapa fitur RanahMenulis:

**Writing Class → Ranah Studio**

Peserta dapat mempraktikkan materi pembelajaran langsung melalui editor Ranah Studio.

**Writing Class → Ranah Streak**

Peserta dapat membangun kebiasaan menulis melalui aktivitas praktik setelah mengikuti kelas.

**Writing Class → Writing Challenge**

Peserta dapat melanjutkan pembelajaran dengan mengikuti program tantangan menulis.

**Writing Class → Writing Circle**

Kelas tertentu dapat menyediakan komunitas khusus bagi peserta untuk berdiskusi dan berbagi perkembangan.

**Writing Class → Writing Competition**

Peserta yang telah mengembangkan keterampilan menulis dapat mengikuti kompetisi kepenulisan yang tersedia di RanahMenulis.

---

# **3\. TARGET USERS**

## **3.1 Primary Users**

1. Penulis pemula yang ingin mempelajari dasar-dasar kepenulisan.  
2. Penulis yang ingin meningkatkan kualitas tulisannya.  
3. Pengguna yang ingin mempelajari teknik menulis tertentu.  
4. Penulis yang ingin mengembangkan portofolio dan kemampuan menulis.  
5. Pengguna RanahMenulis yang ingin mengikuti pembelajaran terstruktur.

## **3.2 Secondary Users**

1. Penulis profesional yang ingin berbagi pengetahuan.  
2. Editor dan praktisi penerbitan.  
3. Instruktur kepenulisan.  
4. Penerbit dan lembaga literasi.  
5. Sekolah, kampus, dan komunitas yang membutuhkan program pembelajaran.

## **3.3 User Roles**

Sistem memiliki tiga jenis peran utama:

| Role | Access |
| ----- | ----- |
| User / Student | Melihat, membeli, dan mengikuti kelas |
| Admin | Mengelola seluruh kelas dan transaksi |
| Instructor | Identitas pengajar yang ditampilkan pada kelas |

Pada MVP, pengelolaan kelas sepenuhnya dilakukan admin.

Instructor belum membutuhkan dashboard tersendiri. Admin mengelola seluruh informasi dan materi kelas atas nama instruktur.

Arsitektur sistem tetap harus memungkinkan penambahan Instructor Dashboard pada fase berikutnya.

---

# **4\. USER-SIDE FEATURES**

## **4.1 Writing Class Landing Page**

Halaman utama Writing Class menampilkan seluruh kelas yang tersedia.

### **Information Display**

Setiap kartu kelas menampilkan:

1. Cover kelas.  
2. Judul kelas.  
3. Nama instruktur.  
4. Kategori pembelajaran.  
5. Level kelas.  
6. Jumlah materi.  
7. Durasi pembelajaran.  
8. Harga kelas.  
9. Label kelas.

### **Class Labels**

* FREE  
* NEW  
* BEST SELLER  
* POPULAR  
* PREMIUM  
* COMING SOON

Label ditentukan oleh admin.

### **Class Categories**

Admin dapat membuat kategori sesuai kebutuhan.

Contoh:

* Basic Writing  
* Creative Writing  
* Poetry  
* Fiction Writing  
* Nonfiction Writing  
* Editing & Proofreading  
* Writing Business  
* Writing for Competition

Kategori bersifat dinamis dan dapat ditambah atau diubah melalui Admin Dashboard.

### **Search & Filter**

Pengguna dapat mencari kelas berdasarkan:

* Nama kelas.  
* Nama instruktur.  
* Kategori.  
* Format pembelajaran.  
* Level pembelajaran.  
* Harga.

Filter format:

* All  
* Video  
* Audio  
* Video \+ Audio

Filter level:

* Beginner  
* Intermediate  
* Advanced

Filter harga:

* Free  
* Paid

### **Sorting**

* Newest.  
* Popular.  
* Best Selling.  
* Lowest Price.  
* Highest Price.

---

## **4.2 Class Detail Page**

Ketika pengguna memilih kelas, sistem menampilkan halaman detail kelas.

### **Section A — Class Information**

Informasi yang ditampilkan:

* Class Cover.  
* Class Title.  
* Instructor Name.  
* Instructor Photo.  
* Instructor Biography.  
* Class Description.  
* Class Level.  
* Learning Format.  
* Total Modules.  
* Total Lessons.  
* Total Duration.  
* Class Price.

### **Section B — What You Will Learn**

Menampilkan tujuan pembelajaran.

Contoh:

Setelah menyelesaikan kelas ini, peserta diharapkan mampu:

1. Mengenali karakteristik gaya penulisan pribadi.  
2. Mengembangkan identitas sebagai penulis.  
3. Menemukan pendekatan penulisan yang sesuai.  
4. Mengembangkan konsistensi dalam menulis.

### **Section C — Curriculum Preview**

Menampilkan daftar modul dan materi.

Contoh:

MODULE 01 — INTRODUCTION

* Lesson 01: Mengenal Identitas Penulis.  
* Lesson 02: Mengapa Gaya Penulisan Penting?

MODULE 02 — FINDING YOUR VOICE

* Lesson 03: Menemukan Karakter Tulisan.  
* Lesson 04: Mengembangkan Gaya Penulisan.

MODULE 03 — PRACTICE

* Lesson 05: Latihan Menemukan Suara Penulisan.  
* Lesson 06: Evaluasi Hasil Tulisan.

Materi dapat ditandai sebagai:

* Preview: dapat diakses tanpa membeli kelas.  
* Locked: hanya dapat diakses peserta terdaftar.

Admin menentukan materi mana yang dapat dijadikan preview.

### **Section D — Purchase Information**

Menampilkan:

* Harga normal.  
* Harga diskon.  
* Periode promo.  
* Jenis akses.  
* Tombol pembelian.

Tombol:

BELI KELAS SEKARANG

Untuk kelas gratis:

MULAI BELAJAR

Untuk pengguna yang sudah membeli:

LANJUTKAN BELAJAR

---

## **4.3 Purchase & Enrollment System**

Sistem pembelian harus terintegrasi dengan payment gateway yang digunakan RanahMenulis.

### **Purchase Flow**

1. User membuka detail kelas.  
2. User menekan tombol Beli Kelas.  
3. Sistem membuat transaksi.  
4. User diarahkan ke halaman pembayaran.  
5. User menyelesaikan pembayaran.  
6. Payment gateway mengirimkan konfirmasi pembayaran.  
7. Backend memverifikasi status transaksi.  
8. Sistem membuat enrollment.  
9. Kelas otomatis masuk ke My Learning.  
10. User mendapatkan notifikasi bahwa kelas sudah dapat diakses.

### **Transaction Status**

| Status | Description |
| ----- | ----- |
| Pending | Menunggu pembayaran |
| Paid | Pembayaran berhasil |
| Failed | Pembayaran gagal |
| Expired | Batas pembayaran berakhir |
| Refunded | Dana dikembalikan |

### **Important Rules**

* User tidak boleh mendapatkan akses sebelum pembayaran terverifikasi.  
* Enrollment dibuat otomatis setelah pembayaran berhasil.  
* Sistem harus mencegah enrollment ganda akibat webhook pembayaran yang terkirim berulang.  
* User dapat melihat riwayat pembelian.  
* Admin dapat memberikan akses kelas secara manual.  
* Refund harus mengikuti kebijakan pengembalian dana RanahMenulis.

---

## **4.4 My Learning**

My Learning merupakan halaman khusus untuk mengakses seluruh kelas yang telah dibeli atau diikuti pengguna.

### **Navigation**

MY LEARNING

1. All Classes  
2. In Progress  
3. Completed

### **Class Card Information**

Setiap kartu menampilkan:

* Cover kelas.  
* Nama kelas.  
* Nama instruktur.  
* Total materi.  
* Progress pembelajaran.  
* Persentase penyelesaian.  
* Status kelas.

Contoh:

Menemukan Suara Penulisanmu

Progress: 60%

4 of 6 Lessons Completed.

Button: CONTINUE LEARNING

### **Learning Status**

| Status | Description |
| ----- | ----- |
| Not Started | Belum memulai kelas |
| In Progress | Sedang mengikuti kelas |
| Completed | Seluruh materi wajib diselesaikan |

### **Access Rules**

Untuk kelas Lifetime Access:

User dapat mengakses kelas tanpa batas waktu selama hak aksesnya masih berlaku.

Untuk Limited Access:

User hanya dapat mengakses kelas sesuai periode yang ditentukan admin.

Ketika akses berakhir, kelas tetap terlihat di My Learning, tetapi konten pembelajaran terkunci.

---

# **5\. LEARNING ROOM**

Learning Room merupakan halaman utama tempat pengguna mengonsumsi materi pembelajaran.

## **5.1 Learning Room Layout**

Halaman terdiri dari dua bagian:

**A. Curriculum Sidebar**

Menampilkan struktur pembelajaran.

Contoh:

CLASS CURRICULUM

Module 01 — Introduction

* Lesson 01  
* Lesson 02

Module 02 — Writing Technique

* Lesson 03  
* Lesson 04

Module 03 — Practice

* Lesson 05  
* Lesson 06

Setiap materi memiliki indikator:

* Locked.  
* Not Started.  
* In Progress.  
* Completed.

**B. Learning Content Area**

Menampilkan materi sesuai format yang diunggah admin.

---

## **5.2 Video Player**

Untuk materi berbentuk video, sistem menyediakan:

* Play / Pause.  
* Progress bar.  
* Volume control.  
* Fullscreen.  
* Playback speed.  
* Resume playback.  
* Video duration.

Playback speed:

* 0.75x  
* 1x  
* 1.25x  
* 1.5x  
* 1.75x  
* 2x

Sistem menyimpan posisi terakhir pengguna menonton.

Ketika user kembali membuka materi, video dapat dilanjutkan dari posisi terakhir.

---

## **5.3 Audio Player**

Untuk materi berbentuk audio, sistem menyediakan:

* Play / Pause.  
* Progress bar.  
* Volume control.  
* Playback speed.  
* Skip backward.  
* Skip forward.  
* Resume playback.  
* Audio duration.

Playback speed:

* 0.75x  
* 1x  
* 1.25x  
* 1.5x  
* 1.75x  
* 2x

---

## **5.4 Learning Materials**

Setiap materi dapat memiliki file pendukung.

Jenis file:

* PDF.  
* Worksheet.  
* DOCX.  
* Template.  
* Image.  
* Other supporting documents.

Admin dapat menentukan apakah file dapat diunduh atau hanya dapat dilihat.

---

## **5.5 Learning Progress**

Sistem mencatat progress belajar secara otomatis.

Data yang disimpan:

* User ID.  
* Class ID.  
* Module ID.  
* Lesson ID.  
* Last accessed position.  
* Completion status.  
* Completion timestamp.  
* Last activity timestamp.

### **Completion Rules**

Untuk materi video/audio:

Materi ditandai selesai ketika pengguna telah menyelesaikan minimal 90% durasi materi.

Pengguna juga dapat menandai materi selesai secara manual setelah konten ditonton atau didengarkan.

Ketentuan tersebut harus dapat dikonfigurasi jika diperlukan.

### **Progress Calculation**

Progress kelas dihitung berdasarkan jumlah materi wajib yang telah diselesaikan.

Rumus:

Completed Required Lessons / Total Required Lessons × 100%

Materi preview tambahan dan materi opsional tidak memengaruhi persentase penyelesaian kelas.

Contoh:

Total materi wajib: 10\.

Materi selesai: 6\.

Progress: 60%.

Progress harus tersimpan secara otomatis dan tersinkronisasi antarperangkat.

---

## **5.6 Navigation**

Di bagian bawah materi terdapat:

* Previous Lesson.  
* Next Lesson.

Sistem juga menyediakan indikator:

Lesson 03 of 10\.

Apabila user menyelesaikan materi terakhir dalam sebuah modul, sistem mengarahkan user ke modul berikutnya.

---

# **6\. CERTIFICATE SYSTEM**

Sistem menyediakan sertifikat penyelesaian kelas.

## **6.1 Certificate Eligibility**

User berhak mendapatkan sertifikat apabila:

1. Telah memiliki enrollment aktif.  
2. Menyelesaikan seluruh materi wajib.  
3. Memenuhi persyaratan tambahan apabila ditentukan admin.

## **6.2 Certificate Information**

Sertifikat berisi:

* Nama peserta.  
* Nama kelas.  
* Nama instruktur.  
* Tanggal penyelesaian.  
* Nomor sertifikat.  
* Logo RanahMenulis.  
* QR Code verifikasi.

## **6.3 Certificate Access**

Sertifikat dapat diakses melalui My Learning.

Ketika kelas selesai:

Status berubah menjadi Completed.

Tombol:

DOWNLOAD CERTIFICATE

Sistem menghasilkan sertifikat dalam format PDF.

## **6.4 Verification**

QR Code mengarah ke halaman verifikasi sertifikat di RanahMenulis.

Halaman menampilkan:

* Certificate Number.  
* Participant Name.  
* Class Name.  
* Completion Date.  
* Certificate Status.

Status sertifikat:

* Valid.  
* Revoked.

---

# **7\. ADMIN DASHBOARD**

Admin Dashboard merupakan pusat pengelolaan Writing Class.

Admin harus dapat mengelola kelas, materi, peserta, transaksi, dan laporan penjualan.

## **7.1 Class Overview**

Menampilkan ringkasan performa Writing Class.

Dashboard menampilkan:

| Metric | Description |
| ----- | ----- |
| Total Classes | Jumlah seluruh kelas |
| Published Classes | Kelas yang telah dipublikasikan |
| Draft Classes | Kelas yang masih dalam tahap penyusunan |
| Total Students | Jumlah peserta unik |
| Total Enrollments | Jumlah pendaftaran kelas |
| Total Sales | Total transaksi berhasil |
| Total Completed | Jumlah kelas yang diselesaikan |

Admin dapat melihat performa berdasarkan periode:

* Today.  
* Last 7 Days.  
* Last 30 Days.  
* This Month.  
* Custom Date Range.

Total Sales harus membedakan nilai transaksi bruto dan pendapatan bersih setelah biaya terkait.

---

## **7.2 Class Management**

Admin dapat:

* Membuat kelas baru.  
* Mengedit kelas.  
* Menghapus kelas draft.  
* Mengarsipkan kelas.  
* Mempublikasikan kelas.  
* Menyembunyikan kelas.  
* Mengubah harga.  
* Mengubah informasi instruktur.  
* Mengatur urutan kelas.

### **Class Status**

| Status | Description |
| ----- | ----- |
| Draft | Belum dipublikasikan |
| Published | Tersedia untuk pengguna |
| Archived | Tidak lagi ditawarkan |

Kelas yang telah memiliki transaksi tidak boleh dihapus secara permanen jika penghapusan menyebabkan hilangnya riwayat pembelian atau sertifikat.

Gunakan mekanisme archive.

---

## **7.3 Create New Class**

Formulir pembuatan kelas dibagi menjadi beberapa bagian.

### **STEP 1 — Basic Information**

Fields:

* Class Title.  
* Class Slug.  
* Short Description.  
* Full Description.  
* Class Cover.  
* Instructor Name.  
* Instructor Photo.  
* Instructor Biography.  
* Category.  
* Difficulty Level.  
* Learning Objectives.

### **STEP 2 — Learning Format**

Admin memilih:

* Video.  
* Audio.  
* Video \+ Audio.  
* Video \+ Worksheet.

Format dapat berbeda untuk setiap lesson.

### **STEP 3 — Curriculum Builder**

Admin dapat membuat struktur kurikulum.

Struktur:

Class  
 → Module  
 → Lesson  
 → Learning Material

Fitur:

* Add Module.  
* Edit Module.  
* Delete Module.  
* Reorder Module.  
* Add Lesson.  
* Edit Lesson.  
* Delete Lesson.  
* Reorder Lesson.

Setiap modul memiliki:

* Module Title.  
* Module Description.  
* Module Order.

Setiap lesson memiliki:

* Lesson Title.  
* Lesson Description.  
* Lesson Format.  
* Video/Audio Upload.  
* Duration.  
* Supporting Material.  
* Preview Setting.  
* Required/Optional Setting.  
* Lesson Order.

Admin dapat menyimpan perubahan sebagai draft.

### **STEP 4 — Pricing & Access**

Fields:

* Class Price.  
* Discount Price.  
* Discount Start Date.  
* Discount End Date.  
* Access Type.  
* Access Duration.  
* Free/Paid Status.

Access Type:

1. Lifetime Access.  
2. Limited Access.

Jika memilih Limited Access, admin menentukan durasi:

* 30 Days.  
* 90 Days.  
* 180 Days.  
* Custom Duration.

### **STEP 5 — Certificate Settings**

Admin dapat mengaktifkan atau menonaktifkan sertifikat.

Fields:

* Enable Certificate.  
* Certificate Template.  
* Completion Requirements.  
* Certificate Signatory.

### **STEP 6 — Publishing**

Admin dapat:

* Save as Draft.  
* Preview Class.  
* Publish Class.  
* Schedule Publication.

Sistem melakukan validasi sebelum kelas dapat dipublikasikan.

Persyaratan minimal:

* Judul kelas tersedia.  
* Cover tersedia.  
* Deskripsi tersedia.  
* Instruktur tersedia.  
* Minimal satu modul.  
* Minimal satu materi.  
* Harga telah ditentukan untuk kelas berbayar.  
* Jenis akses telah ditentukan.

---

# **8\. STUDENT MANAGEMENT**

Admin dapat mengelola seluruh peserta Writing Class.

## **8.1 Student List**

Informasi:

* Student Name.  
* Email / User ID.  
* Class Name.  
* Purchase Date.  
* Enrollment Status.  
* Learning Progress.  
* Completion Status.

## **8.2 Student Detail**

Admin dapat melihat:

* Profil peserta.  
* Riwayat pembelian.  
* Daftar kelas yang diikuti.  
* Progress setiap kelas.  
* Materi yang telah diselesaikan.  
* Tanggal aktivitas terakhir.  
* Sertifikat yang telah diterbitkan.

## **8.3 Manual Enrollment**

Admin dapat memberikan akses kelas secara manual.

Contoh penggunaan:

* Peserta mendapatkan kelas gratis.  
* Pemenang kompetisi mendapatkan hadiah kelas.  
* Peserta mendapatkan kelas sebagai bonus.  
* Admin memberikan akses khusus.

Setiap manual enrollment harus mencatat:

* Admin yang memberikan akses.  
* Tanggal pemberian akses.  
* Alasan pemberian akses.  
* Masa berlaku akses.

## **8.4 Access Management**

Admin dapat:

* Memberikan akses.  
* Memperpanjang akses.  
* Menangguhkan akses.  
* Mencabut akses.

Seluruh perubahan harus tercatat dalam audit log.

---

# **9\. TRANSACTION MANAGEMENT**

Admin dapat memantau seluruh transaksi Writing Class.

## **9.1 Transaction List**

Fields:

* Transaction ID.  
* Student Name.  
* Class Name.  
* Purchase Date.  
* Payment Method.  
* Original Price.  
* Discount.  
* Paid Amount.  
* Transaction Status.

## **9.2 Transaction Detail**

Menampilkan:

* Informasi transaksi.  
* Informasi pembeli.  
* Informasi kelas.  
* Rincian pembayaran.  
* Payment Gateway Reference.  
* Payment Status.  
* Enrollment Status.

## **9.3 Payment Integration**

Sistem harus terintegrasi dengan payment gateway RanahMenulis.

Persyaratan teknis:

* Server-side payment verification.  
* Webhook verification.  
* Idempotent transaction processing.  
* Automatic enrollment after successful payment.  
* Transaction logging.  
* Payment failure handling.

Admin tidak boleh mengubah transaksi menjadi Paid secara manual tanpa mekanisme verifikasi yang dapat dipertanggungjawabkan.

---

# **10\. REVIEW & FEEDBACK SYSTEM**

Sistem menyediakan fitur ulasan kelas.

## **10.1 Review Eligibility**

Hanya pengguna yang telah membeli atau memperoleh akses kelas yang dapat memberikan ulasan.

Rekomendasi: ulasan hanya dapat diberikan setelah pengguna menyelesaikan minimal satu materi.

## **10.2 Review Fields**

* Rating: 1–5 Stars.  
* Written Review.  
* Submission Date.

## **10.3 Admin Controls**

Admin dapat:

* Melihat ulasan.  
* Menyembunyikan ulasan yang melanggar pedoman komunitas.  
* Memoderasi konten.  
* Melihat rating rata-rata.

Admin tidak boleh mengubah rating yang diberikan pengguna.

---

# **11\. NOTIFICATION SYSTEM**

Sistem menyediakan notifikasi terkait aktivitas Writing Class.

## **11.1 User Notifications**

Notifikasi yang diperlukan:

1. Pembayaran berhasil.  
2. Kelas berhasil ditambahkan ke My Learning.  
3. Akses kelas akan berakhir.  
4. Sertifikat berhasil diterbitkan.  
5. Kelas baru tersedia.  
6. Informasi perubahan materi.  
7. Informasi penting dari admin.

## **11.2 Admin Notifications**

Admin menerima notifikasi terkait:

* Pembelian kelas baru.  
* Transaksi gagal.  
* Refund.  
* Review baru.  
* Permasalahan akses kelas.

Notifikasi harus terintegrasi dengan sistem notifikasi RanahMenulis yang sudah tersedia.

---

# **12\. INTEGRATION WITH RANAHMENULIS ECOSYSTEM**

## **12.1 Writing Class × Ranah Studio**

Admin dapat memberikan tugas praktik dalam materi pembelajaran.

Contoh:

Materi: Menulis Puisi Berdasarkan Pengalaman Personal.

Tugas:

Tuliskan satu puisi berdasarkan pengalaman yang pernah kamu alami.

CTA:

MULAI MENULIS DI RANAH STUDIO

User diarahkan ke Ranah Studio.

Untuk MVP, integrasi ini cukup berupa tombol penghubung. Sistem pengumpulan dan penilaian tugas dapat dikembangkan kemudian.

## **12.2 Writing Class × Ranah Streak**

Penyelesaian kelas tidak otomatis dihitung sebagai writing streak.

Aktivitas menulis yang dilakukan setelah kelas dapat dihitung melalui sistem Ranah Streak sesuai ketentuan yang berlaku.

Sistem dapat memberikan achievement tambahan ketika peserta menyelesaikan kelas.

## **12.3 Writing Class × Writing Challenge**

Pada halaman kelas, admin dapat menambahkan rekomendasi program lanjutan.

Contoh:

Setelah mempelajari teknik menulis, lanjutkan perjalananmu melalui 60-Day Writing Challenge.

CTA:

JOIN WRITING CHALLENGE

## **12.4 Writing Class × Writing Circle**

Untuk kelas tertentu, admin dapat menghubungkan kelas dengan Writing Circle.

Peserta kelas yang memenuhi syarat memperoleh akses ke circle khusus.

Fitur ini bersifat opsional dan bukan persyaratan setiap kelas.

## **12.5 Writing Class × Writing Competition**

Kelas dapat menampilkan rekomendasi kompetisi kepenulisan yang relevan.

Contoh:

Setelah menyelesaikan kelas Menulis Puisi, peserta dapat diarahkan ke kompetisi puisi yang tersedia di RanahMenulis.

Tujuan integrasi ini adalah menciptakan perjalanan pengguna dari pembelajaran menuju praktik dan partisipasi dalam kompetisi kepenulisan.

---

# **13\. DATA STRUCTURE**

Sistem disarankan memiliki entitas data berikut.

| Entity | Function |
| ----- | ----- |
| Classes | Informasi utama kelas |
| Class Categories | Kategori kelas |
| Instructors | Informasi instruktur |
| Class Modules | Struktur modul |
| Class Lessons | Materi pembelajaran |
| Class Materials | File pendukung |
| Class Purchases | Riwayat pembelian |
| Class Enrollments | Hak akses peserta |
| Learning Progress | Progress pembelajaran |
| Class Reviews | Ulasan kelas |
| Certificates | Data sertifikat |
| Class Transactions | Data transaksi |
| Class Audit Logs | Riwayat perubahan admin |

### **Important Relationship**

Classes memiliki banyak Modules.

Modules memiliki banyak Lessons.

Lessons dapat memiliki banyak Materials.

Users dapat memiliki banyak Purchases.

Purchases yang berhasil dapat menghasilkan Enrollments.

Enrollments memiliki Learning Progress.

Enrollments yang memenuhi persyaratan dapat menghasilkan Certificates.

Struktur ini harus mendukung pembelian satu kelas maupun bundling kelas pada pengembangan berikutnya.

---

# **14\. SECURITY & CONTENT PROTECTION**

Konten video dan audio merupakan aset digital yang harus dilindungi.

Persyaratan:

1. Video dan audio tidak boleh disimpan menggunakan public URL permanen.  
2. Gunakan private media hosting atau signed playback URL.  
3. Akses media harus memerlukan autentikasi dan enrollment aktif.  
4. Backend harus memverifikasi hak akses sebelum memberikan media token.  
5. Token media harus memiliki masa berlaku.  
6. File pendukung berbayar tidak boleh dapat diakses oleh pengguna yang tidak memiliki izin.  
7. Admin memiliki kontrol terhadap konten yang dipublikasikan.  
8. Sistem mencatat perubahan hak akses.

Catatan: proteksi teknis tidak dapat menjamin materi digital sepenuhnya bebas dari perekaman layar atau penyalinan oleh pengguna. Tujuannya adalah mengurangi distribusi tidak sah.

---

# **15\. NON-FUNCTIONAL REQUIREMENTS**

## **15.1 Performance**

* Halaman katalog harus dapat dimuat secara responsif.  
* Progress pembelajaran harus tersimpan otomatis.  
* Perpindahan materi tidak boleh menyebabkan kehilangan progress.  
* Video/audio harus menggunakan streaming yang sesuai.  
* Sistem harus mendukung pertumbuhan jumlah kelas dan peserta.

## **15.2 Compatibility**

Fitur harus dapat digunakan melalui:

* iOS.  
* Android.  
* Web, apabila didukung oleh arsitektur aplikasi RanahMenulis.

## **15.3 Data Consistency**

* Transaksi harus tercatat secara konsisten.  
* Enrollment hanya dibuat setelah pembayaran terverifikasi.  
* Progress harus tersinkronisasi antarperangkat.  
* Sertifikat harus memiliki nomor unik.  
* Penghapusan kelas tidak boleh menghapus histori pembelian.

## **15.4 Scalability**

Arsitektur harus memungkinkan:

* Penambahan instruktur eksternal.  
* Penambahan kelas dalam jumlah besar.  
* Penambahan bundling.  
* Penambahan workshop live.  
* Penambahan subscription.  
* Pengembangan Instructor Dashboard.

---

# **16\. MVP SCOPE & DEVELOPMENT PRIORITY**

Pengembangan Writing Class dibagi menjadi tiga fase.

## **PHASE 1 — MVP**

Tujuan: memungkinkan RanahMenulis menjual dan menyelenggarakan kelas digital.

### **User Side**

1. Writing Class Landing Page.  
2. Class Detail Page.  
3. Search & Filter dasar.  
4. Purchase System.  
5. My Learning.  
6. Video Player.  
7. Audio Player.  
8. Curriculum Sidebar.  
9. Learning Progress.  
10. Resume Learning.  
11. Lifetime Access.  
12. Limited Access.  
13. Basic Learning Materials.

### **Admin Side**

1. Class Overview.  
2. Create New Class.  
3. Edit Class.  
4. Curriculum Builder.  
5. Upload Video/Audio.  
6. Upload Supporting Materials.  
7. Pricing Management.  
8. Publishing Management.  
9. Student List.  
10. Transaction List.  
11. Manual Enrollment.

### **MVP Exclusions**

Fitur berikut belum menjadi prioritas:

* Instructor Dashboard.  
* Learning Notes.  
* Live Classes.  
* Assignment Submission.  
* Automated Grading.  
* Class Community.  
* Advanced Analytics.  
* Class Bundling.  
* Subscription.

## **PHASE 2 — LEARNING EXPERIENCE**

Tujuan: meningkatkan pengalaman dan keterlibatan peserta.

Features:

1. Certificate System.  
2. Review & Rating.  
3. Learning Notes.  
4. Advanced Student Management.  
5. Learning Reminder.  
6. Class Bundling.  
7. Advanced Analytics.  
8. Writing Studio Integration.  
9. Writing Circle Integration.

## **PHASE 3 — MARKETPLACE DEVELOPMENT**

Tujuan: mengembangkan Writing Class menjadi marketplace pembelajaran kepenulisan.

Features:

1. Instructor Registration.  
2. Instructor Dashboard.  
3. Instructor Class Management.  
4. Revenue Sharing.  
5. Instructor Payout.  
6. Instructor Analytics.  
7. Live Workshop.  
8. Corporate Learning.  
9. Affiliate System.  
10. Advanced Course Recommendations.

---

# **17\. BUSINESS MODEL**

Writing Class memiliki beberapa sumber pendapatan.

## **17.1 Single Class Purchase**

Pengguna membeli satu kelas secara individual.

Contoh harga:

* Basic Class: Rp49.000–Rp79.000.  
* Intermediate Class: Rp79.000–Rp129.000.  
* Advanced Class: Rp129.000–Rp199.000.

Harga merupakan rekomendasi awal dan dapat disesuaikan dengan kualitas serta durasi materi.

## **17.2 Class Bundling**

Pengguna membeli beberapa kelas dalam satu paket dengan harga khusus.

Contoh:

Writing Starter Bundle:

* Basic Writing.  
* Finding Your Writing Voice.  
* Writing Consistency.

## **17.3 Premium Workshop**

Kelas dengan sesi interaktif bersama instruktur.

## **17.4 External Instructor Partnership**

Instruktur eksternal dapat bekerja sama dengan RanahMenulis untuk menjual kelas.

Contoh revenue sharing:

* 60% Instructor.  
* 40% RanahMenulis.

Pembagian dapat dinegosiasikan berdasarkan biaya produksi, pemasaran, dan kontribusi masing-masing pihak.

## **17.5 Corporate Learning**

RanahMenulis dapat menjual paket kelas kepada:

* Sekolah.  
* Pesantren.  
* Kampus.  
* Komunitas.  
* Lembaga literasi.

---

# **18\. KEY PERFORMANCE INDICATORS (KPI)**

Keberhasilan Writing Class diukur melalui beberapa metrik.

| KPI | Measurement |
| ----- | ----- |
| Total Classes | Jumlah kelas yang dipublikasikan |
| Total Enrollments | Jumlah pendaftaran |
| Total Revenue | Pendapatan penjualan |
| Conversion Rate | Pengunjung yang melakukan pembelian |
| Completion Rate | Peserta yang menyelesaikan kelas |
| Average Rating | Rating rata-rata |
| Repeat Purchase Rate | Persentase pembelian kelas berikutnya |
| Refund Rate | Persentase transaksi yang direfund |

Admin harus dapat melihat metrik tersebut melalui dashboard sesuai fase pengembangan.

---

# **19\. ACCEPTANCE CRITERIA**

Fitur Writing Class dinyatakan memenuhi kebutuhan MVP apabila:

### **User**

* User dapat melihat katalog kelas.  
* User dapat melihat detail kelas.  
* User dapat membeli kelas.  
* User hanya mendapatkan akses setelah pembayaran terverifikasi.  
* User dapat menemukan kelas melalui My Learning.  
* User dapat memutar video dan audio.  
* User dapat melihat struktur kurikulum.  
* User dapat melanjutkan materi dari progress terakhir.  
* Progress tersimpan secara otomatis.  
* User tidak dapat mengakses kelas berbayar tanpa enrollment aktif.

### **Admin**

* Admin dapat membuat kelas baru.  
* Admin dapat mengedit informasi kelas.  
* Admin dapat membuat dan mengatur modul.  
* Admin dapat menambahkan materi video/audio.  
* Admin dapat mengunggah file pendukung.  
* Admin dapat menentukan harga.  
* Admin dapat mengatur jenis akses.  
* Admin dapat memublikasikan dan mengarsipkan kelas.  
* Admin dapat melihat daftar peserta.  
* Admin dapat melihat transaksi.  
* Admin dapat memberikan akses manual.

### **System**

* Pembayaran berhasil menghasilkan enrollment.  
* Pembayaran gagal tidak menghasilkan enrollment.  
* Webhook pembayaran diproses secara aman.  
* Progress tersimpan dengan benar.  
* Akses media dilindungi.  
* Data transaksi dan enrollment tetap tersedia meskipun kelas diarsipkan.

---

# **20\. FINAL PRODUCT PRINCIPLES**

Pengembangan Writing Class harus mengikuti lima prinsip berikut:

**1\. Simple to Learn**

Pengguna harus dapat memahami cara mengikuti kelas tanpa tutorial yang rumit.

**2\. Easy to Manage**

Admin harus dapat membuat dan mengelola kelas tanpa bantuan developer untuk pekerjaan operasional rutin.

**3\. Connected Ecosystem**

Writing Class tidak berdiri sendiri, tetapi terhubung dengan fitur-fitur RanahMenulis.

**4\. Scalable Business Model**

Sistem harus memungkinkan penjualan kelas buatan internal maupun kelas dari instruktur eksternal.

**5\. Learning to Practice**

Tujuan akhir Writing Class bukan hanya membuat pengguna mengonsumsi materi, tetapi membantu mereka mengembangkan keterampilan, menghasilkan tulisan, dan berpartisipasi dalam aktivitas kepenulisan.

---

# **CONCLUSION**

Writing Class merupakan salah satu pilar pengembangan Ranah Project.

Melalui fitur ini, RanahMenulis menyediakan sarana pembelajaran untuk meningkatkan kemampuan para penulis serta mendorong mereka untuk aktif menulis dan mengikuti berbagai aktivitas kepenulisan.

Dengan sistem katalog, pembelian, Learning Room, My Learning, dan Admin Dashboard, RanahMenulis dapat membangun bisnis kelas digital yang terstruktur dan berkelanjutan.

Dalam jangka panjang, Writing Class dapat berkembang dari sistem penjualan kelas internal menjadi marketplace pembelajaran kepenulisan yang mempertemukan penulis, editor, penerbit, instruktur, dan peserta pembelajaran dalam satu platform.

**RanahMenulis — Helping Writers Learn, Grow, and Publish.**