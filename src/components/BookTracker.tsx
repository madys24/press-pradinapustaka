import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, CheckCircle, Clock, AlertCircle, FileText, 
  MessageSquare, Send, Calendar, User, ArrowLeft, ArrowRight, Bookmark, BookOpen
} from 'lucide-react';
import { BookProject } from '../types';

interface BookTrackerProps {
  books: BookProject[];
  onAddComment: (bookId: string, sender: 'author' | 'editor', senderName: string, message: string) => void;
  initialBookId?: string;
}

export default function BookTracker({ books, onAddComment, initialBookId }: BookTrackerProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBookId, setSelectedBookId] = useState<string>(initialBookId || 'PP-2026-001');
  const [userComment, setUserComment] = useState<string>('');
  const [isTypingReply, setIsTypingReply] = useState<boolean>(false);

  useEffect(() => {
    if (initialBookId) {
      setSelectedBookId(initialBookId);
    }
  }, [initialBookId]);

  // Filter book search
  const currentBook = books.find(
    (b) => b.id.toLowerCase() === selectedBookId.toLowerCase()
  ) || books.find(
    (b) => b.id.toLowerCase() === searchQuery.trim().toLowerCase()
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = books.find(
      (b) => b.id.toLowerCase() === searchQuery.trim().toLowerCase() ||
             b.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
    if (found) {
      setSelectedBookId(found.id);
    }
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userComment.trim() || !currentBook) return;

    const authorName = currentBook.author || 'Penulis Mandiri';
    const message = userComment;
    
    // 1. Post original author comment
    onAddComment(currentBook.id, 'author', authorName, message);
    setUserComment('');

    // 2. Simulate smart editor response
    setIsTypingReply(true);
    setTimeout(() => {
      let responseMsg = 'Terima kasih atas masukannya, Bapak/Ibu. Masukan Anda telah kami teruskan langsung ke penanggung jawab divisi draf (editing/cover). Kami akan mengupdate progresnya dalam 1x24 jam kerja.';
      if (currentBook.currentStep === 6) {
        responseMsg = 'Terima kasih, Pak Andra. Masukan font tebal pada Draf Kover Alternatif 2 sudah diteruskan ke Ilustrator Hendra. Revisi final akan siap diunggah besok siang untuk persetujuan cetak.';
      } else if (currentBook.currentStep === 3) {
        responseMsg = 'Terima kasih atas tanggapannya, Tim Kurasi Pradina siap meninjau draf bab revisi Anda. Mohon pastikan file draf dikirim ke email editor@pradinapustaka.id.';
      }

      onAddComment(currentBook.id, 'editor', 'Amelia S. (Editorial Pradina)', responseMsg);
      setIsTypingReply(false);
    }, 1800);
  };

  // Status mapping
  const getStepIcon = (index: number, currentStep: number) => {
    if (index < currentStep) {
      return <CheckCircle className="h-5 w-5 text-emerald-500 fill-emerald-50 bg-white" />;
    } else if (index === currentStep) {
      return (
        <span className="relative flex h-5 w-5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <Clock className="relative inline-flex rounded-full h-5 w-5 text-amber-600 bg-white" />
        </span>
      );
    } else {
      return <AlertCircle className="h-5 w-5 text-slate-300 bg-white" />;
    }
  };

  const getStepRowBg = (index: number, currentStep: number) => {
    if (index < currentStep) {
      return 'border-l-2 border-emerald-500';
    } else if (index === currentStep) {
      return 'border-l-2 border-amber-500 bg-amber-50/25';
    } else {
      return 'border-l-2 border-slate-200 opacity-60';
    }
  };

  return (
    <div id="book-tracker-container" className="space-y-10">
      {/* Intro & Search Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white p-6 md:p-8 rounded-2xl border border-emerald-900/10 shadow-sm">
        <div className="lg:col-span-7 space-y-4">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-[10px] font-bold uppercase tracking-wider rounded-full border border-emerald-200 inline-block">
            Sistem Informasi Pelacakan Buku Terbuka (SIPTA)
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-emerald-950 tracking-tight">
            Pantau Progres Penerbitan Bukumu Secara Transparan
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Setiap manuskrip yang masuk diberikan nomor registrasi unik. Masukkan kode registrasi draf buku Anda untuk melihat persetujuan editor, catatan layout, dan perizinan Perpustakaan Nasional secara real-time.
          </p>
          
          {/* Quick-click Chips of existing books */}
          <div className="flex flex-wrap gap-2 pt-2 items-center">
            <span className="text-[10px] text-slate-400 font-semibold uppercase mr-1">Demo Buku Terbitan:</span>
            {books.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setSelectedBookId(b.id);
                  setSearchQuery('');
                }}
                className={`text-[10px] px-2.5 py-1 rounded-full font-medium transition-all cursor-pointer ${
                  selectedBookId === b.id || (currentBook && currentBook.id === b.id)
                    ? 'bg-emerald-900 text-white shadow-sm font-semibold'
                    : 'bg-slate-50 hover:bg-emerald-50 text-slate-600 border border-slate-200'
                }`}
              >
                {b.title} <span className="text-[9px] opacity-75 font-mono">({b.id})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input search query Box (5 cols) */}
        <div className="lg:col-span-5 bg-emerald-50/50 border border-emerald-200/70 rounded-xl p-5 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="h-4 w-4 text-emerald-700/60 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ketik Kode Buku (cth: PP-2026-001)"
              id="search-input"
              className="w-full pl-9 pr-24 py-2 text-xs border border-emerald-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
            />
            <button
              type="submit"
              id="search-btn"
              className="absolute right-1 text-[10px] bg-emerald-900 hover:bg-emerald-800 text-white font-bold p-1 px-3 rounded-lg transition-all cursor-pointer"
            >
              Cari Naskah
            </button>
          </form>
          <div className="text-[10px] text-slate-600 leading-normal flex items-start gap-1.5 p-2 bg-white border border-emerald-100 rounded-lg">
            <span className="text-amber-600 font-bold block">💡 Petunjuk:</span>
            <span>Anda juga dapat melacak naskah baru yang Anda kirim melalui menu "Kirim Naskah Baru" menggunakan kode yang didapatkan!</span>
          </div>
        </div>
      </div>

      {currentBook ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Timeline & Steps Panel (8 cols) */}
          <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
            
            {/* Book Info Header Card */}
            <div className="flex flex-col md:flex-row gap-5 pb-6 border-b border-slate-100 justify-between items-start md:items-center">
              <div className="flex items-center gap-4">
                {/* Visual Cover Mini Box */}
                <div className="h-20 w-14 rounded-lg bg-slate-100 shadow-sm overflow-hidden flex-shrink-0 relative border border-slate-200">
                  {currentBook.coverImage ? (
                    <img
                      src={currentBook.coverImage}
                      alt={currentBook.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-800 to-amber-500 flex items-center justify-center">
                      <BookOpen className="h-6 w-6 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-900 font-mono text-[9px] font-bold px-2 py-0.5 rounded">
                      {currentBook.id}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      Penerbitan {currentBook.type === 'mandiri' ? 'Mandiri' : 'Kolaborasi'}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-emerald-950 mt-1 leading-tight">
                    {currentBook.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <User className="h-3 w-3" />
                    Penyusun/Penulis: <strong className="text-slate-700">{currentBook.author}</strong>
                  </p>
                </div>
              </div>

              {/* Progress visual percent */}
              <div className="flex md:flex-col items-center md:items-end gap-3 md:gap-1.5 self-stretch justify-between md:justify-start border-t md:border-t-0 border-dashed border-slate-100 pt-3 md:pt-0">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Presentase Selesai</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full rounded-full transition-all duration-700"
                      style={{ width: `${currentBook.percentage}%` }}
                    />
                  </div>
                  <span className="text-base font-extrabold text-emerald-800 font-mono tabular-nums">{currentBook.percentage}%</span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium">
                  Est. Peluncuran: <span className="font-bold text-slate-700">{currentBook.targetCompleteDate}</span>
                </span>
              </div>
            </div>

            {/* Steps Timeline Stack */}
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4 flex items-center gap-1.5">
                <Bookmark className="h-4 w-4 text-amber-500" />
                Tahapan Alur Kerja Penerbitan ({currentBook.milestones.length} Tahap)
              </h4>

              <div id="timeline-flow" className="relative pl-2">
                {currentBook.milestones.map((ms, index) => {
                  const isActive = ms.step === currentBook.currentStep;
                  const isCompleted = ms.step < currentBook.currentStep;
                  
                  return (
                    <div
                      key={ms.step}
                      id={`timeline-step-${ms.step}`}
                      className={`relative pl-8 pb-6 transition-all ${getStepRowBg(ms.step, currentBook.currentStep)}`}
                    >
                      {/* Bullet icon left absolute */}
                      <span className="absolute left-[-11px] top-0.5 z-10">
                        {getStepIcon(ms.step, currentBook.currentStep)}
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
                        {/* Title & Desc */}
                        <div className="md:col-span-8">
                          <div className="flex items-center gap-2">
                            <h5 className={`text-xs font-bold leading-tight ${
                              isActive ? 'text-amber-700 font-extrabold' : isCompleted ? 'text-slate-800' : 'text-slate-300'
                            }`}>
                              Tahap {ms.step}: {ms.title}
                            </h5>
                            {ms.updatedAt && (
                              <span className="text-[9px] bg-slate-100 border text-slate-500 px-1.5 rounded font-medium flex items-center gap-1">
                                <Calendar className="h-2.5 w-2.5" />
                                {ms.updatedAt}
                              </span>
                            )}
                          </div>
                          <p className={`text-[10px] mt-0.5 leading-normal ${
                            isActive ? 'text-slate-600 font-medium' : isCompleted ? 'text-slate-500' : 'text-slate-350'
                          }`}>
                            {ms.description}
                          </p>
                        </div>

                        {/* Editor Notes Box */}
                        <div className="md:col-span-4 text-right">
                          {ms.notes ? (
                            <div className="inline-block bg-slate-50/85 border border-slate-100/80 rounded-lg p-2 text-left w-full">
                              <span className="text-[8px] font-mono font-bold text-slate-400 tracking-wider block uppercase mb-0.5">
                                Catatan Editorial / File:
                              </span>
                              <span className="text-[9px] text-slate-600 font-medium leading-relaxed block italic">
                                "{ms.notes}"
                              </span>
                            </div>
                          ) : (
                            isActive && (
                              <span className="text-[9px] text-amber-500 bg-amber-50 px-2 py-0.5 rounded font-mono font-semibold animate-pulse">
                                Sedang Diproses...
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Synopsis Expansion */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
              <h5 className="text-[10px] font-bold text-[#94a3b8] tracking-widest uppercase mb-1">Sinopsis Karya</h5>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "{currentBook.synopsis}"
              </p>
            </div>
          </div>

          {/* Activity Log & Chat Boards (4 cols) */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Editor's Live Feedback Note */}
            {currentBook.editorNote && (
              <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-xs">
                <span className="text-[9px] font-black tracking-widest text-amber-800 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-full uppercase inline-block">
                  CATATAN UTAMA EDITOR
                </span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {currentBook.editorNote}
                </p>
                <div className="flex gap-2 items-center text-[10px] text-slate-400 font-medium">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>Tim Pradina-Care</span>
                </div>
              </div>
            )}

            {/* Historical Log */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
              <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
                LOG AKTIVITAS MANUSKRIP
              </span>

              <div id="updates-log-box" className="space-y-3.5">
                {currentBook.updatesLog.map((log, i) => (
                  <div key={i} className="flex gap-3 text-xs leading-relaxed">
                    <span className="text-[10px] bg-slate-100 text-slate-500 font-mono font-bold py-0.5 px-1.5 rounded h-fit shrink-0">
                      {log.date}
                    </span>
                    <p className="text-slate-600 font-light pr-1 text-[11px]">
                      {log.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat discussion portal with Editor */}
            <div id="discuss-container" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-amber-600" />
                  <span className="text-[10px] font-bold tracking-wider text-slate-800 uppercase block">
                    DISKUSI PENULIS & EDITOR
                  </span>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Editor Online" />
              </div>

              {/* Chat history list */}
              <div id="chat-scroller" className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {currentBook.comments.map((comment) => {
                  const isEditor = comment.sender === 'editor';
                  return (
                    <div
                      key={comment.id}
                      className={`flex flex-col space-y-1 ${isEditor ? 'items-start' : 'items-end'}`}
                    >
                      <div className="flex items-center gap-1 text-[9px] text-slate-400 font-medium">
                        <span>{comment.senderName}</span>
                        <span>•</span>
                        <span>{comment.timestamp}</span>
                      </div>
                      <div
                        className={`rounded-xl p-2.5 max-w-[85%] text-[11px] leading-relaxed ${
                          isEditor
                            ? 'bg-slate-100 text-slate-800 rounded-tl-none'
                            : 'bg-emerald-800 text-white rounded-tr-none'
                        }`}
                      >
                        {comment.message}
                      </div>
                    </div>
                  );
                })}

                {/* Animated Typing Indicator */}
                {isTypingReply && (
                  <div className="flex flex-col space-y-1 items-start">
                    <span className="text-[9px] text-slate-400">Pradina Editor sedang mengetik...</span>
                    <div className="bg-slate-100 rounded-xl p-2 px-3 flex gap-1 items-center rounded-tl-none">
                      <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" />
                      <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Input discussion panel */}
              <form onSubmit={handlePostComment} className="flex gap-1.5 pt-2 border-t">
                <input
                  type="text"
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  placeholder="Ketik balasan atau lampiran perbaikan..."
                  className="w-full px-3 py-2 border bg-slate-50 text-[11px] rounded-lg focus:bg-white focus:ring-1 focus:ring-emerald-600 focus:outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  id="btn-send-comment"
                  className="bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg p-2 px-3 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                >
                  <Send className="h-3.5 w-3.5 text-amber-400" />
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-2xl p-16 text-center space-y-4 max-w-xl mx-auto">
          <div className="inline-flex h-12 w-12 bg-rose-50 text-rose-500 rounded-full items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h4 className="font-serif text-lg font-bold text-slate-800">Kode Registrasi Tidak Ditemukan</h4>
          <p className="text-xs text-slate-500 leading-normal px-4">
            Silakan periksa kembali ketikan huruf besar/kecil nomor registrasi buku Anda. Pastikan berformat <code className="bg-slate-100 p-1 py-0.5 rounded text-rose-600 font-mono font-bold">PP-2026-X</code> atau gunakan salah satu tombol demo buku di atas.
          </p>
        </div>
      )}
    </div>
  );
}
