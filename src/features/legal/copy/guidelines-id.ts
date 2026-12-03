import { guidelinesSectionsPart2Id } from "./guidelines-more-id";

export type LegalListBlock = {
  heading?: string;
  intro?: string;
  ordered?: boolean;
  items: readonly string[];
  outro?: readonly string[];
};

export type GuidelinesSection = {
  id: string;
  number: string;
  title: string;
  tagline: string;
  paragraphs: readonly string[];
  listIntro?: string;
  items?: readonly string[];
  ordered?: boolean;
  subsections?: readonly LegalListBlock[];
  closing?: readonly string[];
};

export type GuidelinesCopy = {
  brandEyebrow: string;
  title: string;
  subtitle: string;
  intro: readonly string[];
  tocLabel: string;
  sections: readonly GuidelinesSection[];
  commitment: {
    eyebrow: string;
    title: string;
    paragraphs: readonly string[];
    motto: string;
    signature: string;
  };
  footerNote: string;
  updatedAt: string;
  contactTitle: string;
  contactBody: string;
};

/** Official RanahMenulis Community Guidelines (Google Docs, 3 December 2026). */
export const guidelinesId: GuidelinesCopy = {
  brandEyebrow: "RANAHMENULIS",
  title: "Community Guidelines",
  subtitle: "Bersama Membangun Ekosistem Penulis yang Sehat",
  intro: [
    "RanahMenulis adalah Writer Development Platform yang hadir untuk membantu setiap penulis menemukan suara, mengembangkan keterampilan, terhubung dengan sesama penulis, dan mewujudkan karya menjadi sebuah buku.",
    "Kami percaya bahwa ekosistem menulis yang baik dibangun melalui rasa saling menghargai, kolaborasi, kreativitas, dan kesempatan yang setara.",
    "Community Guidelines ini dibuat sebagai pedoman bagi seluruh pengguna dalam beraktivitas di RanahMenulis agar tercipta lingkungan yang aman, produktif, dan saling mendukung.",
    "Seluruh pengguna diharapkan membaca dan memahami pedoman ini. Dengan membuat akun dan menggunakan layanan RanahMenulis, pengguna wajib mematuhi ketentuan yang berlaku di dalamnya.",
  ],
  tocLabel: "Daftar isi",
  sections: [
    {
      id: "respect-responsibility",
      number: "01",
      title: "Respect & Responsibility",
      tagline: "Saling Menghargai",
      paragraphs: [
        "Setiap pengguna berhak mendapatkan lingkungan yang nyaman untuk belajar, berkarya, dan berinteraksi.",
      ],
      listIntro: "Kami mengharapkan seluruh pengguna untuk:",
      items: [
        "Menghargai perbedaan pendapat, latar belakang, dan gaya penulisan.",
        "Memberikan kritik dan masukan secara konstruktif.",
        "Tidak melakukan perundungan, penghinaan, pelecehan, atau intimidasi.",
        "Tidak menyerang seseorang berdasarkan identitas maupun karakter pribadinya.",
        "Menjaga komunikasi agar tetap sopan dan profesional.",
        "Menghargai batasan dan kenyamanan pengguna lain dalam berinteraksi.",
      ],
      closing: [
        "Perbedaan pendapat adalah hal yang wajar. Namun, perbedaan tersebut tidak boleh menjadi alasan untuk merendahkan atau merugikan orang lain.",
      ],
    },
    {
      id: "content-writing-ethics",
      number: "02",
      title: "Content & Writing Ethics",
      tagline: "Berkarya dengan Bertanggung Jawab",
      paragraphs: [
        "RanahMenulis menghargai orisinalitas dan integritas dalam setiap karya.",
        "Setiap pengguna bertanggung jawab atas konten yang dipublikasikan.",
      ],
      listIntro: "Hal-hal yang perlu diperhatikan:",
      items: [
        "Publikasikan karya yang merupakan hasil tulisan sendiri atau memiliki izin penggunaan yang sah.",
        "Jangan mengakui karya orang lain sebagai karya pribadi.",
        "Cantumkan sumber apabila menggunakan kutipan atau referensi dari karya pihak lain.",
        "Jangan memublikasikan konten yang melanggar hak cipta atau hak kekayaan intelektual.",
        "Hindari konten yang mengandung ujaran kebencian, ancaman, pelecehan, atau materi ilegal.",
        "Hormati privasi orang lain dalam setiap tulisan maupun publikasi.",
        "Jangan menggunakan karya pengguna lain tanpa izin untuk kepentingan pribadi maupun komersial.",
      ],
      closing: [
        "RanahMenulis mendukung kebebasan berekspresi selama tetap memperhatikan etika, hukum, dan hak orang lain.",
      ],
    },
    {
      id: "ai-assisted-writing",
      number: "03",
      title: "AI-Assisted Writing & Content Integrity",
      tagline: "Teknologi sebagai Alat, Bukan Pengganti Integritas",
      paragraphs: [
        "RanahMenulis memahami bahwa teknologi kecerdasan buatan (Artificial Intelligence/AI) telah menjadi bagian dari perkembangan dunia kepenulisan.",
        "Pengguna diperbolehkan memanfaatkan teknologi AI sebagai alat bantu dalam proses menulis, mengedit, melakukan riset, maupun mengembangkan ide selama tetap memperhatikan etika dan integritas karya.",
      ],
      listIntro: "Pengguna diharapkan untuk:",
      items: [
        "Menggunakan AI secara bertanggung jawab sebagai alat bantu kepenulisan.",
        "Tidak menjiplak atau meniru karya penulis lain menggunakan bantuan AI.",
        "Tidak mengklaim karya yang sepenuhnya dihasilkan oleh pihak lain sebagai karya orisinal pribadi tanpa memperhatikan ketentuan pengungkapan yang berlaku.",
        "Tetap bertanggung jawab atas keakuratan, isi, dan orisinalitas karya yang dipublikasikan.",
        "Tidak menggunakan AI untuk menghasilkan konten yang melanggar Community Guidelines.",
      ],
      closing: [
        "RanahMenulis tidak melarang penggunaan AI. Kami mendorong pengguna untuk memanfaatkan teknologi secara bijak tanpa menghilangkan kreativitas, identitas, dan tanggung jawab sebagai penulis.",
      ],
    },
    {
      id: "spam-misuse",
      number: "04",
      title: "Spam & Misuse",
      tagline: "Gunakan Platform dengan Bijak",
      paragraphs: [
        "Setiap fitur RanahMenulis disediakan untuk mendukung aktivitas dan perkembangan penulis.",
      ],
      listIntro: "Pengguna dilarang:",
      items: [
        "Melakukan spam komentar, pesan, atau aktivitas lainnya.",
        "Membuat akun palsu untuk memanipulasi aktivitas platform.",
        "Menyalahgunakan fitur untuk kepentingan yang tidak sesuai dengan tujuan penggunaannya.",
        "Mengganggu aktivitas pengguna lain secara sengaja.",
        "Menggunakan platform untuk menyebarkan penipuan atau informasi yang menyesatkan.",
        "Menggunakan data atau informasi anggota untuk kepentingan pribadi maupun komersial tanpa persetujuan yang sah.",
        "Melakukan tindakan manipulatif yang bertujuan merusak sistem, aktivitas, atau pengalaman pengguna lain.",
      ],
      closing: [
        "RanahMenulis berhak membatasi aktivitas yang dianggap mengganggu kenyamanan, keamanan, dan keberlangsungan komunitas.",
      ],
    },
    {
      id: "external-promotion-policy",
      number: "05",
      title: "External Promotion Policy",
      tagline: "Menjaga Ekosistem, Menghargai Kolaborasi",
      paragraphs: [
        "RanahMenulis menghargai keberadaan penerbit independen, komunitas literasi, penyelenggara event, lembaga pendidikan, serta berbagai pihak yang turut berkontribusi dalam perkembangan dunia kepenulisan.",
        "Kami tidak melarang pengguna untuk berkarya, bekerja sama, atau terlibat dalam aktivitas literasi di luar RanahMenulis.",
        "Namun, setiap bentuk promosi eksternal yang memanfaatkan fasilitas, fitur, atau ekosistem RanahMenulis harus mengikuti ketentuan berikut.",
      ],
      subsections: [
        {
          heading: "A. Promosi yang Diperbolehkan",
          intro: "Pengguna diperbolehkan:",
          items: [
            "Mempromosikan buku atau karya pribadi.",
            "Membagikan pengalaman mengikuti lomba, kelas, atau event menulis eksternal.",
            "Membagikan pencapaian penerbitan buku.",
            "Membagikan informasi kegiatan literasi yang relevan dan bermanfaat bagi komunitas.",
            "Membagikan informasi mengenai karya atau proyek kolaborasi pribadi.",
            "Berdiskusi dan memberikan rekomendasi mengenai penerbit, komunitas, atau program kepenulisan eksternal berdasarkan pengalaman pribadi.",
          ],
          outro: [
            "Seluruh aktivitas tersebut harus dilakukan secara wajar, tidak mengandung spam, dan tidak mengganggu pengguna lain.",
          ],
        },
        {
          heading: "B. Promosi yang Memerlukan Persetujuan",
          intro:
            "Aktivitas berikut wajib mendapatkan persetujuan dari pihak RanahMenulis sebelum dipublikasikan atau didistribusikan melalui fasilitas platform:",
          items: [
            "Promosi layanan penerbitan buku milik pihak eksternal.",
            "Promosi event atau writing challenge berbayar.",
            "Pemasaran kelas, webinar, atau program kepenulisan komersial.",
            "Perekrutan peserta untuk program atau komunitas eksternal secara terorganisasi.",
            "Promosi produk atau layanan yang memiliki kepentingan komersial.",
            "Distribusi materi pemasaran kepada anggota RanahMenulis dalam skala besar.",
            "Penggunaan Writing Circle atau fasilitas komunitas untuk kepentingan promosi pihak eksternal.",
          ],
          outro: [
            "Pengguna dapat menghubungi tim RanahMenulis untuk mengajukan izin atau peluang kerja sama.",
          ],
        },
        {
          heading: "C. Aktivitas yang Tidak Diperbolehkan",
          intro: "Pengguna dilarang:",
          items: [
            "Menggunakan fitur RanahMenulis sebagai sarana pemasaran atau perekrutan peserta untuk kepentingan bisnis eksternal tanpa persetujuan.",
            "Melakukan promosi berulang yang mengganggu aktivitas komunitas.",
            "Mengirimkan pesan promosi massal kepada anggota tanpa persetujuan penerima.",
            "Menggunakan data anggota untuk kepentingan pemasaran pihak lain tanpa izin.",
            "Melakukan promosi terselubung dengan menggunakan akun palsu atau identitas yang menyesatkan.",
            "Menggunakan komunitas atau Writing Circle untuk mengalihkan anggota secara masif ke platform atau layanan lain melalui praktik spam.",
            "Menyebarkan informasi yang merugikan, menyesatkan, atau menyerang RanahMenulis maupun pihak lain.",
            "Menyalahgunakan posisi sebagai admin, moderator, atau anggota komunitas untuk mengarahkan pengguna kepada layanan komersial pribadi tanpa persetujuan yang diperlukan.",
          ],
          outro: [
            "Ketentuan ini juga berlaku terhadap aktivitas promosi tidak langsung, termasuk melalui komentar, pesan pribadi, grup eksternal, tautan undangan, maupun bentuk komunikasi lainnya apabila aktivitas tersebut memanfaatkan akses, relasi, atau fasilitas yang diperoleh melalui RanahMenulis untuk kepentingan pemasaran atau perekrutan tanpa persetujuan.",
          ],
        },
        {
          heading: "D. Prinsip Keterbukaan dan Kolaborasi",
          intro:
            "RanahMenulis tetap menghargai kebebasan pengguna untuk terlibat dalam kegiatan literasi di luar platform. Kami tidak membatasi pengguna untuk:",
          items: [
            "Menggunakan layanan penerbit lain.",
            "Mengikuti kompetisi eksternal.",
            "Menghadiri kelas atau webinar dari penyelenggara lain.",
            "Bergabung dengan komunitas menulis lainnya.",
            "Mempublikasikan atau menerbitkan karya melalui platform lain.",
          ],
          outro: [
            "Kebijakan ini secara khusus mengatur penggunaan fasilitas, fitur, dan ekosistem RanahMenulis untuk kepentingan promosi pihak eksternal, bukan untuk membatasi kebebasan pengguna dalam menjalankan aktivitas literasi di luar platform.",
            "RanahMenulis berhak meninjau, membatasi, atau menghapus aktivitas promosi yang tidak sesuai dengan ketentuan ini.",
          ],
        },
      ],
    },
    ...guidelinesSectionsPart2Id,
  ],
  commitment: {
    eyebrow: "OUR COMMITMENT",
    title: "More Than a Writing Platform",
    paragraphs: [
      "Kami percaya bahwa setiap penulis memiliki kesempatan untuk tumbuh dan setiap karya memiliki cerita yang layak untuk diperjuangkan.",
      "RanahMenulis ingin menjadi ruang yang tidak hanya mempertemukan penulis dengan pembaca, tetapi juga menghubungkan ide dengan peluang, karya dengan penerbitan, serta individu dengan komunitas yang saling mendukung.",
      "Kami ingin membangun ekosistem yang terbuka bagi kolaborasi, menghargai kreativitas, dan memberikan ruang bagi setiap penulis untuk berkembang.",
      "Mari membangun ekosistem yang terbuka, sehat, dan produktif.",
    ],
    motto: "Write. Grow. Connect. Publish.",
    signature: "Team RanahMenulis",
  },
  footerNote:
    "Kebijakan ini berlaku bagi seluruh pengguna RanahMenulis dan dapat diperbarui sewaktu-waktu sesuai kebutuhan pengembangan platform. Pengguna akan diinformasikan apabila terdapat perubahan kebijakan yang bersifat material.",
  updatedAt: "Terakhir diperbarui: 3 Desember 2026.",
  contactTitle: "Kanal Bantuan & Permohonan Resmi",
  contactBody:
    "Untuk pelaporan pelanggaran, pengajuan banding moderasi, atau izin promosi dan kerja sama eksternal, hubungi tim RanahMenulis di",
};
