import React, { useState } from 'react';
import {
  Search,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Calendar,
  X,
  FileText
} from 'lucide-react';
import { BookProject } from '../types';
import heroAcademicPressImg from '../assets/images/hero_academic_press_1796916057200.jpg';

interface HomeAcademicBodyProps {
  books: BookProject[];
  onSearchCatalog: (query: string) => void;
  onSelectSubject: (keyword: string) => void;
  onSelectBookDetail: (bookId: string) => void;
  onNavigateCatalog: () => void;
  onNavigateSubmission: () => void;
  onNavigateServices: () => void;
  onNavigateHki: () => void;
  onNavigateCollab: () => void;
}

type FeaturedCategory = 'terbaru' | 'terlaris' | 'open_access';

interface ShowcaseBook {
  id: string;
  linkedBookId?: string;
  title: string;
  author: string;
  affiliation: string;
  year: string;
  subject: string;
  formats: string;
  isbn: string;
  metricLabel: string;
  abstract: string;
  spineTone: 'emerald' | 'forest' | 'slate';
}

const FEATURED_CATALOG_DATA: Record<FeaturedCategory, ShowcaseBook[]> = {
  terbaru: [
    {
      id: 'FEAT-NEW-01',
      linkedBookId: 'PP-2026-001',
      title: 'Metode Pengajaran Bahasa Indonesia di Era Digital',
      author: 'Dr. Andra Wijaya, M.Pd.',
      affiliation: 'Universitas Sebelas Maret',
      year: '2026',
      subject: 'Pendidikan & Keguruan',
      formats: 'Cetak · E-Book',
      isbn: '978-623-7451-84-8',
      metricLabel: 'Terbitan Baru · Edisi OBE',
      abstract:
        'Panduan penyusunan Rencana Pembelajaran Semester (RPS) berbasis Outcome-Based Education, asesmen autentik, dan integrasi media interaktif bagi dosen serta mahasiswa keguruan.',
      spineTone: 'emerald'
    },
    {
      id: 'FEAT-NEW-02',
      linkedBookId: 'PP-2026-002',
      title: 'Sintesis Material Nano dan Aplikasinya pada Pengolahan Limbah Cair',
      author: 'Dr. Bambang Kusumo, S.T., M.Eng. & Tim Riset',
      affiliation: 'Fakultas Teknik · Grup Riset Rekayasa Hijau',
      year: '2026',
      subject: 'Sains, Teknik & Rekayasa',
      formats: 'Cetak · E-Book',
      isbn: '978-623-7451-91-6',
      metricLabel: 'Monograf Riset · 2026',
      abstract:
        'Evaluasi eksperimental sintesis partikel nano magnetik berbasis silika sekam padi serta karakterisasi SEM/FTIR untuk reduksi logam berat limbah cair industri.',
      spineTone: 'forest'
    },
    {
      id: 'FEAT-NEW-03',
      title: 'Arsitektur Kebijakan Publik & Tata Kelola Daerah Berbasis Data',
      author: 'Dr. Hendra Gunawan, M.Si.',
      affiliation: 'Fakultas Ilmu Sosial dan Ilmu Politik',
      year: '2026',
      subject: 'Hukum & Kebijakan Publik',
      formats: 'Cetak · E-Book',
      isbn: '978-623-7451-95-4',
      metricLabel: 'Buku Referensi · Edisi I',
      abstract:
        'Kajian empiris transformasi perumusan kebijakan daerah melalui analisis data sektoral, audit regulasi, dan penguatan akuntabilitas pelayanan publik.',
      spineTone: 'slate'
    }
  ],
  terlaris: [
    {
      id: 'FEAT-TOP-01',
      linkedBookId: 'PP-2026-003',
      title: 'Kedaulatan Pangan Nusantara: Analisis Pemodelan Presisi dan Agro-Teknologi',
      author: 'Prof. Dr. Ir. Siti Aminah, M.S.',
      affiliation: 'Pusat Studi Agribisnis Berkelanjutan',
      year: '2026',
      subject: 'Pertanian & Agroteknologi',
      formats: 'Cetak · E-Book',
      isbn: '978-623-7451-99-2',
      metricLabel: '996+ Eksemplar · 48 Sitasi',
      abstract:
        'Buku referensi tingkat lanjut yang memadukan pemodelan ekonometrika pangan nasional, pemantauan citra satelit Sentinel-2, dan sensor IoT irigasi presisi.',
      spineTone: 'forest'
    },
    {
      id: 'FEAT-TOP-02',
      title: 'Ekonometrika Terapan untuk Riset Keuangan & Kebijakan Moneter',
      author: 'Prof. Dr. Rahmat Hidayat, S.E., M.Sc.',
      affiliation: 'Fakultas Ekonomika dan Bisnis',
      year: '2025',
      subject: 'Ekonomi & Manajemen',
      formats: 'Cetak · E-Book',
      isbn: '978-623-7451-62-6',
      metricLabel: '740+ Eksemplar · 63 Sitasi',
      abstract:
        'Rujukan metodologis estimasi data panel dinamis, Vector Autoregression (VAR), dan interpretasi uji kointegrasi untuk peneliti pascasarjana ekonomi.',
      spineTone: 'emerald'
    },
    {
      id: 'FEAT-TOP-03',
      title: 'Fitofarmaka Tropis: Isolasi Senyawa Bioaktif & Standardisasi Ekstrak',
      author: 'Dr. Ratih Kumala, M.Si., Apt.',
      affiliation: 'Fakultas Farmasi & Sains Kesehatan',
      year: '2025',
      subject: 'Kesehatan & Farmasi',
      formats: 'Cetak · E-Book',
      isbn: '978-623-7451-58-9',
      metricLabel: '615+ Eksemplar · 39 Sitasi',
      abstract:
        'Protokol laboratorium komprehensif fraksinasi flavonoid, identifikasi kromatografi lapis tipis, serta uji toksisitas akut sediaan herbal endemik Indonesia.',
      spineTone: 'slate'
    }
  ],
  open_access: [
    {
      id: 'FEAT-OA-01',
      title: 'Pedoman Penyusunan Bahan Ajar Berbasis Outcome-Based Education (OBE)',
      author: 'Dr. Anwar Sadat, M.Si. & Dr. Farida Malik, M.Pd.',
      affiliation: 'Konsorsium Pengembang Kurikulum PT',
      year: '2026',
      subject: 'Pendidikan Tinggi',
      formats: 'Cetak · E-Book · Open Access',
      isbn: '978-623-7451-88-6',
      metricLabel: 'Lisensi CC BY-NC · Akses Terbuka',
      abstract:
        'Naskah rujukan terbuka bagi dosen dan tim penjaminan mutu program studi dalam merancang modul kuliah, rubrik penilaian, dan keselarasan capaian pembelajaran lulusan.',
      spineTone: 'emerald'
    },
    {
      id: 'FEAT-OA-02',
      title: 'Etika Kecerdasan Buatan dan Integritas Akademik di Perguruan Tinggi',
      author: 'Dr. Ahmad Ginanjar, M.Kom.',
      affiliation: 'Pusat Kajian Literasi Digital Akademik',
      year: '2026',
      subject: 'Ilmu Komputer & Etika Riset',
      formats: 'Cetak · E-Book · Open Access',
      isbn: '978-623-7451-90-9',
      metricLabel: 'Lisensi CC BY-NC · Google Scholar',
      abstract:
        'Bunga rampai kebijakan kampus mengenai pemanfaatan model bahasa besar yang bertanggung jawab, pencegahan fabrikasi sitasi, dan audit orisinalitas karya ilmiah.',
      spineTone: 'forest'
    },
    {
      id: 'FEAT-OA-03',
      title: 'Metodologi Konversi Disertasi dan Tesis Menjadi Monograf Ilmiah',
      author: 'Tim Dewan Redaksi Pradina Pustaka',
      affiliation: 'Pradina Pustaka Academic Press',
      year: '2025',
      subject: 'Metodologi Penulisan Ilmiah',
      formats: 'E-Book · Open Access',
      isbn: '978-623-7451-71-8',
      metricLabel: 'Panduan Penulis · Akses Terbuka',
      abstract:
        'Panduan teknis restrukturisasi bab laporan penelitian, pengayaan konteks teoretis, penghilangan gaya laporan administratif, dan pemenuhan standar BKD/KUM.',
      spineTone: 'slate'
    }
  ]
};

const SUBJECT_CATEGORIES = [
  {
    code: '01',
    name: 'Pendidikan & Keguruan',
    description: 'Buku ajar kurikulum OBE, pedagogi digital, dan asesmen pembelajaran.',
    searchKeyword: 'Pendidikan'
  },
  {
    code: '02',
    name: 'Sains, Teknik & Rekayasa',
    description: 'Monograf riset terapan, material maju, teknik kimia, dan manufaktur.',
    searchKeyword: 'Teknik'
  },
  {
    code: '03',
    name: 'Pertanian & Agroteknologi',
    description: 'Rujukan ketahanan pangan, pemodelan presisi, dan agribisnis.',
    searchKeyword: 'Pangan'
  },
  {
    code: '04',
    name: 'Kesehatan & Farmasi',
    description: 'Buku teks klinis, fitofarmaka Nusantara, dan kesehatan masyarakat.',
    searchKeyword: 'Farmasi'
  },
  {
    code: '05',
    name: 'Ekonomi & Manajemen',
    description: 'Ekonometrika terapan, keuangan publik, dan tata kelola bisnis.',
    searchKeyword: 'Ekonomi'
  },
  {
    code: '06',
    name: 'Hukum & Kebijakan Publik',
    description: 'Kajian tata negara, regulasi publik, dan sosiologi pembangunan.',
    searchKeyword: 'Publik'
  },
  {
    code: '07',
    name: 'Ilmu Komputer & AI',
    description: 'Rekayasa perangkat lunak, sains data, dan etika kecerdasan buatan.',
    searchKeyword: 'Digital'
  },
  {
    code: '08',
    name: 'Humaniora & Bahasa',
    description: 'Linguistik terapan, pengajaran bahasa, dan filsafat keilmuan.',
    searchKeyword: 'Bahasa'
  }
];

const PUBLISHING_STEPS = [
  {
    num: '01',
    title: 'Pengajuan & Telaah Substansi',
    description:
      'Verifikasi kelengkapan draf dan kesesuaian pedoman Dikti untuk buku ajar, monograf, hasil konversi tesis/disertasi, atau buku referensi.'
  },
  {
    num: '02',
    title: 'Penyuntingan & Uji Similarity',
    description:
      'Penyuntingan bahasa baku, penyelarasan sitasi (APA/IEEE), peer-review sejawat sesuai bidang ilmu, dan pengecekan Turnitin.'
  },
  {
    num: '03',
    title: 'Tata Letak, Sampul & ISBN',
    description:
      'Layout standar UNESCO lengkap dengan indeks serta glosarium, desain kover akademik, dan pengajuan ISBN resmi Perpusnas RI.'
  },
  {
    num: '04',
    title: 'Cetak, HKI & Indeksasi',
    description:
      'Produksi eksemplar bukti terbit, pencatatan Hak Cipta HKI Kemenkumham RI, rilis E-Book, serta indeksasi Google Scholar.'
  }
];

const TESTIMONIALS = [
  {
    quote:
      'Proses peer-review substantif dan penyuntingan istilah berjalan sistematis. Buku referensi kami terbit tepat sesuai kontrak untuk pelaporan BKD dan langsung terindeks di Google Scholar.',
    name: 'Prof. Dr. Ir. Siti Aminah, M.S.',
    role: 'Guru Besar Agribisnis · Pusat Studi Agribisnis Berkelanjutan'
  },
  {
    quote:
      'Dari tahap telaah hingga desain sampul, progres naskah terpantau jelas melalui sistem SIPTA. Tata letak buku ajar berstandar Dikti beserta glosarium disiapkan sangat rapi.',
    name: 'Dr. Andra Wijaya, M.Pd.',
    role: 'Dosen Pendidikan Bahasa · Universitas Sebelas Maret'
  },
  {
    quote:
      'Konversi riset kelompok mahasiswa dan dosen menjadi monograf ber-ISBN selesai sesuai tenggat waktu. Editor teknik memeriksa notasi rumus dan satuan ilmiah secara cermat.',
    name: 'Dr. Bambang Kusumo, S.T., M.Eng.',
    role: 'Lektor Kepala Teknik Kimia · Grup Riset Rekayasa Hijau'
  }
];

const ACADEMIC_AGENDA = [
  {
    id: 'AGENDA-01',
    type: 'Webinar Kepenulisan Akademik',
    dateLabel: '18 Juni 2026 · Daring via Zoom',
    title: 'Strategi Konversi Disertasi & Laporan Riset Menjadi Buku Referensi Ber-ISBN untuk Klaim BKD',
    summary:
      'Bedah teknis restrukturisasi naskah penelitian, standar kelengkapan bibliografi Dikti, serta alur pencatatan HKI Kemenkumham RI.',
    actionLabel: 'Ajukan Konsultasi Naskah',
    actionTarget: 'submission' as const
  },
  {
    id: 'AGENDA-02',
    type: 'Call for Book Chapters',
    dateLabel: 'Batas Naskah: 15 Agustus 2026 · ISBN Nasional',
    title: 'Panggilan Naskah Antologi: Inovasi Pembelajaran Berbasis AI & Riset Terapan Perguruan Tinggi',
    summary:
      'Terbuka bagi dosen dan peneliti lintas disiplin untuk kontribusi bab buku kolaboratif ber-ISBN Perpusnas RI beserta sertifikat penulis.',
    actionLabel: 'Lihat Slot Antologi',
    actionTarget: 'collab' as const
  }
];

const AFFILIATIONS = [
  { abbr: 'IKAPI', name: 'Anggota IKAPI Pusat & Jawa Tengah (No. 236/JTE/2022)' },
  { abbr: 'APPTI', name: 'Afiliasi Penerbit Perguruan Tinggi' },
  { abbr: 'Perpusnas RI', name: 'ISBN Resmi & Katalog Dalam Terbitan' },
  { abbr: 'Crossref / DOI', name: 'Registrasi Metadata Sitasi Digital' },
  { abbr: 'Google Scholar', name: 'Indeksasi Ilmiah & Play Books' },
  { abbr: 'Ditjen KI HKI', name: 'Pencatatan Hak Cipta Kemenkumham' }
];

export default function HomeAcademicBody({
  books,
  onSearchCatalog,
  onSelectSubject,
  onSelectBookDetail,
  onNavigateCatalog,
  onNavigateSubmission,
  onNavigateServices,
  onNavigateHki,
  onNavigateCollab
}: HomeAcademicBodyProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [activeCatalogTab, setActiveCatalogTab] = useState<FeaturedCategory>('terbaru');
  const [previewBook, setPreviewBook] = useState<ShowcaseBook | null>(null);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = heroSearch.trim();
    if (!cleaned) {
      onNavigateCatalog();
      return;
    }
    onSearchCatalog(cleaned);
  };

  const handleOpenFeaturedBook = (item: ShowcaseBook) => {
    const matchedRealBook = item.linkedBookId
      ? books.find(b => b.id.toLowerCase() === item.linkedBookId?.toLowerCase())
      : undefined;

    if (matchedRealBook) {
      onSelectBookDetail(matchedRealBook.id);
      return;
    }
    setPreviewBook(item);
  };

  const activeFeaturedList = FEATURED_CATALOG_DATA[activeCatalogTab];

  return (
    <div className="space-y-20 font-sans">
      {/* 1. HERO SECTION */}
      <section className="rounded-2xl bg-emerald-950 text-white overflow-hidden border border-emerald-900/80 shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 md:p-12 lg:p-14 flex flex-col justify-center space-y-7">
            <div className="space-y-4">
              <p className="text-xs font-medium text-amber-300 tracking-wide">
                Pradina Pustaka · Anggota IKAPI Pusat &amp; Jawa Tengah (No. 236/JTE/2022)
              </p>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.2] text-white text-balance">
                Menerbitkan Gagasan Akademik, Memperluas Dampak Keilmuan Nasional
              </h1>

              <p className="text-emerald-100/85 text-sm md:text-[15px] font-normal leading-relaxed max-w-xl">
                Penerbit buku ajar perguruan tinggi, monograf hasil riset, konversi tesis dan disertasi, serta buku referensi ber-ISBN resmi Perpustakaan Nasional RI untuk dosen, peneliti, dan akademisi.
              </p>
            </div>

            {/* Bilah Pencarian Cepat */}
            <div className="space-y-4 max-w-xl">
              <form
                onSubmit={handleHeroSearchSubmit}
                className="flex flex-col sm:flex-row gap-2 bg-white p-1.5 rounded-xl shadow-sm"
                role="search"
                aria-label="Pencarian cepat katalog buku akademik"
              >
                <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Cari judul buku, penulis, kata kunci, atau ISBN..."
                    className="w-full text-xs md:text-sm text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-medium px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cari Katalog
                </button>
              </form>

              {/* 2 CTA Utama */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onNavigateCatalog}
                  className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs px-5 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Jelajahi Katalog Buku</span>
                </button>
                <button
                  type="button"
                  onClick={onNavigateSubmission}
                  className="bg-emerald-900/90 hover:bg-emerald-800 text-white font-medium text-xs px-5 py-2.5 rounded-lg border border-emerald-700/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Kirim Naskah</span>
                  <ChevronRight className="h-4 w-4 text-amber-300" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-emerald-900">
            <img
              src={heroAcademicPressImg}
              alt="Koleksi buku akademik Pradina Pustaka"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
            <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-emerald-950 to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* 2. SOROTAN KATALOG BUKU */}
      <section className="space-y-6" aria-labelledby="featured-catalog-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="featured-catalog-heading"
              className="text-2xl font-bold tracking-tight text-emerald-950"
            >
              Sorotan Katalog Buku
            </h2>
            <p className="text-sm text-slate-600 font-normal">
              Pilihan buku ajar, monograf hasil penelitian, dan buku referensi ber-ISBN terbitan Pradina Pustaka.
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateCatalog}
            className="text-xs font-semibold text-emerald-900 hover:text-emerald-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Lihat Semua Katalog</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveCatalogTab('terbaru')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCatalogTab === 'terbaru'
                ? 'bg-emerald-900 text-white'
                : 'text-slate-600 hover:text-emerald-950 hover:bg-slate-100'
            }`}
          >
            Terbitan Terbaru
          </button>
          <button
            type="button"
            onClick={() => setActiveCatalogTab('terlaris')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCatalogTab === 'terlaris'
                ? 'bg-emerald-900 text-white'
                : 'text-slate-600 hover:text-emerald-950 hover:bg-slate-100'
            }`}
          >
            Paling Banyak Dikutip / Terlaris
          </button>
          <button
            type="button"
            onClick={() => setActiveCatalogTab('open_access')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCatalogTab === 'open_access'
                ? 'bg-emerald-900 text-white'
                : 'text-slate-600 hover:text-emerald-950 hover:bg-slate-100'
            }`}
          >
            Akses Terbuka (Open Access)
          </button>
        </div>

        {/* 3 Clean Book Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeFeaturedList.map((book) => {
            const coverBg =
              book.spineTone === 'emerald'
                ? 'bg-emerald-950'
                : book.spineTone === 'forest'
                ? 'bg-[#123d2a]'
                : 'bg-slate-900';

            return (
              <article
                key={book.id}
                className="bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col justify-between space-y-4 hover:border-emerald-700/40 transition-colors"
              >
                <div className="space-y-4">
                  {/* Minimalist Hardcover Visual */}
                  <button
                    type="button"
                    onClick={() => handleOpenFeaturedBook(book)}
                    className={`w-full aspect-[4/3] rounded-lg p-5 text-left flex flex-col justify-between relative overflow-hidden cursor-pointer group ${coverBg}`}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-black/25 pointer-events-none" />
                    <span className="text-[10px] font-mono text-amber-300/90 pl-2">
                      Pradina Pustaka · {book.year}
                    </span>

                    <h3 className="text-sm md:text-base font-bold leading-snug text-white group-hover:text-amber-200 transition-colors pl-2 line-clamp-3">
                      {book.title}
                    </h3>

                    <span className="text-[11px] text-emerald-100/80 pl-2 truncate">
                      {book.author}
                    </span>
                  </button>

                  {/* Clean Metadata */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span className="text-emerald-800 font-medium">{book.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{book.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{book.formats}</span>
                    </div>

                    <h4 className="text-base font-bold text-emerald-950 leading-snug">
                      {book.title}
                    </h4>

                    <p className="text-xs text-slate-700 font-medium">
                      {book.author}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    ISBN {book.isbn}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenFeaturedBook(book)}
                    className="text-xs font-semibold text-emerald-900 hover:text-amber-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{book.linkedBookId ? 'Halaman ISBN' : 'Ringkasan'}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. JELAJAH BERDASARKAN BIDANG ILMU (CLEAN DIRECTORY) */}
      <section className="space-y-6" aria-labelledby="browse-subject-heading">
        <div className="space-y-1">
          <h2
            id="browse-subject-heading"
            className="text-2xl font-bold tracking-tight text-emerald-950"
          >
            Jelajah Berdasarkan Bidang Ilmu
          </h2>
          <p className="text-sm text-slate-600 font-normal">
            Telusuri koleksi terbitan menurut rumpun disiplin ilmu perguruan tinggi di Indonesia.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-200">
          {SUBJECT_CATEGORIES.map((subject) => (
            <button
              key={subject.code}
              type="button"
              onClick={() => onSelectSubject(subject.searchKeyword)}
              className="text-left py-5 px-3 border-b border-slate-200 hover:bg-emerald-50/40 transition-colors flex flex-col justify-between space-y-2 group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-amber-600 font-semibold tabular-nums">
                  {subject.code}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-800 transition-colors" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-emerald-950 group-hover:text-emerald-800 transition-colors">
                  {subject.name}
                </h3>
                <p className="text-xs text-slate-500 font-normal leading-relaxed">
                  {subject.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. KEUNGGULAN PENERBIT & ALUR AKADEMIK (TANPA HARGA/PAKET) */}
      <section className="space-y-10" aria-labelledby="for-authors-heading">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-slate-200 pb-8">
          <div className="lg:col-span-6 space-y-2">
            <h2
              id="for-authors-heading"
              className="text-2xl font-bold tracking-tight text-emerald-950"
            >
              Keunggulan &amp; Alur Penerbitan Akademik
            </h2>
            <p className="text-sm text-slate-600 font-normal leading-relaxed">
              Proses kurasi ilmiah yang akuntabel bagi dosen dan peneliti untuk pemenuhan BKD, pengajuan angka kredit KUM, dan referensi kampus.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-3 divide-x divide-slate-200">
            <div className="pr-4 space-y-0.5">
              <span className="text-2xl md:text-3xl font-bold text-emerald-950 tabular-nums block">
                1.450+
              </span>
              <span className="text-xs text-slate-600 block">Judul Buku Terbit</span>
            </div>
            <div className="px-4 space-y-0.5">
              <span className="text-2xl md:text-3xl font-bold text-emerald-950 tabular-nums block">
                920+
              </span>
              <span className="text-xs text-slate-600 block">Penulis Bergabung</span>
            </div>
            <div className="pl-4 space-y-0.5">
              <span className="text-2xl md:text-3xl font-bold text-emerald-950 tabular-nums block">
                85+
              </span>
              <span className="text-xs text-slate-600 block">Mitra Perguruan Tinggi</span>
            </div>
          </div>
        </div>

        {/* 4 Langkah Penerbitan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PUBLISHING_STEPS.map((step) => (
            <div
              key={step.num}
              className="border-t-2 border-emerald-900/15 pt-4 space-y-2"
            >
              <span className="font-mono text-xs font-bold text-amber-600 tabular-nums block">
                {step.num}.
              </span>
              <h3 className="text-sm font-bold text-emerald-950">
                {step.title}
              </h3>
              <p className="text-xs text-slate-600 font-normal leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Ajakan Konversi Disertasi/Tesis & HKI */}
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-900/10 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-base md:text-lg font-bold text-emerald-950">
              Layanan Konversi Disertasi / Tesis &amp; Pencatatan HKI Kemenkumham
            </h3>
            <p className="text-xs md:text-sm text-slate-600 font-normal leading-relaxed">
              Tim redaksi membantu alih bentuk naskah tesis, disertasi, maupun laporan hibah penelitian menjadi monograf atau buku referensi ber-ISBN, dilengkapi pendampingan pendaftaran Hak Cipta (HKI).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onNavigateSubmission}
              className="bg-emerald-900 hover:bg-emerald-800 text-white font-medium text-xs px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ajukan Konversi Naskah
            </button>
            <button
              type="button"
              onClick={onNavigateHki}
              className="bg-white hover:bg-emerald-50 text-emerald-900 font-medium text-xs px-4 py-2.5 rounded-lg border border-emerald-900/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Persyaratan HKI
            </button>
            <button
              type="button"
              onClick={onNavigateServices}
              className="text-xs font-semibold text-emerald-900 hover:text-amber-700 px-2 py-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Menu Layanan →
            </button>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONI PENULIS & PAKAR */}
      <section className="space-y-6" aria-labelledby="testimonials-heading">
        <div className="space-y-1">
          <h2
            id="testimonials-heading"
            className="text-2xl font-bold tracking-tight text-emerald-950"
          >
            Testimoni Penulis &amp; Pakar
          </h2>
          <p className="text-sm text-slate-600 font-normal">
            Tanggapan dosen dan peneliti mengenai kecepatan telaah, mutu penyuntingan, serta ketepatan waktu terbit.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item, idx) => (
            <blockquote
              key={idx}
              className="border-t border-slate-200 pt-5 flex flex-col justify-between space-y-4"
            >
              <p className="text-xs md:text-sm text-slate-700 font-normal leading-relaxed">
                “{item.quote}”
              </p>
              <footer className="space-y-0.5">
                <cite className="not-italic text-xs font-bold text-emerald-950 block">
                  {item.name}
                </cite>
                <span className="text-[11px] text-slate-500 block">{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 6. BERITA & AGENDA AKADEMIK */}
      <section className="space-y-6" aria-labelledby="academic-agenda-heading">
        <div className="space-y-1">
          <h2
            id="academic-agenda-heading"
            className="text-2xl font-bold tracking-tight text-emerald-950"
          >
            Berita &amp; Agenda Akademik
          </h2>
          <p className="text-sm text-slate-600 font-normal">
            Jadwal lokakarya kepenulisan buku ajar dan panggilan naskah antologi nasional.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {ACADEMIC_AGENDA.map((agenda) => (
            <article
              key={agenda.id}
              className="border-t border-slate-200 pt-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-emerald-800">{agenda.type}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-amber-600" />
                    <span>{agenda.dateLabel}</span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-emerald-950 leading-snug">
                  {agenda.title}
                </h3>

                <p className="text-xs text-slate-600 font-normal leading-relaxed">
                  {agenda.summary}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    agenda.actionTarget === 'collab'
                      ? onNavigateCollab()
                      : onNavigateSubmission()
                  }
                  className="text-xs font-semibold text-emerald-900 hover:text-amber-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{agenda.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. MITRA, INDEKSASI, & AFILIASI */}
      <section
        className="border-t border-slate-200 pt-10 space-y-6"
        aria-labelledby="affiliations-heading"
      >
        <div className="space-y-1 max-w-2xl">
          <h2
            id="affiliations-heading"
            className="text-lg font-bold tracking-tight text-emerald-950"
          >
            Mitra, Indeksasi, &amp; Afiliasi Penerbitan
          </h2>
          <p className="text-xs text-slate-600 font-normal leading-relaxed">
            Terbitan Pradina Pustaka berada di bawah keanggotaan resmi organisasi penerbit nasional serta terindeks pada basis data rujukan ilmiah.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {AFFILIATIONS.map((aff) => (
            <div key={aff.abbr} className="space-y-1">
              <span className="text-sm font-bold text-emerald-950 block">
                {aff.abbr}
              </span>
              <span className="text-[11px] text-slate-500 font-normal block leading-snug">
                {aff.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Modal Preview Ringkas Buku Sorotan */}
      {previewBook && (
        <div className="fixed inset-0 bg-emerald-950/75 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 md:p-7 shadow-xl relative space-y-4 border border-slate-200">
            <button
              type="button"
              onClick={() => setPreviewBook(null)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-full cursor-pointer"
              aria-label="Tutup ringkasan buku"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-1.5 pr-8">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span className="font-medium text-emerald-800">{previewBook.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{previewBook.year}</span>
                <span aria-hidden="true">·</span>
                <span>{previewBook.formats}</span>
              </div>
              <h3 className="text-lg font-bold text-emerald-950 leading-snug">
                {previewBook.title}
              </h3>
              <p className="text-xs font-medium text-slate-700">
                {previewBook.author} — {previewBook.affiliation}
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2">
              <p className="text-xs text-slate-600 font-normal leading-relaxed">
                {previewBook.abstract}
              </p>
              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>ISBN: {previewBook.isbn}</span>
                <span>{previewBook.metricLabel}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const titleToSearch = previewBook.subject.split(' ')[0];
                  setPreviewBook(null);
                  onSearchCatalog(titleToSearch);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-medium cursor-pointer"
              >
                Telusuri di Katalog
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewBook(null);
                  onNavigateSubmission();
                }}
                className="px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
              >
                <FileText className="h-3.5 w-3.5 text-amber-300" />
                <span>Terbitkan Karya Serupa</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
