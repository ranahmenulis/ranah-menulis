export type TermsSection = {
  id: string;
  number: string;
  title: string;
  paragraphs: readonly string[];
  items?: readonly string[];
};

export type TermsCopy = {
  brandEyebrow: string;
  title: string;
  subtitle: string;
  intro: readonly string[];
  sections: readonly TermsSection[];
  updatedAt: string;
  contactTitle: string;
  contactBody: string;
  guidelinesLinkLabel: string;
};

/** Initial Terms of Service summary aligned with PRD & Community Guidelines (subject to final legal review). */
export const termsId: TermsCopy = {
  brandEyebrow: "RANAHMENULIS",
  title: "Terms of Service",
  subtitle: "Ketentuan Penggunaan Layanan RanahMenulis",
  intro: [
    "Dengan mendaftar dan menggunakan layanan RanahMenulis, kamu menyetujui ketentuan dasar penggunaan platform berikut bersama Pedoman Komunitas (Community Guidelines) RanahMenulis.",
  ],
  sections: [
    {
      id: "akun-pengguna",
      number: "01",
      title: "Akun & Keamanan",
      paragraphs: [
        "Kamu bertanggung jawab menjaga kerahasiaan kata sandi dan seluruh aktivitas yang terjadi melalui akunmu.",
      ],
      items: [
        "Gunakan alamat email yang valid dan informasi akun yang akurat.",
        "Jangan membagikan akses akun kepada pihak lain atau membuat akun palsu untuk memanipulasi sistem.",
      ],
    },
    {
      id: "hak-cipta-karya",
      number: "02",
      title: "Kepemilikan & Hak Cipta Karya",
      paragraphs: [
        "Naskah pribadi di Studio dan karya yang kamu tulis di RanahMenulis tetap menjadi milikmu, kecuali dinyatakan lain secara eksplisit dalam ketentuan program atau penerbitan tertentu di Projects yang kamu setujui secara terpisah.",
      ],
    },
    {
      id: "pedoman-komunitas",
      number: "03",
      title: "Kepatuhan terhadap Community Guidelines",
      paragraphs: [
        "Seluruh aktivitas di Ruang Kata, Lingkar Menulis, Projects, dan fitur interaksi lainnya wajib mematuhi RanahMenulis Community Guidelines, termasuk etika berinteraksi, etika konten, larangan spam, dan kebijakan promosi eksternal.",
        "RanahMenulis berhak melakukan moderasi, pembatasan fitur, atau penangguhan akun apabila terjadi pelanggaran sesuai ketentuan penegakan yang berlaku.",
      ],
    },
    {
      id: "program-transaksi",
      number: "04",
      title: "Program & Layanan Berbayar",
      paragraphs: [
        "Setiap program di Projects (Antologi, Buku Solo, Kelas Menulis, maupun Lomba) memiliki syarat, jadwal, dan biaya masing-masing yang ditampilkan secara transparan sebelum pendaftaran dan disetujui per program.",
      ],
    },
  ],
  updatedAt: "Terakhir diperbarui: 3 Desember 2026.",
  contactTitle: "Pertanyaan & Dukungan",
  contactBody: "Untuk pertanyaan terkait ketentuan penggunaan layanan, hubungi kami di",
  guidelinesLinkLabel: "Baca Community Guidelines lengkap",
};
