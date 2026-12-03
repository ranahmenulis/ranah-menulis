export const tour = {
  menu: "Panduan",
  controls: {
    back: "Kembali",
    next: "Lanjut",
    finish: "Selesai",
    skip: "Lewati",
    progress: "{current}/{total}",
    announce: "Langkah {current} dari {total}: {title}",
    readGuidelines: "Baca Community Guidelines",
  },
  picker: {
    title: "Panduan",
    description:
      "Panduan singkat tiap fitur. Buka kapan saja; yang sudah selesai tidak muncul sendiri lagi.",
    list: "Daftar panduan",
    close: "Tutup",
    here: "Halaman ini",
    start: "Mulai",
    again: "Ulangi",
    stepCount: "{count} langkah",
    status: { completed: "Selesai", skipped: "Dilewati", new: "Belum dilihat" },
  },
  items: {
    ecosystem: {
      name: "Menjaga ekosistem RanahMenulis",
      summary: "Pedoman singkat agar ruang menulis tetap sehat.",
      steps: [
        {
          title: "Jaga ekosistem RanahMenulis",
          body: "Mari jaga ruang tumbuh ini bersama: saling menghargai pendapat, menjaga orisinalitas karya, tidak melakukan spam atau promosi eksternal tanpa izin, serta menghormati privasi sesama penulis.",
        },
      ],
    },
    notes: {
      name: "Studio: membuat naskah",
      summary: "Menulis, menyimpan, dan mengelola naskah.",
      steps: [
        {
          title: "Studio, tempat menulismu",
          body: "Studio adalah tempat menulis dan mengelola semua naskahmu. Tab Naskah memuat daftar tulisan; tab Streak dan Statistik memuat kebiasaan menulismu.",
        },
        {
          title: "Mulai naskah baru",
          body: "Tekan Tulis (di ponsel, tombol pensil), lalu pilih Dokumen untuk tulisan lepas, Impor untuk membawa berkas Word, HTML, atau teks, atau Buku untuk naskah dengan banyak bab.",
        },
        {
          title: "Beri judul dan mulai menulis",
          body: "Dokumen baru meminta nama dokumen lebih dulu; nama itu tampil di daftar. Judul tulisan dan isinya kamu tulis langsung di editor, dan semuanya tersimpan otomatis tanpa tombol simpan.",
        },
        {
          title: "Simpan dan kelola",
          body: "Kelompokkan naskah ke folder. Buku punya sampul, sinopsis, dan bab yang bisa diurutkan. Menu ⋯ pada tiap baris menyediakan Arsipkan, Duplikat, serta jenis dan tag.",
        },
        {
          title: "Cari, saring, Arsip, dan Sampah",
          body: "Cari lewat ikon cari atau Ctrl+K (⌘K di Mac), lalu saring menurut Jenis dan Tag. Naskah yang tidak dipakai bisa masuk Arsip, dan yang dibuang masuk Sampah, tempat kamu masih bisa memulihkannya.",
        },
      ],
    },
    streak: {
      name: "Studio: Streak",
      summary: "Membangun kebiasaan menulis setiap hari.",
      steps: [
        {
          title: "Streak, kebiasaan menulis",
          body: "Streak menghitung berapa hari berturut-turut kamu mencapai target kata harian. Tujuannya sederhana: menulis sedikit, tetapi setiap hari.",
        },
        {
          title: "Tetapkan target harian",
          body: "Tekan Atur target (atau Ubah) untuk menentukan jumlah kata per hari. Target baru langsung berlaku hari ini, dan tulisanmu hari ini ikut dihitung.",
        },
        {
          title: "Capai targetmu",
          body: "Kata dari naskahmu di Studio dihitung otomatis. Saat target hari ini tercapai, streakmu naik dan hari itu mendapat titik di kalender. Hari ini belum dihitung sampai targetnya tercapai.",
        },
        {
          title: "Kalender dan progres",
          body: "Kalender menandai setiap hari yang mencapai target. Di bawahnya ada ritme menulismu dan Streak sebelumnya. Untuk grafik jumlah kata, buka tab Statistik.",
        },
      ],
    },
    statistics: {
      name: "Studio: Statistik",
      summary: "Membaca perkembangan menulismu.",
      steps: [
        {
          title: "Statistik menulis",
          body: "Statistik menunjukkan seberapa banyak dan seberapa sering kamu menulis. Datanya berasal dari naskahmu di Studio dan hanya kamu yang melihatnya.",
        },
        {
          title: "Kata yang kamu tulis",
          body: "Grafik batang menampilkan jumlah kata per periode, dengan totalnya di bagian atas. Arahkan atau geser pada batang untuk melihat angkanya; tabel di bawah grafik memuat semua nilai.",
        },
        {
          title: "Harian, mingguan, bulanan",
          body: "Pilih Harian (30 hari), Mingguan (12 minggu), atau Bulanan (12 bulan). Tempo, hari dan jam favorit, serta jumlah hari yang memenuhi target membantumu memahami ritme produktifmu.",
        },
      ],
    },
    post: {
      name: "Community: membuat postingan",
      summary: "Berbagi tulisan dan berinteraksi dengan penulis lain.",
      steps: [
        {
          title: "Community, ruang berbagi tulisan",
          body: "Di tab Ruang Kata kamu membaca tulisan yang dibagikan penulis lain. Lingkar Menulis ada di tab sebelahnya.",
        },
        {
          title: "Buat postingan",
          body: "Tekan Tulis postingan, lalu tulis langsung (maksimal 500 kata) dan tambahkan satu gambar bila mau; gambar perlu teks alternatif. Semua postingan baru bersifat publik, jadi terbitkan hanya yang siap dibaca orang lain.",
        },
        {
          title: "Apresiasi, komentar, dan Ikuti",
          body: "Beri Apresiasi pada tulisan yang kamu suka, tinggalkan Komentar, dan Ikuti penulisnya agar tulisannya muncul di Beranda.",
        },
        {
          title: "Simpan dan bagikan",
          body: "Simpan tulisan untuk dibaca nanti; daftarnya ada di Tersimpan. Bagikan membuka menu bagikan di perangkatmu atau menyalin tautan tulisan. Tulisanmu sendiri bisa dihapus dari menu ⋯.",
        },
      ],
    },
    circle: {
      name: "Community: Lingkar Menulis",
      summary: "Menulis bersama kelompok penulis.",
      steps: [
        {
          title: "Lingkar Menulis",
          body: "Lingkar Menulis adalah kelompok penulis yang saling menyemangati. Anggotanya punya leaderboard jumlah kata yang hanya terlihat di dalam lingkar.",
        },
        {
          title: "Buat lingkar, Publik atau Privat",
          body: "Tekan Buat lingkar, isi nama dan deskripsi, lalu pilih Publik (siapa saja langsung bergabung) atau Privat (anggota baru perlu persetujuan admin). Kamu otomatis menjadi admin lingkar yang kamu buat.",
        },
        {
          title: "Gabung dengan kode",
          body: "Punya kode dari admin? Tekan Gabung dengan kode, periksa kodenya, lihat pratinjau lingkar, lalu Gabung. Di lingkar Privat, permintaanmu menunggu persetujuan admin.",
        },
        {
          title: "Detail dan pengelolaan",
          body: "Halaman lingkar memuat leaderboard dan statistik. Admin membagikan kode untuk mengundang anggota, menjawab permintaan bergabung, dan mengatur lingkar.",
        },
      ],
    },
    leaderboard: {
      name: "Lingkar Menulis: Leaderboard",
      summary: "Cara kata dihitung dan peringkat dibaca.",
      steps: [
        {
          title: "Leaderboard lingkar",
          body: "Leaderboard hanya terlihat oleh anggota lingkar. Semua anggota ada di dalamnya, mulai dari 0 kata, dan diurutkan menurut kata yang ditulis pada periode berjalan.",
        },
        {
          title: "Hubungkan naskah",
          body: "Kata dihitung hanya dari naskah yang kamu hubungkan: satu dokumen atau satu buku (semua babnya) per lingkar. Tekan Hubungkan naskah di kartu statistik lingkar, lalu pilih naskahnya. Naskah yang sama boleh dipakai di beberapa lingkar.",
        },
        {
          title: "Ganti atau lepaskan",
          body: "Kamu bisa mengganti naskah yang terhubung atau melepasnya kapan saja. Kata dari naskah yang dilepas langsung tidak dihitung lagi, jadi pilih dengan hati-hati.",
        },
        {
          title: "Periode dan peringkat",
          body: "Lingkar tetap menghitung per bulan kalender. Lingkar tantangan menghitung sejak tanggal mulai sampai hari terakhir durasi tantangan, lalu hasilnya dibekukan sebagai arsip. Nilai sama berarti seri. Kata terbaru dari Studio masuk saat kamu membuka halaman lingkar.",
        },
      ],
    },
    projects: {
      name: "Projects",
      summary: "Menemukan dan mengikuti program menulis.",
      steps: [
        {
          title: "Projects, program menulis",
          body: "Projects mengumpulkan program menulis yang bisa kamu ikuti, dari antologi sampai lomba.",
        },
        {
          title: "Jenis program",
          body: "Antologi mengumpulkan karya menjadi buku bersama. Solo menerbitkan bukumu sendiri dengan paket layanan. Kelas Menulis memberi materi, tugas, dan mentor. Lomba menilai karya lewat juri dan mengumumkan pemenang.",
        },
        {
          title: "Jelajahi dan baca syaratnya",
          body: "Pilih kategori di bagian atas, lalu saring menurut Status dan Biaya. Buka satu proyek untuk melihat tentang programnya, syarat naskah, jadwal, biaya, dan kuota.",
        },
        {
          title: "Daftar atau ikuti proyek",
          body: "Pada proyek yang sedang dibuka, tekan Daftar dan setujui ketentuannya. Proyek gratis langsung terdaftar; proyek berbayar menunggu pembayaran QRIS dalam 2 jam sebelum kursimu dilepas. Setelah terdaftar, halaman proyek menawarkan langkah berikutnya, misalnya Kirim karya atau Buka dasbor.",
        },
      ],
    },
  },
};
