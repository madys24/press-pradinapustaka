import React, { useState, useEffect } from 'react';
import { BookProject, SalesTransaction } from '../types';
import { 
  Bookmark, ChevronLeft, ChevronRight, ShoppingCart, Eye, Star,
  Award, Globe, CheckCircle, Quote, User, X, FileText, CheckCircle2,
  Link2, Copy, Check, ArrowLeft, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { findBookBySlugOrId, getBookPublicUrl } from '../utils/bookUrl';

interface BookCatalogProps {
  books: BookProject[];
  onAddTransaction: (transaction: SalesTransaction) => void;
  selectedBookId?: string | null;
  onSelectBookId?: (bookId: string | null) => void;
  initialSearchQuery?: string;
}

export default function BookCatalog({
  books,
  onAddTransaction,
  selectedBookId = null,
  onSelectBookId,
  initialSearchQuery = ''
}: BookCatalogProps) {
  const [selectedBook, setSelectedBook] = useState<BookProject | null>(null);
  const [flipbookBook, setFlipbookBook] = useState<BookProject | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [selectedAuthor, setSelectedAuthor] = useState<BookProject | null>(null);
  const [copiedBookId, setCopiedBookId] = useState<string | null>(null);
  
  // Shopping cart simulator state
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);
  const [checkoutType, setCheckoutType] = useState<'cetak' | 'ebook' | null>(null);
  const [buyerName, setBuyerName] = useState<string>('');
  const [purchaseSource, setPurchaseSource] = useState<'pradina' | 'playbook' | 'tokopedia' | 'shopee' | 'gramedia' | 'lainnya'>('pradina');

  // Local listing filters
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [genreFilter, setGenreFilter] = useState('All');

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
    if (initialSearchQuery) {
      setGenreFilter('All');
    }
  }, [initialSearchQuery]);

  // Obtain list of published or ISBN applied books
  const displayBooks = books.filter(b => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.genre.toLowerCase().includes(q) ||
      b.synopsis.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      (b.isbnNumber || '').toLowerCase().includes(q);
    const matchesGenre = genreFilter === 'All' || b.genre.toLowerCase() === genreFilter.toLowerCase();
    return matchesSearch && matchesGenre;
  });

  // Active book for public detail / ISBN verification page (/product/<slug> or legacy ID)
  const activeDetailBook = findBookBySlugOrId(books, selectedBookId);

  const handleCopyBookLink = (book: BookProject) => {
    const url = getBookPublicUrl(book);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedBookId(book.id);
    setTimeout(() => {
      setCopiedBookId(prev => (prev === book.id ? null : prev));
    }, 2500);
  };

  // Extract unique genres for catalog tabs
  const genres = ['All', ...Array.from(new Set(books.map(b => b.genre)))];

  const handleOpenFlipbook = (book: BookProject) => {
    setFlipbookBook(book);
    setCurrentPageIndex(0);
  };

  const handlePurchase = (book: BookProject, type: 'cetak' | 'ebook') => {
    setSelectedBook(book);
    setCheckoutType(type);
    setBuyerName('');
    setPurchaseSource('pradina');
    setPurchaseSuccess(null);
  };

  const executeCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !checkoutType || !buyerName) return;

    const amount = checkoutType === 'cetak' 
      ? (selectedBook.pricePrint || 75000) 
      : (selectedBook.priceEbook || 35000);

    const transaction: SalesTransaction = {
      id: `PP-TX-${Date.now().toString().slice(-6)}`,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      buyerName: buyerName,
      type: checkoutType,
      amount: amount,
      date: new Date().toISOString().slice(0, 10),
      status: 'success',
      source: purchaseSource
    };

    onAddTransaction(transaction);
    setPurchaseSuccess(`Terima kasih, pembelian ${checkoutType === 'cetak' ? 'Buku Cetak' : 'E-Book'} "${selectedBook.title}" berhasil diproses!`);
    
    // Reset after some time
    setTimeout(() => {
      setSelectedBook(null);
      setCheckoutType(null);
      setPurchaseSuccess(null);
    }, 4500);
  };

  return (
    <div className="space-y-12">
      {/* Public Book Detail View (ISBN Perpusnas RI Verification Page) */}
      {activeDetailBook ? (
        <div className="space-y-6" id="book-detail-public-view">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectBookId?.(null)}
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-50 border border-emerald-900/15 px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Semua Katalog</span>
            </button>

            <span className="text-[11px] font-mono bg-emerald-950 text-amber-300 px-3.5 py-1.5 rounded-xl font-bold">
              Katalog Publik Resmi · Penerbit Pradina Pustaka
            </span>
          </div>

          <div className="bg-white rounded-3xl border border-emerald-900/15 p-6 md:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Cover Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="relative aspect-3/4 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
                <img
                  src={activeDetailBook.coverImage || '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png'}
                  alt={activeDetailBook.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png';
                      img.className = 'w-full h-full object-contain p-8 bg-emerald-950/5';
                    }
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  {activeDetailBook.isbnStatus === 'terbit' ? (
                    <span className="px-3 py-1 bg-emerald-600 text-white font-mono text-[10px] font-bold rounded-lg shadow-sm flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" />
                      <span>Terbit ISBN</span>
                    </span>
                  ) : activeDetailBook.isbnStatus === 'pengajuan' ? (
                    <span className="px-3 py-1 bg-amber-500 text-white font-mono text-[10px] font-bold rounded-lg shadow-sm flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      <span>Dalam Pengajuan ISBN</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-slate-700 text-white font-mono text-[10px] font-bold rounded-lg shadow-sm">
                      Katalog Pratinjau
                    </span>
                  )}
                </div>
              </div>

              {activeDetailBook.previewPages && activeDetailBook.previewPages.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleOpenFlipbook(activeDetailBook)}
                  className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-emerald-700" />
                  <span>Baca Pratinjau Isi Buku (Flipbook)</span>
                </button>
              )}
            </div>

            {/* Right Metadata & ISBN Info Column */}
            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-2 border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                    {activeDetailBook.id}
                  </span>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg uppercase">
                    {activeDetailBook.genre}
                  </span>
                </div>

                <h2 className="font-serif text-2xl md:text-3xl font-black text-emerald-950 leading-snug">
                  {activeDetailBook.title}
                </h2>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span>Penulis:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedAuthor(activeDetailBook)}
                    className="font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
                  >
                    {activeDetailBook.author}
                  </button>
                  {activeDetailBook.coAuthors && activeDetailBook.coAuthors.length > 0 && (
                    <span className="text-slate-500">
                      · Tim Penulis: {activeDetailBook.coAuthors.join(', ')}
                    </span>
                  )}
                </div>
              </div>

              {/* Copyable Public URL Box for Perpusnas RI ISBN Application */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <Link2 className="h-4 w-4 text-emerald-700" />
                    <span>Tautan Resmi Buku di Katalog (Syarat Pendaftaran ISBN Perpusnas RI)</span>
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    readOnly
                    value={getBookPublicUrl(activeDetailBook)}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                    className="flex-1 text-xs font-mono bg-white border border-emerald-200 rounded-xl px-3 py-2 text-emerald-950 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyBookLink(activeDetailBook)}
                    className="px-4 py-2 text-xs font-bold bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiedBookId === activeDetailBook.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-amber-300" />
                        <span>Link Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-amber-300" />
                        <span>Salin Link ISBN</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Synopsis */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                  Sinopsis &amp; Deskripsi Buku
                </h3>
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                  {activeDetailBook.synopsis}
                </p>
              </div>

              {/* Bibliographic Specifications Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Penerbit Resmi</span>
                  <strong className="text-emerald-950">Penerbit Pradina Pustaka (Anggota IKAPI Pusat &amp; Jateng · No. 236/JTE/2022)</strong>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Nomor ISBN</span>
                  <strong className="font-mono text-slate-800">
                    {activeDetailBook.isbnNumber || 'Dalam Proses Pengajuan Perpusnas RI'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Harga Buku Cetak</span>
                  <strong className="font-serif text-sm text-emerald-950">
                    Rp {(activeDetailBook.pricePrint || 75000).toLocaleString('id-ID')}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Harga E-Book Digital</span>
                  <strong className="font-serif text-sm text-emerald-950">
                    Rp {(activeDetailBook.priceEbook || 35000).toLocaleString('id-ID')}
                  </strong>
                </div>
              </div>

              {/* Purchase Buttons */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handlePurchase(activeDetailBook, 'cetak')}
                  className="bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl py-2.5 px-5 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4 text-amber-400" />
                  <span>Pesan Buku Cetak</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePurchase(activeDetailBook, 'ebook')}
                  className="bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl py-2.5 px-5 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>Pesan E-Book Resmi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Search and Filters Hub */}
          <div className="bg-white p-5 rounded-3xl border border-emerald-900/10 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 md:max-w-md">
              <h3 className="font-serif font-black text-emerald-950 text-lg">Katalog Karya Pradina</h3>
              <p className="text-xs text-slate-500 font-light">
                Setiap buku memiliki tautan halaman publik tersendiri yang dapat langsung disalin untuk persyaratan pendaftaran ISBN Perpusnas RI.
              </p>
            </div>

            {/* Action controls */}
            <div className="flex flex-wrap items-center gap-3">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau nama penulis..."
                className="text-xs px-4 py-2 bg-slate-50 border rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-700 transition-all placeholder:text-slate-400 w-full sm:w-56"
              />

              <select
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
                className="text-xs px-3 py-2 bg-slate-50 border rounded-xl outline-none focus:bg-white transition-all text-slate-700 font-medium shrink-0"
              >
                {genres.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {displayBooks.map((book) => {
            const hasIsbn = book.isbnStatus === 'terbit';
            const priceP = book.pricePrint || 75000;
            const priceEb = book.priceEbook || 35000;

            return (
              <motion.div
                key={book.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-100 p-4 space-y-4 hover:shadow-lg transition-all group flex flex-col justify-between"
                id={`catalog-${book.id.toLowerCase()}`}
              >
                {/* Book Thumbnail container */}
                <div className="space-y-3">
                  <div className="relative aspect-3/4 rounded-2xl overflow-hidden bg-slate-50 shadow-xs group-hover:shadow-md transition-all">
                    <img 
                      src={book.coverImage || '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png'}
                      alt={book.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png';
                          img.className = 'w-full h-full object-contain p-8 bg-emerald-950/5';
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-102 transition-all duration-500"
                    />

                    {/* Left overlay badge for ISBN */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
                      {book.isbnStatus === 'terbit' ? (
                        <span className="px-3 py-1 bg-emerald-500 text-white font-mono text-[9px] font-extrabold rounded-lg shadow-sm border border-emerald-400 capitalize flex items-center gap-1">
                          <Award className="h-3 w-3 shrink-0" />
                          <span>Terbit ISBN</span>
                        </span>
                      ) : book.isbnStatus === 'pengajuan' ? (
                        <span className="px-3 py-1 bg-amber-500 text-white font-mono text-[9px] font-extrabold rounded-lg shadow-sm border border-amber-400 capitalize flex items-center gap-1">
                          <Eye className="h-3 w-3 shrink-0" />
                          <span>Proses ISBN</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-slate-400 text-white font-mono text-[9px] font-extrabold rounded-lg shadow-sm capitalize">
                          <span>Pratinjau</span>
                        </span>
                      )}
                    </div>

                    {/* Ratings overlay right top */}
                    <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-lg flex items-center gap-0.5 shadow-xs border border-slate-100">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="font-mono text-[10px] font-bold text-slate-700">{book.ratings || '4.5'}</span>
                    </div>

                    {/* Live Flipbook hovering eye button */}
                    {book.previewPages && book.previewPages.length > 0 && (
                      <div className="absolute inset-0 bg-emerald-950/35 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center pointer-events-none">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenFlipbook(book);
                          }}
                          className="pointer-events-auto bg-white/95 text-emerald-950 hover:bg-amber-400 hover:text-emerald-950 px-5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Baca Flipbook</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Genre label */}
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full uppercase inline-block">
                    {book.genre}
                  </span>

                  {/* Title & Author Linked profile */}
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => onSelectBookId?.(book.id)}
                      className="text-left w-full cursor-pointer"
                    >
                      <h4 className="font-serif font-black text-emerald-950 text-base line-clamp-1 leading-snug group-hover:text-emerald-700 transition-colors">
                        {book.title}
                      </h4>
                    </button>
                    
                    <div className="flex items-center gap-1 text-slate-500">
                      <span className="text-xs font-light">Karya:</span>
                      <button 
                        onClick={() => setSelectedAuthor(book)}
                        className="text-xs font-bold text-slate-700 hover:text-emerald-700 underline decoration-slate-300 hover:decoration-emerald-600 transition-all text-left cursor-pointer"
                        title="Klik untuk melihat profil lengkap penulis"
                      >
                        {book.author}
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 font-light leading-relaxed line-clamp-2">
                    {book.synopsis}
                  </p>
                </div>

                {/* Purchasing & ISBN Link Block */}
                <div className="pt-4 border-t border-slate-50 space-y-2.5 mt-4">
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-slate-50/80 p-2 rounded-xl border border-slate-100/60">
                      <span className="text-[9px] text-slate-400 block font-mono">Buku Cetak</span>
                      <strong className="text-xs font-serif text-emerald-950 font-black tabular-nums">
                        Rp {priceP.toLocaleString('id-ID')}
                      </strong>
                    </div>
                    <div className="bg-slate-50/80 p-2 rounded-xl border border-slate-100/60">
                      <span className="text-[9px] text-slate-400 block font-mono">Resmi E-Book</span>
                      <strong className="text-xs font-serif text-emerald-950 font-black tabular-nums">
                        Rp {priceEb.toLocaleString('id-ID')}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handlePurchase(book, 'cetak')}
                      className="bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl py-2 px-2.5 text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ShoppingCart className="h-3 w-3 text-amber-400" />
                      <span>Cetak</span>
                    </button>
                    <button 
                      onClick={() => handlePurchase(book, 'ebook')}
                      className="bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl py-2 px-2.5 text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="h-3 w-3" />
                      <span>E-Book</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectBookId?.(book.id)}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200/70 rounded-xl py-1.5 px-2.5 text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Link2 className="h-3 w-3 text-emerald-700" />
                      <span>Halaman ISBN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyBookLink(book)}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl py-1.5 px-2.5 text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {copiedBookId === book.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span className="text-emerald-700">Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-slate-500" />
                          <span>Salin Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
        </>
      )}

      {/* 1. Modal: FLIPBOOK READER WITH REAL DUAL-PAGE TRANSITIONS */}
      <AnimatePresence>
        {flipbookBook && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#faf6f0] text-slate-800 rounded-3xl w-full max-w-4xl p-6 shadow-2xl relative space-y-4 border-t-8 border-emerald-800"
            >
              <button 
                onClick={() => setFlipbookBook(null)}
                className="absolute top-4 right-4 bg-slate-900/10 hover:bg-slate-900/20 text-slate-800 p-2 rounded-full transition-all cursor-pointer"
                title="Tutup Flipbook"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 font-mono tracking-widest uppercase">
                  INTERACTIVE PREVIEW FLIPBOOK
                </span>
                <h3 className="font-serif font-black text-xl text-slate-900">
                  {flipbookBook.title}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Halaman pratinjau digital berlisensi resmi Pradina Pustaka. Kurasi halaman 1 s.d 5 naskah asli.
                </p>
              </div>

              {/* Flipbook Stage layout simulating left/right open book */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-2xl p-4 min-h-[300px] border border-stone-200/50 shadow-inner relative overflow-hidden">
                
                {/* Left Page (Permanent or Index page info depending on orientation) */}
                <div className="border-r border-stone-100 hidden md:flex flex-col justify-between p-4 bg-stone-50/40 font-serif relative">
                  {/* Decorative book texture ridge */}
                  <div className="absolute top-0 right-0 bottom-0 w-3 bg-gradient-to-r from-stone-100/10 to-stone-200/40 pointer-events-none" />
                  
                  <div className="space-y-4 text-center mt-6">
                    <Bookmark className="h-6 w-6 text-emerald-700 mx-auto" />
                    <h4 className="text-base font-black text-slate-800 leading-snug">{flipbookBook.title}</h4>
                    <span className="text-xs text-slate-500 block font-sans">Oleh: {flipbookBook.author}</span>
                    <p className="text-[10px] text-slate-400 text-left leading-relaxed max-w-xs mx-auto font-sans">
                      Daftar pustaka, kutipan resmi, dan isi bab digital ini milik kekayaan intelektual Pradina Pustaka. Dilarang menggandakan tanpa seizin redaksi.
                    </p>
                  </div>

                  <div className="text-center text-[10px] text-stone-400 font-mono uppercase">
                    Penerbit Pradina Pustaka • Baki, Sukoharjo
                  </div>
                </div>

                {/* Right Active Flipping Page */}
                <div className="relative p-6 flex flex-col justify-between bg-stone-50/10 min-h-[240px]">
                  
                  {/* Page Animation Loop */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPageIndex}
                      initial={{ opacity: 0, rotateY: 45, x: 20 }}
                      animate={{ opacity: 1, rotateY: 0, x: 0 }}
                      exit={{ opacity: 0, rotateY: -45, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4 font-serif flex-grow"
                    >
                      <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-[10px] font-bold text-slate-400 tracking-wider">
                          {flipbookBook.previewPages?.[currentPageIndex]?.title || 'Bab Pratinjau'}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 font-bold">
                          Hal. {currentPageIndex + 1}
                        </span>
                      </div>

                      <p className="text-xs text-slate-650 leading-relaxed font-light whitespace-pre-line text-slate-700">
                        {flipbookBook.previewPages?.[currentPageIndex]?.content || 'Tidak ada preview halaman.'}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Page Turning Navigation Footer */}
                  <div className="border-t pt-4 flex items-center justify-between mt-6">
                    <button
                      disabled={currentPageIndex === 0}
                      onClick={() => setCurrentPageIndex(prev => Math.max(0, prev - 1))}
                      className="text-xs font-bold text-slate-700 hover:text-emerald-700 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Kembali</span>
                    </button>

                    <div className="flex gap-1.5">
                      {flipbookBook.previewPages?.map((_, idx) => (
                        <span 
                          key={idx} 
                          className={`h-1.5 w-1.5 rounded-full transition-all ${
                            idx === currentPageIndex ? 'bg-emerald-700 w-3' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      disabled={currentPageIndex === (flipbookBook.previewPages?.length || 1) - 1}
                      onClick={() => setCurrentPageIndex(prev => Math.min((flipbookBook.previewPages?.length || 1) - 1, prev + 1))}
                      className="text-xs font-bold text-slate-700 hover:text-emerald-700 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 cursor-pointer"
                    >
                      <span>Lanjut</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

              </div>

              {/* Purchase reminder below flipbook */}
              <div className="bg-emerald-50 border border-emerald-200/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-700">
                <div className="space-y-0.5">
                  <span className="font-bold block text-emerald-950">Sukai pratinjau naskah ini?</span>
                  <p className="text-slate-600 text-[11px]">Dapatkan versi buku cetak fisik atau rilis digital lengkap orisinal berbayar.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setFlipbookBook(null);
                      handlePurchase(flipbookBook, 'cetak');
                    }}
                    className="bg-emerald-900 text-white rounded-lg px-4 py-1.5 font-bold hover:bg-emerald-800 transition-all cursor-pointer text-[10px]"
                  >
                    Beli Buku Fisik
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Modal: AUTHOR PROFILE POPUP / CITATIONS AND HISTORICAL CONTRIBUTIONS */}
      <AnimatePresence>
        {selectedAuthor && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl relative space-y-6"
            >
              <button 
                onClick={() => setSelectedAuthor(null)}
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-full transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center space-y-3">
                <div className="h-20 w-20 rounded-full overflow-hidden mx-auto bg-slate-100 ring-4 ring-emerald-500/15 shadow-sm relative">
                  <img 
                    src={selectedAuthor.authorPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                    alt={selectedAuthor.author}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-emerald-700 font-mono uppercase tracking-widest block">
                    PROFIL PENULIS MITRA
                  </span>
                  <h3 className="font-serif font-black text-lg text-emerald-950">
                    {selectedAuthor.author}
                  </h3>
                  <span className="text-xs text-slate-400 block">
                    Penulis Kontributor Penerbit Pradina Pustaka
                  </span>
                </div>
              </div>

              {/* Author Bio */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Biografi Penulis</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-light bg-slate-50 p-3.5 rounded-xl border border-slate-100 italic">
                  {selectedAuthor.authorBio || 'Biografi penulis sedang disiapkan oleh tim hubungan masyarakat keredaksian Pradina Pustaka.'}
                </p>
              </div>

              {/* Citations & Publications Bibliography list */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <Quote className="h-3.5 w-3.5 text-amber-500" />
                  <span>Sitasi & Bibliografi Terdaftar</span>
                </h4>

                <div className="space-y-2">
                  {selectedAuthor.authorCitations && selectedAuthor.authorCitations.length > 0 ? (
                    selectedAuthor.authorCitations.map((cit, ix) => (
                      <div key={ix} className="p-3 bg-stone-50 border border-stone-100 rounded-xl flex items-start gap-2.5">
                        <FileText className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] text-slate-600 leading-normal font-light">
                          {cit}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 bg-stone-50 border border-stone-100 rounded-xl text-center text-slate-400 text-xs py-4">
                      Tidak ada sitasi eksternal terdaftar.
                    </div>
                  )}
                </div>
              </div>

              {/* Verification certificate stamp logo */}
              <div className="pt-4 border-t flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="font-semibold text-slate-600">ID Penulis Terverifikasi</span>
                </div>
                <span className="font-mono text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold border border-emerald-200">
                  IKAPI 236/JTE/2022
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Modal: SIMULATED INSTANT SHOPPING CART CHECKOUT FORM */}
      <AnimatePresence>
        {selectedBook && checkoutType && (
          <div className="fixed inset-0 bg-emerald-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl relative space-y-5"
            >
              <button 
                onClick={() => {
                  setSelectedBook(null);
                  setCheckoutType(null);
                }}
                className="absolute top-4 right-4 bg-slate-50 hover:bg-slate-200 text-slate-700 p-1.5 rounded-full cursor-pointer transition-all"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 font-mono uppercase tracking-widest block">
                  FORMULIR PEMBELIAN AMAN
                </span>
                <h3 className="font-serif font-black text-lg text-emerald-950">
                  Pembelian {checkoutType === 'cetak' ? 'Buku Cetak Fisik' : 'Buku Digital (E-Book)'}
                </h3>
                <p className="text-xs text-slate-400 font-light">
                  Lengkapi data pemesan untuk mengirim slip tagihan dan salinan berkas resmi.
                </p>
              </div>

              {/* Book quick details summary */}
              <div className="flex items-center gap-3 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">
                <div className="h-14 w-10 bg-slate-100 rounded-lg overflow-hidden shrink-0 shadow-xs">
                  <img 
                    src={selectedBook.coverImage} 
                    alt={selectedBook.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-0.5">
                  <strong className="text-xs text-emerald-950 block line-clamp-1">{selectedBook.title}</strong>
                  <span className="text-[10px] text-slate-500 block">Karya: {selectedBook.author}</span>
                  <span className="text-xs font-serif font-black text-emerald-700 block">
                    Rp {(checkoutType === 'cetak' ? (selectedBook.pricePrint || 75000) : (selectedBook.priceEbook || 35000)).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Form entries */}
              {!purchaseSuccess ? (
                <form onSubmit={executeCheckout} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                      Nama Pembeli / Rekan Penulis
                    </label>
                    <input 
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Masukkan nama asli Anda..."
                      className="w-full text-xs px-3.5 py-2 hover:bg-slate-50 border rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                      Alamat Email Pengiriman
                    </label>
                    <input 
                      type="email"
                      required
                      placeholder="emailkembali@domain.com"
                      className="w-full text-xs px-3.5 py-2 hover:bg-slate-50 border rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {checkoutType === 'cetak' && (
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                        Alamat Pengiriman Fisik
                      </label>
                      <textarea 
                        required
                        rows={2}
                        placeholder="Nama Jalan, Kavling, RT/RW, Kecamatan, Kabupaten, Provinsi..."
                        className="w-full text-xs px-3.5 py-2 hover:bg-slate-50 border rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                      Saluran Penjualan / Sumber Royalti
                    </label>
                    <select
                      value={purchaseSource}
                      onChange={(e) => setPurchaseSource(e.target.value as any)}
                      className="w-full text-xs px-3.5 py-2 hover:bg-slate-50 border rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-700 outline-none transition-all"
                    >
                      <option value="pradina">Pradina Store (Penerbit Langsung)</option>
                      <option value="playbook">Google Play Books (Playbook Digital)</option>
                      <option value="tokopedia">Pusat Belanja Tokopedia Official</option>
                      <option value="shopee">Pusat Belanja Shopee Official</option>
                      <option value="gramedia">Toko Buku Gramedia & Toko Fisik</option>
                      <option value="lainnya">Toko Buku Mitra Lain & Konsinyasi</option>
                    </select>
                  </div>

                  <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/15 text-[10px] text-slate-600 leading-normal">
                    💡 Pembayaran Aman: Setelah klik Checkout, transaksi disimulasikan sukses dan langsung mencatatkan komisi royalti bagi hasil ke dashboard penulis yang bersangkutan dari saluran toko buku yang dipilih.
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-900 hover:bg-emerald-800 p-2.5 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                  >
                    <ShoppingCart className="h-4 w-4 text-amber-400" />
                    <span>Checkout & Bayar Seketika</span>
                  </button>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-center space-y-3"
                >
                  <CheckCircle className="h-8 w-8 text-emerald-600 mx-auto" />
                  <p className="font-bold text-xs">{purchaseSuccess}</p>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Sistem keuangan internal Pradina Pustaka berhasil merekam royalti penulis dan mendaftarkan pelunasan pengiriman PDF/Cetak.
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
