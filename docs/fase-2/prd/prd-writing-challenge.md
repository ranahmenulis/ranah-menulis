# **PRODUCT REQUIREMENTS DOCUMENT (PRD)**

# **RANAHMENULIS — WRITING CHALLENGE SYSTEM**

**Product:** RanahMenulis  
 **Feature:** Writing Challenge  
 **Program Configuration:** 15-Day Writing Challenge & 60-Day Writing Challenge  
 **Product Category:** Writer Development Platform  
 **Document Type:** Product Requirements Document  
 **Status:** Proposed — For Product Discussion & Development Planning  
 **Priority:** High  
 **Development Principle:** Maximum Reuse, Minimum New Development

---

# **1\. EXECUTIVE SUMMARY**

## **1.1. Product Overview**

Writing Challenge merupakan sistem program pengembangan kebiasaan dan produktivitas menulis yang terintegrasi ke dalam ekosistem RanahMenulis.

Fitur ini dirancang untuk membantu pengguna membangun kebiasaan menulis, meningkatkan konsistensi, menghasilkan karya secara bertahap, serta terhubung dengan komunitas penulis.

Writing Challenge tidak dikembangkan sebagai aplikasi atau sistem yang berdiri sendiri. Sistem ini memanfaatkan fitur-fitur RanahMenulis yang telah tersedia, seperti:

* Ranah Studio sebagai tempat menulis.  
* Ranah Streak sebagai sistem pencatatan kebiasaan menulis.  
* Ranah Circle sebagai ruang komunitas dan leaderboard.  
* Ranah Project sebagai tempat menemukan dan mengikuti program.  
* User Profile sebagai tempat menyimpan pencapaian.  
* Notification System sebagai sistem pengingat dan notifikasi.  
* Admin Dashboard sebagai pusat pengelolaan program.

Sistem Writing Challenge memiliki dua konfigurasi utama:

**A. 15-Day Writing Challenge**

Program pengenalan yang berfokus pada akuisisi pengguna, pembentukan kebiasaan awal, dan membantu penulis pemula memulai aktivitas menulis secara konsisten.

**B. 60-Day Writing Challenge**

Program lanjutan yang berfokus pada retensi pengguna, peningkatan produktivitas, konsistensi jangka menengah, dan pengembangan naskah yang lebih serius.

Kedua program menggunakan satu sistem pengelolaan, tetapi memiliki konfigurasi target, durasi, pencapaian, dan outcome yang berbeda.

## **1.2. Product Vision**

Membangun ekosistem yang membantu seseorang berkembang dari sekadar ingin menulis menjadi penulis yang memiliki kebiasaan, konsistensi, produktivitas, komunitas, dan karya yang dapat diwujudkan menjadi buku.

## **1.3. Product Objectives**

1. Meningkatkan jumlah pengguna aktif RanahMenulis.  
2. Membantu pengguna membangun kebiasaan menulis.  
3. Meningkatkan retensi dan frekuensi penggunaan RanahMenulis Studio.  
4. Mendorong pengguna menghasilkan naskah secara konsisten.  
5. Membangun interaksi dan keterikatan melalui Writing Circle.  
6. Membuka peluang monetisasi melalui program penerbitan antologi.  
7. Menciptakan jalur pengembangan penulis dari pemula hingga penulis yang lebih produktif.

---

# **2\. PROGRAM STRUCTURE**

## **2.1. Unified Writing Challenge System**

15-Day dan 60-Day Writing Challenge merupakan dua konfigurasi dari satu sistem.

Developer tidak perlu membangun dua sistem terpisah.

Sistem harus memiliki konfigurasi yang memungkinkan admin mengatur:

* Nama program.  
* Durasi program.  
* Target minimum kata harian.  
* Jumlah target Active Days.  
* Badge dan milestone.  
* Aturan Streak Freeze.  
* Periode pendaftaran.  
* Periode pelaksanaan.  
* Leaderboard.  
* Writing Circle yang terhubung.  
* Program penghargaan.  
* Outcome atau program lanjutan.

Dengan pendekatan ini, RanahMenulis nantinya dapat membuat program lain, misalnya 30-Day Writing Challenge atau 90-Day Writing Challenge, tanpa harus membangun ulang sistem dari awal.

## **2.2. Program A — 15-Day Writing Challenge**

### **Tujuan Program**

Program ini ditujukan untuk orang yang ingin mulai menulis, tetapi belum memiliki kebiasaan menulis yang konsisten.

Fokus utamanya adalah membantu peserta memulai, membangun momentum, dan merasakan pengalaman menyelesaikan tantangan menulis.

### **Konfigurasi Program**

| Komponen | Ketentuan |
| ----- | ----- |
| Durasi | 15 hari |
| Target harian | 100 kata |
| Total target minimum | 1.500 kata |
| Target aktivitas | 15 Active Days |
| Tingkat kesulitan | Beginner Friendly |
| Fokus | Habit Building |
| Outcome | Kebiasaan menulis dan peluang menerbitkan antologi |

### **Badge Milestone**

15-Day Writing Challenge hanya memiliki satu badge untuk seluruh rentang program. Tidak ada tingkatan badge atau perbedaan badge berdasarkan jumlah hari pada bagian 15 hari.

| Pencapaian | Badge | Warna |
| ----- | ----- | ----- |
| 15 Active Days | 15-Day Writer | \#AAB6C2 |

Badge diberikan ketika peserta berhasil menyelesaikan 15 Active Days.

Peserta yang mencapai hari ke-1 hingga hari ke-15 tidak mendapatkan badge bertingkat. Badge 15-Day Writer hanya diberikan satu kali setelah peserta mencapai target penyelesaian program.

Peserta 15-Day Writing Challenge tidak mendapatkan badge First Step Writer, Bronze Writer, atau Silver Writer berdasarkan pencapaian hari ke-5, ke-10, atau ke-15. Badge tersebut hanya dapat digunakan pada program lain apabila dikonfigurasi secara khusus oleh admin.

### **Streak Freeze**

Peserta 15-Day Writing Challenge mendapatkan **1 Streak Freeze untuk keseluruhan program**.

Freeze tidak dapat diakumulasikan, tidak bertambah berdasarkan progres, dan tidak di-reset berdasarkan periode tertentu karena durasi program hanya 15 hari.

### **Program Setelah Challenge**

Setelah menyelesaikan 15-Day Writing Challenge, peserta mendapatkan kesempatan untuk mengikuti program penerbitan antologi berbayar.

Ketentuannya:

1. Peserta dapat memilih apakah ingin menerbitkan tulisannya.  
2. Keikutsertaan dalam penerbitan bersifat opsional.  
3. Peserta yang ingin menerbitkan karya mengikuti ketentuan program antologi yang ditetapkan RanahMenulis.  
4. Biaya penerbitan diinformasikan secara transparan.  
5. Peserta yang tidak ingin menerbitkan tetap memperoleh badge dan riwayat pencapaian Challenge.

**Catatan:** Penyelesaian 15-Day Challenge tidak otomatis berarti peserta wajib menerbitkan buku.

## **2.3. Program B — 60-Day Writing Challenge**

### **Tujuan Program**

Program ini ditujukan kepada pengguna yang ingin meningkatkan konsistensi dan produktivitas menulis dalam jangka waktu lebih panjang.

Berbeda dengan 15-Day Challenge, program ini tidak hanya berfokus pada pembentukan kebiasaan awal, tetapi juga mendorong peserta mengembangkan naskah secara lebih serius.

### **Konfigurasi Program**

| Komponen | Ketentuan |
| ----- | ----- |
| Durasi | 60 hari |
| Target harian | 250 kata |
| Total target minimum | 15.000 kata |
| Target aktivitas | 60 Active Days |
| Tingkat kesulitan | Intermediate |
| Fokus | Retention & Productivity |
| Outcome | Pengembangan naskah dan peluang penerbitan gratis |

### **Badge Milestone**

| Pencapaian | Badge | Warna |
| ----- | ----- | ----- |
| 20 Active Days | Bronze Writer | \#CD7F32 |
| 40 Active Days | Silver Writer | \#C0C0C0 |
| 60 Active Days | Gold Writer | \#D4AF37 |

### **Streak Freeze**

Peserta 60-Day Writing Challenge mendapatkan **2 Streak Freeze dalam keseluruhan program**, dengan pembagian **2 Freeze pada masing-masing periode 20 hari**.

Dengan demikian, program terdiri atas tiga periode, dan setiap periode memiliki kuota 2 Freeze:

* Periode 1: hari ke-1 hingga hari ke-20 — 2 Freeze.  
* Periode 2: hari ke-21 hingga hari ke-40 — 2 Freeze.  
* Periode 3: hari ke-41 hingga hari ke-60 — 2 Freeze.

Total kuota Streak Freeze selama keseluruhan program adalah **6 Freeze**.

Ketentuan:

1. Setiap periode 20 hari memiliki kuota 2 Freeze.  
2. Freeze hanya dapat digunakan pada periode tempat Freeze tersebut tersedia.  
3. Freeze dari satu periode tidak dapat dipindahkan atau dirapel ke periode berikutnya.  
4. Jika peserta tidak menggunakan Freeze pada suatu periode, sisa Freeze pada periode tersebut akan hangus ketika periode berakhir.  
5. Freeze yang hangus tidak dapat digunakan kembali dan tidak menambah kuota periode berikutnya.  
6. Satu Freeze hanya melindungi satu hari tidak aktif.  
7. Freeze digunakan otomatis ketika peserta tidak mencapai target harian dan masih memiliki kuota pada periode tersebut.  
8. Freeze tidak menambah Active Days.  
9. Sistem harus menampilkan kuota Freeze untuk periode berjalan, jumlah Freeze yang telah digunakan, dan status Freeze yang hangus.

### **Gold Writers Publishing Award**

Sebagai bentuk apresiasi terhadap peserta yang menunjukkan konsistensi dan perkembangan karya, RanahMenulis menyediakan tiga kesempatan penerbitan gratis.

Ketentuan yang direkomendasikan:

1. Peserta harus menyelesaikan 60-Day Writing Challenge.  
2. Peserta harus mencapai Gold Badge.  
3. Peserta harus mengirimkan naskah untuk proses seleksi.  
4. Tiga peserta dipilih melalui proses kurasi editorial.  
5. Pemilihan tidak ditentukan hanya berdasarkan posisi leaderboard.

Aspek penilaian yang direkomendasikan:

* Kualitas dan perkembangan naskah: 70%.  
* Konsistensi dan partisipasi selama program: 30%.

Rasio tersebut merupakan usulan awal yang dapat disesuaikan oleh tim editorial.

**Penting:** Gold Badge merupakan bukti pencapaian konsistensi, bukan jaminan otomatis mendapatkan penerbitan gratis.

---

# **3\. PRODUCT ARCHITECTURE & FEATURE PLACEMENT**

## **3.1. Prinsip Integrasi**

Writing Challenge harus menjadi bagian dari ekosistem RanahMenulis.

Setiap fitur memiliki peran yang berbeda agar tidak terjadi duplikasi fungsi.

| Existing Feature | Peran dalam Writing Challenge |
| ----- | ----- |
| Ranah Project | Menampilkan program, pendaftaran, dan Challenge Dashboard |
| Ranah Studio | Tempat peserta menulis |
| Ranah Streak | Fondasi pencatatan aktivitas menulis |
| Ranah Circle | Komunitas peserta dan full leaderboard |
| User Profile | Menampilkan badge dan riwayat pencapaian |
| Notification | Pengingat dan notifikasi pencapaian |
| Admin Dashboard | Pengelolaan program dan peserta |

## **3.2. Ranah Project — Main Challenge Hub**

Ranah Project menjadi lokasi utama untuk menemukan dan mengikuti Writing Challenge.

Di dalam Ranah Project, pengguna dapat menemukan:

1. Daftar Writing Challenge yang tersedia.  
2. Informasi 15-Day Writing Challenge.  
3. Informasi 60-Day Writing Challenge.  
4. Detail program.  
5. Tombol pendaftaran.  
6. Challenge Dashboard setelah bergabung.

### **Challenge Listing**

Setiap program menampilkan:

* Nama Challenge.  
* Deskripsi singkat.  
* Durasi.  
* Target kata harian.  
* Total target.  
* Periode pendaftaran.  
* Status program.  
* Jumlah peserta jika informasi tersebut ingin ditampilkan.  
* Tombol View Details atau Join Challenge.

Status program:

* Upcoming.  
* Registration Open.  
* Ongoing.  
* Completed.  
* Registration Closed.

### **Challenge Detail Page**

Sebelum mendaftar, pengguna dapat melihat:

* Deskripsi program.  
* Tujuan Challenge.  
* Durasi.  
* Target harian.  
* Total target.  
* Sistem Active Days.  
* Badge dan milestone.  
* Aturan Streak Freeze.  
* Ketentuan peserta.  
* Informasi Writing Circle.  
* Informasi penghargaan atau program penerbitan.  
* Tombol Join Challenge.

Peserta harus menyetujui ketentuan program sebelum menyelesaikan pendaftaran.

## **3.3. Challenge Dashboard**

Setelah pengguna terdaftar, halaman Challenge Detail berubah menjadi dashboard pribadi.

Dashboard menjadi pusat informasi perkembangan peserta.

### **Komponen Dashboard**

**A. Challenge Overview**

Menampilkan:

* Nama Challenge.  
* Status program.  
* Tanggal mulai.  
* Tanggal selesai.  
* Sisa hari.  
* Target harian.  
* Total target.

**B. Progress Overview**

Menampilkan:

* Total Active Days.  
* Total kata valid.  
* Current Streak.  
* Progress menuju milestone berikutnya, jika Challenge memiliki milestone bertingkat.  
* Persentase penyelesaian program.

Untuk 15-Day Writing Challenge, dashboard tidak menampilkan tingkatan badge atau progress menuju badge perantara. Dashboard hanya menampilkan progress menuju penyelesaian 15 Active Days dan badge akhir 15-Day Writer.

**C. Daily Progress**

Menampilkan kalender aktivitas harian.

Indikator yang disarankan:

* Active Day: target harian tercapai.  
* Inactive Day: target harian tidak tercapai dan tidak dilindungi Freeze.  
* Freeze Day: hari dilindungi Streak Freeze.  
* Future Day: hari yang belum berlangsung.

Pengguna dapat melihat riwayat aktivitasnya selama program.

**D. Achievement & Badge**

Menampilkan:

* Badge yang sudah diperoleh.  
* Badge berikutnya, jika tersedia.  
* Jumlah Active Days yang dibutuhkan untuk mencapai badge berikutnya.

Untuk 15-Day Writing Challenge, hanya satu badge akhir yang ditampilkan. Tidak ada badge berikutnya atau tingkatan badge tambahan.

**E. Streak Freeze**

Menampilkan:

* Jumlah Freeze tersedia pada periode berjalan.  
* Jumlah Freeze yang telah digunakan.  
* Periode Freeze yang sedang berjalan.  
* Riwayat Freeze yang telah digunakan.  
* Freeze yang telah hangus.  
* Keterangan bahwa Freeze tidak menambah Active Days.  
* Keterangan bahwa Freeze tidak dapat dirapel ke periode berikutnya.

Untuk 60-Day Writing Challenge, dashboard harus menampilkan status setiap periode 20 hari secara terpisah:

* Periode 1: 2 Freeze.  
* Periode 2: 2 Freeze.  
* Periode 3: 2 Freeze.

**F. Leaderboard Preview**

Dashboard menampilkan ringkasan leaderboard.

Contohnya:

* Peringkat peserta.  
* Nama peserta.  
* Total Active Days.  
* Total kata valid.  
* Posisi pengguna saat ini.

Tersedia tombol:

**View Full Leaderboard**

Tombol tersebut mengarahkan pengguna ke Ranah Circle, tepatnya leaderboard yang telah difilter berdasarkan Challenge ID.

Leaderboard tidak perlu dibangun ulang di Ranah Project.

---

# **4\. RANAH CIRCLE INTEGRATION**

## **4.1. Fungsi Writing Circle**

Writing Circle menjadi ruang komunitas bagi peserta Challenge.

Setiap program atau kelompok Challenge dapat dihubungkan dengan Writing Circle tertentu.

Tujuannya:

1. Membangun rasa kebersamaan.  
2. Membantu peserta merasa menjadi bagian dari komunitas.  
3. Menyediakan informasi dan pengumuman program.  
4. Menampilkan leaderboard.  
5. Meningkatkan motivasi melalui perkembangan peserta lain.

## **4.2. Circle Feed**

Circle Feed untuk Challenge menggunakan konsep sederhana.

Tidak diperlukan fitur posting bebas oleh anggota.

Feed hanya menampilkan dua jenis informasi:

**A. Admin Announcements**

Pengumuman yang dibuat oleh admin, seperti:

* Informasi program.  
* Pengingat target.  
* Perubahan jadwal.  
* Pengumuman milestone.  
* Informasi kegiatan.  
* Pengumuman pemenang.

**B. Automatic Member Updates**

Aktivitas yang dibuat otomatis oleh sistem, seperti:

* Pengguna baru bergabung.  
* Peserta mendapatkan badge 15-Day Writer.  
* Peserta mendapatkan Bronze Badge.  
* Peserta mendapatkan Silver Badge.  
* Peserta mendapatkan Gold Badge.  
* Peserta menyelesaikan Challenge.

Contoh:

* Aisyah bergabung dengan 15-Day Writing Challenge.  
* Nabila berhasil mencapai Bronze Writer pada 60-Day Writing Challenge.  
* Fajar berhasil menyelesaikan 60-Day Writing Challenge.

Semua aktivitas tersebut dibuat otomatis oleh sistem.

Anggota tidak memiliki tombol untuk membuat postingan sendiri di Circle Feed Challenge.

## **4.3. Leaderboard**

Full Leaderboard ditempatkan di Ranah Circle.

Leaderboard harus terhubung dengan Challenge ID agar peserta dari program yang berbeda tidak tercampur dalam satu peringkat.

Contoh:

* Leaderboard 15-Day Writing Challenge.  
* Leaderboard 60-Day Writing Challenge.

### **Leaderboard Filters**

Filter yang direkomendasikan:

1. Overall Challenge.  
2. Weekly.  
3. Monthly.

Filter periode hanya mengubah rentang aktivitas yang ditampilkan, bukan mencampurkan peserta dari Challenge berbeda.

### **Ranking Metrics**

Metrik yang dapat digunakan:

* Total Active Days.  
* Total valid words.  
* Konsistensi aktivitas.  
* Pencapaian milestone.

Untuk versi awal, ranking dapat menggunakan:

1. Total Active Days sebagai indikator utama.  
2. Total valid words sebagai indikator pembeda ketika jumlah Active Days sama.

Sistem harus menggunakan perhitungan yang konsisten dan dapat dijelaskan kepada peserta.

Leaderboard berfungsi sebagai motivasi, bukan satu-satunya indikator keberhasilan peserta.

---

# **5\. ACTIVE DAY & WORD COUNT ENGINE**

Bagian ini merupakan salah satu komponen paling penting dalam sistem Writing Challenge.

## **5.1. Definisi Active Day**

Active Day adalah satu hari ketika peserta berhasil mencapai target minimum kata yang ditentukan oleh konfigurasi Challenge.

Ketentuan:

| Program | Target Minimum |
| ----- | ----- |
| 15-Day Challenge | 100 kata per hari |
| 60-Day Challenge | 250 kata per hari |

Target Challenge bersifat tetap.

Target tersebut tidak mengikuti target pribadi yang dipasang pengguna di Ranah Streak.

### **Contoh**

Pengguna memiliki target Ranah Streak sebesar 100 kata.

Namun, pengguna mengikuti 60-Day Challenge yang memiliki target 250 kata.

Jika pengguna hanya menulis 150 kata:

* Ranah Streak dapat mencatat aktivitas sesuai aturan fitur tersebut.  
* Writing Challenge tidak memberikan Active Day.

Jika pengguna menulis 300 kata:

* Ranah Streak mencatat aktivitas.  
* Writing Challenge memberikan satu Active Day.

## **5.2. Word Count Calculation**

Sistem harus menghitung jumlah kata valid yang ditulis peserta selama satu hari.

Ketentuan:

1. Aktivitas sebelum tanggal pendaftaran tidak dihitung.  
2. Aktivitas setelah Challenge berakhir tidak dihitung.  
3. Pengguna harus mencapai target minimum harian.  
4. Aktivitas dari beberapa dokumen dapat diakumulasi.  
5. Satu hari maksimal menghasilkan satu Active Day.  
6. Penyimpanan dokumen berulang tidak boleh menggandakan jumlah kata.  
7. Perubahan dokumen harus dihitung berdasarkan aktivitas valid, bukan jumlah kata yang tersimpan berulang kali.

### **Contoh Agregasi**

Peserta mengikuti 15-Day Challenge.

Dalam satu hari, peserta menulis:

* Dokumen A: 40 kata.  
* Dokumen B: 35 kata.  
* Dokumen C: 30 kata.

Total: 105 kata.

Hasil: 1 Active Day.

Jika peserta menulis 500 kata dalam satu hari, hasilnya tetap satu Active Day, bukan lima Active Days.

## **5.3. Activity Validation**

Sistem tidak boleh hanya mengandalkan jumlah kata terakhir yang tersimpan di dokumen.

Hal ini penting untuk mencegah manipulasi melalui:

* Copy-paste naskah lama.  
* Menyalin tulisan dari dokumen lain.  
* Menyimpan dokumen berulang kali.  
* Memindahkan tulisan antardokumen untuk menggandakan hitungan.  
* Menghapus dan menambahkan kembali kata yang sama.  
* Mengirim event aktivitas berulang kali.

### **Rekomendasi Mekanisme Validasi**

1. Menggunakan Net Word Delta untuk mengidentifikasi pertambahan kata.  
2. Mencatat perubahan dokumen melalui activity event.  
3. Mendeteksi aktivitas paste dalam jumlah besar.  
4. Memberikan batas kewajaran pertambahan kata dalam waktu tertentu.  
5. Menggunakan unique event ID atau idempotency key.  
6. Memvalidasi aktivitas melalui backend.  
7. Menyimpan audit log aktivitas.  
8. Memeriksa indikasi duplikasi konten antardokumen.  
9. Memproses aktivitas offline hanya setelah berhasil disinkronkan dan divalidasi oleh server.

Net Word Delta saja tidak cukup untuk membuktikan bahwa kata benar-benar diketik oleh pengguna.

Karena itu, validasi harus menggunakan beberapa mekanisme sekaligus.

### **Prinsip Penting**

Sistem harus melindungi integritas Challenge tanpa mengganggu pengalaman menulis normal.

Jangan langsung memblokir seluruh aktivitas paste atau mempersulit pengguna yang membutuhkan aksesibilitas.

Aktivitas yang terindikasi mencurigakan dapat ditandai untuk validasi lebih lanjut.

## **5.4. Daily Cutoff**

Satu hari Challenge berakhir pada pukul 23.59.59 berdasarkan zona waktu lokal peserta.

Sistem harus menyimpan timestamp secara konsisten dan mencatat tanggal aktivitas berdasarkan zona waktu peserta pada saat aktivitas dilakukan.

Tujuannya:

* Menghindari duplikasi tanggal.  
* Menghindari aktivitas berpindah hari akibat perubahan zona waktu.  
* Menghindari kesalahan perhitungan ketika peserta bepergian.  
* Menjaga konsistensi Active Days.

Perubahan zona waktu tidak boleh menyebabkan aktivitas yang sama dihitung dua kali.

---

# **6\. ACTIVE DAYS, CURRENT STREAK & STREAK FREEZE**

Ketiga komponen ini harus dibedakan secara jelas.

## **6.1. Active Days**

Active Days adalah jumlah akumulasi hari ketika peserta berhasil mencapai target harian.

Contoh:

Peserta berhasil mencapai target pada hari ke-1, 2, 3, 5, dan 7\.

Total Active Days: 5\.

Hari yang tidak mencapai target tidak menambah Active Days.

## **6.2. Current Streak**

Current Streak adalah jumlah hari aktif berturut-turut tanpa jeda hari yang tidak terlindungi Freeze.

Contoh:

Peserta mencapai target selama tiga hari berturut-turut.

Current Streak: 3\.

Pada hari keempat peserta tidak mencapai target dan tidak memiliki Freeze.

Current Streak kembali menjadi 0\.

Active Days tetap mengikuti aturan penguncian milestone yang dijelaskan pada bagian Freeze.

## **6.3. Streak Freeze**

Streak Freeze adalah mekanisme perlindungan ketika peserta melewatkan satu hari menulis.

Freeze tidak menambah kata dan tidak dihitung sebagai Active Day.

### **Ketentuan Umum Freeze**

1. Satu Freeze hanya melindungi satu hari tidak aktif.  
2. Freeze digunakan otomatis ketika peserta tidak mencapai target harian dan masih memiliki kuota.  
3. Freeze tidak menambah Active Days.  
4. Freeze yang tidak digunakan tidak dapat diakumulasikan atau dirapel ke periode berikutnya.  
5. Freeze yang tidak digunakan akan hangus ketika periode berakhir.  
6. Penggunaan Freeze harus tercatat pada aktivitas harian peserta.  
7. Sistem harus menampilkan jumlah Freeze yang tersedia dan telah digunakan.  
8. Sistem harus menampilkan periode penggunaan Freeze.  
9. Sistem harus menampilkan Freeze yang telah hangus.

### **Ketentuan 15-Day Writing Challenge**

1. Peserta mendapatkan **1 Freeze untuk keseluruhan program**.  
2. Freeze dapat digunakan pada hari mana pun selama program berlangsung.  
3. Freeze yang tidak digunakan hingga program selesai akan hangus.  
4. Freeze yang hangus tidak dapat digunakan pada program lain.  
5. Tidak ada reset atau penambahan Freeze berdasarkan periode tertentu.

### **Ketentuan 60-Day Writing Challenge**

1. Program dibagi menjadi tiga periode, masing-masing berdurasi 20 hari.  
2. Peserta mendapatkan **2 Freeze pada periode hari ke-1 hingga hari ke-20**.  
3. Peserta mendapatkan **2 Freeze pada periode hari ke-21 hingga hari ke-40**.  
4. Peserta mendapatkan **2 Freeze pada periode hari ke-41 hingga hari ke-60**.  
5. Total kuota Freeze selama program adalah 6 Freeze.  
6. Freeze dari satu periode tidak dapat dipindahkan atau dirapel ke periode berikutnya.  
7. Jika peserta tidak menggunakan seluruh atau sebagian Freeze pada suatu periode, sisa Freeze tersebut akan hangus ketika periode berakhir.  
8. Freeze yang hangus tidak menambah kuota periode berikutnya.  
9. Freeze yang tidak digunakan pada periode terakhir akan hangus ketika program selesai.  
10. Sistem harus mengunci penggunaan Freeze berdasarkan periode aktivitas, sehingga peserta tidak dapat menggunakan kuota periode lain untuk melindungi hari pada periode yang berbeda.

## **6.4. Ketentuan Ketika Freeze Habis**

Jika peserta tidak mencapai target dan tidak memiliki Freeze pada periode yang berlaku:

* Current Streak kembali menjadi 0\.  
* Active Days kembali ke milestone terakhir yang sudah terkunci, apabila program memiliki milestone bertingkat.  
* Badge yang telah diperoleh tetap tersimpan secara permanen.

Untuk 15-Day Writing Challenge, karena hanya memiliki satu badge akhir dan tidak memiliki milestone bertingkat, peserta yang melewatkan hari tanpa Freeze tidak mendapatkan badge 15-Day Writer sampai berhasil mencapai 15 Active Days sesuai aturan program.

### **Contoh 60-Day Challenge**

Peserta memiliki:

* 38 Active Days.  
* Bronze Badge pada 20 Active Days.  
* Silver Badge pada 40 Active Days.  
* Seluruh Freeze pada periode yang berlaku telah digunakan atau hangus.

Peserta melewatkan satu hari tanpa mencapai target.

Hasil:

* Current Streak menjadi 0\.  
* Active Days kembali menjadi 20\.  
* Bronze Badge tetap dimiliki.  
* Silver Badge belum diperoleh.

### **Catatan Implementasi**

Sistem harus menyimpan data berikut secara terpisah:

1. Current Active Days.  
2. Highest Locked Milestone.  
3. Freeze quota per period.  
4. Freeze used per period.  
5. Freeze expired per period.

Hal ini penting agar sistem dapat melakukan rollback tanpa menghapus pencapaian yang telah diperoleh dan dapat memastikan Freeze tidak dirapel antarperiode.

Untuk 15-Day Writing Challenge, sistem tetap dapat menyimpan nilai Highest Locked Milestone, tetapi hanya terdapat satu milestone akhir, yaitu 15 Active Days. Tidak ada milestone badge pada hari ke-5 atau ke-10.

Aturan rollback dan aturan Freeze per periode harus diterapkan secara konsisten dan ditampilkan secara jelas dalam ketentuan program sebelum pengguna mendaftar.

---

# **7\. BADGE & ACHIEVEMENT SYSTEM**

## **7.1. Fungsi Badge**

Badge merupakan bentuk apresiasi atas pencapaian peserta.

Badge harus tersimpan di User Profile dan tidak hilang setelah Challenge selesai.

## **7.2. Badge Configuration**

Sistem harus memungkinkan admin mengatur:

* Nama badge.  
* Deskripsi.  
* Gambar atau ikon badge.  
* Warna.  
* Jumlah Active Days untuk mendapatkannya.  
* Challenge yang menggunakan badge tersebut.  
* Apakah badge merupakan badge tunggal atau bagian dari tingkatan milestone.

### **Konfigurasi Awal**

15-Day Challenge:

* 15 Active Days: 15-Day Writer.  
* Tidak ada badge First Step Writer.  
* Tidak ada badge Bronze Writer.  
* Tidak ada badge Silver Writer.  
* Tidak ada tingkatan badge dari hari ke-1 hingga hari ke-15.

60-Day Challenge:

* 20 Active Days: Bronze Writer.  
* 40 Active Days: Silver Writer.  
* 60 Active Days: Gold Writer.

## **7.3. Achievement History**

User Profile menampilkan:

* Badge yang telah diperoleh.  
* Nama Challenge.  
* Tanggal pencapaian.  
* Total Active Days ketika Challenge diselesaikan.  
* Status penyelesaian program.

Badge merupakan bagian dari identitas perkembangan pengguna di RanahMenulis.

---

# **8\. USER JOURNEY**

## **8.1. Journey Peserta Baru**

1. Pengguna membuka Ranah Project.  
2. Pengguna menemukan Writing Challenge.  
3. Pengguna memilih 15-Day atau 60-Day Challenge.  
4. Pengguna membaca informasi program.  
5. Pengguna menyetujui ketentuan.  
6. Pengguna melakukan pendaftaran.  
7. Sistem membuat data enrollment.  
8. Sistem menghubungkan peserta dengan Writing Circle yang sesuai.  
9. Pengguna mendapatkan notifikasi bahwa pendaftaran berhasil.  
10. Pengguna diarahkan ke Challenge Dashboard.

## **8.2. Journey Aktivitas Harian**

1. Pengguna membuka Challenge Dashboard.  
2. Pengguna melihat target harian.  
3. Pengguna membuka Ranah Studio.  
4. Pengguna menulis.  
5. Sistem mencatat perubahan kata.  
6. Sistem memvalidasi aktivitas.  
7. Sistem memeriksa apakah target harian tercapai.  
8. Jika tercapai, sistem mencatat satu Active Day.  
9. Dashboard memperbarui progress.  
10. Jika mencapai milestone, sistem memberikan badge dan notifikasi.

Untuk 15-Day Writing Challenge, badge hanya diberikan ketika peserta mencapai 15 Active Days. Tidak ada pemberian badge pada hari ke-5 atau hari ke-10.

## **8.3. Journey Peserta yang Melewatkan Hari**

1. Peserta tidak mencapai target hingga hari berakhir.  
2. Sistem menentukan periode 20 hari tempat aktivitas tersebut berlangsung.  
3. Sistem memeriksa ketersediaan Freeze pada periode tersebut.  
4. Jika tersedia, sistem menggunakan satu Freeze dari periode yang sesuai.  
5. Current Streak tetap terlindungi.  
6. Active Days tidak bertambah.  
7. Jika Freeze tidak tersedia, sistem menjalankan aturan reset dan rollback milestone apabila berlaku.  
8. Jika periode berakhir, sistem menghanguskan sisa Freeze yang tidak digunakan pada periode tersebut.

## **8.4. Journey Setelah Program Selesai**

### **15-Day Challenge**

1. Status Challenge berubah menjadi Completed.  
2. Peserta memperoleh ringkasan hasil.  
3. Badge 15-Day Writer ditampilkan jika peserta mencapai 15 Active Days.  
4. Peserta mendapatkan informasi program antologi berbayar.  
5. Peserta dapat memilih mengikuti program penerbitan atau tidak.

### **60-Day Challenge**

1. Status Challenge berubah menjadi Completed.  
2. Peserta memperoleh ringkasan hasil.  
3. Badge akhir ditampilkan jika memenuhi syarat.  
4. Peserta Gold mendapatkan informasi pengiriman naskah.  
5. Tim editorial melakukan seleksi.  
6. Tiga peserta terpilih memperoleh kesempatan penerbitan gratis.

---

# **9\. NOTIFICATION SYSTEM**

Notification System menggunakan sistem notifikasi yang telah tersedia di RanahMenulis.

## **9.1. Jenis Notifikasi**

### **A. Enrollment Notification**

* Pendaftaran berhasil.  
* Challenge akan segera dimulai.  
* Challenge resmi dimulai.

### **B. Daily Reminder**

Pengingat bagi peserta yang belum mencapai target harian.

Contoh:

“Kamu belum mencapai target menulis hari ini. Masih ada waktu untuk menyelesaikannya\!”

### **C. Achievement Notification**

* 15-Day Writer unlocked.  
* Bronze Writer unlocked.  
* Silver Writer unlocked.  
* Gold Writer unlocked.  
* Challenge completed.

Untuk 15-Day Writing Challenge, hanya notifikasi 15-Day Writer unlocked yang dikirim ketika peserta mencapai 15 Active Days.

### **D. Freeze Notification**

* Freeze berhasil digunakan.  
* Sisa Freeze pada periode berjalan diperbarui.  
* Periode Freeze akan segera berakhir.  
* Freeze yang tidak digunakan telah hangus.  
* Freeze tidak dapat dirapel ke periode berikutnya.

### **E. Program Announcement**

* Pengumuman admin.  
* Informasi perubahan program.  
* Pengumuman penerbitan.  
* Pengumuman hasil seleksi.

Notifikasi harus dapat dikonfigurasi oleh admin agar tidak berlebihan atau mengganggu pengguna.

---

# **10\. ADMIN DASHBOARD**

Admin membutuhkan pusat pengelolaan Writing Challenge.

## **10.1. Challenge Management**

Admin dapat:

* Membuat Challenge baru.  
* Mengedit informasi Challenge.  
* Menentukan durasi.  
* Mengatur target harian.  
* Mengatur jumlah Active Days.  
* Mengatur badge.  
* Menentukan apakah Challenge menggunakan badge tunggal atau milestone bertingkat.  
* Mengatur aturan Freeze.  
* Menentukan jumlah Freeze untuk setiap periode.  
* Menentukan durasi setiap periode Freeze.  
* Menentukan apakah Freeze dapat dirapel atau tidak.  
* Menentukan aturan kedaluwarsa Freeze.  
* Menentukan tanggal pendaftaran.  
* Menentukan tanggal pelaksanaan.  
* Menghubungkan Challenge dengan Writing Circle.  
* Mengaktifkan atau menonaktifkan pendaftaran.  
* Mengakhiri program.

## **10.2. Participant Management**

Admin dapat:

* Melihat seluruh peserta.  
* Melihat status pendaftaran.  
* Melihat progress peserta.  
* Melihat total Active Days.  
* Melihat total kata valid.  
* Melihat Current Streak.  
* Melihat penggunaan Freeze per periode.  
* Melihat Freeze yang telah hangus.  
* Melihat badge yang diperoleh.  
* Meninjau aktivitas yang ditandai mencurigakan.  
* Menonaktifkan peserta jika terjadi pelanggaran ketentuan.

Perubahan data aktivitas secara manual harus tercatat dalam audit log.

## **10.3. Analytics Dashboard**

Admin dapat melihat:

**Acquisition Metrics**

* Jumlah pendaftar.  
* Jumlah peserta aktif.  
* Jumlah peserta yang mulai menulis.

**Engagement Metrics**

* Daily Active Participants.  
* Average Active Days.  
* Average Words per Participant.  
* Jumlah peserta yang mencapai target harian.  
* Rata-rata penggunaan Freeze.  
* Jumlah Freeze yang hangus pada setiap periode.

**Retention Metrics**

* Day 3 Retention.  
* Day 7 Retention.  
* Day 15 Retention.  
* Day 30 Retention.  
* Day 60 Retention.

**Completion Metrics**

* Jumlah peserta yang menyelesaikan program.  
* Completion Rate.  
* Jumlah peserta yang mencapai setiap badge.

**Publishing Metrics**

* Jumlah peserta yang tertarik mengikuti antologi.  
* Jumlah naskah yang dikirim.  
* Jumlah peserta yang mengikuti seleksi.  
* Jumlah peserta terpilih.

Analytics harus dapat difilter berdasarkan jenis Challenge dan periode pelaksanaan.

---

# **11\. TECHNICAL REQUIREMENTS**

## **11.1. Core Components**

Sistem memerlukan komponen baru berikut:

1. Challenge Management Engine.  
2. Challenge Enrollment System.  
3. Challenge Configuration Engine.  
4. Challenge Progress Engine.  
5. Word Count Validation Engine.  
6. Active Day Calculation.  
7. Streak & Freeze Management.  
8. Period-Based Freeze Management.  
9. Badge & Achievement Integration.  
10. Leaderboard Integration.  
11. Challenge Analytics.

Komponen tersebut harus menggunakan database dan layanan yang sudah ada jika memungkinkan.

## **11.2. Suggested Data Structure**

Berikut struktur data konseptual untuk membantu developer memahami hubungan antarkomponen.

**A. Challenges**

Menyimpan konfigurasi program.

Field utama:

* challenge\_id  
* name  
* description  
* duration\_days  
* daily\_word\_target  
* start\_date  
* end\_date  
* registration\_start  
* registration\_end  
* status  
* circle\_id  
* freeze\_config  
* freeze\_period\_days  
* freeze\_quota\_per\_period  
* freeze\_carry\_over\_policy  
* freeze\_expiration\_policy  
* badge\_mode  
* created\_at  
* updated\_at

**B. Challenge Enrollments**

Menyimpan data peserta.

Field utama:

* enrollment\_id  
* challenge\_id  
* user\_id  
* enrollment\_date  
* participant\_start\_date  
* participant\_end\_date  
* timezone  
* status  
* current\_active\_days  
* highest\_locked\_milestone  
* current\_streak  
* total\_valid\_words  
* freeze\_used  
* freeze\_period\_usage  
* freeze\_period\_expiration  
* created\_at

**C. Challenge Freeze Periods**

Menyimpan konfigurasi dan status Freeze setiap periode.

Field utama:

* freeze\_period\_id  
* challenge\_id  
* enrollment\_id  
* period\_number  
* period\_start\_day  
* period\_end\_day  
* freeze\_quota  
* freeze\_used  
* freeze\_expired  
* period\_status  
* expires\_at  
* created\_at  
* updated\_at

Untuk 60-Day Writing Challenge, data ini harus menghasilkan tiga periode:

* Periode 1: hari ke-1 hingga hari ke-20, kuota 2 Freeze.  
* Periode 2: hari ke-21 hingga hari ke-40, kuota 2 Freeze.  
* Periode 3: hari ke-41 hingga hari ke-60, kuota 2 Freeze.

**D. Challenge Daily Activities**

Menyimpan aktivitas harian peserta.

Field utama:

* activity\_id  
* enrollment\_id  
* user\_id  
* activity\_date  
* valid\_word\_count  
* is\_active\_day  
* is\_freeze\_day  
* freeze\_period  
* validation\_status  
* created\_at  
* updated\_at

**E. Challenge Badges**

Menyimpan konfigurasi badge.

Field utama:

* badge\_id  
* challenge\_id  
* badge\_name  
* badge\_description  
* active\_day\_requirement  
* badge\_color  
* badge\_icon  
* badge\_order  
* is\_final\_badge

Untuk 15-Day Challenge, hanya terdapat satu data badge dengan `active_day_requirement` sebesar 15 dan `is_final_badge` bernilai true.

**F. User Challenge Achievements**

Menyimpan badge yang telah diperoleh.

Field utama:

* achievement\_id  
* user\_id  
* challenge\_id  
* badge\_id  
* achieved\_at

**G. Challenge Activity Events**

Menyimpan event aktivitas untuk validasi.

Field utama:

* event\_id  
* user\_id  
* document\_id  
* challenge\_id  
* event\_type  
* word\_delta  
* event\_timestamp  
* timezone  
* validation\_status  
* idempotency\_key

Struktur di atas merupakan rancangan konseptual. Developer dapat menyesuaikan dengan arsitektur database RanahMenulis yang sudah berjalan.

## **11.3. System Integration**

Sistem harus terintegrasi dengan:

* Authentication System.  
* User Database.  
* Ranah Studio.  
* Ranah Streak.  
* Ranah Circle.  
* User Profile.  
* Notification System.  
* Admin Dashboard.

Tidak boleh ada sistem pencatatan aktivitas ganda yang tidak diperlukan.

---

# **12\. ENROLLMENT & PROGRAM SCHEDULING**

Sistem harus mendukung pengaturan periode pendaftaran dan pelaksanaan.

Ada dua model yang dapat digunakan:

**Model A — Fixed Cohort**

Semua peserta memulai Challenge pada tanggal yang sama.

**Model B — Rolling Enrollment**

Peserta dapat mendaftar selama periode pendaftaran dan memiliki tanggal mulai serta selesai masing-masing.

### **Rekomendasi**

Untuk peluncuran awal, gunakan Fixed Cohort agar:

* Peserta memulai bersama.  
* Komunikasi program lebih mudah.  
* Leaderboard lebih mudah dipahami.  
* Aktivitas komunitas lebih hidup.  
* Pengelolaan program lebih sederhana.

Namun, secara teknis sistem sebaiknya tetap menyimpan tanggal mulai dan selesai pada setiap enrollment agar model Rolling Enrollment dapat didukung pada pengembangan berikutnya.

15-Day dan 60-Day Challenge dapat dibuka secara independen. Peserta tidak diwajibkan menyelesaikan 15-Day Challenge terlebih dahulu sebelum mengikuti 60-Day Challenge.

Untuk 60-Day Writing Challenge, pembagian periode Freeze harus mengikuti hari program peserta. Jika menggunakan Fixed Cohort, periode ditentukan berdasarkan tanggal program bersama. Jika menggunakan Rolling Enrollment, periode ditentukan berdasarkan hari ke-1 hingga hari ke-20, hari ke-21 hingga hari ke-40, dan hari ke-41 hingga hari ke-60 sejak tanggal mulai masing-masing peserta.

---

# **13\. SCOPE OF DEVELOPMENT**

Pengembangan dibagi menjadi beberapa fase untuk menghindari pembangunan fitur yang terlalu besar sekaligus.

## **PHASE 1 — CORE WRITING CHALLENGE**

Prioritas utama untuk peluncuran.

Fitur:

1. Challenge Listing.  
2. Challenge Detail.  
3. Enrollment System.  
4. Challenge Dashboard.  
5. Daily Word Count Tracking.  
6. Active Day Calculation.  
7. Current Streak.  
8. Streak Freeze dengan konfigurasi 1 Freeze untuk keseluruhan 15-Day Challenge dan 2 Freeze per periode 20 hari untuk 60-Day Challenge.  
9. Period-Based Freeze Expiration.  
10. Badge Milestone.  
11. Progress Calendar.  
12. Leaderboard Preview.  
13. Challenge Integration dengan Ranah Circle.  
14. Notifikasi dasar.  
15. Admin Challenge Management.

Target: 15-Day dan 60-Day Challenge dapat berjalan menggunakan satu sistem.

## **PHASE 2 — COMMUNITY & ANALYTICS**

Pengembangan lanjutan:

1. Automatic Circle Feed Updates.  
2. Admin Announcement Integration.  
3. Full Leaderboard.  
4. Leaderboard Filters.  
5. Achievement History di User Profile.  
6. Advanced Analytics.  
7. Activity Audit Log.  
8. Suspicious Activity Review.  
9. Freeze Expiration Reporting.

## **PHASE 3 — PUBLISHING INTEGRATION**

Pengembangan setelah sistem inti berjalan stabil.

Fitur:

1. Antologi Program untuk 15-Day Challenge.  
2. Optional Publishing Registration.  
3. Manuscript Submission.  
4. Gold Writers Publishing Award.  
5. Editorial Review Dashboard.  
6. Editorial Scoring.  
7. Winner Selection.  
8. Publishing Status Tracking.

Fitur penerbitan tidak harus menjadi bagian dari peluncuran awal Challenge Engine.

---

# **14\. OUT OF SCOPE**

Untuk menjaga fokus pengembangan, beberapa fitur berikut tidak termasuk dalam kebutuhan awal:

1. Aplikasi Writing Challenge terpisah.  
2. Sistem editor baru.  
3. Sistem komunitas baru.  
4. Fitur posting bebas di Circle Challenge.  
5. Fitur AI Writing Generator.  
6. Sistem pembayaran berlangganan khusus Challenge.  
7. Sistem penerbitan otomatis.  
8. Sistem penilaian editorial otomatis.  
9. Leaderboard terpisah yang menduplikasi sistem Ranah Circle.

Seluruh pengembangan harus memaksimalkan fitur yang telah tersedia di RanahMenulis.

---

# **15\. NON-FUNCTIONAL REQUIREMENTS**

## **15.1. Performance**

* Perhitungan Active Days harus berjalan secara efisien.  
* Dashboard tidak boleh melakukan kalkulasi berat secara berulang setiap kali dibuka.  
* Leaderboard harus dapat menampilkan data peserta dalam jumlah besar.  
* Perubahan progress harus diperbarui secara konsisten.  
* Perhitungan dan kedaluwarsa Freeze per periode harus dapat diproses secara otomatis dan tepat waktu.

## **15.2. Data Integrity**

* Aktivitas tidak boleh dihitung dua kali.  
* Event harus memiliki mekanisme idempotency.  
* Data badge yang telah diperoleh harus permanen.  
* Perubahan manual oleh admin harus tercatat.  
* Perhitungan aktivitas harus divalidasi di backend.  
* Freeze tidak boleh digunakan di luar periode yang sesuai.  
* Freeze yang tidak digunakan harus otomatis ditandai hangus ketika periode berakhir.  
* Freeze yang hangus tidak boleh ditambahkan ke kuota periode berikutnya.

## **15.3. Security**

* Pengguna hanya dapat melihat dan mengubah data pribadinya sesuai hak akses.  
* Peserta tidak dapat mengubah Active Days melalui client-side request.  
* Peserta tidak dapat menambah atau memindahkan kuota Freeze melalui client-side request.  
* Perhitungan progress harus dilakukan atau divalidasi oleh server.  
* Admin memiliki akses berdasarkan role dan permission.  
* Aktivitas mencurigakan harus dapat ditinjau.

## **15.4. Scalability**

Sistem harus dapat mendukung penambahan program baru tanpa mengubah arsitektur utama.

Contohnya:

* 7-Day Challenge.  
* 15-Day Challenge.  
* 30-Day Challenge.  
* 60-Day Challenge.  
* 90-Day Challenge.

Penambahan program harus dilakukan melalui konfigurasi selama masih menggunakan aturan dan mekanisme yang sama.

---

# **16\. ACCEPTANCE CRITERIA**

Sistem dianggap memenuhi kebutuhan dasar apabila:

### **A. Program Configuration**

* Admin dapat membuat Challenge baru.  
* Admin dapat mengatur durasi dan target harian.  
* Satu sistem dapat menjalankan konfigurasi 15-Day dan 60-Day.  
* Setiap Challenge memiliki ID unik.  
* Admin dapat menentukan apakah Challenge menggunakan satu badge atau milestone bertingkat.  
* Admin dapat menentukan jumlah Freeze per periode.  
* Admin dapat menentukan durasi periode Freeze.  
* Admin dapat menentukan bahwa Freeze tidak dapat dirapel.  
* Admin dapat menentukan aturan kedaluwarsa Freeze.

### **B. Enrollment**

* Pengguna dapat mendaftar.  
* Sistem menyimpan tanggal mulai dan selesai.  
* Peserta terhubung dengan Challenge yang benar.  
* Aktivitas sebelum pendaftaran tidak dihitung.  
* Sistem menentukan periode Freeze berdasarkan hari program peserta.

### **C. Word Count**

* Target 15-Day adalah 100 kata.  
* Target 60-Day adalah 250 kata.  
* Sistem dapat mengakumulasi kata dari beberapa dokumen.  
* Penyimpanan berulang tidak menggandakan kata.  
* Aktivitas mencurigakan dapat ditandai.  
* Aktivitas yang belum tervalidasi tidak langsung menambah progress.

### **D. Active Days**

* Target tercapai menghasilkan maksimal satu Active Day per hari.  
* Target tidak tercapai tidak menambah Active Days.  
* Aktivitas dihitung berdasarkan zona waktu peserta.  
* Data tetap konsisten setelah pengguna mengganti zona waktu.

### **E. Freeze**

* Peserta 15-Day mendapatkan tepat 1 Freeze untuk keseluruhan program.  
* Peserta 60-Day mendapatkan tepat 2 Freeze pada periode hari ke-1 hingga hari ke-20.  
* Peserta 60-Day mendapatkan tepat 2 Freeze pada periode hari ke-21 hingga hari ke-40.  
* Peserta 60-Day mendapatkan tepat 2 Freeze pada periode hari ke-41 hingga hari ke-60.  
* Total kuota peserta 60-Day adalah 6 Freeze.  
* Freeze digunakan secara otomatis ketika memenuhi syarat.  
* Freeze tidak menambah Active Days.  
* Freeze yang tidak digunakan pada suatu periode akan hangus ketika periode tersebut berakhir.  
* Freeze tidak dapat dirapel atau dipindahkan ke periode berikutnya.  
* Freeze dari satu periode 60-Day tidak dapat digunakan untuk melindungi hari pada periode lain.  
* Sistem menampilkan kuota, penggunaan, dan Freeze yang hangus pada setiap periode.  
* Sistem menjalankan aturan rollback jika peserta tidak memiliki Freeze pada periode yang berlaku.

### **F. Badge**

* 15-Day Challenge hanya memiliki satu badge akhir pada 15 Active Days.  
* 15-Day Challenge tidak memberikan badge bertingkat pada hari ke-5 atau hari ke-10.  
* Peserta 15-Day tidak mendapatkan Silver Badge hanya karena mencapai 15 hari.  
* Badge 60-Day diberikan sesuai milestone 20, 40, dan 60 Active Days.  
* Badge muncul di Challenge Dashboard.  
* Badge tersimpan di User Profile.  
* Badge tidak hilang setelah Challenge selesai.

### **G. Circle & Leaderboard**

* Peserta terhubung dengan Circle yang sesuai.  
* Feed menampilkan pengumuman admin dan update otomatis.  
* Anggota tidak dapat membuat postingan bebas.  
* Leaderboard difilter berdasarkan Challenge ID.  
* Dashboard menampilkan leaderboard preview.  
* Full Leaderboard dapat dibuka melalui Ranah Circle.

### **H. Completion**

* Status Challenge berubah menjadi Completed.  
* Peserta mendapatkan ringkasan hasil.  
* Peserta 15-Day mendapatkan badge 15-Day Writer jika mencapai 15 Active Days.  
* Peserta 15-Day mendapatkan informasi program antologi opsional.  
* Peserta 60-Day yang memenuhi syarat mendapatkan informasi Gold Writers Publishing Award.  
* Seluruh Freeze yang tersisa pada periode terakhir dinyatakan hangus ketika program selesai.

---

# **17\. PRODUCT SUCCESS METRICS**

Keberhasilan Writing Challenge tidak hanya diukur dari jumlah pendaftar.

Program harus dievaluasi berdasarkan perubahan perilaku pengguna.

## **17.1. Acquisition**

* Jumlah pendaftar 15-Day Challenge.  
* Persentase pengguna baru yang mendaftar.  
* Persentase pendaftar yang memulai aktivitas menulis.

## **17.2. Activation**

* Persentase peserta yang berhasil mencapai Active Day pertama.  
* Persentase peserta yang mencapai 5 Active Days.  
* Waktu rata-rata hingga aktivitas menulis pertama.

## **17.3. Engagement**

* Average Active Days.  
* Average Daily Words.  
* Jumlah aktivitas menulis per peserta.  
* Penggunaan Ranah Studio selama Challenge.  
* Rata-rata Freeze yang digunakan per periode.  
* Persentase Freeze yang hangus pada setiap periode.

## **17.4. Retention**

* Day 7 Retention.  
* Day 15 Retention.  
* Day 30 Retention.  
* Day 60 Retention.

## **17.5. Completion**

* 15-Day Completion Rate.  
* 60-Day Completion Rate.  
* Persentase peserta yang mencapai badge akhir atau badge tertinggi sesuai konfigurasi Challenge.

## **17.6. Monetization**

* Jumlah peserta yang mendaftar program antologi.  
* Conversion Rate dari Challenge ke penerbitan.  
* Pendapatan dari program antologi.  
* Jumlah peserta yang mengikuti program penerbitan lanjutan.

---

# **18\. PRODUCT PRINCIPLES**

Ada beberapa prinsip yang harus menjadi pegangan tim ketika mengembangkan Writing Challenge.

**1\. One Engine, Multiple Programs**

Jangan membangun sistem terpisah untuk setiap durasi Challenge.

Gunakan satu sistem dengan konfigurasi yang fleksibel.

**2\. Maximum Reuse, Minimum New Development**

Prioritaskan penggunaan fitur yang sudah ada di RanahMenulis.

Jangan menduplikasi fungsi Ranah Studio, Ranah Streak, Ranah Circle, atau Notification System.

**3\. Writing First**

Tujuan utama Challenge adalah membuat pengguna menulis.

Jangan sampai terlalu banyak elemen kompetisi justru mengalihkan perhatian dari aktivitas menulis.

**4\. Community Without Complexity**

Circle berfungsi sebagai ruang kebersamaan dan informasi.

Untuk tahap awal, cukup gunakan pengumuman admin dan update otomatis.

Tidak perlu membuat sistem social feed yang kompleks.

**5\. Achievement Should Be Meaningful**

Badge harus mencerminkan pencapaian yang benar-benar diperoleh peserta.

Sistem tidak boleh memberikan badge hanya berdasarkan pendaftaran atau aktivitas yang belum tervalidasi.

Pada 15-Day Challenge, satu badge akhir diberikan setelah peserta menyelesaikan 15 Active Days. Tidak ada tingkatan badge tambahan pada hari ke-5 atau hari ke-10.

**6\. Publishing Is an Outcome, Not a Requirement**

Program penerbitan merupakan salah satu hasil yang dapat dicapai peserta.

Namun, tidak semua peserta harus menerbitkan buku untuk dianggap berhasil menyelesaikan Challenge.

**7\. Freeze Is Period-Based and Non-Accumulative**

Freeze diberikan berdasarkan periode yang telah ditentukan.

Freeze yang tidak digunakan pada suatu periode akan hangus dan tidak dapat dirapel ke periode berikutnya.

---

# **19\. FINAL PRODUCT ARCHITECTURE**

Berikut gambaran hubungan seluruh fitur dalam ekosistem RanahMenulis:

**RANAH PROJECT**

* Writing Challenge Listing  
* Challenge Detail  
* Enrollment  
* Challenge Dashboard  
* Progress Overview  
* Leaderboard Preview

↓

**RANAH STUDIO**

* Menulis  
* Mengedit  
* Menyimpan dokumen  
* Mencatat perubahan kata

↓

**CHALLENGE ENGINE**

* Word Count Validation  
* Active Day Calculation  
* Current Streak  
* Period-Based Streak Freeze  
* Freeze Expiration  
* Badge Milestone  
* Progress Tracking

↓

**RANAH CIRCLE**

* Writing Circle  
* Admin Announcements  
* Automatic Member Updates  
* Full Leaderboard

↓

**USER PROFILE**

* Challenge Badges  
* Achievement History  
* Completed Challenges

↓

**PUBLISHING OPPORTUNITY**

* 15-Day: Optional Paid Anthology  
* 60-Day: Gold Writers Publishing Award

**ADMIN DASHBOARD**

Mengelola seluruh konfigurasi, peserta, aktivitas, pencapaian, periode Freeze, kedaluwarsa Freeze, dan evaluasi program.

---

# **20\. FINAL DEVELOPMENT DIRECTION**

Writing Challenge harus dikembangkan sebagai salah satu sistem inti dalam ekosistem RanahMenulis, bukan sebagai fitur kompetisi yang berdiri sendiri.

15-Day Writing Challenge berfungsi sebagai pintu masuk bagi pengguna baru untuk mulai menulis dan membangun kebiasaan.

Program 15 hari menggunakan satu badge akhir tanpa tingkatan. Peserta tidak mendapatkan badge pada hari ke-5 atau hari ke-10, dan tidak mendapatkan Silver Badge hanya karena mencapai 15 hari. Peserta hanya mendapatkan badge 15-Day Writer setelah menyelesaikan 15 Active Days.

15-Day Writing Challenge menyediakan 1 Streak Freeze untuk keseluruhan program. Freeze yang tidak digunakan hingga program selesai akan hangus dan tidak dapat digunakan pada program lain.

60-Day Writing Challenge berfungsi sebagai program pengembangan lanjutan untuk membantu pengguna meningkatkan konsistensi dan menghasilkan naskah yang lebih serius.

60-Day Writing Challenge dibagi menjadi tiga periode berdurasi 20 hari:

* Periode pertama, hari ke-1 hingga hari ke-20, menyediakan 2 Freeze.  
* Periode kedua, hari ke-21 hingga hari ke-40, menyediakan 2 Freeze.  
* Periode ketiga, hari ke-41 hingga hari ke-60, menyediakan 2 Freeze.

Dengan demikian, total kuota Freeze selama program adalah 6 Freeze.

Freeze tidak dapat dirapel atau dipindahkan antarperiode. Jika peserta tidak menggunakan Freeze pada suatu periode, sisa Freeze pada periode tersebut akan hangus ketika periode berakhir. Freeze yang hangus tidak menambah kuota periode berikutnya.

Keduanya saling mendukung, tetapi tidak harus menjadi program berjenjang yang wajib diikuti secara berurutan.

Dari sisi arsitektur, developer cukup membangun satu Challenge Engine yang dapat mengakomodasi berbagai konfigurasi program.

Dari sisi pengalaman pengguna, seluruh aktivitas harus terasa terhubung:

* Pengguna menemukan program melalui Ranah Project.  
* Pengguna menulis melalui Ranah Studio.  
* Sistem mencatat konsistensi melalui Challenge Engine.  
* Sistem mengelola Freeze berdasarkan periode program.  
* Pengguna berkembang bersama komunitas melalui Ranah Circle.  
* Pencapaian tersimpan di User Profile.  
* Karya yang dihasilkan dapat diarahkan menuju program penerbitan RanahMenulis.

**Target akhirnya bukan sekadar membuat pengguna menyelesaikan tantangan selama 15 atau 60 hari, tetapi membangun kebiasaan agar mereka terus menulis bahkan setelah Challenge berakhir.**

---

**END OF DOCUMENT**