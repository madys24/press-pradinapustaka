import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Upload, CheckCircle2, ChevronRight, BookOpen, User, 
  HelpCircle, Sparkles, Award, HardDriveUpload
} from 'lucide-react';
import { BookProject } from '../types';

interface ManuscriptSubmissionProps {
  onAddManuscript: (newBook: BookProject) => void;
  onNavigateToTracker: (newBookId: string) => void;
  presetPackage?: string;
}

export default function ManuscriptSubmission({ 
  onAddManuscript, 
  onNavigateToTracker,
  presetPackage 
}: ManuscriptSubmissionProps) {
  
  // Form states
  const [title, setTitle] = useState<string>('');
  const [author, setAuthor] = useState<string>('');
  const [genre, setGenre] = useState<string>('Buku Ajar Perkuliahan');
  const [type, setType] = useState<'mandiri' | 'kolaborasi'>('mandiri');
  const [selectedPkg, setSelectedPkg] = useState<string>(presetPackage || 'Paket Gold (Professional Choice - Best Seller)');
  const [synopsis, setSynopsis] = useState<string>('');
  const [pagesCount, setPagesCount] = useState<number>(150);

  // Drag-and-Drop upload states
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission response state
  const [submittedBook, setSubmittedBook] = useState<BookProject | null>(null);

  // File drop/selection handlers
  const handleFileChange = (file: File) => {
    if (file) {
      setFileName(file.name);
      // Format file size
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      setFileSize(`${sizeInMB} MB`);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const triggerManualFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFormSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !synopsis) return;

    // Generate neat unique tracking code PP-2026-M{random} or PP-2026-K{random}
    const randNum = Math.floor(100 + Math.random() * 900);
    const generatedId = `PP-2026-${type === 'mandiri' ? 'M' : 'K'}${randNum}`;

    // Construct neat new BookProject representing 1st milestone
    const newBook: BookProject = {
      id: generatedId,
      title: title,
      author: author,
      type: type,
      genre: genre,
      synopsis: synopsis,
      currentStep: 1, // Reviews
      startDate: new Date().toISOString().split('T')[0],
      targetCompleteDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 60 days from now
      percentage: 12,
      editorNote: `Terima kasih Pak/Bu ${author}, naskah "${title}" sedang dalam evaluasi kelayakan oleh Dewan Kurator Pradina Pustaka. Kami juga telah mencatat draf berkas (${fileName || 'Digital online'}) yang Anda unggah. Hasil review naskah dan draf MoU kontrak akan diterbitkan dalam 3 hari kerja.`,
      milestones: [
        { step: 1, title: 'Penerimaan & Review', description: 'Evaluasi naskah dan penetapan kelayakan terbit.', status: 'ongoing', updatedAt: new Date().toISOString().split('T')[0], updatedBy: 'Tim Kurasi Pradina', notes: `Draf dokumen "${fileName || 'naskah_digital.docx'}" siap direview.` },
        { step: 2, title: 'Kontrak & Administrasi', description: 'Tanda tangan MoU penerbitan dan penyelesaian administrasi awal.', status: 'pending', notes: 'Menunggu rekomendasi lolos tahap 1.' },
        { step: 3, title: 'Penyuntingan / Editing', description: 'Perbaikan tata bahasa, ejaan (PUEBI), serta revisi struktur paragraf.', status: 'pending' },
        { step: 4, title: 'Proofreading', description: 'Pemeriksaan akhir naskah pra-layout untuk minimalkan Saltik (Typo).', status: 'pending' },
        { step: 5, title: 'Tata Letak / Layouting', description: 'Penyusunan format buku, halaman judul, daftar isi, pencocokan font.', status: 'pending' },
        { step: 6, title: 'Desain Sampul / Cover Design', description: 'Pembuatan konsep kover buku depan, punggung, dan belakang.', status: 'pending' },
        { step: 7, title: 'Pendaftaran ISBN', description: 'Pengurusan International Standard Book Number resmi ke Perpustakaan Nasional RI.', status: 'pending' },
        { step: 8, title: 'Proses Cetak & Distribusi', description: 'Pencetakan contoh (dummy), cetak massal (POD), serta persiapan distribusi digital (E-book).', status: 'pending' },
        { step: 9, title: 'Terbit & Dipasarkan', description: 'Penyerahan buku ke penulis, distribusi toko, dan peluncuran pemasaran digital.', status: 'pending' }
      ],
      updatesLog: [
        { date: new Date().toISOString().split('T')[0], message: `Naskah "${title}" didaftarkan secara online sebagai penerbitan ${type}.`, iconType: 'document' }
      ],
      comments: [
        { id: '1', sender: 'editor', senderName: 'Pradina Kurasi Care', message: `Selamat datang di keluarga Pradina Pustaka, Bapak/Ibu ${author}. Naskah Anda saat ini sedang dikaji fungsionalitas dan kelayakan komersialnya oleh komite sastra kami. Selamat berjuang bersama!`, timestamp: new Date().toISOString().split('T')[0] + ' ' + new Date().toTimeString().slice(0, 5) }
      ]
    };

    onAddManuscript(newBook);
    setSubmittedBook(newBook);
  };

  return (
    <div id="manuscript-submission" className="max-w-4xl mx-auto">
      {!submittedBook ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left instructions block (4 cols) */}
          <div className="md:col-span-4 bg-emerald-950 text-white p-6 md:p-8 space-y-6 flex flex-col justify-between relative">
            {/* Visual gradient */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
            
            <div className="space-y-6 relative">
              <span className="text-[10px] font-bold text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2.5 py-1 rounded-full uppercase">
                Penerbitan Buku Akademis
              </span>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-bold text-white leading-tight">
                  Prinsip Kurasi & Peer-Review
                </h3>
                <p className="text-emerald-100/80 text-xs leading-relaxed">
                  Kami menerima draf naskah berupa Buku Ajar standar Kemdikbudristek, Monograf hasil penelitian/tesis/disertasi, Buku Referensi ilmiah, serta Buku Panduan Praktikum.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-emerald-50 block text-[11px]">Kajian Cepat 3 Hari</strong>
                    <span className="text-emerald-200/75 text-[10px]">Persetujuan administrasi kelayakan dalam 72 jam kerja.</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-emerald-50 block text-[11px]">Bantuan Upload Draft</strong>
                    <span className="text-emerald-200/75 text-[10px]">Mendukung draf dokumen mentah format Microsoft Word, PDF, atau link cloud.</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-emerald-50 block text-[11px]">Asas Kekeluargaan</strong>
                    <span className="text-emerald-200/75 text-[10px]">Tanda tangan MoU bisa dinegosiasikan menyesuaikan kebutuhan cetak.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-900/70 rounded-xl space-y-1 border border-emerald-800 relative">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[10px]">
                <Sparkles className="h-3 w-3 animate-pulse" />
                <span>Info Tambahan</span>
              </div>
              <p className="text-[10px] text-emerald-100/80 leading-normal font-light">
                Setelah mengirimkan naskah, sistem SIPTA akan melahirkan kode registrasi unik. Anda bisa langsung melakukan pelacakan progres di sirkulasi workflow panel kami.
              </p>
            </div>
          </div>

          {/* Right form submission block (8 cols) */}
          <form onSubmit={handleFormSubmission} className="md:col-span-8 p-6 md:p-8 space-y-6">
            <h3 className="font-serif text-2xl font-bold text-emerald-950 tracking-tight">
              Daftarkan & Ajukan Naskah Baru
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                  Judul Rencana Buku <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Menggapai Bintang di Langit Sunyi"
                  id="manuscript-title"
                  className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>

              {/* Author Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Nama Penulis Buku <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nama Lengkap / Nama Pena"
                  id="manuscript-author"
                  className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>

              {/* Genre Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Kategori / Jenis Buku Ilmiah</label>
                <input
                  type="text"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  placeholder="Contoh: Buku Ajar Kuliah, Monograf Riset, Buku Referensi"
                  className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>

              {/* Route Input Toggle */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Alur Penerbitan</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('mandiri')}
                    className={`text-xs py-2 rounded-xl border font-bold transition-all cursor-pointer ${
                      type === 'mandiri'
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    Mandiri (Self-Publishing)
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('kolaborasi')}
                    className={`text-xs py-2 rounded-xl border font-bold transition-all cursor-pointer ${
                      type === 'kolaborasi'
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    Kolaborasi (Anthology)
                  </button>
                </div>
              </div>
            </div>

            {/* Custom dropdown features selector */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Rencana Pilihan Paket Penerbitan</label>
              {type === 'mandiri' ? (
                <select
                  value={selectedPkg}
                  onChange={(e) => setSelectedPkg(e.target.value)}
                  className="w-full px-3 py-2 border bg-white rounded-xl text-xs focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                >
                  <option>Paket Buku Ajar & Monograf (Mahasiswa & Asisten) - Rp350.000</option>
                  <option>Paket KUM Akademik (Syarat BKD & Naik Pangkat) - Rp750.000</option>
                  <option>Paket Hibah Penelitian & HKI (DRTPM) - Rp1.450.000</option>
                  <option>Paket Pengukuhan Guru Besar &amp; Institusi - Rp3.900.000</option>
                </select>
              ) : (
                <select
                  value={selectedPkg}
                  onChange={(e) => setSelectedPkg(e.target.value)}
                  className="w-full px-3 py-2 border bg-white rounded-xl text-xs focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                >
                  <option>Inovasi Pembelajaran Berbasis AI (Anthology Slot) - Rp150.000</option>
                  <option>Eksplorasi Farmakologi Herbal Nusantara (Anthology Slot) - Rp220.000</option>
                </select>
              )}
            </div>

            {/* Synopsis */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Sinopsis Singkat & Alur Utama <span className="text-rose-500">*</span></label>
              <textarea
                rows={4}
                required
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Tuliskan intrik utama konflik, latar belakang tokoh, dan pesan moral buku minimal 2 paragraf agar kurator kami cepat memahami jiwa buku..."
                className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300 resize-none font-sans"
              />
            </div>

            {/* Drag & Drop File Upload area (Usability Pattern Requirement) */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Unggah Draf Dokumen (Mentah)</label>
              <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={triggerManualFileInput}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
                  isDragActive 
                    ? 'border-amber-650 bg-amber-50/40' 
                    : fileName 
                      ? 'border-teal-500 bg-teal-50/10' 
                      : 'border-slate-300 hover:border-slate-400 bg-slate-50'
                }`}
                id="dropzone"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={onFileInputChange}
                  accept=".doc,.docx,.pdf,.rtf,.txt"
                  className="hidden"
                />
                
                {fileName ? (
                  <>
                    <div className="h-10 w-10 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{fileName}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">Ukuran: {fileSize} (Siap dikurasi)</p>
                    </div>
                    <span className="text-[9px] bg-teal-100 text-teal-850 px-2 py-0.5 rounded font-bold font-mono">
                      DRAFTER SUKSES DIMUAT
                    </span>
                  </>
                ) : (
                  <>
                    <div className="h-10 w-10 bg-slate-200 text-slate-600 rounded-full flex items-center justify-center group-hover:scale-105 transition-all">
                      <Upload className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">Tarik dan Lepaskan Berkas di Sini</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">atau Klik untuk mencari file komputer (.docx, .pdf, .rtf)</p>
                    </div>
                    <span className="text-[9px] text-slate-400">
                      Maksimal ukuran file: 15 MB
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              id="submit-manuscript-btn"
              className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold rounded-xl py-3 text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <HardDriveUpload className="h-4 w-4 text-amber-400" />
              <span>Daftarkan & Ajukan Karya Ke Kurator</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white border rounded-2xl p-10 md:p-14 text-center space-y-6 max-w-2xl mx-auto shadow-sm">
          <div className="inline-flex h-20 w-20 bg-emerald-50 text-emerald-600 rounded-full items-center justify-center border border-emerald-150 shadow-inner">
            <CheckCircle2 className="h-12 w-12 animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-serif text-3xl font-bold text-emerald-950">
              Manuskrip Berhasil Masuk!
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              Buku Anda <span className="font-bold font-serif text-emerald-950">"{submittedBook.title}"</span> telah sukses ditampung ke antrean prioritas SIPTA Pradina Pustaka. 
            </p>
          </div>

          {/* Large generated code sticker block */}
          <div className="bg-emerald-50/50 border border-emerald-200 p-5 rounded-2xl max-w-sm mx-auto space-y-3 shadow-xs">
            <span className="text-[9px] text-emerald-700 font-bold tracking-widest uppercase block">
              KODE REGISTRASI PELACAKAN SIPTA:
            </span>
            <div className="font-mono text-3xl font-black text-emerald-900 tracking-wider">
              {submittedBook.id}
            </div>
            <p className="text-[10px] text-slate-500 leading-normal">
              Salin dan ingat kode eksklusif ini untuk melacak pergerakan naskah, interior layouting, hingga permohonan ISBN di laman sirkulasi pelacak.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => {
                setSubmittedBook(null);
                setTitle('');
                setAuthor('');
                setSynopsis('');
                setFileName('');
              }}
              className="px-6 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
            >
              Kirim Naskah Lainnya
            </button>
            <button
              onClick={() => onNavigateToTracker(submittedBook.id)}
              id="start-tracking-cta"
              className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Mulai Lacak Sekarang</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
