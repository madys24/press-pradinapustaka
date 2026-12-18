import { 
  BookProject, CollabProject, PublishPackage, 
  FreelanceBookAssignment, FreelancePayoutRecord, FreelanceStageProgress, PortalUser,
  HkiRegistration
} from './types';

export const INITIAL_BOOK_PROJECTS: BookProject[] = [
  {
    id: 'PP-2026-001',
    title: 'Metode Pengajaran Bahasa Indonesia di Era Digital',
    author: 'Dr. Andra Wijaya, M.Pd.',
    type: 'mandiri',
    genre: 'Buku Ajar Perkuliahan',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    synopsis: 'Buku ajar komprehensif ini dirancang khusus untuk mahasiswa S1 Keguruan dan Pendidikan Bahasa Indonesia. Membahas integrasi kecerdasan buatan dalam menyusun bahan ajar, penerapan kurikulum merdeka berbasis luaran (OBE), serta metode asesmen interaktif agar pembelajaran lebih partisipatif di era digital.',
    currentStep: 6, // Desain Sampul
    startDate: '2026-03-15',
    targetCompleteDate: '2026-07-20',
    percentage: 65,
    editorNote: 'Kelayakan substantif sangat baik setelah draf dinilai oleh reviewer bidang pendidikan. Saat ini layout isi setebal 248 halaman ukuran UNESCO sesuai standar Dikti telah dikonfirmasi dan disetujui penulis. Kami sedang memproses pilihan alternatif kover bermotif siluet akademis formal sebelum mengajukan ISBN resmi ke Perpustakaan Nasional.',
    pricePrint: 82000,
    priceEbook: 42000,
    isbnStatus: 'pengajuan',
    isbnNumber: 'Dalam Pengurusan Anggota IKAPI / Perpusnas RI',
    ratings: 4.7,
    salesCountPrint: 68,
    salesCountEbook: 104,
    authorBio: 'Dr. Andra Wijaya, M.Pd. adalah dosen pengembang kurikulum pendidikan bahasa di Universitas Sebelas Maret. Aktif melakukan penelitian pedagogi digital dan sering diundang sebagai pembicara seminar penulisan buku ajar nasional.',
    authorPhoto: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
    authorCitations: [
      'Gema Aksara Merapi (Novel Sosial - Penerbit Pradina Pustaka, 2024)',
      'Pedagogi Kritis dalam Pembelajaran Hibrida (Jurnal Ilmiah Pendidikan, Vol 12, No 2, 2025)'
    ],
    previewPages: [
      { title: 'Halaman Judul Utama', content: 'METODE PENGAJARAN BAHASA INDONESIA DI ERA DIGITAL\n\nBuku Ajar untuk Pendidikan Tinggi (S1)\nKarya: Dr. Andra Wijaya, M.Pd.\n\nEdisi Pertama - Beban Kerja Dosen (BKD) Mandiri\n\n--- PENERBIT PRADINA PUSTAKA ---' },
      { title: 'Daftar Isi Lengkap', content: 'DAFTAR ISI BUKU AJAR:\n\n- Bab 1: Transformasi Pendidikan Bahasa di Era Revolusi Industri 4.0\n- Bab 2: Merancang Rencana Pembelajaran Semester (RPS) berbasis OBE\n- Bab 3: Pemanfaatan Platform AI & Multimedia Interaktif\n- Bab 4: Strategi Evaluasi Pembelajaran Bahasa dan Asesmen Autentik' },
      { title: 'Bab I: Transformasi', content: 'Bab 1: Transformasi Pendidikan Bahasa di Era Revolusi Industri 4.0\n\nPendidikan konvensional yang mengandalkan ceramah satu arah mulai kehilangan relevansinya di hadapan mahasiswa Generasi Z yang fasih gawai. Oleh karena itu, pengajaran Bahasa Indonesia di perguruan tinggi harus direposisi bukan sekadar penyampaian aturan tata bahasa (sintaksis), melainkan sebagai sarana mengasah nalar kritis dan literasi digital.' },
      { title: 'Bab II: Kurikulum OBE', content: 'Bab 2: Merancang Rencana Pembelajaran Semester (RPS) berbasis Outcome-Based Education (OBE)\n\nPrinsip OBE menitikberatkan pada apa yang mampu dikerjakan mahasiswa di akhir masa perkuliahan. Luaran pembelajaran mencakup kemampuan menulis artikel opini ilmiah populer, menceritakan kembali sejarah sastra, hingga menganalisis wacana media massa.' },
      { title: 'Tentang Penulis', content: 'Pradina Pustaka Akademik\n\nDr. Andra Wijaya berkomitmen menghadirkan referensi perkuliahan berkualitas tinggi yang aplikatif guna mendukung kriteria penilaian kinerja mutu dosen dan kemudahan bahan ajar mahasiswa.' }
    ],
    milestones: [
      { step: 1, title: 'Inisiasi & Review Ilmiah', description: 'Pengecekan kesesuaian draf naskah dengan pedoman buku ajar Kemendikbudristek.', status: 'completed', updatedAt: '2026-03-18', updatedBy: 'Dewan Redaksi Akademis', notes: 'Draf dinilai sangat solid, memenuhi syarat minimal ketebalan buku ajar 200 halaman.' },
      { step: 2, title: 'Administrasi & Verifikasi KUM', description: 'Tanda tangan kontrak penerbitan formal untuk pelaporan Beban Kerja Dosen (BKD).', status: 'completed', updatedAt: '2026-03-22', updatedBy: 'Divisi Kerjasama Kampus', notes: 'Kontrak paket KUM Akademik disahkan. Sertifikat kepengarangan awal diterbitkan untuk klaim poin.' },
      { step: 3, title: 'Reviewer Eksternal & Editing', description: 'Pemeriksaan ejaan baku, sitasi (APA/IEEE style), serta keterbacaan paragraf pedagogis.', status: 'completed', updatedAt: '2026-04-12', updatedBy: 'Prof. Dr. Bambang (Reviewer Sejawat)', notes: 'Proses peer-review sejawat selesai. Penyetujuan hasil revisi naskah telah ditandatangani.' },
      { step: 4, title: 'Proofreading Antik-Saltik', description: 'Penyelarasan kata serapan ilmiah dan istilah komputerisasi agar bebas sanksi plagiarisme.', status: 'completed', updatedAt: '2026-04-28', updatedBy: 'Tim Proofreader Akademis', notes: 'Similiarity check dengan Turnitin menunjukkan hasil indeks 12% (aman di bawah standar batas 20%).' },
      { step: 5, title: 'Tata Letak / Layouting Dikti', description: 'Penyusunan margin formal unesco (15.5 x 23 cm) lengkap dengan indeks pustaka.', status: 'completed', updatedAt: '2026-05-20', updatedBy: 'Rizki Pratama (Spesialis Layout)', notes: 'Tata letak fix setebal 248 halaman. Glosarium dan Indeks Subjek berhasil diintegrasikan.' },
      { step: 6, title: 'Desain Sampul Akademis', description: 'Pembuatan konsep kover buku depan, punggung, dan belakang bernuansa edukatif profesional.', status: 'ongoing', updatedAt: '2026-06-08', updatedBy: 'Yudi Design (Ilustrator Kampus)', notes: 'Konsep alternatif 2 dengan ilustrasi jembatan ilmu kombinasi ikon siber sedang direviu oleh Dekanat.' },
      { step: 7, title: 'Pendaftaran ISBN & Surat KPT', description: 'Pendaftaran ke Perpustakaan Nasional RI untuk penerbitan nomor pengenal internasional berbarcode.', status: 'pending', notes: 'Menunggu dokumen persetujuan kover final dan data pengantar rektorat.' },
      { step: 8, title: 'Registrasi Hak Cipta HKI', description: 'Pendaftaran surat pencatatan ciptaan resmi ke Ditjen KI Kemenkumham untuk perlindungan hak cipta.', status: 'pending', notes: 'Akan diproses bersamaan dengan pengajuan ISBN untuk melipatgandakan nilai poin kredit.' },
      { step: 9, title: 'Cetak dummy & Publikasi', description: 'Pencetakan contoh kelayakan perpustakaan kampus dan penyerahan royalti digital.', status: 'pending', notes: 'Distribusi otomatis ke 5 perpustakaan rujukan perguruan tinggi.' }
    ],
    updatesLog: [
      { date: '2026-06-08', message: 'Desainer kover mengirim purwarupa kover alternatif kedua bercorak biru-emas formal.', iconType: 'edit' },
      { date: '2026-05-20', message: 'Spesialis layout merampungkan glosarium istilah pendidikan dan indeks subjek abjad.', iconType: 'document' },
      { date: '2026-04-28', message: 'Uji plagiasi awal via Turnitin diselesaikan, kemiripan naskah terdeteksi 12% (Lolos Batas Maksimum).', iconType: 'check' },
      { date: '2026-03-22', message: 'Kontrak penerbitan disahkan, surat keterangan dalam proses terbit (SKT) dikirim ke pelaporan BKD.', iconType: 'legal' }
    ],
    comments: [
      { id: '1', sender: 'editor', senderName: 'Prof. Bambang (Reviewer Ahli)', message: 'Halo Pak Andra, draf metodologi pada Bab 3 sudah saya telaah. Secara umum sudah sangat baik, silakan ditambahkan tabel perbandingan antara Moodle dan Google Classroom untuk kemudahan mahasiswa mendalami materi.', timestamp: '2026-06-08 10:45' },
      { id: '2', sender: 'author', senderName: 'Dr. Andra Wijaya, M.Pd.', message: 'Saran yang sangat berharga Prof. Tabel komparasi kuantitatif tersebut telah saya siapkan dan saya minta tim layouter menyisipkannya di halaman 112. Mohon bisa dicek kembali.', timestamp: '2026-06-09 14:20' },
      { id: '3', sender: 'editor', senderName: 'Amelia S. (Editor Pendamping)', message: 'Tabel perbandingan sudah dimasukkan dengan rapi Pak. Layout bab 3 sudah konsisten dan siap dialihkan ke bagian desainer kover.', timestamp: '2026-06-10 09:15' }
    ]
  },
  {
    id: 'PP-2026-002',
    title: 'Sintesis Material Nano dan Aplikasinya pada Pengolahan Limbah Cair',
    author: 'Tim Riset Mahasiswa Teknik Kimia',
    coAuthors: ['Syafira Dinata, S.T.', 'Anjas Pratama', 'Siti Rahma', 'Yudi Hartono', '9 Peneliti Muda'],
    type: 'kolaborasi',
    genre: 'Buku Monograf Hasil Riset',
    coverImage: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=800&q=80',
    synopsis: 'Buku monograf ilmiah hasil kolaborasi penelitian kelompok mahasiswa akhir dan dosen pembimbing. Buku ini mengevaluasi sintesis fungsionalisasi partikel nano magnetik dari abu sekam padi lokal untuk mereduksi kontaminan logam berat berbahaya di sungai industri industri berat Jawa Tengah.',
    currentStep: 3, // Editing
    startDate: '2026-05-01',
    targetCompleteDate: '2026-08-15',
    percentage: 30,
    editorNote: 'Seluruh data laboratorium dan analisis spektrum SEM/FTIR dari 13 kontributor mahasiswa periset telah terkumpul lengkap. Layout monograf diformat sesuai standar publikasi ilmiah Dikti. Tim editor sedang menyelaraskan notasi matematika, satuan SI, dan kelengkapan daftar pustaka agar lolos uji peer-review asosiasi teknik.',
    pricePrint: 95000,
    priceEbook: 45000,
    isbnStatus: 'pengajuan',
    isbnNumber: 'Proses Penyusunan Katalog Bibliografi Anggota IKAPI',
    ratings: 4.8,
    salesCountPrint: 42,
    salesCountEbook: 65,
    authorBio: 'Grup Riset Rekayasa Hijau Universitas Sebelas Maret beranggotakan para mahasiswa pascasarjana dan undergraduate yang fokus menerapkan pemodelan senyawa kimia ramah lingkungan menghadapi polusi modern.',
    authorPhoto: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=400&q=80',
    authorCitations: [
      'Studi Kinetika Adsorpsi Karbon Aktif (Jurnal Energi & Lingkungan Nasional, 2024)',
      'Green Chemistry: Reduksi Air Limbah (Jurnal Kimia Terapan Nusantara, Vol 8, 2025)'
    ],
    previewPages: [
      { title: 'Kover Dalam', content: 'SINTESIS MATERIAL NANO DAN APLIKASINYA\nPADA PENGOLAHAN LIMBAH CAIR\n\nBuku Monograf Penelitian Terapan\nTim Riset Mahasiswa Kimia UNS\n\n--- PENERBIT PRADINA PUSTAKA ---' },
      { title: 'Prakata Dosen Pembimbing', content: 'PRAKATA PEMBIMBING AKADEMIK:\n\nMonograf ini membuktikan bahwa dedikasi mahasiswa di laboratorium tidak berakhir sebagai tumpukan skripsi usang di perpustakaan fakultas, melainkan menjadi referensi sains terdaftar yang bernilai guna tinggi bagi praktisi industri hijau.' },
      { title: 'Bab I: Karakterisasi', content: 'Bab 1: Sintesis & Karakterisasi Partikel Magnetik Nano\nOleh Syafira Dinata, S.T.\n\nAbu sekam padi diekstraksi menggunakan larutan asam pekat untuk mengekstrak silika aktif. Partikel besi oksida (FeO) kemudian diko-presipitasikan dengan penambahan urea terkendali pada temperatur konstan 80 derajat celsius.' },
      { title: 'Bab III: Hasil Adsorpsi', content: 'Bab 3: Efisiensi Adsorpsi Logam Timbal (Pb) & Kadmium (Cd)\n\nMelalui pengondisian pH optimum sebesar 6, partikel nano berbasis bio-silika mampu mengadsorpsi ion logam berat Pb hingga mencapai kapasitas maksimal 184 mg per gram adsorben dalam waktu kontak 45 menit.' },
      { title: 'Daftar Pustaka Utama', content: 'Pustaka Rujukan Ilmiah:\n[1] Bard, A. J., & Faulkner, L. R. (2001). Electrochemical Methods: Fundamentals and Applications.\n[2] Pradina, S. (2023). Adsorben Berbasis Biomassa Nusantara.' }
    ],
    milestones: [
      { step: 1, title: 'Inisiasi & Review Ilmiah', description: 'Pemeriksaan standar penulisan draf monograf ilmiah sesuai standar akreditasi SINTA.', status: 'completed', updatedAt: '2026-05-15', updatedBy: 'Tim Kurasi Riset', notes: 'Dinyatakan lolos kelayakan struktur metodologis dan orisinalitas riset terapan.' },
      { step: 2, title: 'Administrasi & Verifikasi KUM', description: 'Pengurusan administrasi biaya patungan publikasi bagi mahasiswa bersubsidi dana fakultas.', status: 'completed', updatedAt: '2026-05-25', updatedBy: 'Divisi Keuangan Instansi', notes: 'Dana hibah mahasiswa penelitian terverifikasi. Kemitraan royalty split disetujui bersama pembimbing.' },
      { step: 3, title: 'Reviewer Eksternal & Editing', description: 'Pemeriksaan kesamaan rumus fisika, tata peristilahan asing berbahasa Inggris, dan tata kalimat.', status: 'ongoing', updatedAt: '2026-06-07', updatedBy: 'Dr. Bambang Kusumo (Senior Editor Teknik)', notes: 'Proses editing bab 1 hingga 5. Penyelarasan format tabel agar serasi dengan layout standar.' },
      { step: 4, title: 'Proofreading Antik-Saltik', description: 'Turnitin similarity test akhir dan pembenahan referensi endnote/mendely.', status: 'pending', notes: 'Dijadwalkan segera setelah proses penataan notasi rumus selesai.' },
      { step: 5, title: 'Tata Letak / Layouting Dikti', description: 'Tata letak presisi gambar grafik instrumen sains, diagram alir proses, dan legenda tabel.', status: 'pending', notes: '-' },
      { step: 6, title: 'Desain Sampul Akademis', description: 'Pembuatan kover bernuansa teknologi molekuler nanoteknologi berwibawa.', status: 'pending', notes: '-' },
      { step: 7, title: 'Pendaftaran ISBN & Surat KPT', description: 'Pengurusan katalog metadata isbn Perpusnas sebagai karya ilmiah sah.', status: 'pending', notes: '-' },
      { step: 8, title: 'Registrasi Hak Cipta HKI', description: 'Pengurusan HKI untuk melindungi kontribusi kekayaan intelektual mahasiswa.', status: 'pending', notes: '-' },
      { step: 9, title: 'Cetak dummy & Publikasi', description: 'Cetak fisik softcover premium lux sebagai bukti pengerjaan skripsi/skor wisuda.', status: 'pending', notes: '-' }
    ],
    updatesLog: [
      { date: '2026-06-07', message: 'Editor teknik memulai sinkronisasi referensi bibliografi agar sesuai dengan gaya rujukan Harvard / APA.', iconType: 'edit' },
      { date: '2026-05-25', message: 'Pencairan subsidi riset universitas dikonfirmasi pihak administrasi program studi.', iconType: 'legal' },
      { date: '2026-05-15', message: 'Lembar orisinalitas naskah ditandatangani Dekan Fakultas Teknik.', iconType: 'check' }
    ],
    comments: [
      { id: '1', sender: 'editor', senderName: 'Dr. Bambang Kusumo (Editor Teknik)', message: 'Halo pembimbing dan adik-adik mahasiswa, gambar grafik SEM pada Bab 2 draf kelihatannya resolusinya pecah. Mohon dikirimkan file mentah berformat .PNG beresolusi minimal 300 DPI ya agar cetakannya tajam.', timestamp: '2026-06-08 09:00' }
    ]
  },
  {
    id: 'PP-2026-003',
    title: 'Kedaulatan Pangan Nusantara: Analisis Pemodelan Presisi dan Agro-Teknologi',
    author: 'Prof. Dr. Ir. Siti Aminah, M.S.',
    type: 'mandiri',
    genre: 'Buku Referensi Ilmiah',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    synopsis: 'Buku referensi standar ilmiah tingkat lanjut (KUM A / Golongan IV). Mengkaji secara holistik pemodelan ekonometrika pangan presisi nasional, pemanfaatan citra satelit Sentinel-2 untuk memprediksi masa panen padi, serta mitigasi risiko ketidakpastian iklim ekstrem di wilayah pesisir.',
    currentStep: 9, // Terbit & Dipasarkan
    startDate: '2025-11-10',
    targetCompleteDate: '2026-03-10',
    percentage: 100,
    editorNote: 'Buku referensi ilmiah prestisius ini telah meraih kelayakan publikasi nasional tinggi. Telah dicetak sebanyak 500 eksemplar dalam format hardcover berlogo emboss emas khusus instansi. Tersedia secara luas dalam bentuk digital Google Play Books & terindeks langsung di Google Scholar dan SINTA. KUM akademik 40 poin berhasil dicatatkan penulis.',
    pricePrint: 68000,
    priceEbook: 35000,
    isbnStatus: 'terbit',
    isbnNumber: '978-623-7451-99-2',
    ratings: 4.9,
    salesCountPrint: 384,
    salesCountEbook: 612,
    authorBio: 'Prof. Dr. Ir. Siti Aminah, M.S. adalah Kepala Pusat Studi Agribisnis Berkelanjutan. Peneliti senior yang menyumbangkan gagasan kebijakan agro-teknologi nasional untuk Kementerian Pertanian Republik Indonesia.',
    authorPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    authorCitations: [
      'Gumpalan Embun Pagi (Kumpulan Puisi - Pradina Pustaka, 2023)',
      'Model Prediksi Kekeringan Wilayah Tropis (Journal of Agricultural Science, Vol 45, 2022)'
    ],
    previewPages: [
      { title: 'Kover Depan Buku', content: 'KEDAULATAN PANGAN NUSANTARA\nAnalisis Pemodelan Presisi dan Agro-Teknologi\n\nBuku Referensi Akademis Lanjutan\nProf. Dr. Ir. Siti Aminah, M.S.\n\n--- PENERBIT PRADINA PUSTAKA ---' },
      { title: 'Halaman Hak Cipta Kemenkumham', content: 'Sertifikat Hak Kekayaan Intelektual (HKI):\nNomor Pencatatan Ciptaan: EC00202604921\nDilindungi oleh Undang-Undang No. 28 Tahun 2014 tentang Hak Cipta.' },
      { title: 'Bab I: Ketahanan Makro', content: 'Bab 1: Elastisitas Penawaran Beras Nasional di Era Global\n\nPenelitian ini berfokus pada dinamika sensitivitas penawaran beras terhadap fluktuasi harga input sarana produksi pertanian seperti pupuk bersubsidi dan obat hama organik. Model estimasi dikalibrasi menggunakan data historis 20 tahun terakhir.' },
      { title: 'Bab IV: Agroklimat', content: 'Bab 4: Penerapan IoT Sensor Tanah untuk Irigasi Presisi\n\nIntegrasi sensor soil-moisture real-time berbasis jaringan nirkabel LoraWAN terbukti mampu menekan pemborosan volume air irigasi di area persawahan kering hingga 34.2% tanpa menurunkan produktivitas bulanan rumpun padi.' },
      { title: 'Halaman Indeks Pustaka', content: 'Kedaulatan Pangan Berkelanjutan\n\nBuku ini wajib menjadi pegangan dosen pertanian, mahasiswa pascasarjana, pembuat keputusan daerah, serta lembaga riset pangan nasional.' }
    ],
    milestones: [
      { step: 1, title: 'Inisiasi & Review Ilmiah', description: 'Verifikasi kelayakan naskah rujukan ilmiah oleh reviewer eksternal ahli mumpuni.', status: 'completed', updatedAt: '2025-11-15' },
      { step: 2, title: 'Administrasi & Verifikasi KUM', description: 'Penandatanganan berkas pendaftaran BKD dan sertifikasi kepengarangan akademik.', status: 'completed', updatedAt: '2025-11-20' },
      { step: 3, title: 'Reviewer Eksternal & Editing', description: 'Penyuntingan substantif tata istilah sains dan penyelarasan standar penulisan daftar rujukan.', status: 'completed', updatedAt: '2025-12-15' },
      { step: 4, title: 'Proofreading Antik-Saltik', description: 'Uji kesamaan Turnitin (Hasil: 8% kemiripan) dan peninjauan keaslian data ekonometrika.', status: 'completed', updatedAt: '2025-12-28' },
      { step: 5, title: 'Tata Letak / Layouting Dikti', description: 'Penyusunan tata letak unesco dengan struktur referensi mutakhir dan perapian galeri gambar.', status: 'completed', updatedAt: '2026-01-15' },
      { step: 6, title: 'Desain Sampul Akademis', description: 'Pembuatan kover premium dwi-warna berlatar sawah rekayasa hijau berlogo universitas.', status: 'completed', updatedAt: '2026-01-30' },
      { step: 7, title: 'Pendaftaran ISBN & Surat KPT', description: 'ISBN Terdaftar Resmi oleh Perpustakaan Nasional RI berbarcode global.', status: 'completed', updatedAt: '2026-02-14', notes: 'ISBN Resmi Sukses Terbit: 978-623-7451-99-2' },
      { step: 8, title: 'Registrasi Hak Cipta HKI', description: 'Surat pencatatan ciptaan HKI resmi dari Kemenkumham rampung diproses.', status: 'completed', updatedAt: '2026-02-22', notes: 'HKI Terkejar: No Ciptaan EC00202604921' },
      { step: 9, title: 'Cetak dummy & Publikasi', description: 'Pencetakan massal 500 eksemplar hardcover mewah berlaminasi UV dan distribusi e-book Google Scholar.', status: 'completed', updatedAt: '2026-03-10', notes: 'Buku didistribusikan resmi ke 15 perpustakaan universitas utama Indonesia.' }
    ],
    updatesLog: [
      { date: '2026-03-10', message: 'Selamat atas keberhasilan terbitnya naskah rujukan Prof. Siti! Buku dikirim ke perpusnas & institusi rujukan.', iconType: 'check' },
      { date: '2026-02-22', message: 'Ditjen Kekayaan Intelektual menerbitkan Surat Pencatatan Ciptaan Hak Cipta EC00202604921.', iconType: 'legal' },
      { date: '2026-02-14', message: 'Perpustakaan Nasional RI menyetujui penerbitan nomor ISBN 978-623-7451-99-2.', iconType: 'document' }
    ],
    comments: [
      { id: '1', sender: 'editor', senderName: 'Pradina Admin Akademik', message: 'Sebuah kehormatan besar bagi Pradina Pustaka dapat membantu penerbitan karya referensi agroteknologi penting dari Prof. Siti. Laporan unggah indeks Google Scholar dan SINTA telah dirilis di portal dosen.', timestamp: '2026-03-10 16:30' },
      { id: '2', sender: 'author', senderName: 'Prof. Dr. Ir. Siti Aminah, M.S.', message: 'Sangat puas dengan gerak cepat dan profesionalisme penerbit Pradina. Layanan peer-review substantifnya sangat membantu meningkatkan bobot nilai angka kredit kenaikan pangkat saya. Terima kasih!', timestamp: '2026-03-11 08:15' }
    ]
  }
];

export const INITIAL_COLLAB_PROJECTS: CollabProject[] = [
  {
    id: 'CLB-001',
    title: 'Inovasi Pembelajaran Berbasis AI di Era Society 5.0',
    genre: 'Antologi Gagasan Akademisi & Dosen Nasional',
    synopsis: 'Buku kumpulan esai ilmiah dan modul pembelajaran taktis kolaboratif dosen seluruh Indonesia. Membahas formulasi regulasi etis pemanfaatan ChatGPT, rancangan evaluasi naskah otomatis, serta optimalisasi virtual classroom untuk mendongkrak keaktifan perkuliahan mahasiswa.',
    coverImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
    editorName: 'Dr. Anwar Sadat, M.Si. (Sosiolog Pendidikan)',
    slotsTotal: 25,
    slotsFilled: 21,
    feePerSlot: 150000,
    benefits: [
      '1 Buku bukti terbit fisik hardcover ber-ISBN Nasional',
      'E-Sertifikat Kontributor Penulis Akademis Nasional (Klaim KUM BKD)',
      'Asistensi layout standar template Dikti & penyelerasan gaya referensi otomatis',
      'Sertifikat keaslian bebas plagiasi komparatif (Turnitin Similarity)',
      'Bagi hasil royalty penjualan cetak terdistribusi reguler'
    ],
    registeredAuthors: ['Prof. Dr. Handoko', 'Dr. Farida Malik', 'Ahmad Ginanjar, M.Pd.', 'Dian Lestari', 'Dosen Kampus 1', 'Dosen Kampus 2'],
    status: 'open',
    targetPublishDate: '2026-09-10',
    chapters: [
      {
        id: 'CH-001',
        title: 'Urgensi Etika ChatGPT dalam Dunia Akademis',
        assignedAuthor: 'Prof. Dr. Handoko',
        subChapters: [
          { title: 'Batasan Penggunaan AI', description: 'Bagaimana membedakan bantuan penulisan penunjang ide dan tindakan plagiarisme ilmiah murni.' },
          { title: 'Kebijakan Kampus Global', description: 'Tinjauan kurikulum Oxford & MIT tentang penggunaan AI generatif dalam perkuliahan.' }
        ]
      },
      {
        id: 'CH-002',
        title: 'Evaluasi Esai Otomatis dengan Model Bahasa Besar',
        assignedAuthor: 'Dr. Farida Malik',
        subChapters: [
          { title: 'Teknik Desain Prompt Evaluasi', description: 'Formulasi prompt engineering penilai rubrik kognitif terstandarisasi Dikti.' },
          { title: 'Uji Validitas Skor AI vs Dosen Manusia', description: 'Studi komparatif bias penaksiran nilai tugas akhir mahasiswa.' }
        ]
      },
      {
        id: 'CH-003',
        title: 'Mendesain Aktivitas Kelas Virtual Interaktif',
        assignedAuthor: 'Ahmad Ginanjar, M.Pd.',
        subChapters: [
          { title: 'Gamifikasi Aktivitas Online', description: 'Menyuntikkan tantangan realtime untuk meminimalkan keletihan belajar.' }
        ]
      },
      {
        id: 'CH-004',
        title: 'Pengembangan Kurikulum Berbasis AI di Perguruan Tinggi',
        subChapters: [
          { title: 'Penyesuaian Learning Outcomes', description: 'Menyusun ulang capaian pembelajaran lulusan agar relevan dengan teknologi otomasi cerdas.' }
        ]
      },
      {
        id: 'CH-005',
        title: 'Kebijakan Keamanan Data Nilai & Riwayat Belajar',
        subChapters: [
          { title: 'Enkripsi Hasil Ujian Otomatis', description: 'Memproteksi integritas pangkalan data mahasiswa luar luring dari kebocoran.' }
        ]
      },
      {
        id: 'CH-006',
        title: 'Metode Pembelajaran Hibrida Terintegrasi AI',
        subChapters: [
          { title: 'Penggabungan Synchronous & Asynchronous', description: 'Rancangan jadwal dan fasilitasi instruktur pendamping cerdas non-stop.' }
        ]
      }
    ]
  },
  {
    id: 'CLB-002',
    title: 'Eksplorasi Farmakologi Herbal Nusantara',
    genre: 'Kumpulan Riset Laboratorium Mahasiswa & Dosen',
    synopsis: 'Membuka kesempatan kolaborasi riset nasional bagi mahasiswa tingkat akhir, asisten laboratorium, dan dosen muda rumpun Farmasi/Biologi. Menganalisis senyawa fitokimia aktif ekstrak daun obat endemik serta optimasi enkapsulasi nanopartikel sebagai rujukan formulasi obat paten lokal.',
    coverImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80',
    editorName: 'Dr. Ratih Kumala, Apt. (Pakar Fitofarmaka)',
    slotsTotal: 15,
    slotsFilled: 11,
    feePerSlot: 220000,
    benefits: [
      '2 Buku cetak monograf ber-ISBN Perpustakaan Nasional',
      'Surat keterangan kontribusi penelitian dari Pusat Riset SINTA',
      'Mendapatkan review substantif setara peer-review jurnal ilmiah nasional S-3',
      'Sertifikat perlindungan hak cipta pencatatan (HKI Kemenkumham) kolektif',
      'Undangan panelis utama bedah riset nasional virtual yang diakui universitas'
    ],
    registeredAuthors: ['Apriadi, S.Farm', 'Susi Susanti', 'Iwan Falsafah, M.Sc', 'Lina Amalia'],
    status: 'open',
    targetPublishDate: '2026-10-05',
    chapters: [
      {
        id: 'CH-201',
        title: 'Skrining Fitokimia Daun Kelor Lokal Jurnal SINTA',
        assignedAuthor: 'Apriadi, S.Farm',
        subChapters: [
          { title: 'Ekstraksi Pelarut Polar-Nonpolar', description: 'Uji efektivitas maserasi dingin vs refluks bertingkat terhadap kadar senyawa aktif.' },
          { title: 'Identifikasi Flavonoid Aktif', description: 'Analisis kromatografi lapis tipis untuk fraksinasi anti-oksidan.' }
        ]
      },
      {
        id: 'CH-202',
        title: 'Antioksidan Enkapsulasi Nanopartikel Kitosan',
        assignedAuthor: 'Susi Susanti',
        subChapters: [
          { title: 'Sintesis Kitosan Nanomaterial', description: 'Formulasi ukuran partikel di bawah 150 nm dengan stabilizer laktosa.' }
        ]
      },
      {
        id: 'CH-203',
        title: 'Kandungan Saponin Ekstrak Tanaman Liar Lerak',
        subChapters: [
          { title: 'Karakteristik Buih Saponin', description: 'Pengukuran tegangan permukaan busa lerak sebagai deterjen alami ramah lingkungan.' }
        ]
      },
      {
        id: 'CH-204',
        title: 'Formulasi Sediaan Salep Luka Daun Sirih Merah',
        subChapters: [
          { title: 'Daya Hambat Bakteri Salep', description: 'Uji zona bening sediaan salep terhadap biakan Staphylococcus aureus.' }
        ]
      },
      {
        id: 'CH-205',
        title: 'Uji Toksisitas Akut Fitofarmaka Endemik Papua',
        subChapters: [
          { title: 'Penentuan Nilai LD50', description: 'Menghitung dosis letal rata-rata sediaan ekstrak pada mencit model laboratorium.' }
        ]
      }
    ]
  },
  {
    id: 'CLB-003',
    title: 'Indonesia Emas 2045: Peta Jalan Pembangunan Berkelanjutan',
    genre: 'Esai Solutif Ilmiah Mahasiswa Pascasarjana',
    synopsis: 'Kompilasi pemecahan masalah (problem-solving) sosio-ekonomi kritis, reformasi industri pangan presisi, dan kemandirian siber kontribusi delegasi mahasiswa Magister dan Doktor dari berbagai perguruan tinggi negeri maupun swasta.',
    coverImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
    editorName: 'Dr. Anwar Sadat, M.Si. (Akademisi Kampus)',
    slotsTotal: 30,
    slotsFilled: 30,
    feePerSlot: 100000,
    benefits: [
      'Buku fisik ber-ISBN and masuk katalog rujukan ilmiah universitas dwi-bahasa',
      'Sertifikat orisinalitas riset & Surat Persetujuan Penulis Utama',
      'Penyaluran arsip sumbangan ke 20 Perpustakaan Rektorat se-Indonesia',
      'Indeksasi otomatis di Google Scholar Dosen pembimbing'
    ],
    registeredAuthors: ['Dr. Anwar Sadat, M.Si.', 'Amir Mahmud, S.E.'],
    status: 'closed',
    targetPublishDate: '2026-08-01',
    chapters: [
      {
        id: 'CH-301',
        title: 'Reformasi Distribusi Ketahanan Pangan Desa',
        assignedAuthor: 'Dr. Anwar Sadat, M.Si.',
        subChapters: [
          { title: 'Optimasi Logistik Pangan Desa', description: 'Sistem alur supply-chain berbasis pelacakan armada digital gotong royong lokal.' }
        ]
      },
      {
        id: 'CH-302',
        title: 'Pertanian Presisi Berbasis Internet of Things (IoT)',
        subChapters: [
          { title: 'Sensor Kelembaban Tanah Otomatis', description: 'Rancangan irigasi tetes mikro hemat energi berbasis daya surya.' }
        ]
      },
      {
        id: 'CH-303',
        title: 'Pengolahan Sampah Organik Menjadi Pupuk Ekonomis',
        subChapters: [
          { title: 'Kompos Cepat Metode Larva BSF', description: 'Mengurangi beban residu TPA perkotaan dengan bioreaktor mini.' }
        ]
      }
    ]
  }
];

export const PUBLISH_PACKAGES: PublishPackage[] = [
  {
    id: 'PKG-BRONZE',
    packageName: 'Paket Buku Ajar & Monograf (Mahasiswa & Asisten)',
    price: 350000,
    targetDays: 20,
    features: [
      'ISBN Resmi & Barcode Perpustakaan Nasional RI',
      'Desain Kover Templat Akademi Premium (Dosen / Mahasiswa bebas memilih)',
      'Layout Sesuai Format Panduan Dikti (.pdf)',
      'E-Sertifikat Kontribusi & Kepengarangan Akademis',
      'Penerbitan Digital E-Book (Google Play Books)',
      'Fasilitas Cetak Pod Print on Demand Seumur Hidup',
      '1 Exemplar bukti terbit cetak fisik Softcover'
    ]
  },
  {
    id: 'PKG-SILVER',
    packageName: 'Paket KUM Akademik (Syarat BKD & Kenaikan Pangkat)',
    price: 750000,
    targetDays: 30,
    features: [
      'ISBN Resmi & Barcode Perpustakaan Nasional RI',
      'Desain Kover Custom Edukatif (Representasi Visual Rumus / Konsep)',
      'Review Kelayakan Ejaan Ringan (Penyelarasan Saltik, Tanda Baca)',
      'Layout Interior Rapih Standar UNESCO (15.5 x 23 cm)',
      'E-Sertifikat Pengakuan Angka Kredit Ber-barcode resmi',
      'Dashboard Lacak Progres Pelaporan Dosen SIPTA',
      'Penerbitan Digital E-Book (Google Play Books & Gramedia Digital)',
      '3 Exemplar bukti terbit cetak Softcover'
    ]
  },
  {
    id: 'PKG-GOLD',
    packageName: 'Paket Hibah Penelitian & HKI (Professional Choice - DRTPM)',
    price: 1450000,
    targetDays: 45,
    isPopular: true,
    features: [
      'ISBN Resmi & Barcode Perpustakaan Nasional RI',
      'Sertifikat Hak Cipta & Surat Pencatatan Ciptaan (HKI Kemenkumham Resmi)',
      'Reviewer Sejawat Eksternal Bergelar Doktor (Disediakan Peer-Review Sheet)',
      'Desain Kover Eksklusif Ilustrasi Sains Custom (Revisi Maksimal 4 Kali)',
      'Full Proofreading & Pengecekan Plagiarisme Turnitin (Disertakan Laporan)',
      'Layout Formula & Tabel Presisi Tinggi (Bagus untuk MIPA, Teknik, Ekonomi)',
      'Penerbitan Digital E-Book & Indeksasi Google Scholar Akademis',
      '5 Exemplar bukti terbit cetak Softcover Premium',
      'Royalti Penjualan 100% dari Pilihan POD Mandiri'
    ]
  },
  {
    id: 'PKG-PLATINUM',
    packageName: 'Paket Pengukuhan Guru Besar & Institusi',
    price: 3900000,
    targetDays: 60,
    features: [
      'ISBN Resmi & Barcode Perpustakaan Nasional RI',
      'Sertifikat Hak Cipta HKI Kemenkumham Resmi Instansi',
      'Peer-Review Komprehensif oleh 2 Guru Besar (Disediakan Review Sheet Formal)',
      'Kover Spesial Emboss & Hardcover Mewah (Sangat cocok untuk Buku Biografi Profesor)',
      'Penyuntingan Substantif Akademik Ganda & Penyelarasan Indeks/Glosarium',
      '15 Exemplar bukti terbit fisik Hardcover Premium Doff Lux',
      'Pembuatan Undangan Peluncuran Buku Virtual berkapasitas 500 Peserta',
      'Pengiriman Buku Wajib ke Perpustakaan Nasional & Perpustakaan Kampus Rujukan',
      'Siaran Pers (Press Release) Publikasi di 3 Portal Portal Berita Akademik Utama'
    ]
  }
];

export interface FreelanceAdminProfile {
  id: string;
  name: string;
  specialty: string;
  bankInfo: string;
  rateMultiplier: number;
}

export const FREELANCE_ADMIN_PROFILES: FreelanceAdminProfile[] = [
  {
    id: 'FA-01',
    name: 'Rina Kusuma, S.Hum.',
    specialty: 'Admin Produksi & Legalitas ISBN/HKI',
    bankInfo: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    rateMultiplier: 1
  },
  {
    id: 'FA-02',
    name: 'Dimas Pratama, S.Sos.',
    specialty: 'Admin Redaksi, Cetak POD & Distribusi',
    bankInfo: 'Mandiri · 1370-0928-114 a.n. Dimas Pratama',
    rateMultiplier: 1
  }
];

export const MAX_FREELANCE_FEE_PER_BOOK = 200000;
export const DEFAULT_FREELANCE_BONUS = 20000;

export function createDefaultFreelanceStages(
  completedCount: number = 0,
  paidCount: number = 0
): FreelanceStageProgress[] {
  const templates: Omit<FreelanceStageProgress, 'status'>[] = [
    {
      stageKey: 'inisiasi_mou',
      order: 1,
      title: 'Inisiasi Naskah & Kontrak MoU',
      subtitle: 'Verifikasi kelengkapan draf mentah, pengecekan awal, penyiapan surat kontrak MoU & konfirmasi pembayaran paket penulis.',
      mappedSteps: [1, 2],
      feeAmount: 25000,
      checklist: [
        { id: 'c1-1', label: 'Verifikasi format file naskah (.docx/.pdf) & kelengkapan bab', done: false },
        { id: 'c1-2', label: 'Terbitkan draf kontrak MoU & pastikan tanda tangan penulis', done: false },
        { id: 'c1-3', label: 'Konfirmasi pelunasan administrasi paket penerbitan & terbitkan SKT', done: false }
      ]
    },
    {
      stageKey: 'editing_proofread',
      order: 2,
      title: 'Editing Substantif & Proofreading',
      subtitle: 'Koordinasi penyuntingan PUEBI, penyelarasan sitasi APA/IEEE, uji similarity Turnitin, serta persetujuan revisi dengan penulis.',
      mappedSteps: [3, 4],
      feeAmount: 40000,
      checklist: [
        { id: 'c2-1', label: 'Koordinasi penyuntingan tata bahasa, tabel, dan notasi ilmiah', done: false },
        { id: 'c2-2', label: 'Jalankan uji plagiarisme Turnitin (target < 20%)', done: false },
        { id: 'c2-3', label: 'Finalisasi proofreading bebas saltik & konfirmasi penulis', done: false }
      ]
    },
    {
      stageKey: 'layout_cover',
      order: 3,
      title: 'Tata Letak Interior & Desain Sampul',
      subtitle: 'Pengaturan margin ukuran buku standar Dikti/UNESCO, pembuatan glosarium/indeks, dan finalisasi desain kover depan-punggung-belakang.',
      mappedSteps: [5, 6],
      feeAmount: 40000,
      checklist: [
        { id: 'c3-1', label: 'Selesaikan layout interior (margin, header/footer, daftar isi otomatis)', done: false },
        { id: 'c3-2', label: 'Siapkan minimal 2 konsep kover & lakukan revisi sesuai masukan penulis', done: false },
        { id: 'c3-3', label: 'Dapatkan persetujuan (ACC) dummy layout & kover final dari penulis', done: false }
      ]
    },
    {
      stageKey: 'isbn_hki',
      order: 4,
      title: 'Pendaftaran ISBN & Legalitas HKI',
      subtitle: 'Pengajuan nomor ISBN dan barcode ke Perpusnas RI, kelengkapan katalog dalam terbitan (KDT), dan registrasi Hak Cipta Kemenkumham.',
      mappedSteps: [7],
      feeAmount: 25000,
      checklist: [
        { id: 'c4-1', label: 'Ajukan berkas permohonan ISBN & KDT ke portal Perpusnas RI', done: false },
        { id: 'c4-2', label: 'Input nomor ISBN resmi & sisipkan barcode ke punggung/kover belakang', done: false },
        { id: 'c4-3', label: 'Daftarkan surat pencatatan ciptaan HKI Kemenkumham (jika tercakup)', done: false }
      ]
    },
    {
      stageKey: 'cetak_pod',
      order: 5,
      title: 'Pra-Cetak, Cetak Dummy & Produksi POD',
      subtitle: 'Pre-flight file PDF siap cetak 300 DPI, cetak dummy proof, produksi eksemplar bukti terbit & wajib simpan, serta pengiriman ke penulis.',
      mappedSteps: [8],
      feeAmount: 25000,
      checklist: [
        { id: 'c5-1', label: 'Validasi file PDF/X CMYK siap cetak (cover spine & bleed 3mm)', done: false },
        { id: 'c5-2', label: 'Proses cetak dummy & produksi massal POD sesuai oplah paket', done: false },
        { id: 'c5-3', label: 'Kirim buku fisik bukti terbit ke penulis & arsip Perpusnas (input resi)', done: false }
      ]
    },
    {
      stageKey: 'publikasi_distribusi',
      order: 6,
      title: 'Publikasi Katalog, E-Book & Distribusi',
      subtitle: 'Rilis resmi buku di Katalog Pradina Pustaka, penetapan harga jual cetak/e-book, unggah ke Google Play Books & indeksasi Google Scholar.',
      mappedSteps: [9],
      feeAmount: 25000,
      checklist: [
        { id: 'c6-1', label: 'Tetapkan harga jual cetak & e-book lalu aktifkan listing di Katalog Pradina', done: false },
        { id: 'c6-2', label: 'Publikasikan e-book ke Google Play Books & kanal marketplace mitra', done: false },
        { id: 'c6-3', label: 'Kirim laporan terbit, sertifikat KUM/HKI & tautan indeksasi ke penulis', done: false }
      ]
    }
  ];

  return templates.map((tpl, idx) => {
    const order = idx + 1;
    let status: FreelanceStageProgress['status'] = 'locked';
    if (order <= paidCount) {
      status = 'paid';
    } else if (order <= completedCount) {
      status = 'pending_review';
    } else if (order === completedCount + 1) {
      status = 'in_progress';
    }

    const isDone = order <= completedCount;
    return {
      ...tpl,
      status,
      checklist: tpl.checklist.map(item => ({ ...item, done: isDone })),
      completedAt: isDone ? '2026-05-28' : undefined,
      paidAt: order <= paidCount ? '2026-06-02' : undefined,
      paymentRef: order <= paidCount ? `TRF-PP-260${order}` : undefined
    };
  });
}

export const INITIAL_FREELANCE_ASSIGNMENTS: FreelanceBookAssignment[] = [
  {
    id: 'FA-PP-2026-001',
    bookId: 'PP-2026-001',
    freelancerName: 'Rina Kusuma, S.Hum.',
    freelancerBank: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    packageName: 'Paket Hibah Penelitian & HKI (DRTPM)',
    assignedDate: '2026-03-15',
    deadlineDate: '2026-07-20',
    onTimeBonus: DEFAULT_FREELANCE_BONUS,
    bonusStatus: 'pending',
    mouNumber: 'MOU/PP/2026/0315-001',
    turnitinScore: 12,
    hkiNumber: '',
    printSpecs: {
      paperType: 'Bookpaper 72gr',
      bindingType: 'Softcover Laminasi Doff',
      bookSize: 'UNESCO (15.5 x 23 cm)',
      pageCount: 248,
      printQty: 15,
      trackingResi: ''
    },
    publicationChannels: ['Katalog Pradina'],
    stages: createDefaultFreelanceStages(2, 2).map(st => {
      if (st.stageKey === 'layout_cover') {
        return {
          ...st,
          status: 'in_progress',
          deliverableNote: 'Layout 248 hal sudah disetujui penulis. Kover alternatif 2 sedang finalisasi ACC.',
          checklist: st.checklist.map((c, idx) => ({ ...c, done: idx < 2 }))
        };
      }
      return st;
    })
  },
  {
    id: 'FA-PP-2026-002',
    bookId: 'PP-2026-002',
    freelancerName: 'Rina Kusuma, S.Hum.',
    freelancerBank: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    packageName: 'Paket KUM Akademik (BKD & Kenaikan Pangkat)',
    assignedDate: '2026-05-01',
    deadlineDate: '2026-08-15',
    onTimeBonus: DEFAULT_FREELANCE_BONUS,
    bonusStatus: 'pending',
    mouNumber: 'MOU/PP/2026/0501-002',
    turnitinScore: 15,
    hkiNumber: '',
    printSpecs: {
      paperType: 'HVS 80gr',
      bindingType: 'Softcover Laminasi Doff',
      bookSize: 'UNESCO (15.5 x 23 cm)',
      pageCount: 196,
      printQty: 10,
      trackingResi: ''
    },
    publicationChannels: ['Katalog Pradina'],
    stages: createDefaultFreelanceStages(1, 1).map(st => {
      if (st.stageKey === 'editing_proofread') {
        return {
          ...st,
          status: 'in_progress',
          deliverableNote: 'Menunggu grafik SEM resolusi 300 DPI dari penulis Bab 2.',
          checklist: st.checklist.map((c, idx) => ({ ...c, done: idx === 0 }))
        };
      }
      return st;
    })
  },
  {
    id: 'FA-PP-2026-003',
    bookId: 'PP-2026-003',
    freelancerName: 'Dimas Pratama, S.Sos.',
    freelancerBank: 'Mandiri · 1370-0928-114 a.n. Dimas Pratama',
    packageName: 'Paket Pengukuhan Guru Besar & Institusi',
    assignedDate: '2025-11-10',
    deadlineDate: '2026-03-10',
    onTimeBonus: DEFAULT_FREELANCE_BONUS,
    bonusStatus: 'pending_review',
    mouNumber: 'MOU/PP/2025/1110-003',
    turnitinScore: 8,
    hkiNumber: 'EC00202604921',
    printSpecs: {
      paperType: 'Bookpaper 72gr Premium',
      bindingType: 'Hardcover Emboss Emas',
      bookSize: 'UNESCO (15.5 x 23 cm)',
      pageCount: 312,
      printQty: 500,
      trackingResi: 'JNE-PP-88920144'
    },
    publicationChannels: ['Katalog Pradina', 'Google Play Books', 'Gramedia Digital', 'Google Scholar'],
    stages: createDefaultFreelanceStages(6, 5).map(st => {
      if (st.stageKey === 'publikasi_distribusi') {
        return {
          ...st,
          status: 'pending_review',
          completedAt: '2026-03-10',
          deliverableNote: 'Terbit 500 eksemplar hardcover, aktif di Google Play Books & terindeks Google Scholar.'
        };
      }
      return st;
    })
  }
];

export const INITIAL_FREELANCE_PAYOUTS: FreelancePayoutRecord[] = [
  {
    id: 'PAY-FA-001',
    assignmentId: 'FA-PP-2026-001',
    bookId: 'PP-2026-001',
    bookTitle: 'Metode Pengajaran Bahasa Indonesia di Era Digital',
    freelancerName: 'Rina Kusuma, S.Hum.',
    bankInfo: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    stageKey: 'inisiasi_mou',
    stageTitle: 'Fase 1: Inisiasi Naskah & Kontrak MoU',
    amount: 25000,
    requestedAt: '2026-03-22',
    paidAt: '2026-03-25',
    status: 'paid',
    transferRef: 'TRF-PP-2601'
  },
  {
    id: 'PAY-FA-002',
    assignmentId: 'FA-PP-2026-001',
    bookId: 'PP-2026-001',
    bookTitle: 'Metode Pengajaran Bahasa Indonesia di Era Digital',
    freelancerName: 'Rina Kusuma, S.Hum.',
    bankInfo: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    stageKey: 'editing_proofread',
    stageTitle: 'Fase 2: Editing Substantif & Proofreading',
    amount: 40000,
    requestedAt: '2026-04-28',
    paidAt: '2026-05-01',
    status: 'paid',
    transferRef: 'TRF-PP-2602'
  },
  {
    id: 'PAY-FA-003',
    assignmentId: 'FA-PP-2026-002',
    bookId: 'PP-2026-002',
    bookTitle: 'Sintesis Material Nano dan Aplikasinya pada Pengolahan Limbah Cair',
    freelancerName: 'Rina Kusuma, S.Hum.',
    bankInfo: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    stageKey: 'inisiasi_mou',
    stageTitle: 'Fase 1: Inisiasi Naskah & Kontrak MoU',
    amount: 25000,
    requestedAt: '2026-05-25',
    paidAt: '2026-05-28',
    status: 'paid',
    transferRef: 'TRF-PP-2603'
  },
  {
    id: 'PAY-FA-004',
    assignmentId: 'FA-PP-2026-003',
    bookId: 'PP-2026-003',
    bookTitle: 'Kedaulatan Pangan Nusantara: Analisis Pemodelan Presisi dan Agro-Teknologi',
    freelancerName: 'Dimas Pratama, S.Sos.',
    bankInfo: 'Mandiri · 1370-0928-114 a.n. Dimas Pratama',
    stageKey: 'cetak_pod',
    stageTitle: 'Fase 5: Pra-Cetak, Cetak Dummy & Produksi POD',
    amount: 25000,
    requestedAt: '2026-03-04',
    paidAt: '2026-03-06',
    status: 'paid',
    transferRef: 'TRF-PP-2604'
  },
  {
    id: 'PAY-FA-005',
    assignmentId: 'FA-PP-2026-003',
    bookId: 'PP-2026-003',
    bookTitle: 'Kedaulatan Pangan Nusantara: Analisis Pemodelan Presisi dan Agro-Teknologi',
    freelancerName: 'Dimas Pratama, S.Sos.',
    bankInfo: 'Mandiri · 1370-0928-114 a.n. Dimas Pratama',
    stageKey: 'publikasi_distribusi',
    stageTitle: 'Fase 6: Publikasi Katalog, E-Book & Distribusi',
    amount: 25000,
    requestedAt: '2026-03-10',
    status: 'pending_review'
  },
  {
    id: 'PAY-FA-006',
    assignmentId: 'FA-PP-2026-003',
    bookId: 'PP-2026-003',
    bookTitle: 'Kedaulatan Pangan Nusantara: Analisis Pemodelan Presisi dan Agro-Teknologi',
    freelancerName: 'Dimas Pratama, S.Sos.',
    bankInfo: 'Mandiri · 1370-0928-114 a.n. Dimas Pratama',
    stageKey: 'bonus_tepat_waktu',
    stageTitle: 'Bonus Penyelesaian Tepat Waktu',
    amount: 20000,
    requestedAt: '2026-03-10',
    status: 'pending_review'
  }
];

export const INITIAL_PORTAL_USERS: PortalUser[] = [
  {
    id: 'USR-OWN-01',
    name: 'Owner & Keuangan Pradina',
    username: 'admin@pradinapustaka.com',
    accessCode: 'pradina2026',
    role: 'owner_admin',
    specialty: 'Pimpinan Redaksi, Keuangan & Rekrutmen',
    active: true,
    createdAt: '2026-01-05'
  },
  {
    id: 'USR-EDT-01',
    name: 'Bambang Eko (Senior Editor)',
    username: 'editor@pradinapustaka.com',
    accessCode: 'editor2026',
    role: 'editor',
    specialty: 'Kurasi & Penyuntingan Akademis',
    active: true,
    createdAt: '2026-01-10'
  },
  {
    id: 'USR-FA-01',
    name: 'Rina Kusuma, S.Hum.',
    username: 'rina.freelance@pradinapustaka.com',
    accessCode: 'rina2026',
    role: 'admin_freelance',
    specialty: 'Admin Produksi & Legalitas ISBN/HKI',
    bankInfo: 'BCA · 8820-1944-21 a.n. Rina Kusuma',
    active: true,
    createdAt: '2026-02-01'
  },
  {
    id: 'USR-FA-02',
    name: 'Dimas Pratama, S.Sos.',
    username: 'dimas.freelance@pradinapustaka.com',
    accessCode: 'dimas2026',
    role: 'admin_freelance',
    specialty: 'Admin Redaksi, Cetak POD & Distribusi',
    bankInfo: 'Mandiri · 1370-0928-114 a.n. Dimas Pratama',
    active: true,
    createdAt: '2026-02-12'
  },
  {
    id: 'USR-AUT-01',
    name: 'Prof. Dr. Ir. Siti Aminah, M.S.',
    username: 'siti.aminah@kampus.ac.id',
    accessCode: 'penulis2026',
    role: 'author',
    specialty: 'Penulis Buku Referensi & Monograf',
    active: true,
    createdAt: '2026-02-20'
  },
  {
    id: 'USR-AUT-02',
    name: 'Dr. Andra Wijaya, M.Pd.',
    username: 'andra.wijaya@kampus.ac.id',
    accessCode: 'penulis2026',
    role: 'author',
    specialty: 'Penulis Buku Ajar Perguruan Tinggi',
    active: true,
    createdAt: '2026-03-01'
  }
];

export const INITIAL_HKI_REGISTRATIONS: HkiRegistration[] = [
  {
    id: 'HKI-2026-001',
    bookId: 'PP-2026-003',
    title: 'Kedaulatan Pangan Nusantara: Analisis Pemodelan Presisi dan Agro-Teknologi',
    creationSubType: 'Buku Referensi',
    holderCategory: 'Perorangan',
    holderName: 'Prof. Dr. Ir. Siti Aminah, M.S.',
    firstPublishedDate: '2026-03-10',
    firstPublishedCity: 'Sukoharjo',
    description: 'Buku referensi ilmiah mengenai pemodelan ekonometrika pangan presisi nasional, analisis citra satelit Sentinel-2, dan implementasi IoT untuk ketahanan agrikultur berkelanjutan.',
    driveFolderUrl: 'https://drive.google.com/drive/folders/pradina-hki-003',
    creators: [
      {
        name: 'Prof. Dr. Ir. Siti Aminah, M.S.',
        nik: '3311095408720001',
        email: 'siti.aminah@kampus.ac.id',
        phone: '081226450911',
        address: 'Jl. Melati Indah No. 18, Jebres',
        city: 'Surakarta',
        postalCode: '57126'
      }
    ],
    checklist: {
      ktpAllCreators: true,
      fullPdfManuscript: true,
      hkiStatementSigned: true,
      transferLetterIfNeeded: false
    },
    status: 'terbit',
    ecNumber: 'EC00202604921',
    submittedAt: '2026-02-18',
    notes: 'Sertifikat Pencatatan Ciptaan DJKI Kemenkumham telah terbit dan diserahkan ke penulis.'
  },
  {
    id: 'HKI-2026-002',
    bookId: 'PP-2026-001',
    title: 'Metode Pengajaran Bahasa Indonesia di Era Digital',
    creationSubType: 'Buku Ajar',
    holderCategory: 'Perorangan',
    holderName: 'Dr. Andra Wijaya, M.Pd.',
    firstPublishedDate: '2026-07-20',
    firstPublishedCity: 'Sukoharjo',
    description: 'Buku ajar perkuliahan S1 Keguruan dan Pendidikan Bahasa Indonesia berbasis kurikulum merdeka dan asesmen pembelajaran digital.',
    driveFolderUrl: 'https://drive.google.com/drive/folders/pradina-hki-001',
    creators: [
      {
        name: 'Dr. Andra Wijaya, M.Pd.',
        nik: '3311041205850003',
        email: 'andra.wijaya@kampus.ac.id',
        phone: '081329081144',
        address: 'Perum Griya Harmoni Blok C-7, Kartasura',
        city: 'Sukoharjo',
        postalCode: '57169'
      }
    ],
    checklist: {
      ktpAllCreators: true,
      fullPdfManuscript: true,
      hkiStatementSigned: true,
      transferLetterIfNeeded: false
    },
    status: 'proses_djki',
    submittedAt: '2026-06-15',
    notes: 'Berkas PNBP & surat pernyataan bermeterai sedang dalam proses antrean verifikasi e-Hak Cipta DJKI.'
  }
];

