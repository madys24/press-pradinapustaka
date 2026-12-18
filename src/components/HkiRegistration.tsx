import React, { useState } from 'react';
import {
  BookProject,
  DocumentPrefillPayload,
  HkiCreator,
  HkiRegistration as HkiRegistrationRecord,
  PortalUser
} from '../types';
import {
  ShieldCheck,
  FileCheck2,
  ClipboardList,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  ExternalLink,
  Search,
  Clock,
  ArrowRight,
  Award,
  X
} from 'lucide-react';
import { motion } from 'motion/react';

interface HkiRegistrationProps {
  books: BookProject[];
  registrations: HkiRegistrationRecord[];
  onUpdateRegistrations: (updated: HkiRegistrationRecord[]) => void;
  onOpenDocumentGenerator: (prefill: DocumentPrefillPayload) => void;
  currentUser: PortalUser | null;
}

const EMPTY_CREATOR: HkiCreator = {
  name: '',
  nik: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: ''
};

export default function HkiRegistration({
  books,
  registrations,
  onUpdateRegistrations,
  onOpenDocumentGenerator,
  currentUser
}: HkiRegistrationProps) {
  const [activeView, setActiveView] = useState<'requirements' | 'form' | 'history'>('requirements');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'menunggu_verifikasi' | 'proses_djki' | 'terbit'>('all');

  // Form states
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [creationSubType, setCreationSubType] = useState<HkiRegistrationRecord['creationSubType']>('Buku');
  const [holderCategory, setHolderCategory] = useState<HkiRegistrationRecord['holderCategory']>('Perorangan');
  const [holderName, setHolderName] = useState('');
  const [holderTaxId, setHolderTaxId] = useState('');
  const [firstPublishedDate, setFirstPublishedDate] = useState(new Date().toISOString().slice(0, 10));
  const [firstPublishedCity, setFirstPublishedCity] = useState('Sukoharjo');
  const [description, setDescription] = useState('');
  const [driveFolderUrl, setDriveFolderUrl] = useState('');
  const [creators, setCreators] = useState<HkiCreator[]>([{ ...EMPTY_CREATOR }]);

  const [checkKtp, setCheckKtp] = useState(false);
  const [checkPdf, setCheckPdf] = useState(false);
  const [checkStatement, setCheckStatement] = useState(false);
  const [checkTransfer, setCheckTransfer] = useState(false);

  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<HkiRegistrationRecord | null>(null);

  // Admin status editor modal/inline state
  const [editingHkiId, setEditingHkiId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<HkiRegistrationRecord['status']>('proses_djki');
  const [editEcNumber, setEditEcNumber] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const canManageHki =
    currentUser?.role === 'owner_admin' ||
    currentUser?.role === 'editor' ||
    currentUser?.role === 'admin_freelance';

  const handlePrefillFromBook = (bookId: string) => {
    setSelectedBookId(bookId);
    const found = books.find((b) => b.id === bookId);
    if (!found) return;

    setTitle(found.title);
    setDescription(found.synopsis);
    setFirstPublishedDate(found.targetCompleteDate || new Date().toISOString().slice(0, 10));
    setHolderName(found.author);

    if (found.genre.toLowerCase().includes('ajar')) setCreationSubType('Buku Ajar');
    else if (found.genre.toLowerCase().includes('monograf')) setCreationSubType('Monograf');
    else if (found.genre.toLowerCase().includes('referensi')) setCreationSubType('Buku Referensi');
    else setCreationSubType('Buku');

    const newCreators: HkiCreator[] = [
      { ...EMPTY_CREATOR, name: found.author },
      ...(found.coAuthors || []).map((co) => ({ ...EMPTY_CREATOR, name: co }))
    ];
    setCreators(newCreators);
  };

  const handleCreatorChange = (index: number, field: keyof HkiCreator, value: string) => {
    setCreators((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, [field]: value } : c))
    );
  };

  const handleAddCreator = () => {
    setCreators((prev) => [...prev, { ...EMPTY_CREATOR }]);
  };

  const handleRemoveCreator = (index: number) => {
    if (creators.length <= 1) return;
    setCreators((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    const firstCreator = creators[0];
    if (!title.trim() || !firstCreator?.name.trim() || !firstCreator?.nik.trim()) {
      setBanner({
        type: 'error',
        text: 'Mohon lengkapi Judul Ciptaan serta Nama Lengkap dan NIK Pencipta Pertama.'
      });
      return;
    }

    if (!checkKtp || !checkPdf || !checkStatement) {
      setBanner({
        type: 'error',
        text: 'Pastikan seluruh persyaratan wajib (KTP, Naskah PDF, dan Surat Pernyataan Bermeterai) sudah dicentang.'
      });
      return;
    }

    const nextSeq = String(registrations.length + 1).padStart(3, '0');
    const newRecord: HkiRegistrationRecord = {
      id: `HKI-2026-${nextSeq}`,
      bookId: selectedBookId || undefined,
      title: title.trim(),
      creationSubType,
      holderCategory,
      holderName: (holderName || firstCreator.name).trim(),
      holderTaxId: holderTaxId.trim() || undefined,
      firstPublishedDate,
      firstPublishedCity: firstPublishedCity.trim() || 'Sukoharjo',
      description: description.trim(),
      driveFolderUrl: driveFolderUrl.trim() || undefined,
      creators: creators.filter((c) => c.name.trim() !== ''),
      checklist: {
        ktpAllCreators: checkKtp,
        fullPdfManuscript: checkPdf,
        hkiStatementSigned: checkStatement,
        transferLetterIfNeeded: checkTransfer
      },
      status: 'menunggu_verifikasi',
      submittedAt: new Date().toISOString().slice(0, 10),
      notes: 'Pengajuan diterima sistem SIPTA dan menunggu pemeriksaan berkas oleh tim legalitas Pradina Pustaka.'
    };

    onUpdateRegistrations([newRecord, ...registrations]);
    setSubmittedRecord(newRecord);
    setBanner({
      type: 'success',
      text: `Pengajuan HKI ${newRecord.id} berhasil disimpan. Anda dapat langsung mengunduh Surat Pernyataan Format HKI untuk ditandatangani.`
    });

    // Reset form inputs
    setSelectedBookId('');
    setTitle('');
    setHolderName('');
    setHolderTaxId('');
    setDescription('');
    setDriveFolderUrl('');
    setCreators([{ ...EMPTY_CREATOR }]);
    setCheckKtp(false);
    setCheckPdf(false);
    setCheckStatement(false);
    setCheckTransfer(false);
  };

  const handleOpenStatementFromRecord = (
    record: HkiRegistrationRecord,
    docType: 'keaslian_haki' | 'pengalihan_haki'
  ) => {
    const first = record.creators[0];
    const coAuthors = record.creators
      .slice(1)
      .map((c) => c.name)
      .join(', ');

    onOpenDocumentGenerator({
      docType,
      bookId: record.bookId || record.id,
      title: record.title,
      authorName: first?.name || record.holderName,
      coAuthors,
      authorAddress: first ? `${first.address}, ${first.city} ${first.postalCode}`.trim() : '',
      authorNik: first?.nik || '',
      authorEmail: first?.email || '',
      authorPhone: first?.phone || '',
      institution: record.holderCategory !== 'Perorangan' ? record.holderName : '',
      publishDate: record.firstPublishedDate,
      publishCity: record.firstPublishedCity,
      creationSubType: record.creationSubType
    });
  };

  const handleStartEditStatus = (record: HkiRegistrationRecord) => {
    setEditingHkiId(record.id);
    setEditStatus(record.status);
    setEditEcNumber(record.ecNumber || '');
    setEditNotes(record.notes || '');
  };

  const handleSaveStatusUpdate = (id: string) => {
    const updated = registrations.map((r) =>
      r.id === id
        ? {
            ...r,
            status: editStatus,
            ecNumber: editEcNumber.trim() || undefined,
            notes: editNotes.trim() || r.notes
          }
        : r
    );
    onUpdateRegistrations(updated);
    setEditingHkiId(null);
    setBanner({
      type: 'success',
      text: `Status pendaftaran ${id} berhasil diperbarui.`
    });
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      reg.id.toLowerCase().includes(q) ||
      reg.title.toLowerCase().includes(q) ||
      reg.holderName.toLowerCase().includes(q) ||
      (reg.ecNumber || '').toLowerCase().includes(q) ||
      reg.creators.some((c) => c.name.toLowerCase().includes(q));
    const matchesStatus = statusFilter === 'all' || reg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusLabel = (status: HkiRegistrationRecord['status']) => {
    if (status === 'terbit') return 'Sertifikat Terbit';
    if (status === 'proses_djki') return 'Proses Verifikasi DJKI';
    return 'Menunggu Verifikasi Berkas';
  };

  return (
    <div id="hki-registration-module" className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-3xl bg-emerald-950 text-white p-8 md:p-10 border border-emerald-900 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono text-amber-300 tracking-wide">
            Layanan Legalitas Karya Ilmiah · DJKI Kemenkumham RI
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight leading-tight text-balance">
            Pendaftaran Hak Cipta (HKI) Buku &amp; Karya Tulis
          </h2>
          <p className="text-sm text-emerald-100/85 font-light leading-relaxed">
            Lindungi keaslian buku ajar, monograf, dan buku referensi Anda melalui pencatatan hak cipta resmi (e-HKI) sebagai bukti autentik kepengarangan untuk laporan BKD, kenaikan pangkat akademik, dan hibah penelitian.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 shrink-0 min-w-[260px]">
          <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-emerald-200/80 block">Tarif Perorangan</span>
            <strong className="text-xl font-mono font-bold text-amber-400 tabular-nums">
              Rp 450.000
            </strong>
            <span className="text-[11px] text-emerald-100/75 block">Gratis untuk Paket Hibah &amp; Guru Besar</span>
          </div>
          <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-emerald-200/80 block">Estimasi Terbit</span>
            <strong className="text-xl font-mono font-bold text-white tabular-nums">
              1–3 Hari
            </strong>
            <span className="text-[11px] text-emerald-100/75 block">Sertifikat resmi format e-HKI</span>
          </div>
        </div>
      </section>

      {/* Segmented View Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-900/10 pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-emerald-50/90 p-1 rounded-xl border border-emerald-200/70">
          <button
            type="button"
            onClick={() => setActiveView('requirements')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeView === 'requirements'
                ? 'bg-emerald-900 text-white shadow-xs'
                : 'text-emerald-950/75 hover:text-emerald-950'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Persyaratan &amp; Alur</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('form')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeView === 'form'
                ? 'bg-emerald-900 text-white shadow-xs'
                : 'text-emerald-950/75 hover:text-emerald-950'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Formulir Pendaftaran HKI</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('history')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeView === 'history'
                ? 'bg-emerald-900 text-white shadow-xs'
                : 'text-emerald-950/75 hover:text-emerald-950'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Status Pengajuan ({registrations.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onOpenDocumentGenerator({
                docType: 'keaslian_haki',
                creationSubType: 'Buku'
              })
            }
            className="px-4 py-2 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Buat Surat Pernyataan HKI</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-4 text-xs font-medium ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* VIEW 1: PERSYARATAN & ALUR */}
      {activeView === 'requirements' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dokumen Persyaratan Wajib */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-6">
              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold text-emerald-950">
                  Persyaratan Dokumen Pencatatan HKI
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Siapkan seluruh dokumen berikut dalam folder Google Drive atau PDF sebelum mengisi formulir pendaftaran.
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                <div className="py-4 first:pt-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-emerald-950">
                      01. Scan KTP Seluruh Pencipta (PDF / JPG)
                    </h4>
                    <span className="text-xs font-semibold text-emerald-800">Wajib</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Melampirkan kartu identitas (KTP) seluruh penulis yang tercantum di buku. Pastikan NIK, alamat domisili, dan tanda tangan terbaca jelas.
                  </p>
                </div>

                <div className="py-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-emerald-950">
                      02. File Naskah Buku Lengkap (Format PDF Tunggal)
                    </h4>
                    <span className="text-xs font-semibold text-emerald-800">Wajib</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Naskah final yang sudah terlayout utuh mulai dari sampul depan, halaman identitas/redaksi, kata pengantar, daftar isi, seluruh isi bab, hingga daftar pustaka (maksimal 20 MB).
                  </p>
                </div>

                <div className="py-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-emerald-950">
                      03. Surat Pernyataan Hak Cipta &amp; Keaslian Karya (Format DJKI)
                    </h4>
                    <span className="text-xs font-semibold text-emerald-800">Wajib Bermeterai</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ditandatangani oleh pemohon/pencipta pertama di atas meterai Rp10.000. Anda dapat langsung membuat surat siap cetak melalui generator otomatis Pradina Pustaka.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDocumentGenerator({ docType: 'keaslian_haki' })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 hover:text-amber-700 cursor-pointer"
                  >
                    <span>Buat Surat Pernyataan Format HKI Sekarang</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="py-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-emerald-950">
                      04. Surat Pengalihan Hak Cipta
                    </h4>
                    <span className="text-xs font-medium text-slate-500">Khusus Institusi / Penerbit</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Diperlukan apabila nama Pemegang Hak Cipta berbeda dari nama Pencipta (misalnya hak cipta dipegang oleh Universitas, LPPM, atau Penerbit Pradina Pustaka).
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDocumentGenerator({ docType: 'pengalihan_haki' })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 hover:text-amber-700 cursor-pointer"
                  >
                    <span>Buat Surat Pengalihan Hak Cipta</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="py-4 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-emerald-950">
                      05. NPWP Institusi &amp; Surat Keterangan Lembaga (Opsional)
                    </h4>
                    <span className="text-xs font-medium text-slate-500">Bila Atas Nama Lembaga</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Lembaga pendidikan tinggi atau lembaga litbang pemerintah yang mengajukan tarif khusus institusi melampirkan NPWP lembaga serta akta/SK pendirian resmi.
                  </p>
                </div>
              </div>
            </div>

            {/* Alur & Jenis Karya */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
                <h3 className="font-serif text-xl font-bold text-emerald-950">
                  Alur Pengurusan e-HKI di Pradina Pustaka
                </h3>
                <ol className="space-y-4 text-xs">
                  <li className="flex gap-3">
                    <span className="h-6 w-6 rounded-lg bg-emerald-900 text-white font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                      1
                    </span>
                    <div className="space-y-0.5">
                      <strong className="text-emerald-950 block">Cetak Surat Pernyataan Bermeterai</strong>
                      <span className="text-slate-600 leading-relaxed block">
                        Gunakan menu Persuratan Otomatis untuk membuat Surat Pernyataan Format HKI, lalu tanda tangani di atas meterai Rp10.000.
                      </span>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="h-6 w-6 rounded-lg bg-emerald-900 text-white font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                      2
                    </span>
                    <div className="space-y-0.5">
                      <strong className="text-emerald-950 block">Kirim Formulir &amp; Tautan Drive</strong>
                      <span className="text-slate-600 leading-relaxed block">
                        Isi formulir pendaftaran HKI beserta data seluruh pencipta dan cantumkan tautan Google Drive berisi KTP + PDF buku + surat scan.
                      </span>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="h-6 w-6 rounded-lg bg-emerald-900 text-white font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                      3
                    </span>
                    <div className="space-y-0.5">
                      <strong className="text-emerald-950 block">Submit Portal DJKI Kemenkumham</strong>
                      <span className="text-slate-600 leading-relaxed block">
                        Tim legalitas Pradina memverifikasi kesesuaian metadata, membayarkan kode billing PNBP resmi, dan mengunggah berkas ke e-Hak Cipta.
                      </span>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="h-6 w-6 rounded-lg bg-amber-400 text-emerald-950 font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                      4
                    </span>
                    <div className="space-y-0.5">
                      <strong className="text-emerald-950 block">Terbit Nomor Pencatatan (EC00)</strong>
                      <span className="text-slate-600 leading-relaxed block">
                        Surat Pencatatan Ciptaan resmi Kemenkumham terbit dalam 1–3 hari kerja dan langsung dapat diunduh dari riwayat pengajuan.
                      </span>
                    </div>
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={() => setActiveView('form')}
                  className="w-full py-2.5 px-4 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Lanjut Isi Formulir Pendaftaran HKI</span>
                  <ArrowRight className="h-4 w-4 text-amber-400" />
                </button>
              </div>

              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200/70 p-6 space-y-3">
                <div className="flex items-center gap-2 text-emerald-950">
                  <Award className="h-4 w-4 text-amber-600" />
                  <h4 className="font-serif font-bold text-sm">Jenis Karya yang Dilayani</h4>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Buku Teks · Buku Ajar Dikti · Buku Monograf · Buku Referensi · Modul Praktikum · Karya Ilmiah · Booklet / Panduan.
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Catatan: Penerbit Pradina Pustaka tidak melayani pendaftaran HKI maupun penerbitan untuk naskah prosiding seminar.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* VIEW 2: FORMULIR PENDAFTARAN HKI */}
      {activeView === 'form' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {submittedRecord && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-900 text-xs font-mono font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>Pengajuan Tersimpan · {submittedRecord.id}</span>
                </div>
                <h4 className="font-serif text-lg font-bold text-emerald-950">
                  {submittedRecord.title}
                </h4>
                <p className="text-xs text-slate-600">
                  Lanjutkan dengan mencetak Surat Pernyataan Format HKI bermeterai atau pantau status berkas di menu Status Pengajuan.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenStatementFromRecord(submittedRecord, 'keaslian_haki')}
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Buat Surat Pernyataan HKI
                </button>
                {submittedRecord.holderCategory !== 'Perorangan' && (
                  <button
                    type="button"
                    onClick={() => handleOpenStatementFromRecord(submittedRecord, 'pengalihan_haki')}
                    className="px-4 py-2 bg-white border border-emerald-300 text-emerald-950 text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Buat Surat Pengalihan Hak
                  </button>
                )}
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmitRegistration}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-8"
          >
            {/* Quick prefill from existing book */}
            <div className="p-4 bg-emerald-50/60 border border-emerald-200/70 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <strong className="text-xs text-emerald-950 block">
                  Tarik Data Otomatis dari Buku Terdaftar (Opsional)
                </strong>
                <span className="text-[11px] text-slate-600 block">
                  Pilih buku yang sudah masuk di sistem SIPTA agar judul, penulis, dan sinopsis terisi otomatis.
                </span>
              </div>
              <select
                value={selectedBookId}
                onChange={(e) => handlePrefillFromBook(e.target.value)}
                className="text-xs px-3.5 py-2.5 bg-white border border-emerald-200 rounded-xl outline-none focus:border-emerald-700 min-w-[260px]"
              >
                <option value="">-- Isi Data Baru Secara Manual --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} · {b.title}
                  </option>
                ))}
              </select>
            </div>

            {/* 1. Data Karya Ciptaan */}
            <div className="space-y-4">
              <h3 className="font-serif text-lg font-bold text-emerald-950 border-b border-slate-100 pb-2">
                01. Informasi Ciptaan &amp; Pemegang Hak
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Judul Buku / Karya Ciptaan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Metode Pengajaran Bahasa Indonesia di Era Digital"
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Sub-Jenis Ciptaan</label>
                  <select
                    value={creationSubType}
                    onChange={(e) =>
                      setCreationSubType(e.target.value as HkiRegistrationRecord['creationSubType'])
                    }
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white focus:border-emerald-700 outline-none"
                  >
                    <option value="Buku">Buku</option>
                    <option value="Buku Ajar">Buku Ajar</option>
                    <option value="Monograf">Monograf</option>
                    <option value="Buku Referensi">Buku Referensi</option>
                    <option value="Modul / Panduan Praktikum">Modul / Panduan Praktikum</option>
                    <option value="Karya Tulis Lainnya">Karya Tulis Lainnya</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Kategori Pemegang Hak Cipta</label>
                  <select
                    value={holderCategory}
                    onChange={(e) =>
                      setHolderCategory(e.target.value as HkiRegistrationRecord['holderCategory'])
                    }
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white focus:border-emerald-700 outline-none"
                  >
                    <option value="Perorangan">Perorangan (Sesuai Nama Pencipta)</option>
                    <option value="Institusi Pendidikan / Litbang">
                      Institusi Pendidikan / Universitas / LPPM
                    </option>
                    <option value="Penerbit">Penerbit (Pradina Pustaka)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Nama Pemegang Hak Cipta
                  </label>
                  <input
                    type="text"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder="Kosongkan jika sama dengan Pencipta Pertama"
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    NPWP / Kode Lembaga (Jika Institusi)
                  </label>
                  <input
                    type="text"
                    value={holderTaxId}
                    onChange={(e) => setHolderTaxId(e.target.value)}
                    placeholder="Opsional untuk perorangan"
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tanggal Pertama Kali Diumumkan / Terbit
                  </label>
                  <input
                    type="date"
                    required
                    value={firstPublishedDate}
                    onChange={(e) => setFirstPublishedDate(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Kota Pertama Kali Diumumkan
                  </label>
                  <input
                    type="text"
                    required
                    value={firstPublishedCity}
                    onChange={(e) => setFirstPublishedCity(e.target.value)}
                    placeholder="Sukoharjo"
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Uraian Singkat Ciptaan <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan secara singkat substansi buku/karya tulis yang akan dicatatkan di DJKI..."
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            {/* 2. Daftar Pencipta */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="font-serif text-lg font-bold text-emerald-950">
                  02. Identitas Pencipta (Sesuai KTP)
                </h3>
                <button
                  type="button"
                  onClick={handleAddCreator}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Pencipta</span>
                </button>
              </div>

              <div className="space-y-4">
                {creators.map((creator, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-950 font-mono">
                        Pencipta #{idx + 1} {idx === 0 ? '(Pemohon Utama)' : ''}
                      </span>
                      {creators.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCreator(idx)}
                          className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Nama Lengkap &amp; Gelar *
                        </label>
                        <input
                          type="text"
                          required
                          value={creator.name}
                          onChange={(e) => handleCreatorChange(idx, 'name', e.target.value)}
                          placeholder="Prof. Dr. ..."
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          NIK (16 Digit KTP) *
                        </label>
                        <input
                          type="text"
                          required
                          value={creator.nik}
                          onChange={(e) => handleCreatorChange(idx, 'nik', e.target.value)}
                          placeholder="3311xxxxxxxxxxxx"
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Email Aktif *
                        </label>
                        <input
                          type="email"
                          required={idx === 0}
                          value={creator.email}
                          onChange={(e) => handleCreatorChange(idx, 'email', e.target.value)}
                          placeholder="nama@kampus.ac.id"
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          No. HP / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required={idx === 0}
                          value={creator.phone}
                          onChange={(e) => handleCreatorChange(idx, 'phone', e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Alamat Sesuai KTP *
                        </label>
                        <input
                          type="text"
                          required={idx === 0}
                          value={creator.address}
                          onChange={(e) => handleCreatorChange(idx, 'address', e.target.value)}
                          placeholder="Jl. / Perum / RT RW"
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Kota / Kab. *
                          </label>
                          <input
                            type="text"
                            required={idx === 0}
                            value={creator.city}
                            onChange={(e) => handleCreatorChange(idx, 'city', e.target.value)}
                            placeholder="Surakarta"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Kode Pos
                          </label>
                          <input
                            type="text"
                            value={creator.postalCode}
                            onChange={(e) => handleCreatorChange(idx, 'postalCode', e.target.value)}
                            placeholder="57126"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none focus:border-emerald-700 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Tautan Berkas & Konfirmasi Syarat */}
            <div className="space-y-4">
              <h3 className="font-serif text-lg font-bold text-emerald-950 border-b border-slate-100 pb-2">
                03. Tautan Google Drive &amp; Konfirmasi Persyaratan
              </h3>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Link Folder Google Drive Berkas HKI (KTP + PDF Naskah + Scan Surat Pernyataan)
                </label>
                <input
                  type="url"
                  value={driveFolderUrl}
                  onChange={(e) => setDriveFolderUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-700 outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={checkKtp}
                    onChange={(e) => setCheckKtp(e.target.checked)}
                    className="mt-0.5 accent-emerald-800"
                  />
                  <span className="text-slate-700">
                    Scan KTP seluruh pencipta sudah tersedia dan terbaca jelas.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={checkPdf}
                    onChange={(e) => setCheckPdf(e.target.checked)}
                    className="mt-0.5 accent-emerald-800"
                  />
                  <span className="text-slate-700">
                    File naskah buku format PDF utuh (cover sampai pustaka) sudah siap.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={checkStatement}
                    onChange={(e) => setCheckStatement(e.target.checked)}
                    className="mt-0.5 accent-emerald-800"
                  />
                  <span className="text-slate-700">
                    Surat Pernyataan Keaslian Karya Format HKI sudah/siap ditandatangani bermeterai Rp10.000.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={checkTransfer}
                    onChange={(e) => setCheckTransfer(e.target.checked)}
                    className="mt-0.5 accent-emerald-800"
                  />
                  <span className="text-slate-700">
                    Surat Pengalihan Hak Cipta disertakan (bila pemegang hak berbeda dari pencipta).
                  </span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const first = creators[0];
                  onOpenDocumentGenerator({
                    docType: 'keaslian_haki',
                    bookId: selectedBookId || undefined,
                    title,
                    authorName: first?.name,
                    coAuthors: creators
                      .slice(1)
                      .map((c) => c.name)
                      .filter(Boolean)
                      .join(', '),
                    authorAddress: first ? `${first.address}, ${first.city} ${first.postalCode}`.trim() : '',
                    authorNik: first?.nik,
                    authorEmail: first?.email,
                    authorPhone: first?.phone,
                    publishDate: firstPublishedDate,
                    publishCity: firstPublishedCity,
                    creationSubType
                  });
                }}
                className="px-4 py-2.5 bg-amber-100 hover:bg-amber-200 text-emerald-950 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Pratinjau &amp; Cetak Surat Pernyataan HKI dari Data Ini
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2"
              >
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <span>Kirim Pengajuan Pendaftaran HKI</span>
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* VIEW 3: STATUS & RIWAYAT PENGAJUAN HKI */}
      {activeView === 'history' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode HKI, judul buku, nama pencipta, atau nomor EC00..."
                className="w-full text-xs pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-emerald-700"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
              {(
                [
                  { key: 'all', label: 'Semua' },
                  { key: 'menunggu_verifikasi', label: 'Verifikasi' },
                  { key: 'proses_djki', label: 'Proses DJKI' },
                  { key: 'terbit', label: 'Terbit' }
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === item.key
                      ? 'bg-emerald-900 text-white'
                      : 'text-slate-600 hover:text-emerald-950'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-emerald-950">
                Belum ada data pengajuan HKI yang cocok.
              </p>
              <button
                type="button"
                onClick={() => setActiveView('form')}
                className="px-4 py-2 bg-emerald-900 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Ajukan Pendaftaran HKI Pertama
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-bold text-emerald-900 tabular-nums">{reg.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{reg.creationSubType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{reg.submittedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            reg.status === 'terbit'
                              ? 'text-emerald-700'
                              : reg.status === 'proses_djki'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {getStatusLabel(reg.status)}
                        </span>
                      </div>

                      <h4 className="font-serif text-lg font-bold text-emerald-950 leading-snug">
                        {reg.title}
                      </h4>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span>
                          Pencipta:{' '}
                          <strong className="text-slate-800">
                            {reg.creators.map((c) => c.name).join(', ')}
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Pemegang Hak: {reg.holderName} ({reg.holderCategory})</span>
                        {reg.ecNumber && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-bold text-emerald-800">
                              No. Pencatatan: {reg.ecNumber}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenStatementFromRecord(reg, 'keaslian_haki')}
                        className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Surat Pernyataan HKI
                      </button>

                      {reg.driveFolderUrl && (
                        <a
                          href={reg.driveFolderUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Berkas Drive</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}

                      {canManageHki && (
                        <button
                          type="button"
                          onClick={() => handleStartEditStatus(reg)}
                          className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Update Status
                        </button>
                      )}
                    </div>
                  </div>

                  {reg.notes && (
                    <p className="text-xs text-slate-600 border-t border-slate-100 pt-3">
                      {reg.notes}
                    </p>
                  )}

                  {editingHkiId === reg.id && canManageHki && (
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-emerald-950">
                          Status Pengajuan
                        </label>
                        <select
                          value={editStatus}
                          onChange={(e) =>
                            setEditStatus(e.target.value as HkiRegistrationRecord['status'])
                          }
                          className="w-full text-xs px-3 py-2 bg-white border border-emerald-200 rounded-xl outline-none"
                        >
                          <option value="menunggu_verifikasi">Menunggu Verifikasi Berkas</option>
                          <option value="proses_djki">Proses Verifikasi DJKI</option>
                          <option value="terbit">Sertifikat Terbit (EC00)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-emerald-950">
                          Nomor Pencatatan Ciptaan (EC00)
                        </label>
                        <input
                          type="text"
                          value={editEcNumber}
                          onChange={(e) => setEditEcNumber(e.target.value)}
                          placeholder="EC002026xxxxx"
                          className="w-full text-xs px-3 py-2 bg-white border border-emerald-200 rounded-xl outline-none font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-emerald-950">
                          Catatan Progres
                        </label>
                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Keterangan proses..."
                          className="w-full text-xs px-3 py-2 bg-white border border-emerald-200 rounded-xl outline-none"
                        />
                      </div>
                      <div className="md:col-span-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingHkiId(null)}
                          className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveStatusUpdate(reg.id)}
                          className="px-4 py-1.5 bg-emerald-900 text-white text-xs font-bold rounded-xl cursor-pointer"
                        >
                          Simpan Pembaruan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
