# Catatan Keputusan Client — RanahMenulis

Tanggal catatan: 2026-11-08 (diperbarui dengan hasil diskusi lanjutan di hari yang sama)
Sumber: percakapan WhatsApp dengan client (Mas Wafiy), audit repo, PRD v0.1, dan hasil diskusi lanjutan.

## 1. Konteks singkat

- Repo yang ada (`ibnulwafiy/ranahmenulis`, commit `ce2be12`) adalah **Penulis+ Workspace**, alat bantu menulis untuk penulis antologi. Bukan implementasi PRD RanahMenulis.
- Cakupan PRD: dari 52 ID fitur, 0 Implemented, 6 Partial, 1 Mocked, 1 UI Only, 44 Missing.
- Rekomendasi audit: **bangun fondasi baru** (repo baru, Next.js, skema database baru, redesign UI/UX), lalu ambil sebagian komponen dan konten dari repo lama.
- Aplikasi lama tetap berjalan sampai penggantinya siap.

## 2. Keputusan dan konfirmasi dari client

| No | Hal | Status | Sumber |
| --- | --- | --- | --- |
| 1 | Konsep Penulis+ berbeda dari konsep RanahMenulis di PRD | Dikonfirmasi client ("beda konsep") | Chat WA |
| 2 | Bagian yang sama dan cocok untuk dibawa: **Editor Menulis** di Workspace | Dikonfirmasi client | Chat WA |
| 3 | Fitur utama: Studio, Projects (Antologi, Solo, Kelas Menulis, Lomba), dan Community. **Ranah Streak menyatu dengan Ranah Studio** (satu tempat), karena streak dihitung dari aktivitas menulis di Studio. Ini menggantikan butir "empat fitur terpisah" sebelumnya | Diputuskan dalam diskusi | Diskusi lanjutan |
| 4 | Streak, Studio, dan Projects "pasti harus ada" | Dikonfirmasi client | Chat WA |
| 5 | Studio isinya seperti tools menulis | Dikonfirmasi client | Chat WA |
| 6 | Community tetap menjadi modul: bagikan karya, baca, apresiasi, komentar, jaringan. Client masih bingung isinya (contoh yang ia sebut: seperti Threads) | Terkonfirmasi sebagai modul; **isi detail belum diputuskan** | Chat WA dan teks yang ditempel |
| 7 | **Tidak ada fitur AI di dalam aplikasi.** Client menyiapkan prompt yang dipakai penulis di ChatGPT atau Claude | Dikonfirmasi client | Chat WA |
| 8 | **Arsitektur MVP:** frontend dan backend dalam satu proyek Next.js (monolith), database **Supabase**. Dibangun dari awal, desain dan skema baru, mengikuti PRD | Diputuskan dalam diskusi | Diskusi lanjutan |
| 9 | **Rencana migrasi:** bila aplikasi sudah penuh dipakai, database dipindah ke VPS. Rencananya disiapkan sejak MVP (lihat bagian 5) | Diputuskan dalam diskusi | Diskusi lanjutan |
| 10 | **Hak akses (RBAC):** peran platform (Penulis, Organizer, Editor, Juri, Admin) ditambah **Grup Penulis**: anggota grup saling melihat tulisan, dan ada admin grup | Diputuskan dalam diskusi; **aturan visibilitas belum diputuskan** (butir 7 di bagian 4) | Diskusi lanjutan |
| 11 | **Marketplace** ditambahkan di samping Community, **setelah MVP**. Isinya belum ditentukan. PRD v0.1 menetapkan tepat empat modul tanpa tambahan tanpa persetujuan, jadi perlu dicatat sebagai perubahan resmi | Disampaikan dalam diskusi; isi **belum diputuskan** | Diskusi lanjutan |
| 12 | Perpustakaan prompt dari repo lama ikut dibawa (tombol salin untuk ChatGPT/Claude) | **Asumsi**, perlu dikonfirmasi | Penyimpulan dari butir 7 |
| 13 | Client ingin aplikasi ada di Play Store dan App Store. Alasannya: "goalsnya ke sana", tanpa pertimbangan khusus | Tujuan dikonfirmasi; **cara dan waktunya belum diputuskan** (butir 9 di bagian 4) | Chat WA |

Catatan: "tidak mau AI" berarti tanpa fitur AI di dalam aplikasi. Pengembangan aplikasinya tetap boleh berbantuan AI.

## 3. Dampak ke dokumen

- **PRD:** Disarankan naik ke v0.2 dengan perubahan berikut:
  - Baris "AI Writing Assistant" di bagian 24.2 diubah dari "ditunda" menjadi "tidak dibangun (keputusan client)".
  - Perpustakaan prompt menjadi konten pendukung di dalam Studio.
  - Ranah Streak digabung ke Ranah Studio. Struktur empat modul di PRD perlu ditulis ulang (tiga modul inti ditambah Marketplace setelah MVP).
  - Matriks izin (bagian 15) menambah Grup Penulis dan admin grup.
  - Marketplace dimasukkan sebagai fase setelah MVP, dengan isi yang masih dibuka.
- **Audit dan roadmap:** Struktur enam fase tetap berlaku. Yang berubah: stack ditetapkan (Next.js monolith dan Supabase, bukan lagi pilihan terbuka D2/D5), Fase 3 mencakup grup penulis, dan ada rencana migrasi ke VPS di luar enam fase (bagian 5).
- **Jadwal:** Estimasi roadmap sekitar 33–47 minggu kerja satu developer berbantuan AI (sekitar 8–11 bulan). Angka itu **sudah mengasumsikan bantuan AI**. Atas arahan, presentasi ke client tidak lagi menyebut angka pasti: disampaikan "lebih cepat dengan bantuan AI, jadwal pasti setelah Fase 1". Angka internal tetap perlu divalidasi setelah Fase 1. Di chat client sempat disebut "sampai 6 bulan lebih", jadi ekspektasi perlu diluruskan.

## 4. Pertanyaan yang masih terbuka untuk client

Prioritas: butir 1 sampai 3 paling menentukan.

1. Dari Workspace sekarang, mana lagi yang dibawa? (✅ atau ❌): Word Counter, Writing Session, Blueprint 10 Hari, Workbook Harian, Template Outline dan Naskah, Ebook Panduan, Story/Character/Plot/Scene Builder, Conflict Generator, Emotion Mapper, Synopsis Builder, Writing Checklist.
2. Editor Menulis: tetap sederhana seperti sekarang, atau ditambah format dasar (tebal, miring, judul, kutipan, daftar)? PRD (STD-01) meminta format dasar.
3. Community di awal: tulisan pendek dulu (seperti Threads, sekitar 500 kata), atau pendek dan panjang sekaligus?
4. "Tanpa AI" termasuk fitur kecil seperti cek ejaan atau saran kata otomatis?
5. Penulis+ yang sekarang masih dipakai penulis antologi? Kira-kira berapa orang?
6. Ada batas waktu atau acara yang aplikasi baru harus sudah dipakai?
7. **Grup Penulis:** anggota grup melihat semua tulisan sesama anggota, atau hanya yang dibagikan ke grup?
8. **Marketplace:** isinya apa (karya digital, buku, jasa seperti editor dan desain cover, atau lainnya)? Perlu persetujuan resmi sebagai tambahan di luar empat modul PRD.
9. **Play Store dan App Store:** harus ada sejak rilis pertama, atau boleh web dulu lalu menyusul ke store? Pilihan yang ditawarkan: (a) aplikasi native langsung, (b) web dulu lalu dibungkus jadi aplikasi (saran).

Pertanyaan yang ditahan sampai Fase 1: pembayaran (manual atau online), siapa pengelola proyek, hak cipta, format kelas, kebijakan Malaysia, usia, refund, dan referensi desain.

### Alasan versi web tetap wajib (bahan jawaban bila client memilih native)

- Link karya yang dibagikan akan dibuka orang yang belum punya aplikasinya. Tanpa web, mereka hanya disuruh install dulu, dan kebanyakan berhenti di situ.
- Pratinjau link yang rapi di WA, IG, dan Threads dibaca dari halaman web.
- Halaman karya, antologi, lomba, dan kelas bisa ditemukan lewat Google hanya bila ada versi web.
- Pengelola, juri, dan editor bekerja di laptop; PRD juga meminta dukungan desktop, tablet, dan HP.

### Hal yang perlu diketahui bila masuk store

Berdasarkan aturan Apple dan Google sejauh yang diketahui, perlu dicek ulang ke aturan terbaru sebelum diumumkan ke client.

- Pembayaran konten digital di dalam aplikasi iPhone umumnya lewat sistem Apple, dengan potongan 15–30%. Bisa berdampak ke Kelas Menulis; layanan penerbitan buku fisik biasanya tidak.
- Aplikasi dengan konten buatan pengguna (Community) wajib punya fitur lapor, blokir, dan moderasi.
- Pengguna harus bisa menghapus akun dari dalam aplikasi.
- Apple dapat menolak aplikasi yang hanya membungkus web tanpa fitur khas aplikasi, misalnya notifikasi.
- Biaya akun developer: Apple sekitar $99 per tahun, Google $25 sekali bayar.

## 5. Rencana tindakan

1. Kirim kesimpulan dan pertanyaan di atas ke client.
2. Perbarui PRD ke v0.2 setelah jawaban masuk.
3. **Fase 0:** tambal temuan F1 sampai F4 di aplikasi lama bila masih dipakai; siapkan repo baru (D4) dan proyek Supabase baru (D5). Framework (D2) sudah diputuskan: Next.js.
4. **Fase 1:** model domain (entitas, status submission, matriks izin termasuk Grup Penulis) dan sistem desain.
5. Lanjut sesuai roadmap: Fase 2 UI dengan data tiruan, Fase 3 backend fondasi (termasuk grup penulis), Fase 4 modul tersambung, Fase 5 pengerasan dan peluncuran.
6. Marketplace dan pengemasan ke Play Store/App Store dijadwalkan setelah MVP, mengikuti jawaban client.

### Rencana migrasi database ke VPS

Dilakukan saat aplikasi sudah penuh dipakai. Waktunya ditentukan oleh pemicu, bukan tanggal. Pemicu belum diberi angka dan ditetapkan bersama setelah ada data pemakaian (contoh: biaya Supabase, batas performa, kebutuhan lokasi data atau kontrol penuh).

**Disiapkan sejak MVP agar mudah pindah:**

1. Skema database dikelola lewat berkas migrasi berurutan di repo.
2. Semua akses data lewat satu lapisan di server (bukan langsung dari browser), sehingga mengganti sumber data tidak mengubah tampilan.
3. Supabase Auth dan Storage dipakai lewat lapisan tipis, supaya bisa diganti tanpa menulis ulang fitur.
4. Cadangan rutin dan latihan memulihkan data dilakukan sejak awal.

**Langkah pindah:**

1. Tetapkan pemicu.
2. Siapkan VPS: Postgres, cadangan otomatis, pemantauan, pengamanan server.
3. Uji coba: salin data ke VPS, jalankan aplikasi pada salinan, uji akses per peran.
4. Pindah: mode baca-saja singkat, salin data terakhir, ganti sambungan database.
5. Pantau dan siap mundur: Supabase tetap hidup beberapa minggu sebagai cadangan.

**Yang perlu diganti saat pindah:** login (Supabase Auth), penyimpanan file (Storage), dan aturan keamanan data (RLS) yang memakai identitas dari login Supabase. Database Postgres-nya sendiri relatif mudah dipindah.

**Dua jalur, dipilih saat pindah:** self-host Supabase di VPS (perubahan kode terkecil), atau Postgres biasa dengan login sendiri (lebih bebas, kerja lebih banyak).

**Perlu ditinjau lagi bila** ada ketentuan lokasi data pribadi di Indonesia atau Malaysia (risiko R9 di audit).

### Temuan teknis yang paling mendesak di aplikasi lama (jika masih dipakai)

- F1 (High, Potential): service worker memakai cache-first untuk panggilan Supabase (`public/sw.js:58-75`).
- F2 (High, Confirmed): error tulis Supabase tidak dicek, toast "Tersimpan otomatis" muncul walau gagal (`Workspace.tsx:101-116`, `150-173`, `349-447`).
- F3 (High, Confirmed): pola hapus lalu sisipkan tanpa transaksi (`Workspace.tsx:391-459`).
- F4 (High, Potential): error pemuatan awal tidak dicek, state kosong bisa menimpa data server (`Workspace.tsx:254-344`).

## 6. Pesan siap kirim ke client

Kesimpulan:

```
Mas, ini kesimpulan dari diskusi kita ya:

1. RanahMenulis punya 3 modul inti: Studio (Streak menyatu di dalamnya, karena streak dihitung dari aktivitas menulis), Projects (Antologi, Solo, Kelas Menulis, Lomba), dan Community. Marketplace menyusul setelah versi pertama.

2. Hak akses: ada peran Penulis, Organizer, Editor, Juri, dan Admin. Ditambah Grup Penulis, anggotanya bisa saling melihat tulisan, dengan admin grup sendiri.

3. Dari aplikasi Penulis+ yang sekarang, yang dibawa ke aplikasi baru terutama Editor Menulis dan perpustakaan prompt. Sisanya menunggu keputusan Mas.

4. Tidak ada fitur AI di dalam aplikasi. Penulis tetap bisa menyalin prompt dari aplikasi untuk dipakai di ChatGPT atau Claude.

5. Teknologi: Next.js dalam satu proyek (tampilan dan server jadi satu) dengan database Supabase. Kalau nanti sudah penuh dipakai, database dipindah ke server sendiri (VPS), dan rencana pindahnya sudah disiapkan dari awal.

6. Aplikasi baru dibuat dari nol, desain dan database baru. Penulis+ yang sekarang tetap dibiarkan jalan sampai yang baru siap.

7. Urutan kerjanya: desain dulu, disetujui Mas, baru backend dibangun.

Soal waktu, pengerjaan dibantu AI jadi lebih cepat. Angka pastinya saya kabari setelah tahap desain dan cakupan awal disepakati.

Boleh dikoreksi kalau ada yang kurang pas ya Mas. Setelah itu saya kirim beberapa pertanyaan singkat untuk menentukan detailnya.
```

Pertanyaan:

```
Yang masih perlu Mas putuskan:

1. Mana lagi dari Workspace yang sekarang yang mau dibawa? Balas ✅ atau ❌:
   Word Counter, Writing Session, Blueprint 10 Hari, Workbook Harian, Template Outline dan Naskah, Ebook Panduan, Story/Character/Plot/Scene Builder, Conflict Generator, Emotion Mapper, Synopsis Builder, Writing Checklist

2. Editor Menulis:
   a. Tetap sederhana seperti sekarang
   b. Ditambah format dasar (tebal, miring, judul, kutipan, daftar)

3. Community di awal:
   a. Tulisan pendek dulu (seperti Threads, maksimal sekitar 500 kata)
   b. Pendek dan panjang (cerpen, esai) sekaligus

4. Grup Penulis: anggota melihat semua tulisan sesama anggota, atau hanya yang dibagikan ke grup?

5. Marketplace: isinya apa? Karya digital, buku, jasa (editor, desain cover), atau lainnya? Mulai setelah versi pertama.

6. "Tanpa AI" itu termasuk fitur kecil seperti cek ejaan atau saran kata otomatis juga?

7. Penulis+ yang sekarang masih dipakai penulis antologi? Kira-kira berapa orang?

8. Ada batas waktu atau acara yang aplikasi barunya harus sudah dipakai?

9. Play Store dan App Store: harus langsung ada sejak rilis pertama, atau boleh web dulu lalu menyusul ke store?
```

## 7. Rujukan

- PRD RanahMenulis v0.2 (sumber yang dirawat): `PRD RanahMenulis v0.2.md` di folder proyek
- PRD RanahMenulis v0.1 (arsip, kini ikut diperbarui jadi v0.2 di claude.ai): https://claude.ai/artifact/7peCWVDK2nhM2iTQGdu4cq
- Lembar Keputusan Novlr (jawaban di bagian 8): https://claude.ai/artifact/GzmNiosgKgkyVUxkRRttap
- Audit dan Roadmap RanahMenulis: https://claude.ai/artifact/9XQYbgvLmodhruWvRS3XJp
- Presentasi ke client: `docs/arsip/RanahMenulis - Kondisi dan Rencana.pptx` (17 slide, sudah memuat keputusan di atas)
- Repo yang diaudit: `ranahmenulis/` di workspace (commit `ce2be12`, tidak diubah selama audit).

## 8. Jawaban Lembar Keputusan Novlr (17 November 2026)

Dari: Wafiy. Lembar: https://claude.ai/artifact/GzmNiosgKgkyVUxkRRttap. Kode butir (h, s, p, c, m, a) mengikuti lembar itu. Ini keputusan client: butir Novlr yang berstatus `[usulan]` di dokumen lain dan dijawab "Setuju, diambil" di sini kini disetujui. Keputusan yang mengubah PRD (mis. target per dokumen, pembatalan proyek gratis, batas dokumen gratis, Event umum, grup buatan penulis) belum dimasukkan ke PRD; perlu pembaruan PRD dan `prd/CHANGELOG.md`.

### Setuju, diambil

| Butir | Keputusan |
| --- | --- |
| h1, h3, h4, h5 | Ringkasan mingguan di Beranda; kartu panduan awal yang bisa ditutup; kartu proyek dan kelas yang sedang dibuka; tiga angka kata (minggu ini, bulan ini, tahun ini) |
| s1, s4, s5, s6, s7 | Dialog target dengan pilihan cepat; riwayat streak sebelumnya; timer sprint di editor; ekspor naskah; riwayat versi tulisan |
| s9, s10, s11, s12, s13 | Pencarian cepat dan pencarian di daftar dokumen; pengaturan menulis di akun; daftar pintasan keyboard; statistik tambahan; arsip dan duplikat dokumen |
| s20, s25 | Gambar kutipan untuk dibagikan; angka kata yang bisa disematkan di editor |
| p3, p4, p5 | Bagian "Kelas yang sedang berjalan" dengan tombol Lanjutkan; salin latihan menulis ke Studio; testimoni peserta di halaman kelas |
| c4, c5, c6 | Berbagi progres ke grup sebagai pilihan terpisah; peringatan privasi di grup; kartu progres yang bisa dibagikan |
| a1, a2 | Pengaturan notifikasi; email progres menulis mingguan |

### Diambil dengan syarat atau bentuk tertentu

- **s3** Target per dokumen: target kata dan tenggat per dokumen, boleh lebih dari satu.
- **s8** Riwayat versi disimpan **3 hari**, seperti paket Free Novlr.
- **s14** Tambah jenis dokumen dan tag (status tidak disebut).
- **s15** Impor `.docx` saja, setelah MVP.
- **s24** Notifikasi penyemangat saat menulis: ya, sederhana.
- **p2** Pendaftaran proyek hanya bisa dibatalkan untuk proyek **gratis** (BR-PRJ-11 / Q-30 untuk yang berbayar tetap terbuka).
- **c1** Event dibangun sebagai fitur umum; tantangan pertama menjadi contoh.
- **c2** Penulis boleh membuat grup sendiri.
- **c3** Timer sprint pribadi dulu; sesi bersama menjadi bagian Event.
- **c7** Daftar peserta event: hanya jumlah peserta; nama hanya terlihat oleh anggota grup yang sama.
- **c8** Tampilan acara cukup daftar kartu, tanpa kalender.
- **c9** Satu tautan komunitas luar resmi (Discord atau WhatsApp).
- **a4** Ada batas dokumen untuk akun gratis (angkanya belum ditentukan).

### Tidak diambil atau ditunda

- **h2** Kartu Beranda yang bisa diatur: belum, Beranda tetap satu susunan.
- **h6** Konten editorial di Beranda: tidak.
- **s2** Target mingguan: harian saja di MVP.
- **s16** Catatan riset dan profil tokoh: Fase 2, bersama manuskrip multi-bab.
- **s17** Struktur buku (bagian dan papan alur): Fase 2 sesuai PRD, papan alur ikut di sana.
- **s18** Kolaborasi naskah dan komentar di dalam teks: tidak di MVP; umpan balik lewat Projects (editor, mentor) dan komentar Community.
- **s19** Tautan baca publik untuk naskah: tidak; berbagi lewat Bagikan ke Community (cuplikan maks 500 kata).
- **s21** Pilihan font dan jarak baris per dokumen: tetap satu gaya tulis. **Digantikan 22 November 2026** oleh permintaan client di bagian "Format dokumen Studio" (paling bawah): font, ukuran, jarak baris, dan margin kini bisa diatur per dokumen.
- **s22** Kamus diksi terhubung ke kata terpilih: tetap daftar statis di panel bantuan.
- **s23** Mode ramah disleksia: tunda.
- **p1** Kursus mandiri (rekaman): tidak; kelas tetap hidup dengan jadwal dan mentor.
- **p6** Sertifikat kelas: tetap Fase 2.
- **m1** Marketplace: tetap Fase 3, acuan dari produk lain dicari nanti.
- **m2** Penawaran dan diskon mitra: tidak perlu.
- **a3** Tema tambahan: tidak, cukup terang dan gelap.

### Perlu dibahas dulu (belum diputuskan)

- **s26** Pemeriksa tata bahasa
- **s27** Cadangan otomatis ke Google Drive dan Dropbox
- **p7** Pemutar materi mengambang
- **p8** Situs penulis dengan domain sendiri
- **a5** Kartu paket dan data contoh buram di tiap halaman
- **a6** Undang teman dengan hadiah
- **a7** Chat dukungan dan alat diagnostik

Catatan Wafiy: "Kita bahas yang perlu dibahas."

### Pesan tambahan dari Wafiy (WhatsApp, 17 November 2026)

- **Penamaan ulang "Roast My Writing":** namanya akan diganti. Jangan diganti sekarang; client ingin menunggu sampai pekerjaan selesai supaya semua revisi dikerjakan sekaligus. Nama penggantinya belum diberikan.
- **Community tanpa chat realtime:** jangan membangun chat realtime di bagian Community. Dibuat seperti Novlr; percakapan diarahkan ke platform lain lewat satu tautan komunitas resmi (selaras dengan c9). Chat/DM tetap di luar cakupan.

### Pengingat scope MVP dari founder (17 November 2026)

User mengirim ulang daftar scope MVP founder (tiga modul inti dan delapan supporting platform). Teks lengkapnya dan tiga selisih terhadap PRD (konfigurasi platform, notifikasi pengelola, administrasi pembayaran) ada di `docs/produk/MVP Scope RanahMenulis.md` bagian 7. PRD belum diubah.


### Unggahan gambar dan berkas (keputusan user, 20 November 2026)

- **Gambar di postingan Community** tidak ada di PRD (COM-03 menyebut "foto" penulis, bukan lampiran) dan tidak masuk daftar MVP Community. Dibangun atas persetujuan user: satu gambar per postingan, teks alternatif wajib, diperkecil dan diubah ke WebP di perangkat. **Perlu konfirmasi client.**
- **Sampul dokumen Studio, banner proyek, dan logo grup**: tidak dibangun (tidak ada di PRD atau Fase 2, PLT-09).
- **Unggah naskah Solo (DOCX/PDF)** mengikuti Q-13 dan **pratinjau sampul/isi buku dari tim** mengikuti SOL-02 (keduanya MVP). Batas ukuran berkas **10 MB bersifat sementara**: client belum memberi angka (konstanta `FILE_MAX_BYTES` di `src/lib/files/limits.ts`).
- Berkas disimpan di perangkat (IndexedDB `ranah-files`). Saat backend ada: Supabase Storage dengan RLS (naskah hanya penulis dan tim yang ditugaskan; pratinjau hanya penulis buku itu), pemindaian berkas, dan batas ukuran dari client.

### Studio tidak membagikan ke Community (Wafiy, WhatsApp, 23 November 2026)

- Client: "Nanti bagian studio khususin untuk disimpan aja ke folder, jadi ga perlu disinkronin ke postingan di komuniti. Karena di komuniti udah ada fitur tulis postingan." (dengan tangkapan layar dialog Bagikan dan tab "Dari dokumen Studio").
- Keputusan user: **hanya tombol Bagikan di Editor yang dicabut** (beserta dialognya). Tab "Dari dokumen Studio" di Tulis postingan, penanda "Dibagikan" di daftar dokumen, dan postingan lama yang dibuat dari dokumen tetap ada.

### Masukan client setelah uji (Wafiy, WhatsApp, 22 November 2026)

Dicatat apa adanya dari pesan dan dua tangkapan layar yang diteruskan user. **Belum ada yang dikerjakan.** Perubahan di bawah ini belum dipecah menjadi rencana; tiap butir yang mengubah perilaku atau menyentuh lebih dari 5 berkas perlu rencana dan persetujuan dulu (CLAUDE.md aturan 2 dan 3).

**Dari tangkapan layar (ditandai penting oleh client)**

- **Beranda, blok "Bersama penulis lain"** (tautan Event, Grup Penulis, Tulis postingan; tangkapan juga memuat kartu "Undangan grup"): *"Yang wajib diganti bagian ini bang, grup menulis, usahain ada di komunitas, kalo ditaro dibagian sini. Nanti dia bakal jadi fitur yg tersembunyi."* Maksud yang ditangkap: Grup Penulis ditempatkan di Community, bukan di Beranda, dan nanti menjadi fitur tersembunyi. Belum jelas: apakah Event dan kartu Undangan grup ikut pindah, dan apakah "tersembunyi" berarti dimatikan lewat pengaturan atau hanya dikeluarkan dari MVP.
- **Community, chip kategori** ("Trending Today", "New Writers", "Editor's Picks", dan seterusnya): *"bagian 'trending today..' dan seterusnya nanti bakal diganti pakai fitur yg 3 (roasting, writter battle dll) di fase ke 2 ya bang."* Jadi chip ini diganti fitur ketiga (Roast My Writing, writer battle, dan sejenisnya) di Fase 2. Untuk sekarang belum ada perintah mengubah; hanya pemberitahuan arah.

**Pertanyaan client untuk kita jawab**

- **A1.** Bagian Ranah Studio ("Ruang Menulismu yang Fokus dan Nyaman") di landing: bisakah dibuat demo langsung supaya calon pengguna bisa merasakan pengalaman menulis sebelum mendaftar?
- **A2.** Apakah akan ada login dengan Google?
- **A3.** Email verifikasi memakai penyedia apa? Client menilai email standar Supabase sangat terbatas kuotanya. (Terkait tahap backend: SMTP khusus.)

**Revisi dan perbaikan**

- **Multi bahasa**: masih banyak teks yang tidak ikut berganti ke bahasa yang dipilih. (Sudah diketahui: Studio, Community, Beranda, galat daftar tunggu, dan teks contoh fixture masih Indonesia, lihat CLAUDE.md bagian i18n.)
- **Bilah bawah ponsel**: hapus tab Profil, karena profil sudah ada di kanan atas (ikon avatar) dan jadi dobel. Berdampak pada keputusan lima tab di bilah bawah (Beranda, Jelajahi, Studio, Projects, Profil) dan pada tautan "Tersimpan" yang kini dibuka dari profil sendiri di ponsel.
- **Tahanan kuota pembayaran**: *"kuotamu ditahan 24 jam, 2 jam aja bang"*. `HOLD_MS` (`projects/payment-model.ts`) 24 jam menjadi 2 jam. Menjawab Q-20 dengan angka dari client; teks "24 jam" di layar, notifikasi, dan panduan uji ikut diperiksa.

**Revisi fitur Studio** (teks client, disalin utuh)

> 1. Folder dan dokumen dipisah. Penulis bisa membuat folder untuk mengelompokkan dokumen, serta membuat dokumen baru secara terpisah. Dokumen lama maupun baru bisa dimasukkan ke dalam folder.
> 2. Folder sebagai tempat menyimpan naskah buku. Setiap folder bisa diberi cover dan judul buku. Di dalamnya, penulis bisa membuat beberapa dokumen untuk menyusun naskah per bab atau subbab.
>
> Jadi, folder berfungsi sebagai tempat menyimpan dan mengorganisasi naskah buku, sedangkan dokumen digunakan untuk menulis isi naskah.

Penjelasan tambahan dari user: sistemnya seperti folder di Google Drive; dari folder nanti bisa memasukkan Google Docs, spreadsheet, dan seterusnya.

Pengamatan terhadap kode saat ini (belum diputuskan): Studio sudah punya folder satu tingkat dan memindahkan dokumen ke folder, tetapi folder hanya punya nama; **tidak ada cover dan judul buku**. Keputusan 20 November 2026 di atas ("sampul dokumen Studio tidak dibangun") perlu ditinjau ulang karena sekarang yang diminta adalah cover untuk **folder**, bukan dokumen. Hal yang perlu ditanyakan sebelum rencana:

1. Apakah "folder dan dokumen dipisah" hanya berarti membuat folder dan dokumen terpisah dengan aksi "pindahkan ke folder" (yang sebagian sudah ada), atau tampilan Dokumen dipecah jadi dua bagian/tab (Folder dan Dokumen)?
2. Apakah semua folder otomatis jadi "buku" (punya cover dan judul), atau ada jenis folder biasa dan folder buku? Apakah judul buku berbeda dari nama folder?
3. Cover: unggah gambar (pakai jalur unggahan yang ada), atau cover tipografis yang dibuat otomatis seperti sampul Projects?
4. Urutan bab: perlu urutan manual (seret atau naik-turun) dan penomoran bab, atau tetap urut abjad/terakhir diubah?
5. Folder bersarang (subfolder): perlu atau cukup satu tingkat? Client menyebut "per bab atau subbab".
6. Apakah ada ekspor atau hitung kata per folder (naskah utuh)? Dan hubungannya dengan Projects: kirim satu naskah buku (gabungan bab) ke Antologi atau Solo?
7. "Memasukkan Google Docs, spreadsheet, dll": apakah artinya folder bisa memuat berkas jenis lain (unggah atau tautan), atau hanya perumpamaan dengan Google Drive? Spreadsheet tidak ada di PRD dan di luar editor teks Studio; jangan dibangun sebelum client memastikan.

**Keputusan tim dan jawaban client (22 November 2026, menjawab pertanyaan di atas)**

Keputusan tim (user): butir tab Profil, tahanan 2 jam, Grup Penulis dan Event ke Community, chip Community disembunyikan dulu, Indonesia dan Inggris dilengkapi di semua halaman, Login Google masuk MVP, email verifikasi memakai email bawaan Supabase sampai domain dibeli lalu Resend. Demo Studio: editor ringkas di landing tanpa akun (usulan tim, belum dijawab client).

- **Unggah jpg, png, pdf, dll (koreksi, 22 November 2026, siang):** tim sempat salah menangkap dan menjawab seolah-olah ini soal folder penulis di Studio. Client meluruskan: *"Nggak bang, maksudnya nanti di folder lain. Karena gini, admin kan nanti misal mau upload poster yang berupa gambar jd butuh itu."* Jadi kebutuhannya adalah **admin mengunggah gambar** (contoh: poster) di tempat penyimpanan terpisah dari Studio. Lalu: *"Kalopun bs gapapa nanti aja fase 2 its ok."* Keputusan awal tim: ditunda ke Fase 2. **Diubah oleh user pada hari yang sama: poster proyek masuk MVP sebagai unggahan opsional**, dengan sampul otomatis dari judul sebagai cadangan bila belum diunggah (menggantikan catatan 20 November bahwa banner proyek belum dibangun; logo grup tetap belum). Lingkup: poster proyek saja (event tidak), dipotong ke 4:5, teks alternatif wajib, diunggah Organizer atau Administrator. Folder Studio tetap hanya memuat dokumen teks (keputusan tim, bukan permintaan client): cover buku adalah satu-satunya gambar. Belum ditanyakan: poster dipakai di mana (proyek, event, landing). Unggah gambar dan PDF oleh tim yang sudah ada (pratinjau Solo di tab Tahap Organizer) tidak berubah.
- **Kirim buku utuh: ya** (jawaban client: "penulis 1 buku full bab dan sub bab"). Penulis perlu mengirim satu buku berisi seluruh bab dan subbab. Belum jelas: apakah bab dan subbab berarti dua tingkat folder (buku → bab → subbab), atau dokumen = bab dengan subbab sebagai judul di dalam dokumen. Dan proyek mana yang menerima buku utuh (Solo hampir pasti; Antologi dibatasi per karya).
- **Bab dan subbab: satu tingkat (keputusan user, 22 November 2026, setelah ditanya):** dokumen = bab, subbab = judul di dalam dokumen. Dua tingkat folder bisa menyusul bila client memintanya. Client belum menjawab pertanyaan ini.

**Format dokumen Studio** (pesan client, 22 November 2026, diteruskan user lewat tangkapan layar)

> - Font isi: Times New Roman, 12 pt.
> - Font judul: Times New Roman, 20 pt, Bold.
> - Ukuran kertas: A5 (148 × 210 mm).
> - Margin: 20 mm sebagai pengaturan awal.
> - Line spacing: 1,5 untuk mode penulisan; bisa disesuaikan.
> - Mode tampilan: Writing Mode dan Page Preview.
> - Toolbar: Tetap minimalis, tetapi menyediakan pengaturan font, ukuran, heading, alignment, dan list.

Keputusan user (22 November 2026, menjawab pertanyaan tim): (1) permintaan ini **menggantikan** keputusan s21 (satu gaya tulis); (2) pengaturan **per dokumen**, bukan per pilihan teks; (3) Page Preview berupa tampilan baca-saja yang dipecah per halaman A5, Writing Mode tetap mengalir; (4) berlaku untuk semua dokumen, termasuk yang lama, dan menggantikan pilihan ukuran teks Kecil/Standar/Besar di Pengaturan, sedangkan mode mesin tik dan kutip melengkung tetap. Diputuskan tim: daftar font Times New Roman (bawaan), Inter, dan Merriweather; heading Judul bagian dan Subjudul; ukuran 10, 11, 12, 13, 14, 16 pt; jarak baris 1, 1,15, 1,5, 2; margin 10 sampai 40 mm per 5 mm. Times New Roman dilengkapi font Tinos (metrik identik) untuk perangkat yang tidak punya Times New Roman. Pratinjau halaman adalah **perkiraan**; PDF tidak menanamkan font (Inter dicetak sebagai Helvetica, Merriweather sebagai Times).

**Palet warna slate dan redesign Studio** (client Wafiy, 23 November 2026, lewat WhatsApp: gambar "Brand Color Palette" dan "Redesign Halaman Studio" versi terang dan gelap, dengan pesan *"Nanti mungkin untuk UI/UX nya bisa di sesuaikan dengan referensi diatas bang."*)

- Palet: Background `#0D0F13`, Surface `#171B22`, Dark Slate `#242C36`, Slate Blue `#53657A`, Muted Slate `#AAB4C1`, Text `#F3F6F9`. Keterangan client: "tenang, profesional, modern, dan nyaman untuk aktivitas menulis jangka panjang."
- Keputusan user (23 November 2026): monokrom **diganti** palet ini (menggantikan "Hitam putih juga go"), karena tampilan sekarang kurang nyaman. Tahap awal: Studio (Dokumen, Streak, Statistik) disesuaikan dengan mockup; token warna dan radius berlaku untuk seluruh aplikasi; kartu membulat. Landing tetap monokrom.
- Jawaban user atas bagian mockup yang bertentangan: (1) target mingguan dan bulanan tidak ditambahkan, tampilan saja (target tetap harian); (2) tempo per menit dan rentang waktu menulis diganti metrik yang sudah ada; (3) ikon api dan ilustrasi dibuat SVG; (4) Profil tetap di luar bilah bawah; (5) ikon sliders di bilah atas adalah menu tampilan (tema dan bahasa) yang sudah ada; (6) semua layar memakai warna baru dan membulat.
- Diturunkan tim: nilai mode terang (latar `#F5F7FA`, aksen `#3D5F82` agar teks aksen lolos kontras di atas putih), dua token khusus ilustrasi (bulan dan api). Rinci di DESIGN.md 4.1 dan 4.4.
- **Landing ikut palet slate (keputusan user, 24 November 2026, tahap H)**, menggantikan "Landing tetap monokrom" di butir atas. Alasan user: landing terlalu banyak teks dan Studio tampil tiga kali (hero, Ekosistem, bagian Studio), sedangkan acuan Novlr lebih bersih. Susunan baru dan teks yang dibuang dicatat di `docs/produk/Copy Landing RanahMenulis.md` bagian 6. **Belum ditunjukkan ke client**; jangan di-push sebelum client melihat hasilnya (keputusan user).

**Masukan Wafiy untuk landing: isi dan teks (24 November 2026, dicatat lengkap, digarap di sesi berikutnya)**

Konteks: Wafiy menulis daftar ini saat landing masih hitam putih (sebelum tahap H). Setelah melihat tampilan baru ia menjawab lewat WhatsApp: *"Iya udah bang. Untuk warna dah pas. Tinggal isinya aja. Nanti kalo bisa di sesuaikan foto2nya sama isi app nya sendiri."* Jadi warna dan gaya **disetujui**, sisanya isi. Penomoran aslinya melompat dari 6 ke 8: **poin 7 memang tidak ada** (user menyalin apa adanya). Teks client menggantikan teks lama. Status tiap poin pada landing sekarang dan rencana pengerjaan:

1. **Eyebrow:** ganti "Digital Writing Ecosystem" dengan "Writer Development Platform". Masih relevan: pil hero dan deskripsi footer masih memakai frasa lama; judul tab dan metadata disamakan.
2. **Judul hero:** "Dari Penulis Pemula, Menjadi Penulis yang Berkarya." Masih relevan. Dipecah tiga baris mengikuti struktur sekarang: "Dari Penulis Pemula," / "Menjadi Penulis" / "yang Berkarya." (baris tengah tetap serif miring).
3. **Subheadline:** "Kembangkan kemampuan menulismu, bangun kebiasaan berkarya, temukan komunitas, dan wujudkan tulisanmu menjadi karya nyata bersama RanahMenulis." Masih relevan; lead hero menjadi sekitar empat baris.
4. **CTA:** (a) "Mulai Perjalanan Menulis", (b) "Jelajahi RanahMenulis". Masih relevan sebagai label. **Keputusan user (24 November 2026): tombol utama tetap menuju daftar tunggu** karena aplikasi belum dibuka; label persis seperti permintaan client. Label tombol di bilah atas dan kartu penutup diseragamkan.
5. **Header dan navigasi mobile:** terlalu rapat; logo tetap, hamburger untuk navigasi sekunder, satu CTA utama "Mulai Menulis", hindari banyak menu kecil berderet, area sentuh nyaman. Sebagian sudah selesai oleh redesign (hamburger di bawah md, satu CTA). Sisa: label "Mulai Menulis", ikon tema dan bahasa dipindah ke dalam hamburger di ponsel, area sentuh minimal 44 px diukur di 375 sampai 390 px.
6. **Ekosistem:** tiap fitur memakai pola sama (nama, manfaat utama, satu contoh aktivitas, tautan "pelajari lebih lanjut"), bukan hanya nama dan deskripsi panjang. Contoh client: "Ranah Studio, Tempat menulis, mengedit, dan menyimpan karya dalam ruang kerja yang nyaman. CTA: Jelajahi Studio". Masih relevan: empat kartu sekarang berukuran berbeda, hanya memuat nama dan pratinjau, dan Studio tidak ada di sini (dipindah ke panggung hero). Rencana: kartu diseragamkan (satu ukuran, tanpa kartu gelap atau putus-putus) dengan satu kalimat manfaat pendek, pratinjau sebagai contoh aktivitas, dan satu tautan; kartu Studio kembali sebagai kartu pertama. **Tujuan tautan: ditentukan user, lihat butir "Demo Studio" di bawah.**
8. **Pengalaman menulis (mockup editor di mobile terlalu kecil):** perbesar, satu aktivitas utama (menulis naskah), buang detail panel yang tidak relevan, satu caption manfaat, tampilkan satu bagian editor yang besar dan jelas. Hampir usang: bagiannya sudah dilebur ke panggung hero dan di 390 px tampil satu paragraf tanpa panel lain dan terbaca. Sisa: satu caption manfaat di bawah mockup.
9. **Peluang penerbitan:** visual buku lebih besar, peluang konkret (antologi, kelas, program penerbitan), bullet manfaat, CTA spesifik "Lihat Peluang Menerbitkan Karya". Sebagian sudah (empat jalur Antologi, Solo Book, Kelas Menulis, Lomba Menulis). Sisa: label CTA, sampul lebih besar di ponsel, satu baris manfaat per jalur (bukan paragraf, supaya tetap ringkas).

**Demo Studio dan tautan "Jelajahi Studio" (keputusan user, 24 November 2026):** tautan "Jelajahi Studio" dan sejenisnya sebaiknya mengarah ke **demo Studio langsung di landing**, yaitu butir yang dulu ditanyakan sebagai A1 dan belum sempat dikerjakan (Backlog butir 6: editor ringkas tanpa akun, tidak tersimpan, dengan ajakan daftar; menggantikan editor diam di panggung hero). User meminta ini dicatat dulu dan **dikerjakan di sesi berikutnya bersama butir isi di atas**. Sampai demo ada, tautan sementara menggulir ke panggung Studio di hero.

**Isi landing persis isi aplikasi (keputusan user, 24 November 2026):** semua pratinjau di landing (panggung Studio, Streak, Project, Community) dibuat ulang **dari komponen asli aplikasi** dengan data contoh, bukan gambar tiruan buatan tangan; nama fitur mengikuti label di aplikasi. Tetap komponen, bukan tangkapan layar statis. Foto landing diganti bagian dari aplikasi (komponen atau ilustrasi aplikasi), sehingga aturan "landing tanpa ilustrasi aplikasi" tidak berlaku lagi. **Marketplace tetap kartu "Menyusul"** (Wafiy tidak meminta dihapus; tanpa pratinjau yang berpura-pura ada).

**Status pengerjaan (24 November 2026, commit lokal `318cf2a` sampai `732c209`, belum di-push):** poin 1 sampai 6, 8, dan 9 dikerjakan. Poin 5: tombol bilah atas 44 px dan butir menu 48 px, diukur di 375 dan 390 px. Poin 6: lima modul seragam dengan pratinjau komponen aplikasi asli. Poin 8: panggung kini Editor Studio asli dan satu caption. Poin 9: sampul katalog Projects 2×2 dan satu baris per jalur. Foto domain publik diganti komponen dan ilustrasi aplikasi. Nama enam fitur Studio kini label aplikasi (Template diganti Timer sprint), perlu dikabarkan ke Wafiy. Terjemahan Inggris menunggu tinjauan user. Belum: demo Studio (tautan "Jelajahi Studio" sementara menggulir ke panggung).

**Foto landing (pesan Wafiy yang sama):** "kalo bisa" foto disesuaikan dengan isi aplikasi sendiri. Ini membalik aturan kita "landing tidak memakai ilustrasi aplikasi (gambar tidak dobel)". Belum dikerjakan; diputuskan nanti setelah isi selesai: gravir (hero), ruang percetakan (Penerbitan), dan lukisan Baade (penutup) kandidat diganti tangkapan atau ilustrasi aplikasi.

**Masukan Wafiy 23 November 2026 setelah melihat tampilan (dicatat 24 November 2026)**

1. Pencarian di samping logo (desktop) dihapus; yang dihapus hanya pil yang nonaktif, pencarian Studio tetap. **Selesai.**
2. "Writing Group" menjadi **"Writing Circle" = "Lingkar Menulis"** (Admin Grup menjadi Admin Lingkar). Hanya teks yang terlihat; alamat `/grup` tetap (keputusan user). **Selesai.** Alasan Wafiy: nama diganti supaya tidak dianggap meniru Novlr.
3. **Leaderboard di Writing Circle**, per circle dan per penulis di dalam circle. Dua jenis circle: *Permanent Circle* (tanpa batas waktu) dan *45-Day Challenge* (tanggal mulai dan selesai, hasil akhir diarsipkan). Akses Public (langsung gabung) dan Private (kode, atau link undangan dengan permintaan bergabung yang diterima atau ditolak pemilik). Halaman circle memuat info, jumlah anggota, total kata, dan leaderboard (peringkat, nama, jumlah kata). Jalan keluar yang diusulkan: leaderboard **opt-in** per anggota (sejalan dengan Q-38). **Belum dikerjakan; perlu rencana dan persetujuan.** Peringkat antar pengguna sungguhan menunggu backend.
4. Mode fokus "belum berfungsi baik": gejala belum diketahui; ditunda atas arahan user.
5. Ikon Community diganti ikon orang (bukan kompas). **Selesai.**
6. Judul dokumen di bilah Editor (samping "Pribadi", desktop) harus bisa diganti. **Selesai.**
7. **Bantuan/laporan masalah** untuk pengaduan bug. Rencana disetujui (form di menu avatar dan menu Editor, antrean "Laporan masalah" di Kelola Admin, lokal dulu, konteks otomatis bisa dimatikan, tanpa lampiran dan tanpa chat dukungan). **Dalam pengerjaan.**

**Percakapan WhatsApp 29 November 2026 (Wafiy), dicatat lengkap**

Konteks: tim mengirim tautan panduan uji dan akun uji (kata sandi tidak dicatat di sini; akun seed dibuat ulang tiap skrip seed dijalankan). Kabar dari tim: backend sekitar 80%, detail dan pengujian dibagikan malam itu. Wafiy menyatakan **domain sudah dibeli** (tim meminta tempat beli dan akunnya; ini membuka Resend untuk email, lihat `catatan-development-be.md` butir email).

Laporan uji Wafiy sore itu (16.20 sampai 16.55): (a) **tombol Tambah bab belum berfungsi**; (b) **catatan tidak tersimpan**; (c) satu bug lain dengan tangkapan layar (label menu tidak terlihat di iPhone; belum bisa direproduksi tim); (d) **bagian jenis, genre, dan "siapa yang membaca" di Tulis postingan dihapus saja**. Tim kemudian mengirim pertanyaan konfirmasi (apakah pilihan "khusus lingkar" ikut dihapus, bentuk tombol tulis, cakupan halaman, nasib tulisan lama). Wafiy sempat menulis satu pesan lalu menghapusnya (19.13, isinya tidak diketahui), kemudian membalas ulang pukul 19.15 dengan versi yang ia rapikan:

1. **Lokasi tulisan:** semua tulisan hanya ditampilkan di Community (kartu "Tulisan" di halaman Lingkar Menulis dihapus).
2. **Tampilan:** dibuat seperti di Project, yaitu tombol bulat melayang di kanan bawah. Jawaban atas "semua halaman Community atau hanya tab Tulisan": **semua halaman Community**.
3. **Format konten:** sederhana, hanya tulisan dan gambar (judul, teks, gambar opsional).
4. **Privasi dan penamaan:** tidak ada opsi private di Tulis postingan; opsi private hanya di dokumen baru. Nama tombol/menu "Catatan Baru" diganti **"Dokumen Baru"**.
5. **Hapus fitur** bagian jenis dan genre. Jawaban atas tulisan lama yang sudah punya jenis dan genre: **dihapus**, bukan dibiarkan tersimpan.
6. **Hubungkan ke Writing Circle, WAJIB.** Alasan: leaderboard hanya berfungsi bila ada tulisan yang jumlah katanya terhitung. Dua cara yang ia tawarkan: (a) seperti fitur Project di bagian Writing Circle, atau (b) tambahkan pilihan di "Dokumen Baru": **"Hubungkan ke Writing Circle"** atau **"Untuk Pribadi"**. Kalau fitur ini tidak ada, leaderboard tidak akan berfungsi.
7. **Bug: tidak bisa buat bab baru.** Menekan tombol tambah mengembalikan ke tulisan yang pertama dibuat; sistem tidak membuat dokumen/catatan/bab baru, jadi penulis hanya bisa punya satu bab.
8. **Bug: edit malah menimpa catatan lama.** Sistem tidak membuat dokumen baru, melainkan merevisi catatan lama. (Butir 7 dan 8 adalah gejala yang sama; diperbaiki di commit `bb7123c`, penyebab: rute Studio sebelumnya disimpan tersembunyi oleh Next dan memakai ulang id dokumen lama.)
9. **Perangkat:** bug terjadi saat dibuka di Chrome.

Keputusan user (29 November 2026): kerjakan butir 1 sampai 5 yang jelas dulu, ikuti rekomendasi tim. Butir 6 **belum dikerjakan**: perlu rencana dan persetujuan. Opsi (b) memberi arah jelas: tiap dokumen punya pilihan "Hubungkan ke Writing Circle" atau "Untuk Pribadi", dan tampaknya hanya dokumen yang dihubungkan yang dihitung leaderboard (sekarang leaderboard menghitung semua kata Studio setelah opt-in; konfirmasi ke Wafiy sebelum mengubah). Pertanyaan terbuka: satu dokumen untuk satu atau beberapa circle, bab buku ikut dihubungkan atau hanya bukunya, apa yang terjadi bila dokumen dilepas.

Status pengerjaan (commit lokal sesi 29 November 2026): butir 1, 2, 3, 4, 5 selesai di kode dan diuji di Chrome. Rincian di `catatan-development-fe.md` (Log sesi 29 November, Tulis postingan disederhanakan). Bug butir 7 dan 8 (tambah bab kembali ke dokumen pertama, edit menimpa catatan lama) diperbaiki di `bb7123c` dan diuji di Chrome sebelum commit. Label menu iPhone belum terbukti.

**Pesan malam 29 November 2026 (19.51 sampai 20.18, soal landing; pengirim: anggota tim di nomor +62 898-1543-434, dan balasan user)**

- Pertanyaan: data form di landing **dikirim ke mana** (user menjawab: itu form daftar tunggu di landing).
- Tombol **"Mulai Menulis"** (bilah atas) dan **"Mulai Perjalanan Menulis"** (hero) **tidak berfungsi / tidak menggulir otomatis** di perangkat penguji. Belum direproduksi tim; kandidat penyebab: tombol menuju `#daftar` dan `scroll-behavior`/animasi masuk, atau perangkat tertentu. Perlu diselidiki.
- Saran: tombol **Masuk** di sebelah "Mulai Menulis" (kanan atas) **diperjelas**. Dijawab "Siap, noted".
- Pertanyaan user ke tim: karena kini sudah ada login, apakah section **daftar tunggu** di landing tetap ada atau diganti? Tim menjawab sedang mau rapat bersama Wafiy dan akan memberi kabar. **Menunggu keputusan; jangan menghapus atau mengganti section itu sebelum ada jawaban.**

Status (29 November 2026, malam; hanya dicatat atas arahan user, kode **belum diubah**): tiga butir di atas (tombol tidak menggulir, tombol Masuk kurang jelas, nasib section daftar tunggu) belum dikerjakan. Hasil baca kode: tiga tombol menuju `#daftar` (hero `#hero-cta` dan "Mulai Menulis" di bilah atas lewat `ButtonLink` = `next/link`, serta tautan di `publishing.tsx`) dan targetnya `<Section id="daftar">` di `waitlist.tsx`; tautan "Masuk" di bilah atas hanya teks abu-abu kecil (`lp-link`, tersembunyi di bawah md, jadi di ponsel hanya ada di hamburger). Penyebab tombol tidak menggulir **belum diketahui** (belum direproduksi; periksa hash `next/link` dengan `cacheComponents`, `data-scroll-behavior="smooth"`, dan perangkat atau peramban penguji, mis. iOS Safari).

**Masukan Wafiy 30 November 2026 (`02.47`–`02.49`, grup WhatsApp `RanahMenulisAPP`), dicatat lengkap**

Seluruh 21 butir (19 masukan ber-screenshot + 2 contoh referensi UI) sudah dicek penuh dan dimasukkan bersama masukan 29 November ke spreadsheet monitoring `docs/monitoring-feedback.csv` serta Google Sheets (`1HbOAggJXsmMyHOGbz1LFMl5zT9XZcBpy-ohNSuoTOzQ`). Kode **belum diubah**; butir yang masih butuh keputusan/konfirmasi ditandai di bawah:

1. **Landing & alur login (`FB-3011-19`, `FB-3011-20`):**
   - Tulisan **"Writers Development Platform"** tetap diadakan, tetapi jangan terlihat seperti buatan AI.
   - Tombol **Jelajahi RanahMenulis** belum berfungsi; diarahkan langsung ke aplikasi RanahMenulis.
   - **Bug alur login:** setelah login `ibnulwafiy`, logout, lalu login ulang dengan akun baru, diarahkan ke landing (seharusnya langsung ke aplikasi).
   - Daftar fitur (*fitur list* 4 poin centang) di card gelap `#daftar` dihapus atau disesuaikan karena aplikasi sudah hampir tersedia.
2. **Navigasi & bilah atas (`FB-3011-02`, `FB-3011-09`):**
   - Di halaman Community tambahkan teks **"Community"** di sebelah logo `R` agar konsisten dengan "Studio"; di **Beranda/Home** tampilkan logo RM lengkap (ikon + teks `ranahmenulis`).
   - Ikon/tombol **Search** cukup di Studio saja; hapus di semua bilah atas lain karena diklik tidak berfungsi.
3. **Beranda & akun (`FB-3011-15`, `FB-3011-18`):**
   - Di feed Beranda, tombol titik tiga (`⋯`) di sebelah kanan tombol Simpan tidak berfungsi; tambahkan tombol **Share**.
   - Di halaman Lengkapi Profil (`/mulai`), pilihan **Negara** (`Indonesia` / `Malaysia`) dihapus saja.
4. **Studio (`FB-3011-01`, `FB-3011-08`, `FB-3011-10` s.d. `FB-3011-14`):**
   - **Mode Fokus:** fitur ukuran teks, font, dan bold/italic dimunculkan.
   - **FAB pensil:** di Studio/Beranda dibuat bulat penuh agar seragam dengan Community.
   - **Target harian Streak:** aturan *"Target N kata berlaku mulai besok"* diubah menjadi **langsung berlaku saat diganti**.
   - **Bug sampul buku (`Buku baru`):** unggah gambar gagal dengan pesan `"Gambar ini tidak bisa dibaca. Coba gambar lain."` (perlu investigasi format/kompresi).
   - **Bantuan menulis** (Kit inspirasi & Prompt) di menu editor dihapus dulu.
   - **Ekspor:** jenis file diubah menjadi **"PDF atau Docx"** *(konfirmasi jadwal: DOCX sebelumnya di Fase 2)*.
   - **Impor (`Mau menulis apa?`):** tambah pilihan tengah **"Impor"** untuk upload file dari Microsoft Word / Google Docs *(konfirmasi jadwal: impor `.docx` sebelumnya di Fase 2)*.
5. **Community, Tulis, Event & Lingkar Menulis (`FB-3011-03` s.d. `FB-3011-07`, `FB-3011-16`, `FB-3011-17`, `FB-3011-21`):**
   - **Tab & FAB:** tombol pensil melayang cukup di tab **Tulisan** saja (hapus dari Event dan Lingkar Menulis); ubah nama **"Tulisan"** menjadi **"Ruang Kata"**.
   - **Penyederhanaan Tulis & Postingan:** `/tulis` dan tampilan postingan disederhanakan seperti **Substack** dan **Threads** (2 contoh UI dilampirkan Wafiy), dan bagian **preview** paling bawah di `/tulis` dihapus.
   - **Event:** sementara disembunyikan (*hide*) atau diberi label *coming soon*.
   - **Bug Admin Lingkar:** lingkar baru (`PPI UEA Menulis`) dibuat oleh `@ibnulwafiy`, namun di Anggota & Kelola Lingkar masih tercatat `Rinjani Putri`.
   - **Undang anggota Lingkar:** dropdown daftar nama penulis (`Pilih penulis`) dihapus saja *(perlu konfirmasi mekanisme undang pengganti, mis. via username/kode)*.
   - **Catatan nanti (bukan sekarang):** leaderboard **antar Writing Circle** (`FB-3011-04`).

### Keputusan Fase 2 / Revisi Besar Pasca-BAST (Feysal Wafiy, WhatsApp, 4–5 Desember 2026)

1. **Batch aktif (2 kuota revisi besar, sisa 1):** Fokus mengerjakan **Writing Challenge (Phase 1 MVP)** dan **Writing Class LMS (Phase 1 MVP)** di branch `develop` (staging `https://dev.ranahmenulis.com`, DB `ranahmenulis-dev` / `ornpdovsasjtfpvvaflv`).
2. **Solo, Antologi, dan Lomba di-hide sementara (tidak dihapus permanen):** *"Iya dihapus aja dulu sementara. Di hide aja bang kalo nanti sewaktu2 butuh baru dipake lg."* Implementasi menggunakan *feature flag* (`LEGACY_PROJECTS_ENABLED = false`) agar tabel dan kode lama tetap utuh bila suatu saat diaktifkan lagi.
3. **Writing Challenge & Writing Class bersifat event-driven (Season):** Writing Challenge memakai sistem **Season 1, 2, dan seterusnya** (Fixed Cohort). Baik Writing Challenge maupun Writing Class **hanya tampil di `/projects` ketika dimunculkan/dipublikasikan oleh Admin** (tidak selalu ada).
4. **Writing Review = nama baru pengganti *"Roast My Writing"*:** Dikonfirmasi client (`13:56`, 5 Desember 2026: *"Writing review = roasting my writing. Sama aja"*). Community ke depan fokus 3 ruang: **Word Space (Ruang Kata)**, **Writing Review**, dan **Writing Circle** (`Writer Battle` & `Writer Confess` tidak dibangun). Pengerjaan **Writing Review** masuk **add-on berbayar terpisah** di luar 2 kuota revisi besar batch ini.
5. **Hosting Video/Audio Writing Class & `ranah-pay`:** Koordinasi teknis diarahkan ke Agile Fahmi. Arsitektur kode memakai adapter `ClassMediaProvider` dengan default MVP gratis **Cloudflare R2 Private Bucket + S3 Presigned URL** (10 GB gratis + $0 bandwidth selamanya) yang siap dipindah ke Bunny Stream / Mux lewat env saat trafik ramai.
6. **Subdomain staging:** `dev.ranahmenulis.com` disetujui untuk UAT terisolasi dari produksi `www.ranahmenulis.com`.
