import type { GuidelinesSection } from "./guidelines-id";

/** Sections 06–10 of RanahMenulis Community Guidelines (id). */
export const guidelinesSectionsPart2Id: readonly GuidelinesSection[] = [
  {
    id: "privacy-user-safety",
    number: "06",
    title: "Privacy & User Safety",
    tagline: "Lindungi Privasi Bersama",
    paragraphs: [
      "Keamanan dan privasi pengguna merupakan bagian penting dari ekosistem RanahMenulis.",
    ],
    listIntro: "Setiap pengguna wajib:",
    items: [
      "Menjaga kerahasiaan informasi pribadi pengguna lain.",
      "Tidak menyebarkan nomor telepon, alamat, email, atau informasi pribadi tanpa persetujuan pemiliknya.",
      "Tidak mengambil atau menggunakan karya orang lain untuk kepentingan komersial tanpa izin.",
      "Tidak melakukan tindakan yang mengancam keamanan akun pengguna lain.",
      "Tidak melakukan penipuan, penyamaran identitas, atau tindakan manipulatif.",
      "Tidak menggunakan informasi yang diperoleh melalui RanahMenulis untuk mengganggu, mengintimidasi, atau merugikan pengguna lain.",
    ],
    closing: [
      "Apabila menemukan aktivitas yang mencurigakan atau berpotensi membahayakan pengguna lain, segera laporkan kepada tim RanahMenulis melalui kanal bantuan yang tersedia.",
    ],
  },
  {
    id: "community-projects-collaboration",
    number: "07",
    title: "Community Projects & Collaboration",
    tagline: "Bertumbuh Bersama",
    paragraphs: [
      "RanahMenulis menyediakan ruang bagi pengguna untuk berkolaborasi melalui berbagai program, proyek, dan kegiatan kepenulisan.",
    ],
    listIntro: "Dalam setiap kolaborasi, pengguna diharapkan:",
    items: [
      "Mematuhi ketentuan dan persyaratan setiap program.",
      "Menjalankan tanggung jawab sesuai kesepakatan.",
      "Menghargai kontribusi setiap anggota.",
      "Tidak melakukan tindakan yang merugikan peserta atau penyelenggara.",
      "Menjaga transparansi dalam urusan pembayaran, royalti, pembagian hasil, dan tanggung jawab proyek.",
      "Menghormati hak cipta dan kepemilikan karya masing-masing kontributor.",
    ],
    closing: [
      "Setiap pihak yang terlibat dalam proyek kolaborasi bertanggung jawab untuk memahami dan memenuhi kesepakatan yang telah dibuat.",
    ],
  },
  {
    id: "conflict-of-interest",
    number: "08",
    title: "Conflict of Interest",
    tagline: "Menjaga Integritas dan Kepercayaan",
    paragraphs: [
      "RanahMenulis menghargai setiap pengguna yang memiliki aktivitas profesional, bisnis, maupun kepentingan pribadi di luar platform.",
      "Namun, setiap pengguna wajib menjaga transparansi dan tidak menyalahgunakan posisi atau akses yang dimilikinya di dalam ekosistem RanahMenulis.",
    ],
    listIntro: "Pengguna diharapkan untuk:",
    items: [
      "Bersikap transparan apabila memiliki kepentingan bisnis yang relevan dengan suatu proyek atau kolaborasi.",
      "Tidak menggunakan posisi sebagai admin, moderator, atau pengelola komunitas untuk memperoleh keuntungan pribadi secara tidak semestinya.",
      "Tidak memanfaatkan kepercayaan anggota untuk melakukan pemasaran terselubung.",
      "Tidak menggunakan akses internal atau informasi komunitas untuk kepentingan bisnis tanpa persetujuan yang diperlukan.",
      "Menghindari tindakan yang dapat menimbulkan konflik kepentingan dan merugikan pengguna lain.",
    ],
    closing: [
      "Setiap bentuk kerja sama komersial yang menggunakan fasilitas atau membawa nama RanahMenulis wajib mengikuti ketentuan dan persetujuan resmi dari pihak RanahMenulis.",
    ],
  },
  {
    id: "platform-responsibility",
    number: "09",
    title: "Platform Responsibility & User Transactions",
    tagline: "Transparansi dan Tanggung Jawab",
    paragraphs: [
      "RanahMenulis menyediakan fasilitas untuk mendukung aktivitas kepenulisan, kolaborasi, pengembangan karya, dan interaksi antaranggota.",
      "Namun, setiap pengguna tetap bertanggung jawab atas kesepakatan, transaksi, komunikasi, dan kerja sama yang dilakukan dengan pengguna lain, kecuali apabila RanahMenulis secara resmi bertindak sebagai penyelenggara atau pihak dalam transaksi tersebut.",
    ],
    listIntro: "Pengguna perlu memahami bahwa:",
    items: [
      "Tidak semua penerbit, penyelenggara event, penjual, atau penyedia layanan eksternal yang disebutkan oleh pengguna merupakan mitra resmi RanahMenulis.",
      "RanahMenulis tidak secara otomatis menjamin kualitas, keamanan, maupun hasil dari layanan eksternal yang ditawarkan oleh pengguna.",
      "Setiap pengguna bertanggung jawab untuk memeriksa informasi, ketentuan, dan kredibilitas pihak yang diajak bekerja sama.",
      "Setiap transaksi dan kesepakatan harus dilakukan secara transparan serta berdasarkan persetujuan pihak-pihak yang terlibat.",
    ],
    closing: [
      "Apabila RanahMenulis secara resmi menyelenggarakan program, proyek, atau transaksi tertentu, ketentuan khusus dari program tersebut akan berlaku sebagai pedoman tambahan.",
      "Ketentuan ini tidak menghilangkan tanggung jawab RanahMenulis atas kewajiban yang secara hukum memang menjadi tanggung jawab platform.",
    ],
  },
  {
    id: "reporting-enforcement",
    number: "10",
    title: "Reporting & Enforcement",
    tagline: "Menjaga Kualitas Komunitas",
    paragraphs: [
      "RanahMenulis memiliki kewenangan untuk meninjau aktivitas pengguna yang diduga melanggar Community Guidelines.",
      "Apabila menemukan pelanggaran, pengguna dapat melaporkannya kepada tim RanahMenulis melalui kanal bantuan yang tersedia.",
      "Setiap laporan akan ditinjau berdasarkan informasi, bukti, konteks, dan tingkat keseriusan pelanggaran.",
    ],
    subsections: [
      {
        heading: "Tahapan Penanganan",
        intro:
          "Tindakan terhadap pelanggaran dapat diberikan secara bertahap berdasarkan tingkat keseriusan dan frekuensi pelanggaran:",
        ordered: true,
        items: [
          "Warning: Peringatan kepada pengguna dan permintaan untuk menghentikan aktivitas yang melanggar.",
          "Content Removal: Penghapusan konten atau materi yang tidak sesuai dengan kebijakan.",
          "Feature Restriction: Pembatasan sementara terhadap fitur tertentu.",
          "Temporary Suspension: Penangguhan akun untuk jangka waktu tertentu.",
          "Permanent Suspension: Penonaktifan akun secara permanen untuk pelanggaran berat atau berulang.",
        ],
        outro: [
          "RanahMenulis berhak menentukan tindakan yang paling sesuai berdasarkan konteks dan tingkat pelanggaran.",
          "Untuk pelanggaran berat, seperti penipuan, ancaman serius, penyalahgunaan data pribadi, atau tindakan yang membahayakan pengguna lain, tindakan dapat diberikan tanpa harus melalui seluruh tahapan peringatan.",
        ],
      },
      {
        heading: "Right to Appeal",
        intro: "",
        items: [],
        outro: [
          "Pengguna yang merasa keberatan terhadap tindakan moderasi yang diberikan berhak mengajukan permohonan peninjauan kembali kepada tim RanahMenulis melalui kanal bantuan resmi.",
          "Setiap keberatan akan ditinjau berdasarkan konteks, bukti, dan informasi yang tersedia.",
          "RanahMenulis berkomitmen untuk menangani setiap laporan dan keberatan secara objektif, proporsional, dan bertanggung jawab.",
        ],
      },
    ],
  },
];
