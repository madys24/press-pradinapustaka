import React, { useState, useEffect } from 'react';
import { 
  BookProject, PublishPackage, SalesTransaction, ProgressMilestone, 
  CollabProject, CollabChapter, FreelanceBookAssignment, FreelancePayoutRecord,
  PortalUser, UserRole, HkiRegistration, DocumentPrefillPayload
} from '../types';
import FreelanceAdminWorkflow from './FreelanceAdminWorkflow';
import DocumentGenerator from './DocumentGenerator';
import {
  downloadBackupSnapshot,
  parseBackupSnapshot,
  PradinaBackupSnapshot
} from '../services/productionSync';
import { signInWithGoogle } from '../lib/firebase';
import { 
  ShieldAlert, Settings, HardDriveUpload, Users, DollarSign, ListCollapse,
  TrendingUp, CheckCircle, Clock, BookOpen, MessageSquare, Edit2, Plus, Trash2, 
  RefreshCcw, User, Filter, ArrowUpRight, Award, CirclePercent, Calendar, FileText, ChevronRight, Check,
  Lock, LogOut, UserPlus, KeyRound, UserCheck, UserX, X, Database, Download, Upload, Server
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RolePortalProps {
  books: BookProject[];
  packages: PublishPackage[];
  transactions: SalesTransaction[];
  collabProjects: CollabProject[];
  onUpdateCollabProjects: (updatedCollab: CollabProject[]) => void;
  onUpdatePackages: (updatedPkgs: PublishPackage[]) => void;
  onUpdateBooks: (updatedBooks: BookProject[]) => void;
  onAddLog: (bookId: string, message: string, iconType: 'document' | 'edit' | 'legal' | 'print' | 'check') => void;
  onAddComment: (bookId: string, sender: 'author' | 'editor', senderName: string, message: string) => void;
  onAddTransaction?: (transaction: SalesTransaction) => void;
  royaltyPercentage: number;
  printBaseCost: number;
  onUpdateRoyaltyPercentage: (val: number) => void;
  onUpdatePrintBaseCost: (val: number) => void;
  freelanceAssignments?: FreelanceBookAssignment[];
  freelancePayouts?: FreelancePayoutRecord[];
  onUpdateFreelanceAssignments?: (updated: FreelanceBookAssignment[]) => void;
  onUpdateFreelancePayouts?: (updated: FreelancePayoutRecord[]) => void;
  onNavigateToTracker?: (bookId: string) => void;
  onNavigateToCatalog?: () => void;
  portalUsers: PortalUser[];
  currentUser: PortalUser | null;
  onLoginUser: (user: PortalUser) => void;
  onLogoutUser: () => void;
  onUpdatePortalUsers: (updatedUsers: PortalUser[]) => void;
  hkiRegistrations?: HkiRegistration[];
  docPrefill?: DocumentPrefillPayload | null;
  onClearDocPrefill?: () => void;
  onRestoreBackup?: (snapshot: PradinaBackupSnapshot) => void;
}

export default function RolePortal({ 
  books, 
  packages, 
  transactions, 
  collabProjects,
  onUpdateCollabProjects,
  onUpdatePackages, 
  onUpdateBooks,
  onAddLog,
  onAddComment,
  onAddTransaction,
  royaltyPercentage,
  printBaseCost,
  onUpdateRoyaltyPercentage,
  onUpdatePrintBaseCost,
  freelanceAssignments = [],
  freelancePayouts = [],
  onUpdateFreelanceAssignments = () => {},
  onUpdateFreelancePayouts = () => {},
  onNavigateToTracker,
  onNavigateToCatalog,
  portalUsers,
  currentUser,
  onLoginUser,
  onLogoutUser,
  onUpdatePortalUsers,
  hkiRegistrations = [],
  docPrefill = null,
  onClearDocPrefill,
  onRestoreBackup
}: RolePortalProps) {
  
  // Auth gate states
  const [authMode, setAuthMode] = useState<'login' | 'register_author'>('login');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginAccessCode, setLoginAccessCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [regAuthorName, setRegAuthorName] = useState('');
  const [regAuthorEmail, setRegAuthorEmail] = useState('');
  const [regAuthorCode, setRegAuthorCode] = useState('');

  // Workspace & Persuratan sub-tab switchers per role
  const [ownerViewTab, setOwnerViewTab] = useState<'owner_admin' | 'admin_freelance' | 'editor' | 'documents'>('owner_admin');
  const [freelanceSubTab, setFreelanceSubTab] = useState<'workflow' | 'documents'>('workflow');
  const [editorSubTab, setEditorSubTab] = useState<'curation' | 'documents'>('curation');
  const [authorSubTab, setAuthorSubTab] = useState<'dashboard' | 'documents'>('dashboard');

  const currentRole: UserRole =
    currentUser?.role === 'owner_admin'
      ? ownerViewTab === 'documents'
        ? 'owner_admin'
        : ownerViewTab
      : currentUser?.role || 'author';

  useEffect(() => {
    if (!docPrefill || !currentUser) return;
    if (currentUser.role === 'owner_admin') setOwnerViewTab('documents');
    else if (currentUser.role === 'admin_freelance') setFreelanceSubTab('documents');
    else if (currentUser.role === 'editor') setEditorSubTab('documents');
    else if (currentUser.role === 'author') setAuthorSubTab('documents');
  }, [docPrefill, currentUser]);

  // Inline portal feedback banner & confirmation state (replaces window.alert / confirm)
  const [portalBanner, setPortalBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pendingRejectId, setPendingRejectId] = useState<string | null>(null);

  const showPortalBanner = (text: string, type: 'success' | 'error' = 'success') => {
    setPortalBanner({ type, text });
    setTimeout(() => {
      setPortalBanner(prev => (prev?.text === text ? null : prev));
    }, 5000);
  };

  // Recruitment & user management states (Owner only)
  const [recruitName, setRecruitName] = useState('');
  const [recruitUsername, setRecruitUsername] = useState('');
  const [recruitCode, setRecruitCode] = useState('');
  const [recruitRole, setRecruitRole] = useState<UserRole>('admin_freelance');
  const [recruitSpecialty, setRecruitSpecialty] = useState('Admin Produksi & Legalitas ISBN/HKI');
  const [recruitBank, setRecruitBank] = useState('');

  // 1. ADMIN/FINANCES STATE
  const [selectedPkgId, setSelectedPkgId] = useState<string | null>(null);
  const [pkgEditName, setPkgEditName] = useState('');
  const [pkgEditPrice, setPkgEditPrice] = useState(0);
  const [pkgEditDays, setPkgEditDays] = useState(0);
  const [pkgEditFeatures, setPkgEditFeatures] = useState('');
  
  // ADMIN COLLABORATION, USERS & PRODUCTION STATE
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<'packages' | 'collaborations' | 'users' | 'production'>('packages');
  const [selectedCollabProjectIdForMgmt, setSelectedCollabProjectIdForMgmt] = useState<string | null>(null);
  const [pendingRestoreSnapshot, setPendingRestoreSnapshot] = useState<PradinaBackupSnapshot | null>(null);

  // Form states for creating a new collab project
  const [collabTitle, setCollabTitle] = useState('');
  const [collabGenre, setCollabGenre] = useState('Antologi Gagasan Akademisi & Dosen Nasional');
  const [collabSynopsis, setCollabSynopsis] = useState('');
  const [collabEditor, setCollabEditor] = useState('');
  const [collabSlotsTotal, setCollabSlotsTotal] = useState(20);
  const [collabFee, setCollabFee] = useState(150000);
  const [collabTargetDate, setCollabTargetDate] = useState('2026-11-30');
  const [collabChaptersText, setCollabChaptersText] = useState('');

  // Form states for adding a Chapter
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterAuthor, setNewChapterAuthor] = useState('');

  // Form states for adding a Sub-chapter
  const [selectedChapterIdForSubBab, setSelectedChapterIdForSubBab] = useState<string | null>(null);
  const [newSubChapterTitle, setNewSubChapterTitle] = useState('');
  const [newSubChapterDesc, setNewSubChapterDesc] = useState('');

  // Form states for manual external transactions (Playbook, Shopee, Tokopedia, Gramedia, etc.)
  const [extBookId, setExtBookId] = useState<string>('');
  const [extBuyerName, setExtBuyerName] = useState<string>('Pelanggan Google Play');
  const [extType, setExtType] = useState<'cetak' | 'ebook'>('ebook');
  const [extSource, setExtSource] = useState<'pradina' | 'playbook' | 'tokopedia' | 'shopee' | 'gramedia' | 'lainnya'>('playbook');
  const [extAmount, setExtAmount] = useState<number>(35000);
  const [extSuccessMsg, setExtSuccessMsg] = useState<string | null>(null);

  // 2. AUTHOR STATE (locked strictly to logged-in author)
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null);
  const activeAuthorName = currentUser?.role === 'author' ? currentUser.name : '';

  useEffect(() => {
    setAuthError(null);
  }, [authMode]);

  // 3. EDITOR STATE
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<string>('PP-2026-001');
  const [newEditorNote, setNewEditorNote] = useState('');
  const [targetStep, setTargetStep] = useState<number>(1);
  const [stepNote, setStepNote] = useState('');

  // ------------------------------------------------------------
  // ACTIONS & HANDLERS

  // A. Admin: Save service packages modifications
  const handleEditPackage = (pkg: PublishPackage) => {
    setSelectedPkgId(pkg.id);
    setPkgEditName(pkg.packageName);
    setPkgEditPrice(pkg.price);
    setPkgEditDays(pkg.targetDays);
    setPkgEditFeatures(pkg.features.join('\n'));
  };

  const handleSavePackage = () => {
    if (!selectedPkgId) return;
    const updated = packages.map(p => {
      if (p.id === selectedPkgId) {
        return {
          ...p,
          packageName: pkgEditName,
          price: Number(pkgEditPrice),
          targetDays: Number(pkgEditDays),
          features: pkgEditFeatures.split('\n').filter(f => f.trim() !== '')
        };
      }
      return p;
    });
    onUpdatePackages(updated);
    setSelectedPkgId(null);
  };

  // B. Editor: Advance manuscript step and update milestones
  const handleUpdateMilestone = () => {
    const updated = books.map(b => {
      if (b.id === selectedBookForEdit) {
        const timestamp = new Date().toISOString().slice(0, 10);
        // Map current milestones or create/update status
        const updatedMilestones = b.milestones.map(m => {
          if (m.step < targetStep) {
            return { ...m, status: 'completed' as const, updatedAt: m.updatedAt || timestamp };
          } else if (m.step === targetStep) {
            return { 
              ...m, 
              status: 'ongoing' as const, 
              updatedAt: timestamp, 
              updatedBy: 'Redaksi Utama',
              notes: stepNote || m.description 
            };
          } else {
            return { ...m, status: 'pending' as const };
          }
        });

        // Compute new percentage based on step
        const newPercentage = Math.min(100, Math.round((targetStep / 9) * 100));

        // Add to updates log
        const logMsg = `Editor memperbarui naskah ke Tahap ${targetStep}: ${stepNote || 'Proses Pengerjaan Bagian'}`;
        
        return {
          ...b,
          currentStep: targetStep,
          percentage: newPercentage,
          milestones: updatedMilestones,
          editorNote: stepNote || b.editorNote,
          updatesLog: [
            { date: timestamp, message: logMsg, iconType: 'edit' as const },
            ...b.updatesLog
          ]
        };
      }
      return b;
    });

    onUpdateBooks(updated);
    onAddLog(selectedBookForEdit, `Penyesuaian progres ke Tahap ${targetStep} berhasil dipublikasikan.`, 'check');
    setStepNote('');
    showPortalBanner('Progres buku digital SIPTA berhasil dimutakhirkan secara menyeluruh.');
  };

  const handlePostEditorComment = () => {
    if (!newEditorNote.trim()) return;
    onAddComment(selectedBookForEdit, 'editor', currentUser?.name || 'Tim Redaksi Utama', newEditorNote);
    onAddLog(selectedBookForEdit, `Editor meninggalkan diskusi baru: "${newEditorNote.slice(0, 15)}..."`, 'edit');
    setNewEditorNote('');
  };

  // Auth & User Recruitment Handlers
  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Proses login Google gagal atau dibatalkan. Silakan coba kembali.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const uname = loginUsername.trim().toLowerCase();
    const matched = portalUsers.find(
      u => u.username.toLowerCase() === uname && u.accessCode === loginAccessCode
    );
    if (!matched) {
      setAuthError('Username/email atau kata sandi akses tidak sesuai.');
      return;
    }
    if (!matched.active) {
      setAuthError('Akun ini sedang dinonaktifkan oleh Owner Pradina Pustaka.');
      return;
    }
    setLoginAccessCode('');
    onLoginUser(matched);
  };

  const handleRegisterAuthorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const emailClean = regAuthorEmail.trim().toLowerCase();
    if (!regAuthorName.trim() || !emailClean || regAuthorCode.trim().length < 4) {
      setAuthError('Lengkapi nama penulis, email, dan kata sandi minimal 4 karakter.');
      return;
    }
    if (portalUsers.some(u => u.username.toLowerCase() === emailClean)) {
      setAuthError('Email tersebut sudah terdaftar. Silakan langsung masuk.');
      return;
    }
    const newAuthorUser: PortalUser = {
      id: `USR-AUT-${Date.now().toString().slice(-5)}`,
      name: regAuthorName.trim(),
      username: emailClean,
      accessCode: regAuthorCode.trim(),
      role: 'author',
      specialty: 'Penulis Terdaftar',
      active: true,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    onUpdatePortalUsers([...portalUsers, newAuthorUser]);
    setRegAuthorName('');
    setRegAuthorEmail('');
    setRegAuthorCode('');
    onLoginUser(newAuthorUser);
  };

  const handleRecruitUser = (e: React.FormEvent) => {
    e.preventDefault();
    const uname = recruitUsername.trim().toLowerCase();
    if (!recruitName.trim() || !uname || recruitCode.trim().length < 4) {
      showPortalBanner('Lengkapi nama lengkap, username/email, dan kode akses minimal 4 karakter.', 'error');
      return;
    }
    if (portalUsers.some(u => u.username.toLowerCase() === uname)) {
      showPortalBanner('Username/email sudah terdaftar dalam sistem.', 'error');
      return;
    }
    const prefixMap: Record<UserRole, string> = {
      owner_admin: 'OWN',
      admin_freelance: 'FA',
      editor: 'EDT',
      author: 'AUT'
    };
    const createdUser: PortalUser = {
      id: `USR-${prefixMap[recruitRole]}-${Date.now().toString().slice(-4)}`,
      name: recruitName.trim(),
      username: uname,
      accessCode: recruitCode.trim(),
      role: recruitRole,
      specialty: recruitSpecialty.trim() || undefined,
      bankInfo: recruitBank.trim() || undefined,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    onUpdatePortalUsers([createdUser, ...portalUsers]);
    setRecruitName('');
    setRecruitUsername('');
    setRecruitCode('');
    setRecruitBank('');
    showPortalBanner(`Akun "${createdUser.name}" berhasil ditambahkan & siap digunakan untuk login.`);
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser?.id === userId) {
      showPortalBanner('Akun Owner yang sedang login tidak dapat dinonaktifkan.', 'error');
      return;
    }
    const updated = portalUsers.map(u => (u.id === userId ? { ...u, active: !u.active } : u));
    onUpdatePortalUsers(updated);
  };

  const handleDeleteUser = (userId: string) => {
    if (currentUser?.id === userId) {
      showPortalBanner('Akun yang sedang aktif login tidak dapat dihapus.', 'error');
      return;
    }
    onUpdatePortalUsers(portalUsers.filter(u => u.id !== userId));
    showPortalBanner('Akun tim berhasil dihapus dari daftar akses.');
  };

  // D. Admin Collaboration Management Handlers
  const handleAdminCreateCollabProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collabTitle.trim()) return;

    const images = [
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=800&q=80'
    ];
    const randomImage = images[Math.floor(Math.random() * images.length)];
    const idSuffix = String(collabProjects.length + 1).padStart(3, '0');

    // Parse initial chapters if specified
    const parsedChs = collabChaptersText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map((line, idx) => ({
        id: `CH-admin-${Date.now()}-${idx}`,
        title: line,
        assignedAuthor: '',
        subChapters: []
      }));

    const newProject: CollabProject = {
      id: `CLB-${idSuffix}`,
      title: collabTitle,
      genre: collabGenre,
      synopsis: collabSynopsis,
      coverImage: randomImage,
      editorName: collabEditor || 'Dewan Editor Pradina Pustaka',
      slotsTotal: Number(collabSlotsTotal) || 20,
      slotsFilled: 0,
      feePerSlot: Number(collabFee) || 150000,
      benefits: [
        '1 Buku bukti terbit fisik hardcover ber-ISBN Nasional',
        'E-Sertifikat Kontributor Penulis Akademis Nasional (Klaim KUM BKD)',
        'Asistensi layout standar template Dikti & penyelerasan gaya referensi otomatis',
        'Sertifikat keaslian bebas plagiasi komparatif (Turnitin Similarity)',
        'Bagi hasil royalty penjualan cetak terdistribusi reguler'
      ],
      registeredAuthors: [],
      status: 'open',
      targetPublishDate: collabTargetDate || '2026-11-30',
      chapters: parsedChs
    };

    onUpdateCollabProjects([newProject, ...collabProjects]);
    
    // reset form fields
    setCollabTitle('');
    setCollabSynopsis('');
    setCollabEditor('');
    setCollabSlotsTotal(20);
    setCollabFee(150000);
    setCollabTargetDate('2026-11-30');
    setCollabChaptersText('');
    
    showPortalBanner(`Sukses mendaftarkan judul proyek kolaborasi baru: ${newProject.id} - ${newProject.title}`);
  };

  const handleAdminApproveProposal = (projectId: string) => {
    const updated = collabProjects.map(p => {
      if (p.id === projectId) {
        return { ...p, status: 'open' as const };
      }
      return p;
    });
    onUpdateCollabProjects(updated);
    showPortalBanner('Proyek kolaborasi buku disetujui & kini aktif untuk pendaftaran kontributor.');
  };

  const handleAdminRejectProposal = (projectId: string) => {
    const updated = collabProjects.filter(p => p.id !== projectId);
    onUpdateCollabProjects(updated);
    setPendingRejectId(null);
    showPortalBanner('Usulan proyek kolaborasi mandiri telah ditolak & dihapus.');
  };

  const handleAdminAddChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollabProjectIdForMgmt || !newChapterTitle.trim()) return;

    const updated = collabProjects.map(proj => {
      if (proj.id === selectedCollabProjectIdForMgmt) {
        const existingChapters = proj.chapters || [];
        const chIdSuffix = String(existingChapters.length + 1).padStart(3, '0');
        const newChapter: CollabChapter = {
          id: `CH-${proj.id.split('-')[1] || '00'}-${chIdSuffix}`,
          title: newChapterTitle,
          assignedAuthor: newChapterAuthor || undefined,
          subChapters: []
        };
        return {
          ...proj,
          chapters: [...existingChapters, newChapter]
        };
      }
      return proj;
    });

    onUpdateCollabProjects(updated);
    setNewChapterTitle('');
    setNewChapterAuthor('');
  };

  const handleAdminAddSubChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollabProjectIdForMgmt || !selectedChapterIdForSubBab || !newSubChapterTitle.trim()) return;

    const updated = collabProjects.map(proj => {
      if (proj.id === selectedCollabProjectIdForMgmt) {
        const chapters = proj.chapters || [];
        const updatedChapters = chapters.map(ch => {
          if (ch.id === selectedChapterIdForSubBab) {
            const subs = ch.subChapters || [];
            return {
              ...ch,
              subChapters: [...subs, { title: newSubChapterTitle, description: newSubChapterDesc }]
            };
          }
          return ch;
        });
        return {
          ...proj,
          chapters: updatedChapters
        };
      }
      return proj;
    });

    onUpdateCollabProjects(updated);
    setNewSubChapterTitle('');
    setNewSubChapterDesc('');
    setSelectedChapterIdForSubBab(null);
  };

  const handleAdminDeleteChapter = (projectId: string, chId: string) => {
    const updated = collabProjects.map(proj => {
      if (proj.id === projectId) {
        const subs = proj.chapters || [];
        return {
          ...proj,
          chapters: subs.filter(c => c.id !== chId)
        };
      }
      return proj;
    });
    onUpdateCollabProjects(updated);
  };

  const getSourceLabel = (src?: string) => {
    switch (src) {
      case 'playbook': return { label: 'Google Play Books', style: 'bg-blue-50 text-blue-800 border-blue-150' };
      case 'tokopedia': return { label: 'Tokopedia', style: 'bg-emerald-50 text-emerald-800 border-emerald-150' };
      case 'shopee': return { label: 'Shopee', style: 'bg-orange-50 text-orange-950 border-orange-200' };
      case 'gramedia': return { label: 'Gramedia', style: 'bg-indigo-50 text-indigo-800 border-indigo-150' };
      case 'lainnya': return { label: 'Mitra Lain', style: 'bg-purple-50 text-purple-800 border-purple-150' };
      default: return { label: 'Pradina Store', style: 'bg-slate-50 text-slate-700 border-slate-200' };
    }
  };

  const getSourceName = (src?: string) => {
    switch (src) {
      case 'playbook': return 'Google Play Books (Playbook)';
      case 'tokopedia': return 'Tokopedia Pradina Official';
      case 'shopee': return 'Shopee Pradina Official';
      case 'gramedia': return 'Gramedia Bookstore & Retail';
      case 'lainnya': return 'Toko Buku Mitra Lain';
      default: return 'Pradina Store (Penerbit Langsung)';
    }
  };

  const handleAddManualTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extBookId) {
      showPortalBanner('Silakan pilih salah satu naskah / judul buku terlebih dahulu.', 'error');
      return;
    }
    const book = books.find(b => b.id === extBookId);
    if (!book) return;

    const newTx: SalesTransaction = {
      id: `PP-TX-EXT-${Date.now().toString().slice(-4)}`,
      bookId: extBookId,
      bookTitle: book.title,
      buyerName: extBuyerName || 'Pelanggan Toko Buku',
      type: extType,
      amount: extAmount,
      date: new Date().toISOString().slice(0, 10),
      status: 'success',
      source: extSource
    };

    if (onAddTransaction) {
      onAddTransaction(newTx);
      setExtSuccessMsg(`Berhasil merekam penjualan eksternal dari ${getSourceName(extSource)} sebesar Rp ${extAmount.toLocaleString('id-ID')} untuk buku "${book.title}"!`);
      setTimeout(() => setExtSuccessMsg(null), 4500);
      
      // Reset defaults
      setExtBuyerName('Pelanggan Google Play');
    } else {
      showPortalBanner('Sistem transaksi pradina belum terintegrasi.', 'error');
    }
  };

  // C. Calculations: Finances summary stats
  const totalInvoiced = transactions.reduce((sum, t) => sum + t.amount, 0);
  const printSalesSum = transactions.filter(t => t.type === 'cetak').reduce((sum, t) => sum + t.amount, 0);
  const ebookSalesSum = transactions.filter(t => t.type === 'ebook').reduce((sum, t) => sum + t.amount, 0);

  // Author filter values scoped to logged-in author
  const authorEarnings_raw = transactions.filter(t => {
    const book = books.find(b => b.id === t.bookId);
    if (!book || !activeAuthorName) return false;
    const authorA = book.author.toLowerCase();
    const authorB = activeAuthorName.toLowerCase();
    return authorA === authorB || authorA.includes(authorB) || authorB.includes(authorA) ||
           authorA.replace(/[.,\s]/g, '').includes(authorB.replace(/[.,\s]/g, '')) ||
           authorB.replace(/[.,\s]/g, '').includes(authorA.replace(/[.,\s]/g, ''));
  });

  const totalAuthorSalesVolume = authorEarnings_raw.reduce((sum, t) => sum + t.amount, 0);
  const authorAccumulatedRoyaltyValue = Math.round(totalAuthorSalesVolume * (royaltyPercentage / 100));

  const handleWithdrawRoyalty = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawAmount <= 0 || withdrawAmount > authorAccumulatedRoyaltyValue) {
      showPortalBanner('Nominal penarikan royalti harus valid dan tidak melebihi saldo royalti Anda.', 'error');
      return;
    }
    setWithdrawSuccess(`Penarikan dana royalti Rp ${withdrawAmount.toLocaleString('id-ID')} sukses diajukan. Dana akan ditransfer ke rekening terdaftar Anda.`);
    setTimeout(() => {
      setWithdrawSuccess(null);
      setWithdrawAmount(0);
    }, 4500);
  };

  const recruitedFreelancers = portalUsers
    .filter(u => u.role === 'admin_freelance' && u.active)
    .map(u => ({
      id: u.id,
      name: u.name,
      specialty: u.specialty || 'Admin Freelance Penerbitan',
      bankInfo: u.bankInfo || 'Rekening Terdaftar Redaksi'
    }));

  const getRoleDisplayLabel = (role: UserRole) => {
    switch (role) {
      case 'owner_admin':
        return 'Owner & Admin Keuangan';
      case 'admin_freelance':
        return 'Admin Freelance (Internal)';
      case 'editor':
        return 'Kurasi & Editor';
      case 'author':
        return 'Penulis Mitra';
    }
  };

  // ============================================================
  // UNAUTHENTICATED LOGIN GATE
  // ============================================================
  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="role-portal-login">
        {/* Left Info Column */}
        <div className="lg:col-span-5 bg-emerald-950 text-white rounded-3xl p-7 border border-emerald-900 space-y-5 shadow-lg">
          <div className="space-y-2">
            <span className="text-[10px] bg-amber-400/15 text-amber-300 font-mono font-bold tracking-widest px-3 py-1 rounded-full uppercase border border-amber-400/30 inline-block">
              AKSES BERBASIS PERAN
            </span>
            <h2 className="font-serif font-black text-2xl leading-snug">
              Portal Kerja Pradina Pustaka
            </h2>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Setiap pengguna masuk sesuai peran masing-masing untuk menjaga keamanan data keuangan, privasi royalti penulis, serta operasional internal redaksi.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-emerald-800/80 text-xs">
            <div className="p-3 rounded-2xl bg-emerald-900/50 border border-emerald-800 space-y-0.5">
              <strong className="text-amber-300 block">Owner &amp; Keuangan</strong>
              <span className="text-[11px] text-emerald-100/75 block">
                Mengatur paket terbit, rekrutmen Admin Freelance &amp; tim, persetujuan kolaborasi, serta pencairan honorarium.
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-900/50 border border-emerald-800 space-y-0.5">
              <strong className="text-amber-300 block">Kurasi &amp; Editor</strong>
              <span className="text-[11px] text-emerald-100/75 block">
                Memperbarui progres naskah SIPTA dan berdiskusi langsung dengan penulis.
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-900/50 border border-emerald-800 space-y-0.5">
              <strong className="text-amber-300 block">Penulis</strong>
              <span className="text-[11px] text-emerald-100/75 block">
                Memantau royalti penjualan, status naskah pribadi, dan penugasan bab buku kolaborasi.
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-900/35 border border-emerald-800/70 space-y-0.5">
              <strong className="text-emerald-200 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-amber-400" />
                <span>Admin Freelance (Rekrutmen Tertutup)</span>
              </strong>
              <span className="text-[11px] text-emerald-100/70 block">
                Tidak dibuka untuk pendaftaran umum. Akun login hanya dibuat dan diberikan langsung oleh Owner.
              </span>
            </div>
          </div>
        </div>

        {/* Right Login / Author Registration Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-900/10 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex gap-1 p-1 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === 'login' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-emerald-950'
              }`}
            >
              Masuk Portal
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register_author')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === 'register_author' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-emerald-950'
              }`}
            >
              Daftar Akun Penulis
            </button>
          </div>

          {docPrefill && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-950 text-xs rounded-xl font-medium">
              Anda memilih untuk membuat surat resmi (<strong>{docPrefill.title || 'Dokumen Legalitas'}</strong>). Silakan masuk sesuai peran Anda atau daftar akun Penulis untuk melanjutkan.
            </div>
          )}

          {authError && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
              {authError}
            </div>
          )}

          {authMode === 'login' ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-lg text-emerald-950">
                  Masuk Sesuai Peran Anda
                </h3>
                <p className="text-xs text-slate-500">
                  Gunakan akun Google resmi untuk sinkronisasi peran tim &amp; Owner, atau masukkan akun tim yang terdaftar.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-emerald-950 border border-slate-300 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>{googleLoading ? 'Menghubungkan Akun Google...' : 'Masuk dengan Google (Akun Terhubung)'}</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink mx-3 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  atau masuk dengan akun tim
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Email / Username</label>
                <input
                  type="text"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="cth: nama@pradinapustaka.com"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Kata Sandi / Kode Akses</label>
                <input
                  type="password"
                  required
                  value={loginAccessCode}
                  onChange={(e) => setLoginAccessCode(e.target.value)}
                  placeholder="Masukkan kata sandi akses..."
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="h-4 w-4 text-amber-400" />
                <span>Masuk ke Dashboard Peran</span>
              </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleRegisterAuthorSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-lg text-emerald-950">
                  Registrasi Akun Penulis
                </h3>
                <p className="text-xs text-slate-500">
                  Pendaftaran publik khusus untuk penulis. Gunakan nama yang sama dengan nama penulis pada naskah atau proyek kolaborasi Anda.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Nama Lengkap &amp; Gelar</label>
                <input
                  type="text"
                  required
                  value={regAuthorName}
                  onChange={(e) => setRegAuthorName(e.target.value)}
                  placeholder="cth: Dr. Hendra Wijaya, M.T."
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Email Login</label>
                <input
                  type="email"
                  required
                  value={regAuthorEmail}
                  onChange={(e) => setRegAuthorEmail(e.target.value)}
                  placeholder="email@institusi.ac.id"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Buat Kata Sandi (Min. 4 Karakter)</label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={regAuthorCode}
                  onChange={(e) => setRegAuthorCode(e.target.value)}
                  placeholder="Buat kata sandi akun..."
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>Daftar &amp; Masuk sebagai Penulis</span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="role-portal-view">
      
      {/* Top Segment: Logged-in User & Role Header */}
      <div className="no-print bg-emerald-950 rounded-3xl p-6 text-white border border-emerald-900 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 text-center lg:text-left">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
            <span className="text-[10px] bg-amber-400/15 text-amber-300 font-mono font-bold tracking-widest px-3 py-0.5 rounded-full uppercase border border-amber-400/30 inline-block">
              {getRoleDisplayLabel(currentUser.role)}
            </span>
            <span className="text-[11px] font-mono text-emerald-200/80">{currentUser.username}</span>
          </div>
          <h2 className="font-serif font-black text-xl md:text-2xl">
            Selamat Datang, {currentUser.name}
          </h2>
          <p className="text-xs text-emerald-100/80 font-light">
            Hak akses disesuaikan secara ketat dengan peran akun Anda di sistem SIPTA Pradina Pustaka.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
          {/* Owner-only Workspace Tabs */}
          {currentUser.role === 'owner_admin' && (
            <div className="bg-emerald-900/70 p-1.5 rounded-2xl flex border border-emerald-800 gap-0.5 max-w-full overflow-x-auto">
              <button
                onClick={() => setOwnerViewTab('owner_admin')}
                className={`text-xs px-3 py-2 rounded-xl transition-all font-bold cursor-pointer shrink-0 ${
                  ownerViewTab === 'owner_admin'
                    ? 'bg-amber-400 text-emerald-950 shadow-sm'
                    : 'text-emerald-200 hover:text-white'
                }`}
              >
                Keuangan &amp; Rekrutmen
              </button>
              <button
                onClick={() => setOwnerViewTab('admin_freelance')}
                className={`text-xs px-3 py-2 rounded-xl transition-all font-bold cursor-pointer shrink-0 ${
                  ownerViewTab === 'admin_freelance'
                    ? 'bg-amber-400 text-emerald-950 shadow-sm'
                    : 'text-emerald-200 hover:text-white'
                }`}
              >
                Kelola Freelance
              </button>
              <button
                onClick={() => setOwnerViewTab('editor')}
                className={`text-xs px-3 py-2 rounded-xl transition-all font-bold cursor-pointer shrink-0 ${
                  ownerViewTab === 'editor'
                    ? 'bg-amber-400 text-emerald-950 shadow-sm'
                    : 'text-emerald-200 hover:text-white'
                }`}
              >
                Kurasi &amp; Editor
              </button>
              <button
                onClick={() => setOwnerViewTab('documents')}
                className={`text-xs px-3 py-2 rounded-xl transition-all font-bold cursor-pointer shrink-0 flex items-center gap-1 ${
                  ownerViewTab === 'documents'
                    ? 'bg-amber-400 text-emerald-950 shadow-sm'
                    : 'text-emerald-200 hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Persuratan Admin</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onLogoutUser}
            className="text-xs font-bold bg-emerald-900 hover:bg-red-900/80 text-white border border-emerald-700 hover:border-red-500/50 px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogOut className="h-3.5 w-3.5 text-amber-400" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {portalBanner && (
        <div
          className={`no-print p-4 rounded-2xl border flex items-center justify-between gap-4 text-xs font-medium ${
            portalBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{portalBanner.text}</span>
          <button
            type="button"
            onClick={() => setPortalBanner(null)}
            className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {currentUser.role === 'owner_admin' && ownerViewTab === 'documents' && (
        <DocumentGenerator
          books={books}
          collabProjects={collabProjects}
          hkiRegistrations={hkiRegistrations}
          packages={packages}
          roleAccess="owner_admin"
          loggedInUserName={currentUser.name}
          prefill={docPrefill}
          onClearPrefill={onClearDocPrefill}
        />
      )}

      {currentRole === 'admin_freelance' && (
        <div className="space-y-6">
          {currentUser.role === 'admin_freelance' && (
            <div className="no-print inline-flex items-center gap-1 bg-emerald-50/90 p-1 rounded-xl border border-emerald-200/70">
              <button
                type="button"
                onClick={() => setFreelanceSubTab('workflow')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  freelanceSubTab === 'workflow'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-emerald-950/75 hover:text-emerald-950'
                }`}
              >
                Alur Kerja Produksi
              </button>
              <button
                type="button"
                onClick={() => setFreelanceSubTab('documents')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  freelanceSubTab === 'documents'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-emerald-950/75 hover:text-emerald-950'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Persuratan Penerbitan</span>
              </button>
            </div>
          )}

          {currentUser.role === 'admin_freelance' && freelanceSubTab === 'documents' ? (
            <DocumentGenerator
              books={books}
              collabProjects={collabProjects}
              hkiRegistrations={hkiRegistrations}
              packages={packages}
              roleAccess="admin_freelance"
              loggedInUserName={currentUser.name}
              prefill={docPrefill}
              onClearPrefill={onClearDocPrefill}
            />
          ) : (
            <FreelanceAdminWorkflow
              books={books}
              packages={packages}
              assignments={freelanceAssignments}
              payouts={freelancePayouts}
              onUpdateBooks={onUpdateBooks}
              onUpdateAssignments={onUpdateFreelanceAssignments}
              onUpdatePayouts={onUpdateFreelancePayouts}
              onNavigateToTracker={onNavigateToTracker}
              onNavigateToCatalog={onNavigateToCatalog}
              viewerRole={currentUser.role === 'owner_admin' ? 'owner_admin' : 'admin_freelance'}
              loggedInFreelancerName={currentUser.role === 'admin_freelance' ? currentUser.name : undefined}
              recruitedProfiles={recruitedFreelancers}
            />
          )}
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* ROLE 1: OWNER / ADMIN & KEUANGAN */}
      {currentRole === 'owner_admin' && !(currentUser.role === 'owner_admin' && ownerViewTab === 'documents') && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Quick finances metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Total Penjualan Buku</span>
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </div>
              <strong className="text-xl font-serif font-black text-slate-800">
                Rp {totalInvoiced.toLocaleString('id-ID')}
              </strong>
              <div className="text-[9px] text-slate-400 font-mono">Total transaksi dari laman Katalog</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Pemasaran Cetak</span>
                <BookOpen className="h-4 w-4 text-orange-500" />
              </div>
              <strong className="text-xl font-serif font-black text-slate-800">
                Rp {printSalesSum.toLocaleString('id-ID')}
              </strong>
              <div className="text-[9px] text-slate-400 font-mono">Penjualan Buku fisik via POD</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Distribusi E-Book</span>
                <TrendingUp className="h-4 w-4 text-indigo-500" />
              </div>
              <strong className="text-xl font-serif font-black text-slate-800">
                Rp {ebookSalesSum.toLocaleString('id-ID')}
              </strong>
              <div className="text-[9px] text-slate-400 font-mono">Google Books + Gramedia Digital</div>
            </div>
          </div>

          {/* Sub-tab Switcher for Admin & Keuangan */}
          <div className="bg-emerald-50/80 p-1 rounded-2xl flex flex-wrap border border-emerald-200/70 max-w-3xl shadow-2xs gap-1">
            <button
              onClick={() => setAdminActiveSubTab('packages')}
              className={`flex-1 text-center py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                adminActiveSubTab === 'packages'
                  ? 'bg-white text-emerald-900 shadow-xs border border-emerald-200/50 font-extrabold'
                  : 'text-slate-500 hover:text-emerald-900'
              }`}
            >
              Tarif &amp; Layanan
            </button>
            <button
              onClick={() => setAdminActiveSubTab('collaborations')}
              className={`flex-1 text-center py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                adminActiveSubTab === 'collaborations'
                  ? 'bg-white text-emerald-900 shadow-xs border border-emerald-200/50 font-extrabold'
                  : 'text-slate-500 hover:text-emerald-900'
              }`}
            >
              Buku Kolaborasi ({collabProjects.length})
            </button>
            <button
              onClick={() => setAdminActiveSubTab('users')}
              className={`flex-1 text-center py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                adminActiveSubTab === 'users'
                  ? 'bg-white text-emerald-900 shadow-xs border border-emerald-200/50 font-extrabold'
                  : 'text-slate-500 hover:text-emerald-900'
              }`}
            >
              Rekrutmen &amp; Akun Tim ({portalUsers.length})
            </button>
            <button
              onClick={() => setAdminActiveSubTab('production')}
              className={`flex-1 text-center py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                adminActiveSubTab === 'production'
                  ? 'bg-white text-emerald-900 shadow-xs border border-emerald-200/50 font-extrabold'
                  : 'text-slate-500 hover:text-emerald-900'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>Produksi &amp; Backup</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {adminActiveSubTab === 'packages' ? (
              /* Left Col: Setup Default Packages (Bronze, Silver, Gold, etc) */
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-emerald-950 text-sm">Pengaturan Harga Layanan & Fitur Paket</h3>
                    <p className="text-[11px] text-slate-500 font-light">Ubah tarif dan cakupan penerbitan draf yang terintegrasi real-time di halaman depan.</p>
                  </div>
                  <Settings className="h-4 w-4 text-emerald-700" />
                </div>

                {/* Package cards editor list */}
                <div className="space-y-3.5">
                  {packages.map(p => (
                    <div 
                      key={p.id} 
                      className={`p-3.5 rounded-2xl border transition-all ${
                        selectedPkgId === p.id ? 'border-emerald-600 bg-emerald-50/40' : 'border-slate-100 bg-slate-50/40 hover:bg-slate-50'
                      } flex items-center justify-between gap-4`}
                    >
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[9px] font-bold bg-emerald-100 text-emerald-900 px-1.5 py-0.2 rounded">
                            {p.id}
                          </span>
                          <strong className="text-xs font-serif font-bold text-slate-800">{p.packageName}</strong>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal font-light">
                          Harga: <strong className="text-slate-700 font-mono">Rp {p.price.toLocaleString('id-ID')}</strong> • Layanan: <strong className="text-slate-700 font-mono">{p.targetDays} Hari Selesai</strong>
                        </p>
                      </div>

                      <button
                        onClick={() => handleEditPackage(p)}
                        className="text-[10px] font-bold text-emerald-800 hover:text-white hover:bg-emerald-800 border border-emerald-600/30 px-3 py-1.5 rounded-xl cursor-pointer transition-all"
                      >
                        Ubah Detail
                      </button>
                    </div>
                  ))}
                </div>

                {/* Edit Panel (if active) */}
                <AnimatePresence>
                  {selectedPkgId && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-5 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-4 pt-4 overflow-hidden"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-xs font-serif text-emerald-950">Menyunting: {selectedPkgId}</strong>
                        <span className="text-[10px] font-mono text-emerald-700">cPanel Linked</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase font-mono mb-1">Nama Tarif Paket</label>
                          <input 
                            type="text" 
                            value={pkgEditName} 
                            onChange={(e) => setPkgEditName(e.target.value)}
                            className="w-full text-xs px-3 py-1.5 bg-white border rounded-xl outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase font-mono mb-1">Harga (IDR)</label>
                          <input 
                            type="number" 
                            value={pkgEditPrice} 
                            onChange={(e) => setPkgEditPrice(Number(e.target.value))}
                            className="w-full text-xs px-3 py-1.5 bg-white border rounded-xl outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase font-mono mb-1">Durasi Pengerjaan (Hari)</label>
                          <input 
                            type="number" 
                            value={pkgEditDays} 
                            onChange={(e) => setPkgEditDays(Number(e.target.value))}
                            className="w-full text-xs px-3 py-1.5 bg-white border rounded-xl outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase font-mono mb-1">Fitur (Pisahkan per baris baru)</label>
                          <textarea 
                            rows={3}
                            value={pkgEditFeatures} 
                            onChange={(e) => setPkgEditFeatures(e.target.value)}
                            className="w-full text-xs px-3 py-1.5 bg-white border rounded-xl outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button 
                          onClick={() => setSelectedPkgId(null)}
                          className="text-[10px] font-bold text-slate-500 hover:text-slate-700 px-3 py-2 rounded-xl cursor-pointer"
                        >
                          Batalkan
                        </button>
                        <button 
                          onClick={handleSavePackage}
                          className="text-[10px] font-bold bg-emerald-900 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
                        >
                          Simpan Perubahan Tarif
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Advanced Margin configuration variables */}
                <div className="pt-4 border-t border-slate-50 space-y-4">
                  <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
                    Sistem Dasar Pembagian Profit & Royalti
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-500">
                        Royalty Split Ke Penulis (%)
                      </label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="number"
                          value={royaltyPercentage}
                          onChange={(e) => onUpdateRoyaltyPercentage(Math.min(100, Math.max(0, Number(e.target.value))))}
                          className="w-full text-xs font-mono font-bold px-3 py-1.5 border rounded-xl"
                        />
                        <span className="text-xs text-slate-400 font-mono">%</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-500">
                        Biaya Dasar POD Fisik (Rp)
                      </label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="number"
                          value={printBaseCost}
                          onChange={(e) => onUpdatePrintBaseCost(Number(e.target.value))}
                          className="w-full text-xs font-mono font-bold px-3 py-1.5 border rounded-xl"
                        />
                        <span className="text-xs text-slate-400 font-mono">Rp</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Multi-channel Bookstore Sales Breakdown */}
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-serif font-black text-slate-800 uppercase tracking-wide">
                      Kanal Sirkulasi & Royalti Multi-Saluran (Playbook & Ritel)
                    </h4>
                    <p className="text-[10px] text-slate-500 font-light leading-normal">
                      Akumulasi grafik sirkulasi bruto & porsi {royaltyPercentage}% royalti bersih penulis menurut kanal penjualan terdaftar.
                    </p>
                  </div>

                  {(() => {
                    // Calculate totals per channel/source
                    const channels = [
                      { id: 'pradina', name: 'Pradina Store (Penerbit)', iconClassName: 'text-orange-500' },
                      { id: 'playbook', name: 'Google Play Books (Playbook)', iconClassName: 'text-blue-500' },
                      { id: 'tokopedia', name: 'Tokopedia Pradina Official', iconClassName: 'text-emerald-500' },
                      { id: 'shopee', name: 'Shopee Pradina Official', iconClassName: 'text-orange-600' },
                      { id: 'gramedia', name: 'Gramedia & Toko Retail', iconClassName: 'text-indigo-500' },
                      { id: 'lainnya', name: 'Konsinyasi & Toko Lain', iconClassName: 'text-purple-500' }
                    ];

                    const channelStats = channels.map(ch => {
                      const matchedTx = transactions.filter(t => (t.source === ch.id) || (!t.source && ch.id === 'pradina'));
                      const totalSales = matchedTx.reduce((sum, t) => sum + t.amount, 0);
                      const itemsCount = matchedTx.length;
                      const authorRoyalty = Math.round(totalSales * (royaltyPercentage / 100));

                      return {
                        ...ch,
                        totalSales,
                        itemsCount,
                        authorRoyalty
                      };
                    });

                    const totalAllSourceSales = channelStats.reduce((sum, c) => sum + c.totalSales, 0);

                    return (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {channelStats.map(stat => {
                            const percentOfTotal = totalAllSourceSales > 0 
                              ? Math.round((stat.totalSales / totalAllSourceSales) * 100) 
                              : 0;

                            return (
                              <div key={stat.id} className="p-3 bg-slate-50 border border-slate-100/70 rounded-2xl space-y-1.5 hover:border-slate-300 transition-all text-left">
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] font-bold text-slate-700 truncate max-w-[150px]">{stat.name}</span>
                                  <span className="text-[8.5px] font-mono bg-white border px-1.5 py-0.2 rounded text-slate-500 font-semibold text-right">
                                    {stat.itemsCount} Transaksi
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-[10px] pt-1 border-t border-dashed border-slate-100 text-left">
                                  <div>
                                    <span className="text-slate-400 block text-[8px] uppercase font-mono">Bruto</span>
                                    <strong className="text-slate-800">Rp {stat.totalSales.toLocaleString('id-ID')}</strong>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-slate-400 block text-[8px] uppercase font-mono">Royalti ({royaltyPercentage}%)</span>
                                    <strong className="text-emerald-700">Rp {stat.authorRoyalty.toLocaleString('id-ID')}</strong>
                                  </div>
                                </div>
                                {/* Minimalist bar */}
                                <div className="h-1 bg-slate-200 rounded-full overflow-hidden mt-1">
                                  <div 
                                    className="h-full bg-emerald-600 transition-all duration-300" 
                                    style={{ width: `${percentOfTotal}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Totals Badge */}
                        <div className="p-3 bg-emerald-950 text-white rounded-2xl flex items-center justify-between text-left border border-emerald-900">
                          <div>
                            <span className="text-[9px] text-emerald-200/80 block uppercase font-mono tracking-wider">TOTAL KOLEKTIF SEMUA KANAL</span>
                            <strong className="text-sm font-serif font-black text-amber-400">Rp {totalAllSourceSales.toLocaleString('id-ID')}</strong>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] text-emerald-200/80 block uppercase font-mono tracking-wider text-right">HAK ROYALTI PENULIS ({royaltyPercentage}%)</span>
                            <strong className="text-sm font-serif font-black text-emerald-300">
                              Rp {Math.round(totalAllSourceSales * (royaltyPercentage / 100)).toLocaleString('id-ID')}
                            </strong>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Manual Recording Form for External Sales */}
                <div className="pt-6 border-t border-slate-100 space-y-4 text-left">
                  <div className="space-y-1">
                    <h4 className="text-xs font-serif font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                      <Plus className="h-4 w-4 text-emerald-700" /> Catat Penjualan Toko Buku Eksternal / Playbook (Simulatif)
                    </h4>
                    <p className="text-[10px] text-slate-500 font-light leading-normal">
                      Gunakan formulir simulasi ini untuk menambahkan data penjualan aktual atau eksternal (misal laporan dari Playbook atau Gramedia).
                    </p>
                  </div>

                  {extSuccessMsg && (
                    <div className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded-xl font-medium leading-relaxed">
                      ✅ {extSuccessMsg}
                    </div>
                  )}

                  <form onSubmit={handleAddManualTransaction} className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-emerald-50/40 p-4 rounded-3xl border border-emerald-200/60 text-left">
                    <div>
                      <label className="block text-[8.5px] uppercase font-bold text-slate-400 font-mono mb-1">Pilih Judul Buku</label>
                      <select
                        value={extBookId}
                        onChange={(e) => setExtBookId(e.target.value)}
                        required
                        className="w-full text-xs px-2.5 py-1.5 bg-white border rounded-xl outline-none"
                      >
                        <option value="">-- Judul Naskah Terbit --</option>
                        {books.map(b => (
                          <option key={b.id} value={b.id}>{b.title} ({b.author})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[8.5px] uppercase font-bold text-slate-400 font-mono mb-1">Multi-Channel Platform</label>
                      <select
                        value={extSource}
                        onChange={(e) => setExtSource(e.target.value as any)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border rounded-xl outline-none"
                      >
                        <option value="playbook">Google Play Books (Playbook)</option>
                        <option value="tokopedia">Pusat Belanja Tokopedia</option>
                        <option value="shopee">Pusat Belanja Shopee</option>
                        <option value="gramedia">Toko Buku Gramedia / Retail</option>
                        <option value="lainnya">Toko Buku Mitra Lainnya</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[8.5px] uppercase font-bold text-slate-400 font-mono mb-1">Nama Pembeli / Keterangan</label>
                      <input 
                        type="text"
                        value={extBuyerName}
                        onChange={(e) => setExtBuyerName(e.target.value)}
                        placeholder="Misal: Pembeli Google Play / Ritel"
                        required
                        className="w-full text-xs px-2.5 py-1.5 bg-white border rounded-xl outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[8.5px] uppercase font-bold text-slate-400 font-mono mb-1">Jenis Transaksi</label>
                      <select
                        value={extType}
                        onChange={(e) => {
                          setExtType(e.target.value as any);
                          setExtAmount(e.target.value === 'cetak' ? 75000 : 35000);
                        }}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border rounded-xl outline-none"
                      >
                        <option value="ebook">E-Book Digital (PDF)</option>
                        <option value="cetak">Buku Cetak Fisik (POD)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[8.5px] uppercase font-bold text-slate-400 font-mono mb-1">Bruto Penjualan (IDR)</label>
                      <input 
                        type="number"
                        value={extAmount}
                        onChange={(e) => setExtAmount(Math.max(0, Number(e.target.value)))}
                        required
                        className="w-full text-xs px-2.5 py-1.5 bg-white border rounded-xl outline-none font-mono"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full text-[10px] font-bold bg-emerald-900 hover:bg-emerald-800 text-white py-2 rounded-xl transition-all cursor-pointer shadow-sm active:scale-98"
                      >
                        Simpan Penjualan Eksternal
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : adminActiveSubTab === 'users' ? (
              /* Center: Owner Recruitment & Team Account Management */
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 space-y-6 text-left">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-emerald-950 text-sm">
                      Rekrutmen Admin Freelance &amp; Manajemen Akun
                    </h3>
                    <p className="text-[11px] text-slate-500 font-light">
                      Tambahkan akun Admin Freelance hasil rekrutmen Anda, Editor, atau Penulis dan atur kata sandi aksesnya.
                    </p>
                  </div>
                  <UserPlus className="h-4 w-4 text-emerald-700" />
                </div>

                <form onSubmit={handleRecruitUser} className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200/60 space-y-3">
                  <strong className="text-xs font-serif font-bold text-emerald-950 flex items-center gap-1.5 border-b border-emerald-200/60 pb-2">
                    <Plus className="h-4 w-4 text-emerald-700" /> Tambah / Rekrut Akun Pengguna Baru
                  </strong>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Peran Akun *</label>
                      <select
                        value={recruitRole}
                        onChange={(e) => setRecruitRole(e.target.value as UserRole)}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600"
                      >
                        <option value="admin_freelance">Admin Freelance (Rekrutmen Internal)</option>
                        <option value="editor">Kurasi &amp; Editor</option>
                        <option value="author">Penulis Mitra</option>
                        <option value="owner_admin">Owner / Admin Keuangan</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Nama Lengkap *</label>
                      <input
                        type="text"
                        required
                        value={recruitName}
                        onChange={(e) => setRecruitName(e.target.value)}
                        placeholder="cth: Nadia Putri, M.Pd."
                        className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Email / Username Login *</label>
                      <input
                        type="text"
                        required
                        value={recruitUsername}
                        onChange={(e) => setRecruitUsername(e.target.value)}
                        placeholder="cth: nadia@pradinapustaka.com"
                        className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Kode Akses / Sandi *</label>
                      <input
                        type="text"
                        required
                        minLength={4}
                        value={recruitCode}
                        onChange={(e) => setRecruitCode(e.target.value)}
                        placeholder="Minimal 4 karakter"
                        className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Bidang Tugas / Spesialisasi</label>
                      <input
                        type="text"
                        value={recruitSpecialty}
                        onChange={(e) => setRecruitSpecialty(e.target.value)}
                        placeholder="cth: Layout, ISBN & Produksi Cetak"
                        className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Rekening Bank (Jika Admin Freelance)</label>
                      <input
                        type="text"
                        value={recruitBank}
                        onChange={(e) => setRecruitBank(e.target.value)}
                        placeholder="cth: BRI · 0123-4567-89 a.n. Nadia"
                        className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    Simpan &amp; Aktifkan Akun Rekrutmen
                  </button>
                </form>

                <div className="space-y-3">
                  <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono">
                    Daftar Akun Aktif &amp; Rekrutmen ({portalUsers.length})
                  </h4>
                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                    {portalUsers.map(u => (
                      <div
                        key={u.id}
                        className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          u.active ? 'bg-slate-50/60 border-slate-200/80' : 'bg-red-50/40 border-red-200/60 opacity-75'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                              {getRoleDisplayLabel(u.role)}
                            </span>
                            <strong className="text-xs font-serif text-emerald-950">{u.name}</strong>
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            Login: <strong className="text-slate-700">{u.username}</strong> · Sandi: <span className="text-slate-700">{u.accessCode}</span>
                          </div>
                          {u.bankInfo && (
                            <div className="text-[10px] text-slate-500 font-mono">Rekening: {u.bankInfo}</div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleUserActive(u.id)}
                            disabled={u.id === currentUser.id}
                            className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 ${
                              u.active
                                ? 'bg-white text-emerald-800 border-emerald-200 hover:bg-amber-50'
                                : 'bg-emerald-900 text-white border-emerald-900'
                            }`}
                          >
                            {u.active ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                            <span>{u.active ? 'Aktif' : 'Nonaktif'}</span>
                          </button>
                          {u.id !== currentUser.id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 cursor-pointer"
                              title="Hapus akun"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : adminActiveSubTab === 'production' ? (
              /* Center: Full JSON Backup/Restore & Publication SOP */
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 space-y-6 text-left">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-emerald-950 text-sm">
                      Pusat Backup Data &amp; Publikasi Katalog
                    </h3>
                    <p className="text-[11px] text-slate-500 font-light">
                      Kelola pencadangan data operasional, pemulihan arsip JSON, struktur link buku ISBN (<code className="font-mono bg-slate-100 px-1 rounded">/product/&lt;slug&gt;</code>), serta tata kelola berkas Google Drive.
                    </p>
                  </div>
                  <Server className="h-4 w-4 text-emerald-700" />
                </div>

                {/* Backup & Restore Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-slate-200 space-y-3 bg-slate-50/50">
                    <div className="space-y-1">
                      <strong className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <Download className="h-4 w-4 text-emerald-700" />
                        <span>Cadangkan Seluruh Data (.json)</span>
                      </strong>
                      <p className="text-[11px] text-slate-500 font-light leading-relaxed">
                        Unduh arsip lengkap katalog buku, progres SIPTA, HKI, antologi, transaksi, dan akun tim ke komputer atau Google Drive Anda.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        downloadBackupSnapshot({
                          app: 'Pradina Pustaka',
                          version: '1.5.0',
                          exportedAt: new Date().toISOString(),
                          data: {
                            bookProjects: books,
                            collabProjects,
                            publishPackages: packages,
                            transactions,
                            hkiRegistrations,
                            freelanceAssignments,
                            freelancePayouts,
                            portalUsers,
                            royaltyPercentage,
                            printBaseCost
                          }
                        });
                        showPortalBanner('Arsip backup Pradina Pustaka (.json) berhasil diunduh.');
                      }}
                      className="w-full py-2 px-3 bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5 text-amber-300" />
                      <span>Unduh Backup Sekarang</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl border border-slate-200 space-y-3 bg-slate-50/50">
                    <div className="space-y-1">
                      <strong className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <Upload className="h-4 w-4 text-amber-600" />
                        <span>Pulihkan Data dari File (.json)</span>
                      </strong>
                      <p className="text-[11px] text-slate-500 font-light leading-relaxed">
                        Muat ulang data dari file backup resmi Pradina Pustaka untuk memindahkan data antar perangkat atau saat migrasi domain.
                      </p>
                    </div>
                    <label className="w-full py-2 px-3 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5">
                      <Upload className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Pilih File Backup (.json)</span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            const parsed = parseBackupSnapshot(String(reader.result || ''));
                            if (!parsed) {
                              showPortalBanner('Format file backup tidak valid atau bukan arsip Pradina Pustaka.', 'error');
                              return;
                            }
                            setPendingRestoreSnapshot(parsed);
                          };
                          reader.readAsText(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                {pendingRestoreSnapshot && (
                  <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 space-y-3">
                    <div className="text-xs text-amber-950 space-y-1">
                      <strong className="block">Konfirmasi Pemulihan Data Backup</strong>
                      <p className="text-[11px] text-amber-900/80">
                        File bertanggal {pendingRestoreSnapshot.exportedAt.slice(0, 10)} memuat{' '}
                        <strong>{pendingRestoreSnapshot.data.bookProjects.length} buku</strong>,{' '}
                        <strong>{pendingRestoreSnapshot.data.hkiRegistrations?.length || 0} pengajuan HKI</strong>, dan{' '}
                        <strong>{pendingRestoreSnapshot.data.portalUsers.length} akun</strong>. Lanjutkan menimpa data saat ini?
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreBackup?.(pendingRestoreSnapshot);
                          setPendingRestoreSnapshot(null);
                          showPortalBanner('Seluruh data berhasil dipulihkan dari arsip backup.');
                        }}
                        className="px-4 py-1.5 bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Ya, Terapkan Backup
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingRestoreSnapshot(null)}
                        className="px-4 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                {/* Checklist URL ISBN, Publikasi Web & Google Drive */}
                <div className="border-t border-slate-100 pt-5 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950 font-mono">
                    Daftar Periksa Publikasi, Link ISBN &amp; Google Drive
                  </h4>
                  <ol className="space-y-2 text-xs text-slate-600 list-decimal pl-5 leading-relaxed">
                    <li>
                      <strong>Format URL Katalog ISBN</strong>: Setiap buku terbit otomatis menggunakan tautan <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">/product/&lt;slug-judul-buku&gt;</code> sesuai standar pengajuan ISBN Perpusnas RI (dengan dukungan tautan alternatif <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">/buku/:id</code>).
                    </li>
                    <li>
                      <strong>Build Web Statis Frontend</strong>: Jalankan <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">npm run build:static</code> jika ingin mengekspor folder <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">dist/</code> ke Cloudflare Pages atau subdomain cPanel.
                    </li>
                    <li>
                      <strong>Penyimpanan Berkas Google Drive</strong>: Simpan naskah .docx/.pdf, kover 300 DPI, berkas HKI, dan bukti cetak pada folder Google Drive per ID Proyek (<code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">Pradina-Drive/PP-2026-xxx</code>) agar aset naskah tetap tertata rapi.
                    </li>
                  </ol>
                </div>
              </div>
            ) : (
              /* Center: Collaborations settings & chapter lists */
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 space-y-6 text-left">
                {selectedCollabProjectIdForMgmt === null ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-serif font-bold text-emerald-950 text-sm">Manajer Penerbitan Buku Kolaborasi</h3>
                        <p className="text-[11px] text-slate-500 font-light">
                          Kelola draf antologi nasional, edit struktur bab, dan tentukan kontributor penulis terpilih.
                        </p>
                      </div>
                      <Users className="h-4 w-4 text-emerald-700" />
                    </div>

                    {/* Form to CREATE New Collab Project */}
                    <form onSubmit={handleAdminCreateCollabProject} className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200/60 space-y-3">
                      <strong className="text-xs font-serif font-bold text-emerald-950 flex items-center gap-1.5 border-b border-emerald-200/60 pb-2">
                        <Plus className="h-4 w-4 text-emerald-700" /> Daftarkan Judul Buku Kolaborasi Baru
                      </strong>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 block">Judul Antologi / Sastra / Book Chapter</label>
                        <input
                          type="text"
                          required
                          value={collabTitle}
                          onChange={(e) => setCollabTitle(e.target.value)}
                          placeholder="Contoh: Penerapan Kebijakan Hijau di Instansi Pemerintahan"
                          className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-emerald-600"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">Kategori / Kelompok Ilmu</label>
                          <input
                            type="text"
                            required
                            value={collabGenre}
                            onChange={(e) => setCollabGenre(e.target.value)}
                            placeholder="Contoh: Sosial, Farmasi, Esai..."
                            className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">Editor Utama / Dewan Redaksi</label>
                          <input
                            type="text"
                            required
                            value={collabEditor}
                            onChange={(e) => setCollabEditor(e.target.value)}
                            placeholder="Contoh: Dr. Farida Malik"
                            className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 block">Sinopsis Ringkas Antologi</label>
                        <textarea
                          rows={2}
                          required
                          value={collabSynopsis}
                          onChange={(e) => setCollabSynopsis(e.target.value)}
                          placeholder="Tuliskan sasaran kontributor, latar belakang umum, dan keluaran yang diharapkan..."
                          className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">Iuran / Slot Penulis (Rp)</label>
                          <input
                            type="number"
                            required
                            value={collabFee || ''}
                            onChange={(e) => setCollabFee(Number(e.target.value))}
                            placeholder="150000"
                            className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white text-left"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">Maksimal Penulis</label>
                          <input
                            type="number"
                            required
                            value={collabSlotsTotal || ''}
                            onChange={(e) => setCollabSlotsTotal(Number(e.target.value))}
                            placeholder="20"
                            className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">Target Terbit</label>
                          <input
                            type="date"
                            required
                            value={collabTargetDate}
                            onChange={(e) => setCollabTargetDate(e.target.value)}
                            className="w-full px-2 py-1 border rounded-xl text-xs bg-white text-left focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 block">Rancangan Bab Buku (Opsional, pisahkan dengan baris baru)</label>
                        <textarea
                          rows={3}
                          value={collabChaptersText}
                          onChange={(e) => setCollabChaptersText(e.target.value)}
                          placeholder="Contoh:&#10;Bab 1: Pengantar Kebijakan Transisi Energi&#10;Bab 2: Tantangan Geopolitik Regional&#10;Bab 3: Roadmap Implementasi Industri Nasional"
                          className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none font-mono resize-none focus:ring-1 focus:ring-emerald-600"
                        />
                        <p className="text-[9px] text-slate-400 font-light select-none">
                          *Judul Bab di atas akan otomatis didaftarkan sehingga kontributor bisa langsung memilih bab saat pendaftaran.
                        </p>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold py-2 rounded-xl text-xs transition-all cursor-pointer shadow-sm active:scale-[0.98]"
                      >
                        Daftarkan Proyek Kolaborasi Baru
                      </button>
                    </form>
                    {/* Show books */}
                    <div className="space-y-6 pt-2">
                      <div className="space-y-3">
                        <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono">
                          Daftar Proyek Buku Kolaborasi Tersedia ({collabProjects.filter(p => p.status !== 'review').length})
                        </h4>

                        {collabProjects.filter(p => p.status !== 'review').map(proj => (
                          <div 
                            key={proj.id} 
                            className="p-3.5 border border-slate-100 rounded-2xl bg-slate-50/40 hover:bg-slate-50/80 transition-all flex items-center justify-between gap-4"
                          >
                            <div className="text-left space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[9px] font-bold bg-emerald-100 text-emerald-900 px-1.5 py-0.2 rounded">
                                  {proj.id}
                                </span>
                                <strong className="text-xs font-serif font-extrabold text-emerald-950 line-clamp-1">{proj.title}</strong>
                              </div>
                              <p className="text-[10px] text-slate-500 leading-normal font-light">
                                Editor: <strong className="text-slate-700">{proj.editorName}</strong> • Penulis Terdaftar: <strong className="text-slate-700">{proj.registeredAuthors?.length || 0} Orang</strong> • Jumlah Bab: <strong className="text-slate-700 font-mono">{(proj.chapters || []).length} Bab</strong>
                              </p>
                            </div>
                            
                            <button
                              onClick={() => {
                                setSelectedCollabProjectIdForMgmt(proj.id);
                                setNewChapterTitle('');
                                setNewChapterAuthor('');
                              }}
                              className="text-[10px] shrink-0 font-bold bg-white text-emerald-800 hover:text-white hover:bg-emerald-800 border border-emerald-600/30 px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-0.5"
                            >
                              <span>Urus Bab & Penulis</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Approval Section */}
                      <div className="space-y-3 pt-4 border-t border-dashed border-slate-200">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[10px] uppercase font-extrabold text-amber-600 tracking-wider font-mono flex items-center gap-1">
                            <span className="inline-block w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                            Tinjau Usulan Kolaborasi Mandiri Penulis ({collabProjects.filter(p => p.status === 'review').length})
                          </h4>
                        </div>

                        {collabProjects.filter(p => p.status === 'review').length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic py-3 bg-slate-50 rounded-2xl border border-dashed border-slate-100 text-center">
                            Belum ada usulan proyek kolaborasi baru dari penulis ilmiah saat ini.
                          </div>
                        ) : (
                          <div className="space-y-3.5">
                            {collabProjects.filter(p => p.status === 'review').map(proj => (
                              <div key={proj.id} className="p-4 border border-dashed border-amber-200 rounded-2xl bg-amber-50/5 hover:bg-amber-50/10 transition-all text-left space-y-3">
                                <div>
                                  <div className="flex items-center gap-1.5 justify-between">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-mono text-[9px] font-bold bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded">
                                        USULAN: {proj.id}
                                      </span>
                                      <strong className="text-xs font-serif font-black text-[#0f172a] line-clamp-1">{proj.title}</strong>
                                    </div>
                                    <span className="text-[10px] text-slate-400 shrink-0 font-mono">{proj.targetPublishDate}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 font-light mt-1.5 line-clamp-2">
                                    {proj.synopsis}
                                  </p>
                                </div>

                                <div className="text-[10.5px] bg-white p-2.5 rounded-xl border border-slate-200 space-y-1">
                                  <div>
                                    <span className="text-slate-400">Pengusul / Editor:</span> <strong className="text-slate-700">{proj.editorName}</strong>
                                  </div>
                                  <div>
                                    <span className="text-slate-400">Pagu Patungan per Slot:</span> <strong className="text-slate-700 font-mono">Rp {proj.feePerSlot.toLocaleString('id-ID')} / Penulis</strong>
                                  </div>
                                  <div>
                                    <span className="text-slate-400">Calon Penulis Terdaftar ({proj.registeredAuthors?.length || 0} orang):</span>{" "}
                                    <strong className="text-orange-700 font-serif">
                                      {proj.registeredAuthors && proj.registeredAuthors.length > 0 
                                        ? proj.registeredAuthors.join(', ') 
                                        : 'Belum ada'}
                                    </strong>
                                  </div>
                                </div>

                                {/* Chapters outline list */}
                                {proj.chapters && proj.chapters.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Rancangan Bab Usulan:</span>
                                    <div className="grid grid-cols-1 gap-1 max-h-24 overflow-y-auto pr-1">
                                      {proj.chapters.map((ch, cidx) => (
                                        <div key={cidx} className="text-[10px] p-1 bg-slate-50 rounded border border-slate-150 flex justify-between font-mono">
                                          <span className="text-slate-600 truncate">{ch.title}</span>
                                          {ch.assignedAuthor && (
                                            <span className="text-teal-700 font-bold text-[9px] shrink-0">✓ {ch.assignedAuthor}</span>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="flex flex-wrap gap-2.5 pt-1.5 border-t border-slate-200/50">
                                  <button
                                    onClick={() => handleAdminApproveProposal(proj.id)}
                                    className="flex-1 text-[10px] font-bold bg-[#0d9488] text-white py-1.5 rounded-xl hover:bg-teal-700 cursor-pointer text-center text-xs transition-all active:scale-98 shadow-sm flex items-center justify-center gap-1"
                                  >
                                    <span>Setujui &amp; Publikasikan</span>
                                  </button>
                                  {pendingRejectId === proj.id ? (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleAdminRejectProposal(proj.id)}
                                        className="text-[10px] font-bold bg-red-600 text-white px-2.5 py-1.5 rounded-xl cursor-pointer"
                                      >
                                        Ya, Hapus
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setPendingRejectId(null)}
                                        className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-xl cursor-pointer"
                                      >
                                        Batal
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setPendingRejectId(proj.id)}
                                      className="text-[10.5px] font-bold text-red-500 hover:text-red-700 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl cursor-pointer transition-colors active:scale-98"
                                    >
                                      Tolak Usulan
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (() => {
                  const proj = collabProjects.find(p => p.id === selectedCollabProjectIdForMgmt);
                  if (!proj) return <div className="text-xs p-4 text-center">Naskah tidak ditemukan.</div>;

                  const registeredAuthors = proj.registeredAuthors || [];

                  return (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <button
                          type="button"
                          onClick={() => setSelectedCollabProjectIdForMgmt(null)}
                          className="text-[10px] font-bold text-slate-400 hover:text-slate-700 flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          &larr; Kembali ke Daftar Judul Buku
                        </button>
                        <span className="font-mono text-[9px] font-bold bg-orange-200 text-orange-900 px-2 py-0.5 rounded-full">
                          {proj.id}
                        </span>
                      </div>

                      {/* Selected Project Info */}
                      <div className="space-y-1 text-left bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[10px] font-bold text-orange-600 font-mono uppercase tracking-widest">KONSOL PENGATURAN SILABUS</span>
                        <h4 className="font-serif font-bold text-slate-800 text-sm">{proj.title}</h4>
                        <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1 pt-1.5">
                          <span>Editor Utama: <strong className="text-slate-700">{proj.editorName}</strong></span>
                          <span>•</span>
                          <span>Penulis Masuk: <strong className="text-orange-600 font-semibold">{registeredAuthors.length > 0 ? registeredAuthors.join(', ') : 'Belum ada'}</strong></span>
                        </div>
                      </div>

                      {/* Form to CREATE New Chapter (Bab) */}
                      <form onSubmit={handleAdminAddChapter} className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10 space-y-3.5 text-left">
                        <strong className="text-xs font-serif font-black text-slate-800 block">
                          + Daftarkan Rincian Bab Utama
                        </strong>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">Judul Bab Baru</label>
                          <input
                            type="text"
                            required
                            placeholder="Contoh: Bab 4: Analisis Dampak Regulasi AI pada Mahasiswa Sosiologi"
                            value={newChapterTitle}
                            onChange={(e) => setNewChapterTitle(e.target.value)}
                            className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-orange-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-500 block">
                            Pilih Penulis Bab (Dari Kontributor yang Terdaftar)
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              value={newChapterAuthor}
                              onChange={(e) => setNewChapterAuthor(e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 bg-white border rounded-xl outline-none"
                            >
                              <option value="">-- Pilih Penulis Terdaftar --</option>
                              {registeredAuthors.map(author => (
                                <option key={author} value={author}>{author}</option>
                              ))}
                              <option value="CUSTOM_NAME">-- Tulis Nama Manual (Kustom) --</option>
                            </select>

                            {/* Free text input if CUSTOM_NAME is toggled or registeredAuthors is empty */}
                            {(newChapterAuthor === 'CUSTOM_NAME' || registeredAuthors.length === 0) && (
                              <input
                                type="text"
                                required
                                placeholder="Ketik nama penulis baru secara manual..."
                                value={newChapterAuthor === 'CUSTOM_NAME' ? '' : newChapterAuthor}
                                onChange={(e) => setNewChapterAuthor(e.target.value)}
                                className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white outline-none focus:ring-1 focus:ring-orange-500"
                              />
                            )}
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl text-xs transition-all cursor-pointer shadow-xs"
                        >
                          Simpan & Terbitkan Struktur Bab baru
                        </button>
                      </form>

                      {/* Display structured chapters list */}
                      <div className="space-y-3.5 text-left">
                        <h5 className="text-[10px] uppercase font-extrabold text-slate-450 tracking-wider font-mono">
                          STRUKTUR BAB AKADEMIS BUKU BISNIS ({proj.id})
                        </h5>

                        {(proj.chapters || []).length > 0 ? (
                          <div className="space-y-3.5">
                            {(proj.chapters || []).map((ch, index) => (
                              <div key={ch.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 space-y-3 relative">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-mono text-[9px] bg-indigo-100 text-indigo-750 font-extrabold px-1.5 py-0.2 rounded">
                                        BAB {index + 1}
                                      </span>
                                      <strong className="text-xs font-serif font-extrabold text-slate-850">{ch.title}</strong>
                                    </div>
                                    <p className="text-[10.5px] text-slate-550 font-medium">
                                      Penulis Bab: <span className="text-orange-600 font-extrabold bg-orange-50 px-1.5 py-0.5 rounded">{ch.assignedAuthor || 'Belum Ditentukan'}</span>
                                    </p>
                                  </div>

                                  <button
                                    onClick={() => handleAdminDeleteChapter(proj.id, ch.id)}
                                    className="p-1 rounded text-red-400 hover:text-red-650 hover:bg-stone-50 cursor-pointer transition-all"
                                    title="Hapus bab"
                                  >
                                    <Trash2 className="h-4.5 w-4.5" />
                                  </button>
                                </div>

                                {/* Display sub chapters under this chapter */}
                                <div className="pl-4 border-l border-slate-200 space-y-2">
                                  {(ch.subChapters || []).length > 0 ? (
                                    (ch.subChapters || []).map((sub, sIdx) => (
                                      <div key={sIdx} className="text-[11px] bg-white p-2.5 rounded-xl border border-slate-100 relative">
                                        <div className="font-bold text-slate-700">{sub.title}</div>
                                        {sub.description && (
                                          <p className="text-[10px] text-slate-500 font-light mt-0.5 leading-relaxed leading-sans italic">
                                            Keterangan sub-bab: {sub.description}
                                          </p>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updatedProjs = collabProjects.map(p => {
                                              if (p.id === proj.id) {
                                                const updatedChs = (p.chapters || []).map(c => {
                                                  if (c.id === ch.id) {
                                                    return {
                                                      ...c,
                                                      subChapters: (c.subChapters || []).filter(subCh => subCh.title !== sub.title)
                                                    };
                                                  }
                                                  return c;
                                                });
                                                return { ...p, chapters: updatedChs };
                                              }
                                              return p;
                                            });
                                            onUpdateCollabProjects(updatedProjs);
                                          }}
                                          className="absolute top-2.5 right-2.5 text-[9px] font-bold text-slate-350 hover:text-red-500 hover:underline cursor-pointer"
                                        >
                                          Hapus
                                        </button>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-[10px] text-slate-400 italic font-light py-1">
                                      Belum ada rincian sub-bab akademis. Silakan tambah sub-bab di bawah.
                                    </div>
                                  )}

                                  {/* Form inline to add sub-chapter */}
                                  {selectedChapterIdForSubBab === ch.id ? (
                                    <form 
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        if (!newSubChapterTitle.trim()) return;
                                        const updatedProjs = collabProjects.map(p => {
                                          if (p.id === proj.id) {
                                            const updatedChs = (p.chapters || []).map(c => {
                                              if (c.id === ch.id) {
                                                return {
                                                  ...c,
                                                  subChapters: [...(c.subChapters || []), { title: newSubChapterTitle, description: newSubChapterDesc }]
                                                };
                                              }
                                              return c;
                                            });
                                            return { ...p, chapters: updatedChs };
                                          }
                                          return p;
                                        });
                                        onUpdateCollabProjects(updatedProjs);
                                        setNewSubChapterTitle('');
                                        setNewSubChapterDesc('');
                                        setSelectedChapterIdForSubBab(null);
                                      }}
                                      className="mt-3 bg-orange-500/5 border border-orange-500/10 p-3 rounded-xl space-y-2 text-left"
                                    >
                                      <div className="text-[10px] font-bold text-orange-600 uppercase">Tambah Detail Sub-Bab Akademis & Dosen</div>
                                      
                                      <input
                                        type="text"
                                        required
                                        placeholder="Judul Sub-Bab, cth: 1.1 Tinjauan Umum Kognitif AI"
                                        value={newSubChapterTitle}
                                        onChange={(e) => setNewSubChapterTitle(e.target.value)}
                                        className="w-full text-xs px-2.5 py-1.5 border bg-white rounded-xl outline-none"
                                      />

                                      <textarea
                                        placeholder="Tuliskan keterangan/penjelasan sub-bab di sini..."
                                        value={newSubChapterDesc}
                                        onChange={(e) => setNewSubChapterDesc(e.target.value)}
                                        rows={2}
                                        className="w-full text-xs px-2.5 py-1.5 border bg-white rounded-xl outline-none resize-none"
                                      />

                                      <div className="flex gap-2 justify-end">
                                        <button
                                          type="button"
                                          onClick={() => setSelectedChapterIdForSubBab(null)}
                                          className="text-[10px] font-bold text-slate-400 px-2 py-1 hover:text-slate-600 cursor-pointer"
                                        >
                                          Batal
                                        </button>
                                        <button
                                          type="submit"
                                          className="text-[10px] font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-lg px-3 py-1 cursor-pointer transition-all shadow-xs"
                                        >
                                          Simpan Sub-Bab
                                        </button>
                                      </div>
                                    </form>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedChapterIdForSubBab(ch.id);
                                        setNewSubChapterTitle('');
                                        setNewSubChapterDesc('');
                                      }}
                                      className="text-[10px] font-bold text-orange-500 hover:text-orange-750 bg-orange-50 hover:bg-orange-100 rounded-lg py-1 px-2.5 transition-all w-fit cursor-pointer flex items-center gap-1 mt-1"
                                    >
                                      <span>+ Tambah Sub-Bab & Penjelasan</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-8 text-center border-2 border-dashed border-slate-100 rounded-2xl font-light text-xs text-slate-400 italic">
                            Belum ada bab rujukan terdaftar. Silakan rancang bab baru dengan menggunakan formulir di atas.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Right Col: Keuangan Log (Audit sales transactions in real time) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 space-y-5">
              <div>
                <h3 className="font-serif font-bold text-slate-800 text-sm">Arus Dana & Audit Pembayaran</h3>
                <p className="text-[11px] text-slate-500 font-light">Setiap kali pembaca membeli buku draf di katalog, slip sirkulatif terekam di sini.</p>
              </div>

              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {transactions.length > 0 ? (
                  transactions.slice().reverse().map(t => (
                    <div 
                      key={t.id} 
                      className="p-3 bg-stone-50 border border-stone-100 rounded-2xl text-[11px] space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] bg-slate-200 font-bold px-1.5 py-0.2 rounded">
                          {t.id}
                        </span>
                        <span className="font-mono text-[9px] text-slate-400">{t.date}</span>
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1 flex-wrap">
                          <strong className="text-slate-800 line-clamp-1">{t.bookTitle}</strong>
                          {(() => {
                            const badge = getSourceLabel(t.source);
                            return (
                              <span className={`text-[8px] font-semibold px-2 py-0.2 rounded border font-mono tracking-tight scale-90 origin-left inline-block ${badge.style}`}>
                                {badge.label}
                              </span>
                            );
                          })()}
                        </div>
                        <div className="text-slate-500 font-light">
                          Pembeli: <strong className="text-slate-700 font-semibold">{t.buyerName}</strong> • Jenis: <span className="font-mono">{t.type === 'cetak' ? 'Cetak POD' : 'E-Book PDF'}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-dashed border-stone-200">
                        <span className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.2 font-semibold">
                          Pembayaran Lunas
                        </span>
                        <strong className="font-serif font-black text-slate-800">
                          Rp {t.amount.toLocaleString('id-ID')}
                        </strong>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-slate-400 text-xs italic">
                    Belum ada rekaman transaksi dari Katalog. Silakan coba beli buku terlebih dahulu via tab Katalog.
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* ROLE 2: PORTAL PENULIS (Terkunci sesuai akun penulis yang login) */}
      {currentRole === 'author' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Logged-in Author Identity & Sub-tab Switcher */}
          <div className="no-print bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-emerald-700 shrink-0" />
              <div>
                <strong className="text-xs text-emerald-950 block">Akun Penulis: {activeAuthorName}</strong>
                <p className="text-[10px] text-slate-500 font-light">Data royalti, status naskah, bab kolaborasi, dan surat pernyataan karya khusus akun Anda.</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 bg-emerald-50/90 p-1 rounded-xl border border-emerald-200/70 w-fit">
              <button
                type="button"
                onClick={() => setAuthorSubTab('dashboard')}
                className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  authorSubTab === 'dashboard'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-emerald-950/75 hover:text-emerald-950'
                }`}
              >
                Royalti &amp; Naskah
              </button>
              <button
                type="button"
                onClick={() => setAuthorSubTab('documents')}
                className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  authorSubTab === 'documents'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-emerald-950/75 hover:text-emerald-950'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Persuratan Penulis</span>
              </button>
            </div>
          </div>

          {authorSubTab === 'documents' ? (
            <DocumentGenerator
              books={books}
              collabProjects={collabProjects}
              hkiRegistrations={hkiRegistrations}
              packages={packages}
              roleAccess="author"
              loggedInUserName={activeAuthorName}
              prefill={docPrefill}
              onClearPrefill={onClearDocPrefill}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Side: Royalty statement computation of logged-in author */}
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest font-mono">
                  SISTEM TRANSAKSI ROYALTI TRANSPARAN
                </span>
                <h3 className="font-serif font-black text-emerald-950 text-base">
                  Buku Royalti Hub: {activeAuthorName}
                </h3>
                <p className="text-xs text-slate-500 font-light">
                  Laporan pembagian komisi {royaltyPercentage}% royalti bersih karya Anda secara otomatis.
                </p>
              </div>

              {/* Calculation panel */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 block font-mono">VALUASI PENJUALAN KARYA</span>
                  <strong className="text-lg font-serif font-black text-emerald-950">
                    Rp {totalAuthorSalesVolume.toLocaleString('id-ID')}
                  </strong>
                  <p className="text-[9px] text-slate-400 mt-1">Pemasukan bruto di Katalog</p>
                </div>

                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200/70 text-center">
                  <span className="text-[10px] text-emerald-700 block font-mono">TABUNGAN ROYALTI BERSIH</span>
                  <strong className="text-lg font-serif font-black text-emerald-800">
                    Rp {authorAccumulatedRoyaltyValue.toLocaleString('id-ID')}
                  </strong>
                  <p className="text-[9px] text-slate-500 mt-1">Hak penulis ({royaltyPercentage}% split)</p>
                </div>
              </div>

              {/* Detailed Royalty breakdown by channel for Author */}
              <div className="p-4 bg-emerald-50/40 border border-emerald-200/60 rounded-2xl space-y-3 text-left">
                <h4 className="text-xs font-serif font-black text-emerald-950 flex items-center gap-1.5">
                  <CirclePercent className="h-4 w-4 text-emerald-700" /> Rincian Royalti Anda per Saluran Penjualan
                </h4>
                <p className="text-[10px] text-slate-500 font-light leading-normal">
                  Rincian porsi {royaltyPercentage}% royalti bersih dari laporan sirkulasi bruto berbagai platform e-Reader dan toko buku ritel:
                </p>

                {(() => {
                  const channelLabels = [
                    { id: 'pradina', name: 'Pradina Store' },
                    { id: 'playbook', name: 'Google Play Books (Playbook)' },
                    { id: 'tokopedia', name: 'Tokopedia Pradina Official' },
                    { id: 'shopee', name: 'Shopee Pradina Official' },
                    { id: 'gramedia', name: 'Toko Buku Gramedia' },
                    { id: 'lainnya', name: 'Toko Buku Mitra Lainnya' }
                  ];

                  // Get author transactions scoped to logged-in author
                  const authorTx = transactions.filter(t => {
                    const book = books.find(b => b.id === t.bookId);
                    if (!book || !activeAuthorName) return false;
                    const authorA = book.author.toLowerCase();
                    const authorB = activeAuthorName.toLowerCase();
                    return authorA === authorB || authorA.includes(authorB) || authorB.includes(authorA) ||
                           authorA.replace(/[.,\s]/g, '').includes(authorB.replace(/[.,\s]/g, '')) ||
                           authorB.replace(/[.,\s]/g, '').includes(authorA.replace(/[.,\s]/g, ''));
                  });

                  if (authorTx.length === 0) {
                    return (
                      <div className="text-[10px] text-slate-400 italic py-2 text-center bg-white border border-stone-100 rounded-xl">
                        Belum ada data penjualan tercatat untuk naskah Anda.
                      </div>
                    );
                  }

                  const breakdown = channelLabels.map(ch => {
                    const matched = authorTx.filter(t => (t.source === ch.id) || (!t.source && ch.id === 'pradina'));
                    const bruto = matched.reduce((sum, t) => sum + t.amount, 0);
                    const royalty = Math.round(bruto * (royaltyPercentage / 100));
                    return {
                      ...ch,
                      bruto,
                      royalty,
                      count: matched.length
                    };
                  }).filter(item => item.count > 0 || item.id === 'playbook' || item.id === 'pradina'); // Always show Playbook and Pradina

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {breakdown.map(item => (
                        <div key={item.id} className="bg-white p-2.5 rounded-xl border border-orange-100/40 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[9.5px] font-bold text-slate-700 truncate">{item.name}</span>
                            <span className="text-[8px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded font-semibold">
                              {item.count} buku
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-[9.5px]">
                            <span className="text-slate-400">Bruto: Rp {item.bruto.toLocaleString('id-ID')}</span>
                            <span className="font-extrabold text-orange-600">Rp {item.royalty.toLocaleString('id-ID')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Withdraw royalty form */}
              <form onSubmit={handleWithdrawRoyalty} className="p-4 bg-stone-50 border border-stone-100 rounded-2xl space-y-3 text-left">
                <h4 className="text-xs font-serif font-bold text-slate-800">Cairkan Tabungan Royalti</h4>
                <p className="text-[11px] text-slate-500 font-light">Kirim dana royalti secara real-time ke rekening bank terdaftar.</p>

                <div className="flex gap-2">
                  <input 
                    type="number"
                    required
                    value={withdrawAmount || ''}
                    onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                    placeholder="Masukkan nominal Rp..."
                    className="flex-grow text-xs px-3.5 py-1.5 border bg-white rounded-xl outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-1.5 rounded-xl cursor-pointer"
                  >
                    Kirim Pengajuan
                  </button>
                </div>

                <AnimatePresence>
                  {withdrawSuccess && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-start gap-1.5"
                    >
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{withdrawSuccess}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>

              {/* Citations link representation */}
              <div className="space-y-3 pt-3 border-t">
                <h4 className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                  Kutipan & Sitasi Buku Anda di Internet
                </h4>
                <p className="text-[11px] text-slate-500 font-light leading-normal leading-tight">
                  Berikut referensi ilmiah, media massa, atau sitasi perpustakaan nasional yang terhubung dari database buku fisik ber-ISBN Anda:
                </p>

                <div className="space-y-2">
                  {books.find(b => {
                    if (!activeAuthorName) return false;
                    const authorA = b.author.toLowerCase();
                    const authorB = activeAuthorName.toLowerCase();
                    return authorA === authorB || authorA.includes(authorB) || authorB.includes(authorA) ||
                           authorA.replace(/[.,\s]/g, '').includes(authorB.replace(/[.,\s]/g, '')) ||
                           authorB.replace(/[.,\s]/g, '').includes(authorA.replace(/[.,\s]/g, ''));
                  })?.authorCitations?.map((cit, ix) => (
                    <div key={ix} className="text-xs text-slate-600 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl flex items-center gap-2">
                      <Award className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>{cit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side: Active book track list of logged-in Author */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 space-y-4">
              <h3 className="font-serif font-bold text-emerald-950 text-sm">Status Naskah Aktif Anda</h3>
              <p className="text-[11px] text-slate-500 font-light">Daftar buku Anda yang sedang digarap di dapur redaksi Pradina Pustaka.</p>

              <div className="space-y-3">
                {books.filter(b => {
                  if (!activeAuthorName) return false;
                  const authorA = b.author.toLowerCase();
                  const authorB = activeAuthorName.toLowerCase();
                  return authorA === authorB || authorA.includes(authorB) || authorB.includes(authorA) ||
                         authorA.replace(/[.,\s]/g, '').includes(authorB.replace(/[.,\s]/g, '')) ||
                         authorB.replace(/[.,\s]/g, '').includes(authorA.replace(/[.,\s]/g, ''));
                }).map(b => (
                  <div key={b.id} className="p-3.5 bg-slate-50/50 border border-slate-100 rounded-2xl text-left space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[9px] bg-emerald-100 text-emerald-900 font-bold px-1.5 py-0.2 rounded">
                        {b.id}
                      </span>
                      <span className="text-[10px] text-emerald-700 font-bold">{b.percentage}% Selesai</span>
                    </div>

                    <strong className="text-xs font-serif text-emerald-950 block line-clamp-1">{b.title}</strong>
                    
                    <div className="flex items-center gap-1.5 pt-1 border-t text-[10px] text-slate-500 justify-between">
                      <span>Progres: <strong className="text-slate-700">Tahap {b.currentStep}</strong></span>
                      <span className="font-mono text-[9px] text-slate-400">Dimulai: {b.startDate}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Assigned Collaboration Chapters */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-serif font-bold text-emerald-950">Tugas Bab Buku Kolaborasi Anda</h4>
                <p className="text-[10px] text-slate-500 font-light">
                  Daftar bab yang dialokasikan oleh Admin SIPTA kepada Anda pada buku antologi nasional.
                </p>

                {(() => {
                  const assignedJobs: { projId: string; projTitle: string; chTitle: string; subChapters: { title: string; description?: string }[] }[] = [];
                  
                  collabProjects.forEach(proj => {
                    (proj.chapters || []).forEach(ch => {
                      const assignedAuthorName = ch.assignedAuthor || '';
                      const filterName = activeAuthorName || '';
                      if (
                        assignedAuthorName &&
                        filterName &&
                        (assignedAuthorName.toLowerCase() === filterName.toLowerCase() ||
                          assignedAuthorName.toLowerCase().includes(filterName.toLowerCase()) ||
                          filterName.toLowerCase().includes(assignedAuthorName.toLowerCase()) ||
                          assignedAuthorName.toLowerCase().replace(/[.,\s]/g, '').includes(filterName.toLowerCase().replace(/[.,\s]/g, '')) ||
                          filterName.toLowerCase().replace(/[.,\s]/g, '').includes(assignedAuthorName.toLowerCase().replace(/[.,\s]/g, '')))
                      ) {
                        assignedJobs.push({
                          projId: proj.id,
                          projTitle: proj.title,
                          chTitle: ch.title,
                          subChapters: ch.subChapters || []
                        });
                      }
                    });
                  });

                  if (assignedJobs.length === 0) {
                    return (
                      <div className="text-[10px] text-slate-400 italic py-2 bg-slate-50 rounded-xl px-3 border border-dashed border-slate-100">
                        Belum ada bab buku kolaborasi yang diplot oleh Admin untuk akun Anda.
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {assignedJobs.map((job, idx) => (
                        <div key={idx} className="p-3 bg-emerald-50/40 border border-emerald-200/60 rounded-2xl space-y-2 text-left">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="font-mono text-[8px] bg-emerald-100 text-emerald-900 font-semibold px-2 py-0.5 rounded-full">
                                {job.projId}
                              </span>
                              <div className="text-[11px] font-bold text-emerald-950 mt-1 line-clamp-1">
                                {job.projTitle}
                              </div>
                            </div>
                          </div>

                          <div className="text-xs bg-white p-2.5 rounded-xl border border-emerald-100">
                            <div className="font-extrabold text-emerald-950 text-[10.5px]">
                              {job.chTitle}
                            </div>
                            
                            {/* List sub chapters for the author to write */}
                            {job.subChapters.length > 0 && (
                              <div className="mt-2 space-y-1.5 border-t pt-2">
                                <div className="text-[8px] uppercase font-bold text-slate-400 font-mono">
                                  Rencana Sub-Bab & Keterangan:
                                </div>
                                {job.subChapters.map((sub, sIdx) => (
                                  <div key={sIdx} className="text-[9.5px] text-slate-600 pl-2 border-l border-emerald-300">
                                    <strong className="text-slate-700">{sub.title}</strong>
                                    {sub.description && (
                                      <p className="text-[9px] font-light text-slate-500 leading-normal italic mt-0.5">
                                        Keterangan: {sub.description}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
          )}
        </motion.div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* ROLE 3: Kurator & Editor */}
      {currentRole === 'editor' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {currentUser.role === 'editor' && (
            <div className="no-print inline-flex items-center gap-1 bg-emerald-50/90 p-1 rounded-xl border border-emerald-200/70">
              <button
                type="button"
                onClick={() => setEditorSubTab('curation')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  editorSubTab === 'curation'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-emerald-950/75 hover:text-emerald-950'
                }`}
              >
                Kurasi &amp; Progres SIPTA
              </button>
              <button
                type="button"
                onClick={() => setEditorSubTab('documents')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  editorSubTab === 'documents'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-emerald-950/75 hover:text-emerald-950'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Persuratan Redaksi</span>
              </button>
            </div>
          )}

          {currentUser.role === 'editor' && editorSubTab === 'documents' ? (
            <DocumentGenerator
              books={books}
              collabProjects={collabProjects}
              hkiRegistrations={hkiRegistrations}
              packages={packages}
              roleAccess="editor"
              loggedInUserName={currentUser.name}
              prefill={docPrefill}
              onClearPrefill={onClearDocPrefill}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Update Book step and write note */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest font-mono">
                PONDOK REDAKSI UTAMA Pradina
              </span>
              <h3 className="font-serif font-bold text-emerald-950 text-sm">Kontrol Tahapan Buku (SIPTA)</h3>
              <p className="text-xs text-slate-500 font-light">Pindahkan naskah, daftarkan ISBN, lampirkan koreksi berkas mentah kepada penulis.</p>
            </div>

            <div className="space-y-4">
              {/* Select Active book to mutate */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1.5">
                  Pilih Judul Buku yang Diproses
                </label>
                <select
                  value={selectedBookForEdit}
                  onChange={(e) => {
                    const bid = e.target.value;
                    setSelectedBookForEdit(bid);
                    const book = books.find(b => b.id === bid);
                    if (book) {
                      setTargetStep(book.currentStep);
                    }
                  }}
                  className="w-full text-xs p-2.5 bg-slate-50 border rounded-xl outline-none text-slate-700"
                >
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{b.id} - {b.title} (Oleh: {b.author})</option>
                  ))}
                </select>
              </div>

              {/* Set Target Step */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1.5">
                    Ubah ke Tahapan Terbit Baru
                  </label>
                  <select
                    value={targetStep}
                    onChange={(e) => setTargetStep(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-slate-50 border rounded-xl outline-none font-semibold text-slate-700"
                  >
                    <option value={1}>Tahap 1 - Penerimaan & Review Kelayakan</option>
                    <option value={2}>Tahap 2 - Penandatanganan MoU & Kontrak</option>
                    <option value={3}>Tahap 3 - Penyuntingan substantif / Editing</option>
                    <option value={4}>Tahap 4 - Penyelarasan Ejaan / Proofreading</option>
                    <option value={5}>Tahap 5 - Tataletak Interior / Layouting</option>
                    <option value={6}>Tahap 6 - Pembuatan Desain Kover Custom</option>
                    <option value={7}>Tahap 7 - Registrasi ISBN Perpusnas RI</option>
                    <option value={8}>Tahap 8 - dummy & Pencetakan Massal POD</option>
                    <option value={9}>Tahap 9 - Buku Resmi Terbit & Dipasarkan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1.5">
                    Tanggal Pemutakhiran
                  </label>
                  <input 
                    type="text"
                    disabled
                    value={new Date().toISOString().slice(0, 10)}
                    className="w-full text-xs p-2.5 bg-slate-100 border text-slate-400 rounded-xl"
                  />
                </div>
              </div>

              {/* Step update Notes and feedback */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1.5">
                  Catatan Kemajuan Milestones Terbit
                </label>
                <textarea
                  rows={3}
                  value={stepNote}
                  onChange={(e) => setStepNote(e.target.value)}
                  placeholder="Contoh: Desain kover alternatif ke-3 disetujui, siap pengurusan draf ISBN..."
                  className="w-full text-xs px-3.5 py-2 border rounded-xl outline-none bg-slate-50 hover:bg-slate-100 focus:bg-white placeholder:text-slate-400"
                />
              </div>

              <button
                onClick={handleUpdateMilestone}
                className="w-full bg-emerald-900 hover:bg-emerald-800 font-bold text-xs text-white py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5 active:scale-98"
              >
                <RefreshCcw className="h-4 w-4 text-amber-400" />
                <span>Publikasikan Mutasi Milestones ke SIPTA</span>
              </button>
            </div>
          </div>

          {/* Right: Message board to communicate with author */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 space-y-5 text-left">
            <div>
              <h3 className="font-serif font-bold text-emerald-950 text-sm">Diskusikan Koreksi Naskah</h3>
              <p className="text-[11px] text-slate-500 font-light">Tulis umpan balik atau instruksi ralat naskah yang terintegrasi di SIPTA Chatbox.</p>
            </div>

            {/* Show chat review */}
            <div className="p-4 bg-slate-50 border rounded-2xl min-h-[140px] max-h-[220px] overflow-y-auto space-y-3.5">
              {books.find(b => b.id === selectedBookForEdit)?.comments.map((comm) => (
                <div key={comm.id} className="text-[11px] leading-relaxed">
                  <div className="flex items-center justify-between text-slate-400 mb-0.5">
                    <strong className={comm.sender === 'editor' ? 'text-emerald-800 font-bold' : 'text-amber-700 font-bold'}>
                      {comm.senderName}
                    </strong>
                    <span className="font-mono text-[9px]">{comm.timestamp}</span>
                  </div>
                  <p className="text-slate-700 pl-2 border-l-2 border-emerald-300">
                    {comm.message}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <textarea
                rows={2}
                value={newEditorNote}
                onChange={(e) => setNewEditorNote(e.target.value)}
                placeholder="Tulis pesan penyelarasan atau koreksi editorial baru..."
                className="w-full text-xs p-2.5 border rounded-xl outline-none bg-stone-50"
              />
              <button
                onClick={handlePostEditorComment}
                className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-[10px] py-2 rounded-xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="h-3.5 w-3.5 text-amber-400" />
                <span>Kirim Pesan Diskusi</span>
              </button>
            </div>
          </div>
            </div>
          )}
        </motion.div>
      )}

    </div>
  );
}
