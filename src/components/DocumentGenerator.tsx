import React, { useState, useEffect, useRef } from 'react';
import {
  BookProject,
  CollabProject,
  DocumentPrefillPayload,
  DocumentTemplateType,
  HkiRegistration,
  PublishPackage,
  UserRole
} from '../types';
import {
  Printer,
  FileDown,
  Copy,
  Check,
  FileText,
  Plus,
  Trash2,
  Stamp,
  BookOpen,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import { findBookBySlugOrId, getBookPublicUrl, slugifyBookTitle } from '../utils/bookUrl';

interface DocumentGeneratorProps {
  books: BookProject[];
  collabProjects: CollabProject[];
  hkiRegistrations: HkiRegistration[];
  packages: PublishPackage[];
  roleAccess: UserRole;
  loggedInUserName?: string;
  prefill?: DocumentPrefillPayload | null;
  onClearPrefill?: () => void;
}

interface InvoiceItem {
  description: string;
  qty: number;
  unitPrice: number;
}

const TEMPLATE_OPTIONS: {
  id: DocumentTemplateType;
  label: string;
  audience: 'author' | 'admin';
  allowedRoles: UserRole[];
  category: 'Legalitas & ISBN' | 'Keterangan & Apresiasi' | 'Keuangan & Kontrak';
  codePrefix: string;
}[] = [
  {
    id: 'permohonan_isbn',
    label: 'Surat Permohonan ISBN',
    audience: 'admin',
    allowedRoles: ['owner_admin', 'editor', 'admin_freelance'],
    category: 'Legalitas & ISBN',
    codePrefix: 'PP-ISBN'
  },
  {
    id: 'loa',
    label: 'Surat Keterangan LoA',
    audience: 'admin',
    allowedRoles: ['owner_admin', 'editor', 'admin_freelance'],
    category: 'Keterangan & Apresiasi',
    codePrefix: 'PP-LOA'
  },
  {
    id: 'keterangan_terbit',
    label: 'Surat Keterangan Terbit',
    audience: 'admin',
    allowedRoles: ['owner_admin', 'editor', 'admin_freelance'],
    category: 'Keterangan & Apresiasi',
    codePrefix: 'PP-SKT'
  },
  {
    id: 'sertifikat',
    label: 'Sertifikat Penulis / Kontributor',
    audience: 'admin',
    allowedRoles: ['owner_admin', 'editor', 'admin_freelance'],
    category: 'Keterangan & Apresiasi',
    codePrefix: 'SERT-PP'
  },
  {
    id: 'invoice',
    label: 'Invoice / Kwitansi Resmi',
    audience: 'admin',
    allowedRoles: ['owner_admin'],
    category: 'Keuangan & Kontrak',
    codePrefix: 'INV-PP'
  },
  {
    id: 'mou_penerbitan',
    label: 'Surat Perjanjian Penerbitan (MoU)',
    audience: 'admin',
    allowedRoles: ['owner_admin', 'editor', 'admin_freelance'],
    category: 'Keuangan & Kontrak',
    codePrefix: 'MOU-PP'
  },
  {
    id: 'keaslian_isbn',
    label: 'Pernyataan Keaslian Karya (ISBN)',
    audience: 'author',
    allowedRoles: ['author', 'owner_admin', 'editor', 'admin_freelance'],
    category: 'Legalitas & ISBN',
    codePrefix: 'SKK-ISBN'
  },
  {
    id: 'keaslian_haki',
    label: 'Pernyataan Keaslian Karya (HKI)',
    audience: 'author',
    allowedRoles: ['author', 'owner_admin', 'editor', 'admin_freelance'],
    category: 'Legalitas & ISBN',
    codePrefix: 'SKK-HKI'
  },
  {
    id: 'pengalihan_haki',
    label: 'Surat Pengalihan Hak Cipta (HKI)',
    audience: 'author',
    allowedRoles: ['author', 'owner_admin', 'editor', 'admin_freelance'],
    category: 'Legalitas & ISBN',
    codePrefix: 'SPH-HKI'
  }
];

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function generateDocNumber(prefix: string, seq = '014'): string {
  const now = new Date();
  const roman = ROMAN_MONTHS[now.getMonth()] || 'XII';
  const year = now.getFullYear();
  return `${seq}/${prefix}/${roman}/${year}`;
}

export default function DocumentGenerator({
  books,
  collabProjects,
  hkiRegistrations,
  packages,
  roleAccess,
  loggedInUserName,
  prefill,
  onClearPrefill
}: DocumentGeneratorProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  const isAuthorRole = roleAccess === 'author';
  const allowedTemplates = TEMPLATE_OPTIONS.filter((t) =>
    isAuthorRole ? t.audience === 'author' : t.allowedRoles.includes(roleAccess)
  );
  const adminTemplates = allowedTemplates.filter((t) => t.audience === 'admin');
  const authorTemplates = allowedTemplates.filter((t) => t.audience === 'author');

  const defaultTemplate = allowedTemplates[0] || TEMPLATE_OPTIONS[0];

  const [docType, setDocType] = useState<DocumentTemplateType>(defaultTemplate.id);
  const [selectedSourceId, setSelectedSourceId] = useState<string>('');

  // Editable fields shared across templates
  const [docNumber, setDocNumber] = useState<string>(() => generateDocNumber(defaultTemplate.codePrefix));
  const [docDate, setDocDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [docCity, setDocCity] = useState<string>('Sukoharjo');

  const [bookCode, setBookCode] = useState<string>('PP-2026-001');
  const [bookTitle, setBookTitle] = useState<string>('Metode Pengajaran Bahasa Indonesia di Era Digital');
  const [authorName, setAuthorName] = useState<string>(loggedInUserName || 'Dr. Andra Wijaya, M.Pd.');
  const [coAuthors, setCoAuthors] = useState<string>('');
  const [authorNik, setAuthorNik] = useState<string>('3311041205850003');
  const [authorAddress, setAuthorAddress] = useState<string>('Perum Griya Harmoni Blok C-7, Kartasura, Sukoharjo');
  const [authorEmail, setAuthorEmail] = useState<string>('andra.wijaya@kampus.ac.id');
  const [authorPhone, setAuthorPhone] = useState<string>('081329081144');
  const [institution, setInstitution] = useState<string>('Universitas Sebelas Maret');

  const [isbnNumber, setIsbnNumber] = useState<string>('978-623-7451-99-2');
  const [pageCount, setPageCount] = useState<number>(248);
  const [bookSize, setBookSize] = useState<string>('UNESCO (15,5 x 23 cm)');
  const [publishYear, setPublishYear] = useState<string>('2026');
  const [bookCategory, setBookCategory] = useState<string>('Buku Ajar Perkuliahan');
  const [editionType, setEditionType] = useState<string>('Cetakan Pertama · Cetak & Digital (E-Book)');
  const [packageName, setPackageName] = useState<string>('Paket KUM Akademik (Syarat BKD & Kenaikan Pangkat)');
  const [certificateRole, setCertificateRole] = useState<string>('Penulis Utama');
  const [royaltyShare, setRoyaltyShare] = useState<number>(45);

  // Signer & stamp config
  const [signerName, setSignerName] = useState<string>('Andro Sendy, S.Kom., M.M.');
  const [signerTitle, setSignerTitle] = useState<string>('Direktur Penerbit Pradina Pustaka');
  const [showStamp, setShowStamp] = useState<boolean>(true);

  // Invoice specifics
  const [invoiceStatus, setInvoiceStatus] = useState<'LUNAS' | 'DP TERVERIFIKASI' | 'MENUNGGU PEMBAYARAN'>('LUNAS');
  const [invoiceDiscountOrDp, setInvoiceDiscountOrDp] = useState<number>(0);
  const [bankDetails, setBankDetails] = useState<string>('Bank BRI · No. Rek 0097-01-045821-50-4 a.n. Pradina Pustaka');
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { description: 'Paket Penerbitan KUM Akademik & Pengurusan ISBN Resmi', qty: 1, unitPrice: 750000 },
    { description: 'Pendaftaran Hak Cipta (e-HKI Kemenkumham RI)', qty: 1, unitPrice: 450000 }
  ]);

  const [copiedText, setCopiedText] = useState<boolean>(false);

  // Ensure docType always stays within the active role's permitted templates
  useEffect(() => {
    const isPermitted = allowedTemplates.some((t) => t.id === docType);
    if (!isPermitted && allowedTemplates[0]) {
      setDocType(allowedTemplates[0].id);
      setDocNumber(generateDocNumber(allowedTemplates[0].codePrefix));
    }
    if (isAuthorRole && loggedInUserName && !prefill?.authorName) {
      setAuthorName(loggedInUserName);
    }
  }, [roleAccess, loggedInUserName]);

  // Scope projects visible in auto-fill picker for Author vs Admin
  const normalizedAuthor = (loggedInUserName || '').trim().toLowerCase();
  const scopedBooks = isAuthorRole
    ? books.filter(
        (b) =>
          b.author.toLowerCase().includes(normalizedAuthor) ||
          (b.coAuthors || []).some((co) => co.toLowerCase().includes(normalizedAuthor))
      )
    : books;
  const scopedCollab = isAuthorRole
    ? collabProjects.filter(
        (c) =>
          c.registeredAuthors.some((a) => a.toLowerCase().includes(normalizedAuthor)) ||
          (c.chapters || []).some((ch) =>
            (ch.assignedAuthor || '').toLowerCase().includes(normalizedAuthor)
          )
      )
    : collabProjects;
  const scopedHki = isAuthorRole
    ? hkiRegistrations.filter(
        (h) =>
          h.holderName.toLowerCase().includes(normalizedAuthor) ||
          h.creators.some((cr) => cr.name.toLowerCase().includes(normalizedAuthor))
      )
    : hkiRegistrations;

  // Apply external prefill payload (e.g. from HKI registration form)
  useEffect(() => {
    if (!prefill) return;
    if (prefill.docType) {
      const requestedAllowed = allowedTemplates.find((t) => t.id === prefill.docType);
      const chosenTpl = requestedAllowed || allowedTemplates[0];
      if (chosenTpl) {
        setDocType(chosenTpl.id);
        setDocNumber(generateDocNumber(chosenTpl.codePrefix));
      }
    }
    if (prefill.bookId) setBookCode(prefill.bookId);
    if (prefill.title) setBookTitle(prefill.title);
    if (prefill.authorName) setAuthorName(prefill.authorName);
    if (prefill.coAuthors !== undefined) setCoAuthors(prefill.coAuthors);
    if (prefill.authorAddress) setAuthorAddress(prefill.authorAddress);
    if (prefill.authorNik) setAuthorNik(prefill.authorNik);
    if (prefill.authorEmail) setAuthorEmail(prefill.authorEmail);
    if (prefill.authorPhone) setAuthorPhone(prefill.authorPhone);
    if (prefill.institution !== undefined) setInstitution(prefill.institution);
    if (prefill.isbn) setIsbnNumber(prefill.isbn);
    if (prefill.pages) setPageCount(prefill.pages);
    if (prefill.bookSize) setBookSize(prefill.bookSize);
    if (prefill.publishDate) setDocDate(prefill.publishDate);
    if (prefill.publishCity) setDocCity(prefill.publishCity);
    if (prefill.creationSubType) setBookCategory(prefill.creationSubType);
    if (prefill.packageName) setPackageName(prefill.packageName);
    if (prefill.certificateRole) setCertificateRole(prefill.certificateRole);
    if (prefill.invoiceAmount && prefill.invoiceAmount > 0) {
      setInvoiceItems([
        {
          description: prefill.packageName || `Layanan Penerbitan Buku "${prefill.title || 'Karya Ilmiah'}"`,
          qty: 1,
          unitPrice: prefill.invoiceAmount
        }
      ]);
    }
    onClearPrefill?.();
  }, [prefill, onClearPrefill]);

  const handleChangeDocType = (newType: DocumentTemplateType) => {
    const tpl = allowedTemplates.find((t) => t.id === newType);
    if (!tpl) return;
    setDocType(newType);
    setDocNumber(generateDocNumber(tpl.codePrefix));
  };

  const handleLoadFromProject = (sourceKey: string) => {
    setSelectedSourceId(sourceKey);
    if (!sourceKey) return;

    if (sourceKey.startsWith('BOOK:')) {
      const id = sourceKey.replace('BOOK:', '');
      const b = books.find((item) => item.id === id);
      if (!b) return;
      setBookCode(b.id);
      setBookTitle(b.title);
      setAuthorName(b.author);
      setCoAuthors((b.coAuthors || []).join(', '));
      setBookCategory(b.genre);
      setIsbnNumber(
        b.isbnStatus === 'terbit' && b.isbnNumber
          ? b.isbnNumber
          : 'Sedang dalam proses pendaftaran Perpusnas RI'
      );
      setPublishYear((b.targetCompleteDate || '2026').slice(0, 4));
      setCertificateRole(b.type === 'kolaborasi' ? 'Penulis Buku Kolaborasi' : 'Penulis Utama');
      const matchedPkg = packages[1] || packages[0];
      if (matchedPkg) {
        setPackageName(matchedPkg.packageName);
        setInvoiceItems([
          {
            description: `${matchedPkg.packageName} — "${b.title}"`,
            qty: 1,
            unitPrice: matchedPkg.price
          }
        ]);
      }
      return;
    }

    if (sourceKey.startsWith('COLLAB:')) {
      const id = sourceKey.replace('COLLAB:', '');
      const c = collabProjects.find((item) => item.id === id);
      if (!c) return;
      setBookCode(c.id);
      setBookTitle(c.title);
      setAuthorName(c.registeredAuthors[0] || c.editorName);
      setCoAuthors(c.registeredAuthors.slice(1).join(', '));
      setBookCategory(c.genre);
      setCertificateRole('Kontributor Penulis Antologi Kolaborasi');
      setInvoiceItems([
        {
          description: `Kontribusi Bab Buku Kolaborasi — "${c.title}"`,
          qty: 1,
          unitPrice: c.feePerSlot
        }
      ]);
      return;
    }

    if (sourceKey.startsWith('HKI:')) {
      const id = sourceKey.replace('HKI:', '');
      const h = hkiRegistrations.find((item) => item.id === id);
      if (!h) return;
      const first = h.creators[0];
      setBookCode(h.bookId || h.id);
      setBookTitle(h.title);
      setAuthorName(first?.name || h.holderName);
      setCoAuthors(
        h.creators
          .slice(1)
          .map((cr) => cr.name)
          .join(', ')
      );
      setAuthorNik(first?.nik || '');
      setAuthorAddress(first ? `${first.address}, ${first.city} ${first.postalCode}`.trim() : '');
      setAuthorEmail(first?.email || '');
      setAuthorPhone(first?.phone || '');
      setInstitution(h.holderCategory !== 'Perorangan' ? h.holderName : '');
      setBookCategory(h.creationSubType);
      setDocDate(h.firstPublishedDate);
      setDocCity(h.firstPublishedCity);
      setInvoiceItems([
        {
          description: `Pendaftaran Pencatatan Hak Cipta (e-HKI) — "${h.title}"`,
          qty: 1,
          unitPrice: h.holderCategory === 'Institusi Pendidikan / Litbang' ? 350000 : 450000
        }
      ]);
    }
  };

  const matchedBookForUrl =
    findBookBySlugOrId(books, bookCode) ||
    books.find((b) => b.title.trim().toLowerCase() === bookTitle.trim().toLowerCase()) ||
    null;
  const fallbackSlug = slugifyBookTitle(bookTitle) || (bookCode || 'PP-2026-001').toLowerCase();
  const baseOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://www.pradinapustaka.com';
  const publicCatalogUrl = matchedBookForUrl
    ? getBookPublicUrl(matchedBookForUrl, baseOrigin)
    : `${baseOrigin}/product/${encodeURIComponent(fallbackSlug)}`;

  const invoiceSubtotal = invoiceItems.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.unitPrice || 0),
    0
  );
  const invoiceGrandTotal = Math.max(0, invoiceSubtotal - Number(invoiceDiscountOrDp || 0));

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    if (!sheetRef.current) return;
    const contentHtml = sheetRef.current.innerHTML;
    const fullDoc = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${docType}_${bookCode}</title>
        <style>
          body { font-family: "Times New Roman", Georgia, serif; color: #111827; font-size: 11pt; line-height: 1.5; margin: 24px; }
          table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 10pt; }
          h1, h2, h3, h4 { margin: 4px 0; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .uppercase { text-transform: uppercase; }
        </style>
      </head>
      <body>${contentHtml}</body>
      </html>
    `;
    const blob = new Blob(['\ufeff', fullDoc], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${docType}_${(bookCode || 'pradina').replace(/[^a-zA-Z0-9_-]/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyPlainText = () => {
    if (!sheetRef.current) return;
    const text = sheetRef.current.innerText;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleAddInvoiceRow = () => {
    setInvoiceItems((prev) => [...prev, { description: 'Tambahan Cetak Buku / Layanan', qty: 1, unitPrice: 50000 }]);
  };

  const handleRemoveInvoiceRow = (index: number) => {
    if (invoiceItems.length <= 1) return;
    setInvoiceItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const formattedDateIndo = formatIndonesianDate(docDate);
  const allAuthorsDisplay = coAuthors.trim()
    ? `${authorName}, ${coAuthors}`
    : authorName;

  // Render Official Publisher Letterhead (Kop Surat Resmi Pradina Pustaka)
  const renderKopSurat = () => (
    <div className="border-b-4 border-double border-emerald-950 pb-4 mb-6 flex items-center gap-4">
      <img
        src="/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png"
        alt="Logo Penerbit Pradina Pustaka"
        className="h-16 w-auto object-contain shrink-0"
      />
      <div className="flex-1 text-center">
        <h2 className="font-serif text-lg md:text-xl font-black tracking-wide text-emerald-950 uppercase">
          PENERBIT PRADINA PUSTAKA
        </h2>
        <p className="text-[11px] font-bold text-amber-700 tracking-wider uppercase">
          Anggota IKAPI Pusat &amp; Jawa Tengah (No. 236/JTE/2022) · Penerbit Buku Akademik
        </p>
        <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
          Dk. Tebon RT 3 RW 5 Bakipandeyan, Kec. Baki, Kab. Sukoharjo, Jawa Tengah
        </p>
        <p className="text-[10px] text-slate-600 font-mono">
          Telp/WA: 081915176800 · Email: redaksi@pradinapustaka.com · Web: www.pradinapustaka.com
        </p>
      </div>
    </div>
  );

  // Render Publisher Signature & Optional SVG Digital Stamp
  const renderPublisherSignature = (roleLabel = signerTitle) => (
    <div className="mt-10 flex justify-end">
      <div className="text-center w-64 relative">
        <p className="text-xs text-slate-800">
          {docCity}, {formattedDateIndo}
        </p>
        <p className="text-xs font-bold text-emerald-950 mt-0.5">{roleLabel}</p>

        <div className="h-20 relative flex items-center justify-center my-1">
          {showStamp && (
            <svg
              viewBox="0 0 120 120"
              className="h-20 w-20 text-emerald-800/75 opacity-80 -rotate-12 select-none pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="2.5" />
              <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <text x="60" y="42" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="currentColor">
                PENERBIT
              </text>
              <text x="60" y="63" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
                PRADINA
              </text>
              <text x="60" y="76" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="currentColor">
                PUSTAKA
              </text>
              <text x="60" y="92" textAnchor="middle" fontSize="6.5" fill="currentColor">
                IKAPI 236/JTE/2022
              </text>
            </svg>
          )}
        </div>

        <p className="text-xs font-bold text-emerald-950 underline underline-offset-4">
          {signerName}
        </p>
      </div>
    </div>
  );

  return (
    <div id="document-generator-module" className="space-y-8">
      {/* Header Section (hidden when printing) */}
      <section className="no-print rounded-2xl bg-white p-6 border border-emerald-900/15 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-800 font-semibold">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            <span>
              {isAuthorRole
                ? 'Persuratan Khusus Penulis · Pernyataan & Legalitas Karya'
                : roleAccess === 'owner_admin'
                ? 'Persuratan Resmi Penerbit (Owner & Keuangan)'
                : roleAccess === 'admin_freelance'
                ? 'Persuratan Produksi & Legalitas (Admin Freelance)'
                : 'Persuratan Redaksi & Kurasi (Editor)'}
            </span>
          </div>
          <h3 className="font-serif text-xl md:text-2xl font-bold text-emerald-950 tracking-tight">
            {isAuthorRole
              ? 'Pembuatan Surat Pernyataan Penulis'
              : 'Pembuatan Surat Resmi Penerbit & Administrasi'}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isAuthorRole
              ? 'Buat dan cetak surat pernyataan keaslian karya format ISBN maupun HKI DJKI serta surat pengalihan hak cipta untuk keperluan pengajuan penerbitan Anda.'
              : 'Buat surat permohonan ISBN, LoA, surat keterangan terbit, sertifikat penulis, kontrak MoU, serta dokumen resmi Pradina Pustaka sesuai kewenangan peran Anda.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadWord}
            className="px-4 py-2.5 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileDown className="h-4 w-4 text-amber-400" />
            <span>Unduh Word (.doc)</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPlainText}
            className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            {copiedText ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
            <span>{copiedText ? 'Tersalin' : 'Salin Teks'}</span>
          </button>
        </div>
      </section>

      {/* Main Split Grid: Left Controls (no-print) + Right Live A4 Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* LEFT CONTROL PANEL */}
        <aside className="no-print xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6">
          {/* 1. Template Picker (Separated strictly by role) */}
          <div className="space-y-4">
            <h3 className="font-serif text-base font-bold text-emerald-950 flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-600" />
              <span>01. Pilih Jenis Surat ({isAuthorRole ? 'Akses Penulis' : 'Akses Admin'})</span>
            </h3>

            {!isAuthorRole && adminTemplates.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-emerald-900">
                  Surat Resmi Penerbit (Kewenangan Admin)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5">
                  {adminTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleChangeDocType(tpl.id)}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        docType === tpl.id
                          ? 'bg-emerald-900 text-white'
                          : 'bg-slate-50 hover:bg-emerald-50 text-slate-700 border border-slate-200/60'
                      }`}
                    >
                      <span className="truncate">{tpl.label}</span>
                      <span
                        className={`text-[10px] font-mono shrink-0 ${
                          docType === tpl.id ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        {tpl.category.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {authorTemplates.length > 0 && (
              <div className="space-y-1.5">
                {!isAuthorRole && (
                  <p className="text-[11px] font-bold text-slate-600 pt-1">
                    Bantuan Template Surat Penulis
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5">
                  {authorTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleChangeDocType(tpl.id)}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        docType === tpl.id
                          ? 'bg-emerald-900 text-white'
                          : 'bg-slate-50 hover:bg-emerald-50 text-slate-700 border border-slate-200/60'
                      }`}
                    >
                      <span className="truncate">{tpl.label}</span>
                      <span
                        className={`text-[10px] font-mono shrink-0 ${
                          docType === tpl.id ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        Penulis
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. Auto-fill Data Selector (Scoped for Author) */}
          <div className="space-y-2 border-t border-slate-100 pt-5">
            <label className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
              <span>
                02. Isi Otomatis dari {isAuthorRole ? 'Karya Anda' : 'Buku / Proyek / HKI'}
              </span>
            </label>
            <select
              value={selectedSourceId}
              onChange={(e) => handleLoadFromProject(e.target.value)}
              className="w-full text-xs px-3 py-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl outline-none focus:border-emerald-700"
            >
              <option value="">-- Pilih Data untuk Auto-Fill --</option>
              <optgroup label={isAuthorRole ? 'Buku Anda' : 'Buku Terdaftar (Mandiri & Katalog)'}>
                {scopedBooks.map((b) => (
                  <option key={b.id} value={`BOOK:${b.id}`}>
                    {b.id} · {b.title}
                  </option>
                ))}
              </optgroup>
              <optgroup label={isAuthorRole ? 'Buku Kolaborasi Anda' : 'Proyek Buku Kolaborasi'}>
                {scopedCollab.map((c) => (
                  <option key={c.id} value={`COLLAB:${c.id}`}>
                    {c.id} · {c.title}
                  </option>
                ))}
              </optgroup>
              <optgroup label={isAuthorRole ? 'Pengajuan HKI Anda' : 'Pengajuan HKI'}>
                {scopedHki.map((h) => (
                  <option key={h.id} value={`HKI:${h.id}`}>
                    {h.id} · {h.title}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* 3. Editable Document Fields */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-emerald-950">
                03. Sesuaikan Data Surat
              </h3>
              <button
                type="button"
                onClick={() => {
                  const tpl = TEMPLATE_OPTIONS.find((t) => t.id === docType);
                  setDocNumber(generateDocNumber(tpl?.codePrefix || 'PP'));
                  setDocDate(new Date().toISOString().slice(0, 10));
                }}
                className="text-[11px] font-semibold text-emerald-800 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Refresh Nomor</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Nomor Surat / Dokumen</label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Tanggal Surat</label>
                <input
                  type="date"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Judul Buku / Karya Ciptaan</label>
                <input
                  type="text"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Nama Penulis Utama</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Penulis Anggota (Opsional)</label>
                <input
                  type="text"
                  value={coAuthors}
                  onChange={(e) => setCoAuthors(e.target.value)}
                  placeholder="Pisahkan dengan koma"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Kode Buku / Registrasi</label>
                <input
                  type="text"
                  value={bookCode}
                  onChange={(e) => setBookCode(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Nomor ISBN</label>
                <input
                  type="text"
                  value={isbnNumber}
                  onChange={(e) => setIsbnNumber(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Institusi / Penerima Hak</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">Kategori / Jenis Karya</label>
                <input
                  type="text"
                  value={bookCategory}
                  onChange={(e) => setBookCategory(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                />
              </div>

              {(docType === 'keaslian_isbn' ||
                docType === 'keaslian_haki' ||
                docType === 'pengalihan_haki' ||
                docType === 'mou_penerbitan') && (
                <>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">NIK Penulis / Pencipta</label>
                    <input
                      type="text"
                      value={authorNik}
                      onChange={(e) => setAuthorNik(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">No. HP / Email Penulis</label>
                    <input
                      type="text"
                      value={`${authorPhone} / ${authorEmail}`}
                      onChange={(e) => {
                        const [ph, em] = e.target.value.split('/').map((s) => s.trim());
                        setAuthorPhone(ph || '');
                        if (em !== undefined) setAuthorEmail(em);
                      }}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Alamat Penulis (Sesuai KTP)</label>
                    <input
                      type="text"
                      value={authorAddress}
                      onChange={(e) => setAuthorAddress(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                    />
                  </div>
                </>
              )}

              {(docType === 'permohonan_isbn' || docType === 'keterangan_terbit') && (
                <>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Jumlah Halaman</label>
                    <input
                      type="number"
                      value={pageCount}
                      onChange={(e) => setPageCount(Number(e.target.value))}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Ukuran Buku</label>
                    <input
                      type="text"
                      value={bookSize}
                      onChange={(e) => setBookSize(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Tahun Terbit</label>
                    <input
                      type="text"
                      value={publishYear}
                      onChange={(e) => setPublishYear(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Edisi / Bentuk</label>
                    <input
                      type="text"
                      value={editionType}
                      onChange={(e) => setEditionType(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                    />
                  </div>
                </>
              )}

              {docType === 'sertifikat' && (
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600">Peran pada Sertifikat</label>
                  <input
                    type="text"
                    value={certificateRole}
                    onChange={(e) => setCertificateRole(e.target.value)}
                    placeholder="Penulis Utama / Kontributor Bab / Editor"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                  />
                </div>
              )}

              {docType === 'loa' && (
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600">Paket Penerbitan</label>
                  <input
                    type="text"
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700"
                  />
                </div>
              )}

              {docType === 'mou_penerbitan' && (
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600">Persentase Royalti Penulis (%)</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={royaltyShare}
                    onChange={(e) => setRoyaltyShare(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-700 font-mono"
                  />
                </div>
              )}
            </div>

            {/* Invoice specific items */}
            {docType === 'invoice' && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-950">Rincian Item Tagihan</span>
                  <button
                    type="button"
                    onClick={handleAddInvoiceRow}
                    className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Baris</span>
                  </button>
                </div>

                {invoiceItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        setInvoiceItems((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, description: e.target.value } : row
                          )
                        )
                      }
                      className="col-span-6 text-[11px] px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) =>
                        setInvoiceItems((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, qty: Number(e.target.value) } : row
                          )
                        )
                      }
                      className="col-span-2 text-[11px] px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 outline-none font-mono"
                    />
                    <input
                      type="number"
                      step={5000}
                      value={item.unitPrice}
                      onChange={(e) =>
                        setInvoiceItems((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, unitPrice: Number(e.target.value) } : row
                          )
                        )
                      }
                      className="col-span-3 text-[11px] px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveInvoiceRow(idx)}
                      className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                      aria-label="Hapus item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Status Pembayaran</label>
                    <select
                      value={invoiceStatus}
                      onChange={(e) =>
                        setInvoiceStatus(
                          e.target.value as 'LUNAS' | 'DP TERVERIFIKASI' | 'MENUNGGU PEMBAYARAN'
                        )
                      }
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none"
                    >
                      <option value="LUNAS">LUNAS</option>
                      <option value="DP TERVERIFIKASI">DP TERVERIFIKASI</option>
                      <option value="MENUNGGU PEMBAYARAN">MENUNGGU PEMBAYARAN</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Diskon / Uang Muka (Rp)</label>
                    <input
                      type="number"
                      step={10000}
                      value={invoiceDiscountOrDp}
                      onChange={(e) => setInvoiceDiscountOrDp(Number(e.target.value))}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 outline-none font-mono"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Rekening Penerbit</label>
                    <input
                      type="text"
                      value={bankDetails}
                      onChange={(e) => setBankDetails(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Signer & Stamp Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div className={isAuthorRole ? 'sm:col-span-2 space-y-1' : 'space-y-1'}>
                <label className="block text-[11px] font-semibold text-slate-600">Kota Terbit Surat</label>
                <input
                  type="text"
                  value={docCity}
                  onChange={(e) => setDocCity(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                />
              </div>

              {!isAuthorRole && (
                <>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Nama Penandatangan Penerbit</label>
                    <input
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">Jabatan Penandatangan</label>
                    <input
                      type="text"
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                    />
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={showStamp}
                      onChange={(e) => setShowStamp(e.target.checked)}
                      className="accent-emerald-800"
                    />
                    <Stamp className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Tampilkan Stempel Digital Penerbit Pradina Pustaka</span>
                  </label>
                </>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT LIVE A4 PREVIEW */}
        <div className="xl:col-span-7 print-reset">
          <div
            id="printable-letter-sheet"
            ref={sheetRef}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12 text-slate-900 min-h-[780px]"
          >
            {/* TEMPLATE 1: SURAT PERMOHONAN ISBN */}
            {docType === 'permohonan_isbn' && (
              <div className="space-y-5 text-xs leading-relaxed font-serif">
                {renderKopSurat()}

                <div className="flex justify-between items-start gap-4">
                  <table className="text-xs">
                    <tbody>
                      <tr>
                        <td className="pr-3 font-semibold">Nomor</td>
                        <td className="pr-2">:</td>
                        <td className="font-mono">{docNumber}</td>
                      </tr>
                      <tr>
                        <td className="pr-3 font-semibold">Lampiran</td>
                        <td className="pr-2">:</td>
                        <td>1 (Satu) Berkas Naskah, Kover &amp; Surat Pernyataan Keaslian</td>
                      </tr>
                      <tr>
                        <td className="pr-3 font-semibold">Perihal</td>
                        <td className="pr-2">:</td>
                        <td className="font-bold underline">Permohonan Pendaftaran ISBN Buku Baru</td>
                      </tr>
                    </tbody>
                  </table>
                  <span className="shrink-0">{docCity}, {formattedDateIndo}</span>
                </div>

                <div className="pt-2">
                  <p>Kepada Yth.</p>
                  <p className="font-bold">Tim Layanan ISBN Perpustakaan Nasional RI</p>
                  <p>Jl. Salemba Raya No. 28A, Jakarta Pusat</p>
                </div>

                <p>Dengan hormat,</p>
                <p className="text-justify">
                  Bersama surat ini, kami <strong>Penerbit Pradina Pustaka</strong> mengajukan permohonan penerbitan International Standard Book Number (ISBN) beserta Katalog Dalam Terbitan (KDT) untuk karya terbitan baru dengan rincian bibliografi sebagai berikut:
                </p>

                <table className="w-full border border-slate-300 border-collapse text-xs">
                  <tbody>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-semibold bg-slate-50 w-44">Judul Buku</td>
                      <td className="p-2 font-bold">{bookTitle}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-semibold bg-slate-50">Penulis / Kontributor</td>
                      <td className="p-2">{allAuthorsDisplay}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-semibold bg-slate-50">Jenis / Kategori Buku</td>
                      <td className="p-2">{bookCategory}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-semibold bg-slate-50">Tahun Terbit / Edisi</td>
                      <td className="p-2">{publishYear} · {editionType}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-semibold bg-slate-50">Ketebalan &amp; Ukuran</td>
                      <td className="p-2 font-mono">{pageCount} halaman · {bookSize}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-semibold bg-slate-50">Link Katalog Publik</td>
                      <td className="p-2 font-mono text-emerald-900 break-all">{publicCatalogUrl}</td>
                    </tr>
                  </tbody>
                </table>

                <p className="text-justify">
                  Seluruh kelengkapan persyaratan meliputi halaman hak cipta, kata pengantar, daftar isi, dan surat pernyataan keaslian karya telah kami verifikasi sesuai ketentuan Perpustakaan Nasional RI. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.
                </p>

                {renderPublisherSignature()}
              </div>
            )}

            {/* TEMPLATE 2: SURAT PERNYATAAN KEASLIAN KARYA (FORMAT ISBN) */}
            {docType === 'keaslian_isbn' && (
              <div className="space-y-5 text-xs leading-relaxed font-serif">
                <div className="text-center border-b-2 border-slate-800 pb-3">
                  <h3 className="text-base font-bold uppercase tracking-wide">
                    SURAT PERNYATAAN KEASLIAN KARYA
                  </h3>
                  <p className="text-[11px] text-slate-600">(Lampiran Persyaratan Pendaftaran ISBN Perpustakaan Nasional RI)</p>
                </div>

                <p>Saya yang bertanda tangan di bawah ini:</p>
                <table className="w-full text-xs">
                  <tbody>
                    <tr>
                      <td className="py-1 w-44 font-semibold">Nama Lengkap</td>
                      <td className="py-1 w-4">:</td>
                      <td className="py-1 font-bold">{authorName}</td>
                    </tr>
                    {coAuthors.trim() && (
                      <tr>
                        <td className="py-1 font-semibold">Penulis Anggota</td>
                        <td className="py-1">:</td>
                        <td className="py-1">{coAuthors}</td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-1 font-semibold">NIK / No. Identitas</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-mono">{authorNik || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Instansi / Afiliasi</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{institution || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Alamat</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{authorAddress || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Judul Naskah Buku</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-bold">"{bookTitle}"</td>
                    </tr>
                  </tbody>
                </table>

                <p className="text-justify">Dengan ini menyatakan dengan sesungguhnya bahwa:</p>
                <ol className="list-decimal pl-5 space-y-2 text-justify">
                  <li>
                    Naskah buku tersebut di atas adalah benar-benar merupakan karya tulis asli saya/kami sendiri, bukan hasil jiplakan (plagiarisme) atau terjemahan tanpa izin dari karya pihak lain.
                  </li>
                  <li>
                    Naskah tersebut belum pernah diterbitkan dan belum pernah memiliki nomor ISBN dari penerbit mana pun sebelumnya.
                  </li>
                  <li>
                    Naskah diajukan secara resmi untuk diterbitkan melalui <strong>Penerbit Pradina Pustaka</strong> dan tidak melanggar hak kekayaan intelektual maupun norma hukum yang berlaku di Negara Kesatuan Republik Indonesia.
                  </li>
                  <li>
                    Apabila di kemudian hari terdapat tuntutan atau gugatan dari pihak lain mengenai keaslian karya maupun isi naskah, saya bersedia bertanggung jawab penuh secara hukum dan membebaskan Penerbit Pradina Pustaka serta Perpustakaan Nasional RI dari segala tuntutan tersebut.
                  </li>
                </ol>

                <p className="text-justify">
                  Demikian surat pernyataan ini dibuat dengan sebenar-benarnya dalam keadaan sadar tanpa paksaan dari pihak mana pun untuk dipergunakan sebagai kelengkapan pengajuan ISBN.
                </p>

                <div className="pt-8 flex justify-end">
                  <div className="w-64 text-center space-y-2">
                    <p>{docCity}, {formattedDateIndo}</p>
                    <p className="font-semibold">Yang Membuat Pernyataan,</p>
                    <div className="h-16 flex items-center justify-center">
                      <span className="border border-dashed border-slate-400 px-3 py-1 text-[10px] text-slate-500 font-sans">
                        Meterai Rp10.000
                      </span>
                    </div>
                    <p className="font-bold underline underline-offset-4">{authorName}</p>
                  </div>
                </div>
              </div>
            )}

            {/* TEMPLATE 3: SURAT PERNYATAAN KEASLIAN KARYA FORMAT HKI (DJKI) */}
            {docType === 'keaslian_haki' && (
              <div className="space-y-4 text-xs leading-relaxed font-serif">
                <div className="text-center border-b-2 border-slate-800 pb-3">
                  <h3 className="text-base font-bold uppercase tracking-wide">
                    SURAT PERNYATAAN HAK CIPTA
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    (Lampiran Permohonan Pencatatan Ciptaan · Direktorat Jenderal Kekayaan Intelektual Kemenkumham RI)
                  </p>
                </div>

                <p>Yang bertanda tangan di bawah ini:</p>
                <table className="w-full text-xs">
                  <tbody>
                    <tr>
                      <td className="py-1 w-48 font-semibold">Nama</td>
                      <td className="py-1 w-4">:</td>
                      <td className="py-1 font-bold">{authorName}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">NIK / No. KTP</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-mono">{authorNik || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Kewarganegaraan</td>
                      <td className="py-1">:</td>
                      <td className="py-1">Indonesia</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Alamat</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{authorAddress || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Email / Telepon</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{authorEmail} · {authorPhone}</td>
                    </tr>
                  </tbody>
                </table>

                <p>Dengan ini menyatakan bahwa:</p>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                  <p><strong>1. Karya Ciptaan yang dimohonkan:</strong></p>
                  <table className="w-full text-xs">
                    <tbody>
                      <tr>
                        <td className="py-0.5 w-44">Jenis / Sub-Jenis Ciptaan</td>
                        <td className="py-0.5 w-4">:</td>
                        <td className="py-0.5">Karya Tulis ({bookCategory})</td>
                      </tr>
                      <tr>
                        <td className="py-0.5">Judul Ciptaan</td>
                        <td className="py-0.5">:</td>
                        <td className="py-0.5 font-bold">{bookTitle}</td>
                      </tr>
                      <tr>
                        <td className="py-0.5">Seluruh Nama Pencipta</td>
                        <td className="py-0.5">:</td>
                        <td className="py-0.5">{allAuthorsDisplay}</td>
                      </tr>
                      <tr>
                        <td className="py-0.5">Pertama Kali Diumumkan</td>
                        <td className="py-0.5">:</td>
                        <td className="py-0.5">{docCity}, {formattedDateIndo}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <ol className="list-decimal pl-5 space-y-2 text-justify" start={2}>
                  <li>
                    Karya ciptaan tersebut di atas benar-benar hasil karya sendiri, tidak meniru dan tidak sama secara esensial dengan karya ciptaan milik pihak lain yang telah ada sebelumnya.
                  </li>
                  <li>
                    Karya ciptaan tersebut tidak pernah dan tidak sedang dalam sengketa pidana dan/atau perdata di peradilan mana pun.
                  </li>
                  <li>
                    Apabila di kemudian hari surat pernyataan ini terbukti tidak benar atau terdapat pihak lain yang membuktikan kepemilikan hak cipta lebih dahulu, maka pencatatan ciptaan tersebut bersedia dibatalkan dan segala akibat hukum menjadi tanggung jawab saya sepenuhnya.
                  </li>
                </ol>

                <p className="text-justify">
                  Demikian surat pernyataan ini saya buat dengan sebenarnya dan untuk dapat dipergunakan sebagaimana mestinya dalam permohonan pencatatan ciptaan di DJKI Kemenkumham RI melalui Penerbit Pradina Pustaka.
                </p>

                <div className="pt-6 flex justify-end">
                  <div className="w-64 text-center space-y-2">
                    <p>{docCity}, {formattedDateIndo}</p>
                    <p className="font-semibold">Pemohon / Pencipta,</p>
                    <div className="h-16 flex items-center justify-center">
                      <span className="border border-dashed border-slate-400 px-3 py-1 text-[10px] text-slate-500 font-sans">
                        Meterai Rp10.000
                      </span>
                    </div>
                    <p className="font-bold underline underline-offset-4">{authorName}</p>
                  </div>
                </div>
              </div>
            )}

            {/* TEMPLATE 4: SURAT PENGALIHAN HAK CIPTA (FORMAT HKI) */}
            {docType === 'pengalihan_haki' && (
              <div className="space-y-4 text-xs leading-relaxed font-serif">
                <div className="text-center border-b-2 border-slate-800 pb-3">
                  <h3 className="text-base font-bold uppercase tracking-wide">
                    SURAT PENGALIHAN HAK CIPTA
                  </h3>
                  <p className="text-[11px] text-slate-600">(Lampiran Permohonan Pencatatan Ciptaan Atas Nama Institusi / Badan Hukum)</p>
                </div>

                <p>Yang bertanda tangan di bawah ini:</p>
                <table className="w-full text-xs">
                  <tbody>
                    <tr>
                      <td className="py-1 w-44 font-semibold">Nama (Pihak Pertama)</td>
                      <td className="py-1 w-4">:</td>
                      <td className="py-1 font-bold">{allAuthorsDisplay}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">NIK Pencipta Utama</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-mono">{authorNik || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Alamat</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{authorAddress || '-'}</td>
                    </tr>
                  </tbody>
                </table>
                <p>
                  Selanjutnya disebut sebagai <strong>PIHAK PERTAMA (Pencipta)</strong>, dengan ini mengalihkan hak cipta atas karya tulis berupa <strong>{bookCategory}</strong> berjudul <strong>"{bookTitle}"</strong> kepada:
                </p>
                <table className="w-full text-xs">
                  <tbody>
                    <tr>
                      <td className="py-1 w-44 font-semibold">Nama Pemegang Hak</td>
                      <td className="py-1 w-4">:</td>
                      <td className="py-1 font-bold">{institution || 'Penerbit Pradina Pustaka'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Berkedudukan di</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{docCity}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-justify">
                  Selanjutnya disebut sebagai <strong>PIHAK KEDUA (Pemegang Hak Cipta)</strong>. Pihak Pertama menyatakan telah mengalihkan hak pencatatan dan pengelolaan hak cipta atas karya tersebut secara sah kepada Pihak Kedua untuk didaftarkan pada Direktorat Jenderal Kekayaan Intelektual Kementerian Hukum dan HAM RI, dengan tetap mencantumkan nama Pihak Pertama sebagai Pencipta karya.
                </p>

                <div className="pt-8 grid grid-cols-2 gap-8 text-center">
                  <div>
                    <p className="font-semibold">PIHAK KEDUA (Pemegang Hak)</p>
                    <p className="text-[11px] text-slate-600">{institution || 'Penerbit Pradina Pustaka'}</p>
                    <div className="h-16" />
                    <p className="font-bold underline underline-offset-4">{signerName}</p>
                  </div>
                  <div>
                    <p>{docCity}, {formattedDateIndo}</p>
                    <p className="font-semibold">PIHAK PERTAMA (Pencipta)</p>
                    <div className="h-16 flex items-center justify-center">
                      <span className="border border-dashed border-slate-400 px-3 py-1 text-[10px] text-slate-500 font-sans">
                        Meterai Rp10.000
                      </span>
                    </div>
                    <p className="font-bold underline underline-offset-4">{authorName}</p>
                  </div>
                </div>
              </div>
            )}

            {/* TEMPLATE 5: SURAT KETERANGAN LoA */}
            {docType === 'loa' && (
              <div className="space-y-5 text-xs leading-relaxed font-serif">
                {renderKopSurat()}

                <div className="text-center space-y-1 pb-2">
                  <h3 className="text-base font-bold uppercase tracking-wider underline underline-offset-4">
                    SURAT KETERANGAN DITERIMA TERBIT (LETTER OF ACCEPTANCE)
                  </h3>
                  <p className="font-mono text-[11px]">Nomor: {docNumber}</p>
                </div>

                <p className="text-justify">
                  Dewan Redaksi dan Tim Kurasi <strong>Penerbit Pradina Pustaka</strong> (Anggota IKAPI Pusat &amp; Jawa Tengah · No. 236/JTE/2022) menerangkan bahwa naskah buku di bawah ini telah melalui tahapan pemeriksaan substantif, uji kelayakan ilmiah, serta penyelarasan tata penulisan, dan dinyatakan <strong>DITERIMA (ACCEPTED)</strong> untuk diterbitkan:
                </p>

                <table className="w-full border border-slate-300 border-collapse text-xs">
                  <tbody>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70 w-44">Kode Registrasi SIPTA</td>
                      <td className="p-2.5 font-mono font-bold">{bookCode}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Judul Buku</td>
                      <td className="p-2.5 font-bold">{bookTitle}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Penulis / Kontributor</td>
                      <td className="p-2.5">{allAuthorsDisplay}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Kategori / Jenis Karya</td>
                      <td className="p-2.5">{bookCategory}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Layanan Paket Terbit</td>
                      <td className="p-2.5">{packageName}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Status Legalitas</td>
                      <td className="p-2.5">Dalam proses penyuntingan akhir &amp; pendaftaran ISBN Perpusnas RI</td>
                    </tr>
                  </tbody>
                </table>

                <p className="text-justify">
                  Demikian Surat Keterangan Diterima Terbit (LoA) ini diterbitkan secara resmi untuk dapat dipergunakan sebagai bukti otentik pelaporan Beban Kerja Dosen (BKD), usulan kenaikan pangkat, pelaporan hibah penelitian, maupun kebutuhan administratif akademik lainnya.
                </p>

                {renderPublisherSignature()}
              </div>
            )}

            {/* TEMPLATE 6: SURAT KETERANGAN TERBIT */}
            {docType === 'keterangan_terbit' && (
              <div className="space-y-5 text-xs leading-relaxed font-serif">
                {renderKopSurat()}

                <div className="text-center space-y-1 pb-2">
                  <h3 className="text-base font-bold uppercase tracking-wider underline underline-offset-4">
                    SURAT KETERANGAN TERBIT BUKU
                  </h3>
                  <p className="font-mono text-[11px]">Nomor: {docNumber}</p>
                </div>

                <p className="text-justify">
                  Yang bertanda tangan di bawah ini, Pimpinan <strong>Penerbit Pradina Pustaka</strong> (Anggota IKAPI Pusat &amp; Jawa Tengah · No. 236/JTE/2022), menerangkan dengan sesungguhnya bahwa buku dengan identitas bibliografi berikut telah <strong>RESMI DITERBITKAN</strong> serta terdaftar pada Perpustakaan Nasional Republik Indonesia:
                </p>

                <table className="w-full border border-slate-300 border-collapse text-xs">
                  <tbody>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70 w-44">Judul Buku</td>
                      <td className="p-2.5 font-bold">{bookTitle}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Nama Penulis</td>
                      <td className="p-2.5 font-semibold">{allAuthorsDisplay}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Nomor ISBN</td>
                      <td className="p-2.5 font-mono font-bold text-emerald-950">{isbnNumber}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Kategori / Jenis Buku</td>
                      <td className="p-2.5">{bookCategory}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Spesifikasi Fisik</td>
                      <td className="p-2.5 font-mono">{pageCount} halaman · {bookSize}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Tahun &amp; Bentuk Terbit</td>
                      <td className="p-2.5">{publishYear} · {editionType}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-semibold bg-emerald-50/70">Tautan Katalog Resmi</td>
                      <td className="p-2.5 font-mono break-all">{publicCatalogUrl}</td>
                    </tr>
                  </tbody>
                </table>

                <p className="text-justify">
                  Buku tersebut diterbitkan sesuai ketentuan perbukuan nasional, memenuhi kaidah keilmuan, dan sah digunakan untuk pelaporan angka kredit (KUM) jabatan fungsional dosen, BKD, maupun arsip perpustakaan institusi.
                </p>

                {renderPublisherSignature()}
              </div>
            )}

            {/* TEMPLATE 7: SERTIFIKAT PENULIS / KONTRIBUTOR */}
            {docType === 'sertifikat' && (
              <div className="border-8 border-double border-emerald-900 p-6 md:p-8 bg-gradient-to-b from-emerald-50/40 via-white to-amber-50/40 text-center space-y-6 font-serif">
                <div className="border border-amber-500/70 p-6 md:p-8 space-y-5">
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src="/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png"
                      alt="Logo Pradina Pustaka"
                      className="h-14 w-auto object-contain"
                    />
                    <span className="text-[11px] font-bold tracking-widest text-emerald-900 uppercase">
                      Penerbit Pradina Pustaka · Anggota IKAPI Pusat &amp; Jateng (No. 236/JTE/2022)
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-2xl md:text-3xl font-black tracking-widest text-emerald-950 uppercase">
                      SERTIFIKAT PENGHARGAAN
                    </h3>
                    <p className="font-mono text-xs text-amber-700 font-bold">
                      Nomor: {docNumber}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600">Diberikan secara resmi kepada:</p>

                  <h4 className="text-2xl font-bold text-emerald-950 border-b border-amber-400 inline-block pb-1 px-6">
                    {authorName}
                  </h4>

                  <p className="text-xs text-slate-700">
                    Atas partisipasi dan kontribusinya sebagai <strong className="text-emerald-950">{certificateRole}</strong> pada penerbitan buku berjudul:
                  </p>

                  <div className="max-w-lg mx-auto py-3 px-4 bg-emerald-950 text-white rounded-xl space-y-1">
                    <p className="text-sm font-bold leading-snug">"{bookTitle}"</p>
                    <p className="text-[11px] font-mono text-amber-300">
                      ISBN: {isbnNumber} · Kode Buku: {bookCode}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                    Semoga karya ilmiah ini memberikan kontribusi nyata bagi kemajuan ilmu pengetahuan, pendidikan tinggi, dan masyarakat Indonesia.
                  </p>

                  <div className="pt-4 flex justify-center">
                    <div className="text-center w-64">
                      <p className="text-xs text-slate-700">{docCity}, {formattedDateIndo}</p>
                      <p className="text-xs font-bold text-emerald-950">{signerTitle}</p>
                      <div className="h-16 flex items-center justify-center">
                        {showStamp && (
                          <span className="text-[10px] font-mono font-bold text-emerald-800 border border-emerald-700/60 px-2.5 py-0.5 rounded-full">
                            TERVERIFIKASI PRADINA PUSTAKA
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-emerald-950 underline underline-offset-4">
                        {signerName}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TEMPLATE 8: INVOICE RESMI */}
            {docType === 'invoice' && (
              <div className="space-y-6 text-xs leading-relaxed">
                {renderKopSurat()}

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-black text-emerald-950 tracking-wide">
                      INVOICE RESMI
                    </h3>
                    <p className="font-mono text-xs text-slate-600">No: {docNumber}</p>
                    <p className="font-mono text-xs text-slate-600">Tanggal: {formattedDateIndo}</p>
                  </div>
                  <div className="sm:text-right space-y-1">
                    <span
                      className={`inline-block px-3 py-1 rounded-lg font-mono text-xs font-bold border ${
                        invoiceStatus === 'LUNAS'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : invoiceStatus === 'DP TERVERIFIKASI'
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-rose-50 border-rose-300 text-rose-800'
                      }`}
                    >
                      STATUS: {invoiceStatus}
                    </span>
                    <p className="text-xs font-semibold text-slate-700 pt-1">Ditagihkan Kepada:</p>
                    <p className="font-bold text-emerald-950">{authorName}</p>
                    {institution && <p className="text-slate-600">{institution}</p>}
                  </div>
                </div>

                <table className="w-full border-collapse border border-slate-300 text-xs">
                  <thead>
                    <tr className="bg-emerald-950 text-white">
                      <th className="p-2.5 text-left">No</th>
                      <th className="p-2.5 text-left">Deskripsi Layanan / Buku</th>
                      <th className="p-2.5 text-right">Qty</th>
                      <th className="p-2.5 text-right">Harga Satuan</th>
                      <th className="p-2.5 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-slate-200">
                        <td className="p-2.5 font-mono tabular-nums">{idx + 1}</td>
                        <td className="p-2.5">{item.description}</td>
                        <td className="p-2.5 text-right font-mono tabular-nums">{item.qty}</td>
                        <td className="p-2.5 text-right font-mono tabular-nums">
                          Rp {Number(item.unitPrice || 0).toLocaleString('id-ID')}
                        </td>
                        <td className="p-2.5 text-right font-mono font-semibold tabular-nums">
                          Rp {(Number(item.qty || 0) * Number(item.unitPrice || 0)).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <td colSpan={4} className="p-2.5 text-right font-semibold">Subtotal</td>
                      <td className="p-2.5 text-right font-mono font-bold tabular-nums">
                        Rp {invoiceSubtotal.toLocaleString('id-ID')}
                      </td>
                    </tr>
                    {invoiceDiscountOrDp > 0 && (
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <td colSpan={4} className="p-2.5 text-right font-semibold">Diskon / Uang Muka (DP)</td>
                        <td className="p-2.5 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                          - Rp {Number(invoiceDiscountOrDp).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    )}
                    <tr className="bg-emerald-50">
                      <td colSpan={4} className="p-3 text-right font-bold text-emerald-950">
                        {invoiceStatus === 'LUNAS' ? 'TOTAL DIBAYARKAN' : 'TOTAL TAGIHAN'}
                      </td>
                      <td className="p-3 text-right font-mono text-sm font-black text-emerald-950 tabular-nums">
                        Rp {invoiceGrandTotal.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  </tfoot>
                </table>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <strong className="text-emerald-950 block">Instruksi Pembayaran Resmi:</strong>
                  <p className="font-mono text-slate-700">{bankDetails}</p>
                  <p className="text-[11px] text-slate-500">
                    Mohon cantumkan kode buku <strong>{bookCode}</strong> pada berita transfer dan kirimkan bukti transfer ke WhatsApp Redaksi 081915176800.
                  </p>
                </div>

                {renderPublisherSignature('Bagian Keuangan Pradina Pustaka')}
              </div>
            )}

            {/* TEMPLATE 9: SURAT PERJANJIAN PENERBITAN (MoU) */}
            {docType === 'mou_penerbitan' && (
              <div className="space-y-4 text-xs leading-relaxed font-serif">
                {renderKopSurat()}

                <div className="text-center space-y-1 pb-2">
                  <h3 className="text-base font-bold uppercase tracking-wide underline underline-offset-4">
                    SURAT PERJANJIAN KERJA SAMA PENERBITAN BUKU (MoU)
                  </h3>
                  <p className="font-mono text-[11px]">Nomor: {docNumber}</p>
                </div>

                <p className="text-justify">
                  Pada hari ini, {formattedDateIndo}, bertempat di {docCity}, kami yang bertanda tangan di bawah ini:
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-justify">
                  <li>
                    <strong>{signerName}</strong>, selaku {signerTitle} berkedudukan di Dk. Tebon RT 3 RW 5 Bakipandeyan, Baki, Sukoharjo, selanjutnya disebut <strong>PIHAK PERTAMA (Penerbit)</strong>.
                  </li>
                  <li>
                    <strong>{authorName}</strong> (NIK: {authorNik || '-'}), beralamat di {authorAddress || '-'}, selanjutnya disebut <strong>PIHAK KEDUA (Penulis)</strong>.
                  </li>
                </ol>

                <p className="text-justify">
                  Kedua belah pihak sepakat mengikatkan diri dalam perjanjian kerja sama penerbitan naskah buku berjudul <strong>"{bookTitle}"</strong> ({bookCategory} · Kode {bookCode}) dengan ketentuan pokok sebagai berikut:
                </p>

                <div className="space-y-2 text-justify">
                  <p>
                    <strong>Pasal 1 · Hak Cipta:</strong> Hak cipta atas karya tulis tetap menjadi milik sah Pihak Kedua (Penulis), sedangkan Pihak Pertama memperoleh hak menerbitkan, mencetak, dan mendistribusikan buku dalam versi cetak maupun digital sesuai layanan <em>{packageName}</em>.
                  </p>
                  <p>
                    <strong>Pasal 2 · Legalitas &amp; Standar Mutu:</strong> Pihak Pertama berkewajiban melakukan penyuntingan, tata letak, desain sampul, serta mengurus pendaftaran ISBN resmi ke Perpustakaan Nasional RI.
                  </p>
                  <p>
                    <strong>Pasal 3 · Royalti Penjualan:</strong> Atas setiap penjualan komersial buku di luar paket terbit, Pihak Kedua berhak menerima royalti sebesar <strong>{royaltyShare}%</strong> dari laba bersih penjualan cetak/e-book sesuai laporan berkala SIPTA.
                  </p>
                  <p>
                    <strong>Pasal 4 · Penyelesaian Perselisihan:</strong> Apabila timbul perbedaan penafsiran di kemudian hari, kedua pihak sepakat menyelesaikannya secara musyawarah kekeluargaan.
                  </p>
                </div>

                <div className="pt-6 grid grid-cols-2 gap-8 text-center">
                  <div>
                    <p className="font-semibold">PIHAK KEDUA (Penulis)</p>
                    <div className="h-20" />
                    <p className="font-bold underline underline-offset-4">{authorName}</p>
                  </div>
                  <div>
                    <p className="font-semibold">PIHAK PERTAMA ({signerTitle})</p>
                    <div className="h-20 flex items-center justify-center">
                      {showStamp && (
                        <span className="text-[10px] font-mono font-bold text-emerald-800 border border-emerald-700/60 px-2.5 py-0.5 rounded-full">
                          STEMPEL PRADINA PUSTAKA
                        </span>
                      )}
                    </div>
                    <p className="font-bold underline underline-offset-4">{signerName}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
