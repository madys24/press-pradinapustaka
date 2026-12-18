import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, BookOpen, Clock, Tag, Trophy, ArrowRight, UserCheck, Sparkles, CheckCircle2, Plus, X } from 'lucide-react';
import { INITIAL_COLLAB_PROJECTS } from '../mockData';
import { CollabProject } from '../types';

interface CollaborativePublishingProps {
  collabProjects: CollabProject[];
  onRegisterContributor: (projectId: string, authorName: string, chapterId: string) => void;
  onAddCollabProject?: (newProject: CollabProject) => void;
}

export default function CollaborativePublishing({ 
  collabProjects, 
  onRegisterContributor,
  onAddCollabProject
}: CollaborativePublishingProps) {
  const [selectedProject, setSelectedProject] = useState<CollabProject | null>(null);
  const [authorName, setAuthorName] = useState<string>('');
  const [authorEmail, setAuthorEmail] = useState<string>('');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [draftSnippet, setDraftSnippet] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // Find the live project from live props to avoid stale states
  const liveProject = selectedProject
    ? collabProjects.find(p => p.id === selectedProject.id) || selectedProject
    : null;

  // Form states for creating a new collab project
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newGenre, setNewGenre] = useState<string>('Antologi Gagasan Akademisi & Dosen Nasional');
  const [newSynopsis, setNewSynopsis] = useState<string>('');
  const [newEditorName, setNewEditorName] = useState<string>('');
  const [newSlotsTotal, setNewSlotsTotal] = useState<number>(20);
  const [newFeePerSlot, setNewFeePerSlot] = useState<number>(150000);
  const [newTargetPublishDate, setNewTargetPublishDate] = useState<string>('2026-11-30');

  // Custom states for independent author proposal (calon-calon penulis & bab usulan)
  const [proposedAuthorsText, setProposedAuthorsText] = useState<string>('');
  const [proposedChaptersText, setProposedChaptersText] = useState<string>('');

  const handleApply = (project: CollabProject) => {
    setSelectedProject(project);
    setIsSuccess(false);
    setAuthorName('');
    setAuthorEmail('');
    setDraftSnippet('');
    setSelectedChapter('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !authorName || !selectedChapter) {
      alert('Silakan pilih salah satu judul bab yang tersedia terlebih dahulu.');
      return;
    }

    // Call state update
    onRegisterContributor(selectedProject.id, authorName, selectedChapter);
    setIsSuccess(true);
  };

  const handleAddNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !onAddCollabProject) return;

    const images = [
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=800&q=80'
    ];
    const randomImage = images[Math.floor(Math.random() * images.length)];

    // Parse prospective candidates & chapters
    const candidates = proposedAuthorsText
      .split(',')
      .map(name => name.trim())
      .filter(name => name.length > 0);

    const parsedChaptersList = proposedChaptersText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const generatedChapters = parsedChaptersList.map((chTitle, idx) => ({
      id: `CH-prop-${Date.now()}-${idx}`,
      title: chTitle,
      assignedAuthor: candidates[idx] || undefined,
      subChapters: []
    }));

    const idSuffix = String(collabProjects.length + 1).padStart(3, '0');
    
    // Status is 'review' because it is proposed by an author independently
    // requires admin endorsement before it opens slots.
    const newProject: CollabProject = {
      id: `CLB-${idSuffix}`,
      title: newTitle,
      genre: newGenre,
      synopsis: newSynopsis,
      coverImage: randomImage,
      editorName: newEditorName || 'Dewan Editor (Menunggu Penunjukan)',
      slotsTotal: Number(newSlotsTotal) || 20,
      slotsFilled: candidates.length,
      feePerSlot: Number(newFeePerSlot) || 150000,
      benefits: [
        '1 Buku bukti terbit fisik hardcover ber-ISBN Nasional',
        'E-Sertifikat Kontributor Penulis Akademis Nasional (Klaim KUM BKD)',
        'Asistensi layout standar template Dikti & penyelerasan gaya referensi otomatis',
        'Sertifikat keaslian bebas plagiasi komparatif (Turnitin Similarity)',
        'Bagi hasil royalty penjualan cetak terdistribusi reguler'
      ],
      registeredAuthors: candidates,
      status: 'review', // 'review' designates PENDING PROPOSAL for Admin's approval
      targetPublishDate: newTargetPublishDate || '2026-11-30',
      chapters: generatedChapters
    };

    onAddCollabProject(newProject);
    setIsNewProjectModalOpen(false);

    alert(`Usulan proyek kolaborasi mandiri "${newTitle}" telah diajukan! Proyek ini akan aktif di platform setelah mendapatkan penilaian & persetujuan kuratorial oleh Admin.`);

    // Reset inputs
    setNewTitle('');
    setNewSynopsis('');
    setNewEditorName('');
    setNewSlotsTotal(20);
    setNewFeePerSlot(150000);
    setNewTargetPublishDate('2026-11-30');
    setProposedAuthorsText('');
    setProposedChaptersText('');
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div id="collaborative-publishing" className="space-y-16">
      {/* Intro */}
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-widest rounded-full border border-emerald-200">
          Kolaborasi Buku (Book Chapter) & Konsorsium
        </span>
        <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-emerald-950">
          Terbitkan Karya Kolektif dengan Skema Book Chapter Lintas Kampus
        </h2>
        <p className="text-slate-600 text-sm md:text-base font-light leading-relaxed">
          Program kolaborasi buku (Book Chapter) mempertemukan para dosen, praktisi, dan peneliti lintas perguruan tinggi untuk meramu gagasan ilmiah terpadu. Cukup tulis satu bab terbaik sesuai bidang kepakaran Anda, bagi pembiayaan gotong-royong secara efisien, serta raih sertifikat resmi kontributor nasional dan poin KUM BKD yang sah!
        </p>
      </div>

      {/* Value Prepositions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-sm space-y-3">
          <div className="h-10 w-10 bg-emerald-50 text-emerald-800 flex items-center justify-center rounded-xl font-bold">
            <Users className="h-5 w-5" />
          </div>
          <h4 className="font-serif text-lg font-bold text-emerald-950">Biaya Patungan & Ringan</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Tidak perlu modal jutaan rupiah. Biaya cetak dan lisensi ISBN dibagi rata kepada maksimal 20-25 orang kontributor. Jauh lebih hemat untuk memulai portofolio kepenulisan fisik Anda!
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-sm space-y-3">
          <div className="h-10 w-10 bg-amber-50 text-amber-700 flex items-center justify-center rounded-xl font-bold">
            <Trophy className="h-5 w-5" />
          </div>
          <h4 className="font-serif text-lg font-bold text-emerald-950">Sertifikat Penulis Nasional</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Setiap kontributor resmi akan mendapatkan E-Sertifikat Kontributor Buku tingkat nasional ber-ISBN, berharga tinggi untuk kebutuhan portofolio, angka kredit pendidik (KUM), maupun branding.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-sm space-y-3">
          <div className="h-10 w-10 bg-emerald-50 text-emerald-800 flex items-center justify-center rounded-xl font-bold">
            <Sparkles className="h-5 w-5 text-amber-600" />
          </div>
          <h4 className="font-serif text-lg font-bold text-emerald-950">Bimbingan Editor Khusus</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Draf naskah Anda akan ditinjau langsung oleh Editor Akademis Pradina Pustaka guna memastikan sistematika pustaka, konsistensi istilah ilmiah, dan struktur bab telah memenuhi instrumen borang baku Dikti sebelum diterbitkan.
          </p>
        </div>
      </div>

      {/* Open Call projects */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-emerald-950">
              Proyek Antologi yang Sedang Membuka Pendaftaran Kontributor
            </h3>
            <p className="text-slate-500 text-xs">
              Pilih tema yang sesuai dengan keahlian Anda, kirim sinopsis bab singkat Anda, dan bergabunglah hari ini.
            </p>
          </div>
          <div className="flex items-center gap-3 self-end md:self-center shrink-0">
            <button
              onClick={() => setIsNewProjectModalOpen(true)}
              className="text-xs font-bold bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl py-2 px-4 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="h-4 w-4 text-amber-400" />
              <span>Tambah Judul Kolaborasi</span>
            </button>
            <span className="text-[11px] font-mono font-semibold text-slate-400">
              *Update per 2026-06-10
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {collabProjects.filter(project => project.status !== 'review').map((project) => (
            <div
              key={project.id}
              className={`bg-white rounded-2xl border ${
                project.status === 'open' ? 'border-emerald-200/80 hover:border-emerald-400' : 'border-slate-100'
              } shadow-sm overflow-hidden flex flex-col justify-between transition-all`}
            >
              {/* Product Top */}
              <div>
                <div className="h-48 w-full overflow-hidden relative">
                  <img
                    src={project.coverImage || '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png'}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png';
                        img.className = 'w-full h-full object-contain p-6 bg-emerald-950/5';
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="bg-emerald-950/90 backdrop-blur-sm text-white font-mono text-[9px] font-bold tracking-wider px-2 py-0.5 rounded uppercase">
                      {project.id}
                    </span>
                    <span className={`text-[9px] font-bold tracking-wider px-2.5 py-0.5 rounded-full ${
                      project.status === 'open'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-500 text-white'
                    }`}>
                      {project.status === 'open' ? 'Buka Slot' : 'Penuh'}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <span className="text-[10px] font-bold text-emerald-700 block uppercase tracking-wider">
                    {project.genre}
                  </span>
                  <h4 className="font-serif text-xl font-bold text-emerald-950 leading-tight">
                    {project.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                    {project.synopsis}
                  </p>

                  <div className="border-t border-slate-50/80 pt-3 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Editor Utama:</span>
                      <strong className="text-slate-700">{project.editorName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pagu Pendaftaran:</span>
                      <strong className="text-emerald-800 font-mono">{formatPrice(project.feePerSlot)} / Penulis</strong>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-400">Target Penerbitan:</span>
                      <strong className="text-slate-600 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {project.targetPublishDate}
                      </strong>
                    </div>
                    
                    {/* Pre-installed/Editor chapters status */}
                    {project.chapters && project.chapters.length > 0 && (
                      <div className="border-t border-dotted border-slate-200/85 pt-3.5 space-y-2 text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                            Daftar Bab & Kontributor Kontrak:
                          </span>
                          <span className="text-[9px] bg-slate-100 px-1.5 py-0.2 rounded font-mono text-slate-500 font-semibold">
                            {project.chapters.filter(c => !c.assignedAuthor).length} Sisa
                          </span>
                        </div>
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {project.chapters.map((ch) => (
                            <div key={ch.id} className="flex justify-between items-center text-[10.5px] p-2 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100/50 transition-colors">
                              <span className="text-slate-700 font-medium truncate max-w-[155px]" title={ch.title}>
                                {ch.title}
                              </span>
                              {ch.assignedAuthor ? (
                                <span className="bg-slate-200/70 text-slate-600 font-bold px-1.5 py-0.5 rounded text-[9px] truncate max-w-[85px]" title={ch.assignedAuthor}>
                                  ✓ {ch.assignedAuthor}
                                </span>
                              ) : (
                                <span className="bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[9px] border border-emerald-100 animate-pulse">
                                  Tersedia
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Bottom */}
              <div className="px-5 pb-5 pt-2">
                {/* Visual seats remaining */}
                <div className="bg-slate-50 p-3 rounded-xl mb-3 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-500">Kuota Terisi:</span>
                    <span className="text-emerald-950 font-mono">
                      {project.slotsFilled} / {project.slotsTotal} Penulis
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        project.slotsFilled === project.slotsTotal ? 'bg-rose-400' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${(project.slotsFilled / project.slotsTotal) * 100}%` }}
                    />
                  </div>
                  {project.status === 'open' && (
                    <span className="text-[10px] font-medium text-emerald-700 block text-right font-semibold">
                      Sisa {project.slotsTotal - project.slotsFilled} Slot Bergabung!
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleApply(project)}
                  disabled={project.status !== 'open'}
                  id={`btn-collab-${project.id}`}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    project.status === 'open'
                      ? 'bg-emerald-900 text-white hover:bg-emerald-800 active:scale-98 shadow-sm'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {project.status === 'open' ? (
                    <>
                      <span>Gabung Komunitas Penulis</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <span>Registrasi Ditutup</span>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Proposed Projects (Under Admin Approval) */}
        {collabProjects.filter(p => p.status === 'review').length > 0 && (
          <div className="space-y-6 pt-10 border-t border-slate-150 text-left">
            <div>
              <h3 className="font-serif text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
                Daftar Usulan Buku Kolaborasi Mandiri (Menunggu Persetujuan Admin)
              </h3>
              <p className="text-slate-500 text-xs">
                Berikut adalah usulan proyek kolaborasi buku yang diajukan secara mandiri oleh penulis yang saat ini sedang dalam proses evaluasi kuratorial & administrasi oleh tim Pradina Pustaka.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {collabProjects.filter(p => p.status === 'review').map((project) => (
                <div key={project.id} className="bg-amber-50/5 p-5 rounded-2xl border border-dashed border-amber-300/60 flex flex-col justify-between hover:bg-amber-500/5 transition-colors">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-950 font-mono text-[9px] font-black uppercase tracking-widest rounded border border-amber-200 flex items-center gap-1">
                        ⌛ Usulan Penulis Review ({project.id})
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">Target Terbit: {project.targetPublishDate}</span>
                    </div>
                    <h4 className="font-serif text-md font-bold text-slate-800 leading-tight">{project.title}</h4>
                    <p className="text-xs text-slate-500 font-light leading-relaxed">{project.synopsis}</p>
                    
                    <div className="text-[11px] grid grid-cols-2 gap-2 p-3 bg-white/80 rounded-xl border border-slate-100 font-sans mt-2">
                      <div>
                        <span className="text-slate-450 block text-[9px] uppercase font-bold text-slate-400">Organisator / Pengusul:</span>
                        <strong className="text-slate-700">{project.editorName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-450 block text-[9px] uppercase font-bold text-slate-400">Biaya per Slot:</span>
                        <strong className="text-stone-800">{formatPrice(project.feePerSlot)}</strong>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-450 block text-[9px] uppercase font-bold text-slate-400">Calon Penulis Terdaftar ({project.registeredAuthors?.length || 0} orang):</span>
                        <span className="text-slate-700 font-mono text-xs">
                          {project.registeredAuthors && project.registeredAuthors.length > 0 
                            ? project.registeredAuthors.join(', ') 
                            : 'Belum terisi'}
                        </span>
                      </div>
                    </div>

                    {project.chapters && project.chapters.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Bab yang diusulkan:</span>
                        <div className="space-y-1 max-h-24 overflow-y-auto">
                          {project.chapters.map((ch, idx) => (
                            <div key={idx} className="text-[10px] p-1.5 bg-slate-100/50 rounded border border-slate-100 flex justify-between">
                              <span className="text-slate-600 truncate font-mono">{ch.title}</span>
                              {ch.assignedAuthor ? (
                                <span className="text-[#0d9488] font-bold text-[9px] shrink-0 font-mono">✓ {ch.assignedAuthor}</span>
                              ) : (
                                <span className="text-slate-350 text-[9px] shrink-0 font-mono">Tersedia</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-center pt-3 border-t border-slate-100 mt-4 text-[11px] font-bold text-amber-600 animate-pulse">
                    Menunggu Evaluasi & Persetujuan Admin
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Slide-in Apply Application Drawer */}
      <AnimatePresence>
        {liveProject && (
          <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm z-50 flex justify-end">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              id="collab-drawer"
              className="w-full max-w-lg bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center pb-4 border-b">
                  <div>
                    <span className="text-[10px] font-bold tracking-widest text-emerald-700">FORMULIR PENDAFTARAN</span>
                    <h3 className="font-serif text-lg font-bold text-emerald-950">Pradina Kolaborasi Akademis</h3>
                  </div>
                  <button
                    onClick={() => setSelectedProject(null)}
                    id="btn-close-drawer"
                    className="h-8 w-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {!isSuccess ? (
                  <form onSubmit={handleSubmit} className="space-y-5 mt-6">
                    {/* Project info card */}
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3 text-xs leading-relaxed text-emerald-950">
                      <BookOpen className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">{liveProject.title}</p>
                        <p className="text-emerald-800 text-[11px] mt-0.5">Editor: {liveProject.editorName}</p>
                        <p className="text-emerald-900 font-semibold mt-1">Biaya Gotong Royong: <span className="font-mono">{formatPrice(liveProject.feePerSlot)}</span></p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Nama Lengkap Penulis</label>
                        <input
                          type="text"
                          required
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder="Contoh: Dr. Sendy Wardana"
                          id="input-author-name"
                          className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                        />
                      </div>

                      {/* Email */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Email Utama (Aktif)</label>
                        <input
                          type="email"
                          required
                          value={authorEmail}
                          onChange={(e) => setAuthorEmail(e.target.value)}
                          placeholder="ahmad@example.com"
                          className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                        />
                      </div>

                      {/* Chapter Choice */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Pilih Bab Buku yang Masih Tersedia</label>
                        <select
                          required
                          value={selectedChapter}
                          onChange={(e) => setSelectedChapter(e.target.value)}
                          className="w-full px-3 py-2 border bg-white rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all"
                        >
                          <option value="">-- Pilih Judul Bab Resmi --</option>
                          {(() => {
                            const availableChapters = (liveProject.chapters || []).filter(
                              ch => !ch.assignedAuthor
                            );
                            if (availableChapters.length === 0) {
                              return <option value="" disabled>Maaf, semua bab telah diduduki penulis lain</option>;
                            }
                            return availableChapters.map(ch => (
                              <option key={ch.id} value={ch.id}>
                                {ch.title}
                              </option>
                            ));
                          })()}
                        </select>
                        <p className="text-[10px] text-slate-400 font-light mt-1">
                          *Judul bab telah ditentukan dan disetujui oleh Editor/Admin sesuai pakta integritas antologi nasional.
                        </p>
                      </div>

                      {/* Draft Snippet */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Abstrak / Potongan Paragraf Draf (Opsional)</label>
                        <textarea
                          rows={4}
                          value={draftSnippet}
                          onChange={(e) => setDraftSnippet(e.target.value)}
                          placeholder="Berikan gambaran alur tulisan yang ingin Anda kontribusikan pada antologi ini..."
                          className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400 resize-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="btn-submit-apply"
                      className="w-full bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
                    >
                      <UserCheck className="h-4 w-4 text-amber-400" />
                      <span>Kirim Aplikasi Sekarang</span>
                    </button>
                  </form>
                ) : (
                  <div className="mt-20 text-center space-y-4">
                    <div className="inline-flex h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full items-center justify-center border border-emerald-150">
                      <CheckCircle2 className="h-10 w-10 animate-bounce" />
                    </div>
                    <h4 className="font-serif text-2xl font-bold text-emerald-950">Pendaftaran Berhasil!</h4>
                    <p className="text-slate-600 text-xs px-6 leading-relaxed">
                      Selamat <strong className="text-emerald-950">{authorName}</strong>, aplikasi kepenulisan Anda untuk buku <span className="font-bold italic">"{liveProject.title}"</span> telah terdaftar dalam database lokal kami.
                    </p>
                    <div className="bg-slate-50 border p-4 rounded-xl text-left text-xs max-w-sm mx-auto space-y-1">
                      <p className="text-emerald-700 font-bold text-[9px] uppercase tracking-wider">Langkah Selanjutnya:</p>
                      <p className="text-slate-700 font-medium">1. Cek email Anda untuk detail petunjuk pembayaran dana patungan sebesar <strong className="text-emerald-800 font-mono">{formatPrice(liveProject.feePerSlot)}</strong>.</p>
                      <p className="text-slate-700 font-medium">2. Kirim draf tulisan utuh ke email <strong className="text-slate-800">editor@pradinapustaka.id</strong>.</p>
                    </div>

                    <button
                      onClick={() => setSelectedProject(null)}
                      className="mt-6 px-6 py-2 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      Selesai
                    </button>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-center text-slate-400 border-t pt-4">
                Pradina Pustaka Editorial Board © 2026. Hak Cipta dilindungi undang-undang.
              </div>
            </motion.div>
          </div>
        )}

        {isNewProjectModalOpen && (
          <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 overflow-hidden flex flex-col justify-between max-h-[90vh]"
            >
              <div className="flex justify-between items-center pb-4 border-b">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-emerald-700">PROYEK BARU</span>
                  <h3 className="font-serif text-lg font-bold text-emerald-950">Usulkan Proyek Buku Kolaborasi</h3>
                </div>
                <button
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAddNewProject} className="flex-grow overflow-y-auto my-4 space-y-4 pr-1 text-left">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Judul Buku Antologi / Book Chapter</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Contoh: Penerapan Kebijakan Hijau di Instansi Pemerintahan"
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>

                {/* Genre */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Kategori / Topik Kelompok Ilmu</label>
                  <input
                    type="text"
                    required
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value)}
                    placeholder="Contoh: Esai Solutif Ilmiah Mahasiswa Pascasarjana"
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>

                {/* Synopsis */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Sinopsis Ringkas Proyek Kolaborasi</label>
                  <textarea
                    rows={3}
                    required
                    value={newSynopsis}
                    onChange={(e) => setNewSynopsis(e.target.value)}
                    placeholder="Tuliskan latar belakang tema, sasaran kontributor, serta topik yang diharapkan dituangkan penulis..."
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400 resize-none animate-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Editor */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Editor Utama / Pendamping</label>
                    <input
                      type="text"
                      required
                      value={newEditorName}
                      onChange={(e) => setNewEditorName(e.target.value)}
                      placeholder="Contoh: Dr. Farida Malik"
                      className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Target Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Target Tanggal Terbit</label>
                    <input
                      type="date"
                      required
                      value={newTargetPublishDate}
                      onChange={(e) => setNewTargetPublishDate(e.target.value)}
                      className="w-full px-3 p-1.5 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Fee Per Slot */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Biaya per Slot Kontributor (Rp)</label>
                    <input
                      type="number"
                      required
                      value={newFeePerSlot || ''}
                      onChange={(e) => setNewFeePerSlot(Number(e.target.value))}
                      placeholder="Contoh: 150000"
                      className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Slots Total */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Total Slot Dibuka (Penulis)</label>
                    <input
                      type="number"
                      required
                      value={newSlotsTotal || ''}
                      onChange={(e) => setNewSlotsTotal(Number(e.target.value))}
                      placeholder="Contoh: 20"
                      className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">Daftar Calon Penulis yang Sudah Bersedia (Opsional, pisahkan dengan koma)</label>
                  <textarea
                    rows={2}
                    value={proposedAuthorsText}
                    onChange={(e) => setProposedAuthorsText(e.target.value)}
                    placeholder="Contoh: Prof. Dr. Budi, Dr. Susi, Dian Lestari M.Pd"
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400 font-sans"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    *Kandidat ko-penulis yang bersedia patungan akan didudukkan sesuai runtutan bab yang diusulkan.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-emerald-900 block">Rancangan Pembagian Bab Utama (Satu baris per Bab - Wajib)</label>
                  <textarea
                    rows={4}
                    required
                    value={proposedChaptersText}
                    onChange={(e) => setProposedChaptersText(e.target.value)}
                    placeholder="Contoh:&#10;Bab 1: Pendahuluan Metodologi Kualitatif&#10;Bab 2: Analisis Korelasional Kebijakan Pemerintah&#10;Bab 3: Implementasi Kasus di Wilayah Pedesaan"
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 outline-none transition-all placeholder:text-slate-400 font-mono text-slate-700 bg-emerald-50/20 border-emerald-200/70"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    *Sebutkan judul bab khusus yang ingin dimasukkan. Admin & dewan editor akan memvalidasi silabus ini.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md mt-4"
                >
                  <Plus className="h-4 w-4 text-amber-400" />
                  <span>Kirim Usulan Proyek Buku Mandiri</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
