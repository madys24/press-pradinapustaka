import React, { useState, useMemo } from 'react';
import {
  BookProject,
  FreelanceBookAssignment,
  FreelancePayoutRecord,
  FreelanceStageKey,
  FreelanceStageProgress,
  PublishPackage
} from '../types';
import {
  FREELANCE_ADMIN_PROFILES,
  MAX_FREELANCE_FEE_PER_BOOK,
  DEFAULT_FREELANCE_BONUS,
  createDefaultFreelanceStages
} from '../mockData';
import {
  CheckCircle2,
  Clock,
  Lock,
  Banknote,
  FileText,
  Printer,
  Globe,
  BookOpen,
  ShieldCheck,
  Search,
  Plus,
  ArrowRight,
  Check,
  Receipt,
  X,
  ExternalLink,
  Layers,
  Award
} from 'lucide-react';

export interface RecruitedFreelancerOption {
  id: string;
  name: string;
  specialty: string;
  bankInfo: string;
}

interface FreelanceAdminWorkflowProps {
  books: BookProject[];
  packages: PublishPackage[];
  assignments: FreelanceBookAssignment[];
  payouts: FreelancePayoutRecord[];
  onUpdateBooks: (updatedBooks: BookProject[]) => void;
  onUpdateAssignments: (updatedAssignments: FreelanceBookAssignment[]) => void;
  onUpdatePayouts: (updatedPayouts: FreelancePayoutRecord[]) => void;
  onNavigateToTracker?: (bookId: string) => void;
  onNavigateToCatalog?: () => void;
  viewerRole?: 'owner_admin' | 'admin_freelance';
  loggedInFreelancerName?: string;
  recruitedProfiles?: RecruitedFreelancerOption[];
}

const STAGE_ICONS: Record<FreelanceStageKey, React.ComponentType<{ className?: string }>> = {
  inisiasi_mou: FileText,
  editing_proofread: BookOpen,
  layout_cover: Layers,
  isbn_hki: ShieldCheck,
  cetak_pod: Printer,
  publikasi_distribusi: Globe
};

const ALL_CHANNELS = [
  'Katalog Pradina',
  'Google Play Books',
  'Tokopedia Pradina',
  'Shopee Pradina',
  'Gramedia Digital',
  'Google Scholar'
];

export default function FreelanceAdminWorkflow({
  books,
  packages,
  assignments,
  payouts,
  onUpdateBooks,
  onUpdateAssignments,
  onUpdatePayouts,
  onNavigateToTracker,
  onNavigateToCatalog,
  viewerRole = 'owner_admin',
  loggedInFreelancerName,
  recruitedProfiles
}: FreelanceAdminWorkflowProps) {
  const isOwner = viewerRole === 'owner_admin';
  const availableProfiles: RecruitedFreelancerOption[] =
    recruitedProfiles && recruitedProfiles.length > 0
      ? recruitedProfiles
      : FREELANCE_ADMIN_PROFILES.map(p => ({
          id: p.id,
          name: p.name,
          specialty: p.specialty,
          bankInfo: p.bankInfo
        }));

  // Top-level state
  const [activeFreelancerFilter, setActiveFreelancerFilter] = useState<string>('ALL');
  const effectiveFreelancerFilter =
    !isOwner && loggedInFreelancerName ? loggedInFreelancerName : activeFreelancerFilter;
  const [activeView, setActiveView] = useState<'workbench' | 'queue' | 'payouts'>('workbench');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    assignments[0]?.id || ''
  );
  const [selectedStageKey, setSelectedStageKey] = useState<FreelanceStageKey>('layout_cover');
  const [feedbackBanner, setFeedbackBanner] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Workbench list filters
  const [bookSearch, setBookSearch] = useState('');
  const [bookStatusFilter, setBookStatusFilter] = useState<'all' | 'active' | 'done'>('all');

  // Payout ledger filters & modal
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<'all' | 'pending_review' | 'paid'>('all');
  const [slipRecord, setSlipRecord] = useState<FreelancePayoutRecord | null>(null);

  // Queue / Claim form state
  const [claimProfileId, setClaimProfileId] = useState<string>(availableProfiles[0]?.id || 'FA-01');
  const [claimPackageId, setClaimPackageId] = useState<string>(packages[1]?.id || packages[0]?.id || '');
  const [showNewManuscriptForm, setShowNewManuscriptForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newGenre, setNewGenre] = useState('Buku Ajar Perkuliahan');
  const [newSynopsis, setNewSynopsis] = useState('');

  // Local editable draft state for stage note
  const [stageNoteDraft, setStageNoteDraft] = useState('');

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setFeedbackBanner({ type, text });
    setTimeout(() => {
      setFeedbackBanner(prev => (prev?.text === text ? null : prev));
    }, 5000);
  };

  // Filtered assignments by freelancer
  const visibleAssignments = useMemo(() => {
    return assignments.filter(a => {
      if (effectiveFreelancerFilter !== 'ALL' && a.freelancerName !== effectiveFreelancerFilter) {
        return false;
      }
      const book = books.find(b => b.id === a.bookId);
      const query = bookSearch.trim().toLowerCase();
      if (query) {
        const matchBook =
          a.bookId.toLowerCase().includes(query) ||
          (book?.title.toLowerCase().includes(query) ?? false) ||
          (book?.author.toLowerCase().includes(query) ?? false);
        if (!matchBook) return false;
      }
      const allDone = a.stages.every(s => s.status === 'pending_review' || s.status === 'paid');
      if (bookStatusFilter === 'active' && allDone) return false;
      if (bookStatusFilter === 'done' && !allDone) return false;
      return true;
    });
  }, [assignments, effectiveFreelancerFilter, books, bookSearch, bookStatusFilter]);

  const currentAssignment = useMemo(() => {
    const matched = visibleAssignments.find(a => a.id === selectedAssignmentId);
    return matched || visibleAssignments[0] || null;
  }, [visibleAssignments, selectedAssignmentId]);

  const currentBook = useMemo(() => {
    if (!currentAssignment) return null;
    return books.find(b => b.id === currentAssignment.bookId) || null;
  }, [books, currentAssignment]);

  const currentStage: FreelanceStageProgress | null = useMemo(() => {
    if (!currentAssignment) return null;
    return (
      currentAssignment.stages.find(s => s.stageKey === selectedStageKey) ||
      currentAssignment.stages.find(s => s.status === 'in_progress') ||
      currentAssignment.stages[0] ||
      null
    );
  }, [currentAssignment, selectedStageKey]);

  // Select an assignment and automatically focus its active stage
  const handleSelectAssignment = (assignment: FreelanceBookAssignment) => {
    setSelectedAssignmentId(assignment.id);
    const activeStage =
      assignment.stages.find(s => s.status === 'in_progress') ||
      assignment.stages.find(s => s.status === 'pending_review') ||
      assignment.stages[assignment.stages.length - 1];
    if (activeStage) {
      setSelectedStageKey(activeStage.stageKey);
      setStageNoteDraft(activeStage.deliverableNote || '');
    }
  };

  // Filtered payouts
  const visiblePayouts = useMemo(() => {
    return payouts
      .filter(p => effectiveFreelancerFilter === 'ALL' || p.freelancerName === effectiveFreelancerFilter)
      .filter(p => payoutStatusFilter === 'all' || p.status === payoutStatusFilter)
      .slice()
      .reverse();
  }, [payouts, effectiveFreelancerFilter, payoutStatusFilter]);

  // KPI metrics
  const kpiStats = useMemo(() => {
    const scopedAssignments = assignments.filter(
      a => effectiveFreelancerFilter === 'ALL' || a.freelancerName === effectiveFreelancerFilter
    );
    const scopedPayouts = payouts.filter(
      p => effectiveFreelancerFilter === 'ALL' || p.freelancerName === effectiveFreelancerFilter
    );

    const activeCount = scopedAssignments.filter(
      a => !a.stages.every(s => s.status === 'pending_review' || s.status === 'paid')
    ).length;
    const completedCount = scopedAssignments.length - activeCount;

    const avgProgress =
      scopedAssignments.length > 0
        ? Math.round(
            scopedAssignments.reduce((acc, a) => {
              const done = a.stages.filter(
                s => s.status === 'pending_review' || s.status === 'paid'
              ).length;
              return acc + (done / a.stages.length) * 100;
            }, 0) / scopedAssignments.length
          )
        : 0;

    const pendingAmount = scopedPayouts
      .filter(p => p.status === 'pending_review')
      .reduce((sum, p) => sum + p.amount, 0);

    const paidAmount = scopedPayouts
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalBooks: scopedAssignments.length,
      activeCount,
      completedCount,
      avgProgress,
      pendingAmount,
      paidAmount,
      pendingCount: scopedPayouts.filter(p => p.status === 'pending_review').length
    };
  }, [assignments, payouts, effectiveFreelancerFilter]);

  // Unassigned books queue
  const unassignedBooks = useMemo(() => {
    const assignedIds = new Set(assignments.map(a => a.bookId));
    return books.filter(b => !assignedIds.has(b.id));
  }, [books, assignments]);

  // Toggle a checklist item inside the active stage
  const handleToggleChecklistItem = (itemId: string) => {
    if (!currentAssignment || !currentStage) return;
    if (currentStage.status === 'locked' || currentStage.status === 'paid') return;

    const updated = assignments.map(a => {
      if (a.id !== currentAssignment.id) return a;
      return {
        ...a,
        stages: a.stages.map(st => {
          if (st.stageKey !== currentStage.stageKey) return st;
          return {
            ...st,
            checklist: st.checklist.map(item =>
              item.id === itemId ? { ...item, done: !item.done } : item
            )
          };
        })
      };
    });
    onUpdateAssignments(updated);
  };

  const handleCheckAllInStage = () => {
    if (!currentAssignment || !currentStage) return;
    if (currentStage.status === 'locked' || currentStage.status === 'paid') return;

    const updated = assignments.map(a => {
      if (a.id !== currentAssignment.id) return a;
      return {
        ...a,
        stages: a.stages.map(st => {
          if (st.stageKey !== currentStage.stageKey) return st;
          return {
            ...st,
            checklist: st.checklist.map(item => ({ ...item, done: true }))
          };
        })
      };
    });
    onUpdateAssignments(updated);
  };

  // Update assignment operational metadata (MoU, Turnitin, HKI, Print Specs, Channels)
  const updateAssignmentField = (updater: (a: FreelanceBookAssignment) => FreelanceBookAssignment) => {
    if (!currentAssignment) return;
    const updated = assignments.map(a => (a.id === currentAssignment.id ? updater(a) : a));
    onUpdateAssignments(updated);
  };

  // Update BookProject operational metadata (ISBN, Print Price, Ebook Price)
  const updateBookField = (updater: (b: BookProject) => BookProject) => {
    if (!currentBook) return;
    const updated = books.map(b => (b.id === currentBook.id ? updater(b) : b));
    onUpdateBooks(updated);
  };

  // Toggle publication channel
  const handleToggleChannel = (channel: string) => {
    if (!currentAssignment) return;
    const exists = currentAssignment.publicationChannels.includes(channel);
    const nextChannels = exists
      ? currentAssignment.publicationChannels.filter(c => c !== channel)
      : [...currentAssignment.publicationChannels, channel];
    updateAssignmentField(a => ({ ...a, publicationChannels: nextChannels }));
  };

  // Save draft progress of current stage
  const handleSaveStageDraft = () => {
    if (!currentAssignment || !currentStage) return;
    const noteToSave = stageNoteDraft.trim() || currentStage.deliverableNote || '';
    const updated = assignments.map(a => {
      if (a.id !== currentAssignment.id) return a;
      return {
        ...a,
        stages: a.stages.map(st =>
          st.stageKey === currentStage.stageKey
            ? { ...st, deliverableNote: noteToSave }
            : st
        )
      };
    });
    onUpdateAssignments(updated);
    showToast(`Progres draf Fase ${currentStage.order} untuk buku ${currentAssignment.bookId} tersimpan.`, 'info');
  };

  // Complete active stage, sync to SIPTA BookProject, and submit Honorarium claim
  const handleCompleteStageAndClaim = () => {
    if (!currentAssignment || !currentStage || !currentBook) return;
    if (currentStage.status !== 'in_progress') return;

    const today = new Date().toISOString().slice(0, 10);
    const noteText =
      stageNoteDraft.trim() ||
      currentStage.deliverableNote ||
      `Fase ${currentStage.order} (${currentStage.title}) diselesaikan oleh ${currentAssignment.freelancerName}.`;

    const nextOrder = currentStage.order + 1;
    const isFinalStage = currentStage.order === 6;

    // 1. Update Assignment stages
    const updatedAssignments = assignments.map(a => {
      if (a.id !== currentAssignment.id) return a;
      return {
        ...a,
        bonusStatus: isFinalStage ? ('pending_review' as const) : a.bonusStatus,
        stages: a.stages.map(st => {
          if (st.stageKey === currentStage.stageKey) {
            return {
              ...st,
              status: 'pending_review' as const,
              completedAt: today,
              deliverableNote: noteText,
              checklist: st.checklist.map(c => ({ ...c, done: true }))
            };
          }
          if (st.order === nextOrder && st.status === 'locked') {
            return { ...st, status: 'in_progress' as const };
          }
          return st;
        })
      };
    });
    onUpdateAssignments(updatedAssignments);

    // 2. Sync BookProject milestones, step, percentage, and catalog/ISBN metadata
    const maxMappedStep = Math.max(...currentStage.mappedSteps);
    const newPercentage = isFinalStage ? 100 : Math.min(95, Math.round((maxMappedStep / 9) * 100));
    const logIconMap: Record<FreelanceStageKey, 'document' | 'edit' | 'legal' | 'print' | 'check'> = {
      inisiasi_mou: 'document',
      editing_proofread: 'edit',
      layout_cover: 'edit',
      isbn_hki: 'legal',
      cetak_pod: 'print',
      publikasi_distribusi: 'check'
    };

    const updatedBooks = books.map(b => {
      if (b.id !== currentBook.id) return b;
      const updatedMilestones = b.milestones.map(m => {
        if (m.step <= maxMappedStep) {
          return {
            ...m,
            status: 'completed' as const,
            updatedAt: today,
            updatedBy: `${currentAssignment.freelancerName} (Admin Freelance)`,
            notes: currentStage.mappedSteps.includes(m.step) ? noteText : m.notes
          };
        }
        if (m.step === maxMappedStep + 1 && !isFinalStage) {
          return { ...m, status: 'ongoing' as const };
        }
        return m;
      });

      const nextCurrentStep = isFinalStage ? 9 : Math.min(9, maxMappedStep + 1);

      return {
        ...b,
        currentStep: nextCurrentStep,
        percentage: newPercentage,
        editorNote: noteText,
        isbnStatus:
          currentStage.stageKey === 'isbn_hki' && b.isbnNumber
            ? ('terbit' as const)
            : b.isbnStatus,
        milestones: updatedMilestones,
        updatesLog: [
          {
            date: today,
            message: `[Admin Freelance · ${currentAssignment.freelancerName}] Menyelesaikan Fase ${currentStage.order}: ${currentStage.title}. ${noteText}`,
            iconType: logIconMap[currentStage.stageKey]
          },
          ...b.updatesLog
        ]
      };
    });
    onUpdateBooks(updatedBooks);

    // 3. Create Payout Record(s) with strict Rp 200.000 max cap per 1 book project
    const existingBookPayoutTotal = payouts
      .filter(p => p.assignmentId === currentAssignment.id || p.bookId === currentBook.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const remainingBookBudget = Math.max(0, MAX_FREELANCE_FEE_PER_BOOK - existingBookPayoutTotal);
    const stageClaimAmount = Math.min(currentStage.feeAmount, remainingBookBudget);
    const remainingAfterStage = Math.max(0, remainingBookBudget - stageClaimAmount);
    const bonusClaimAmount = isFinalStage
      ? Math.min(currentAssignment.onTimeBonus, remainingAfterStage)
      : 0;

    const newPayouts: FreelancePayoutRecord[] = [];

    if (stageClaimAmount > 0) {
      newPayouts.push({
        id: `PAY-FA-${Date.now().toString().slice(-5)}`,
        assignmentId: currentAssignment.id,
        bookId: currentBook.id,
        bookTitle: currentBook.title,
        freelancerName: currentAssignment.freelancerName,
        bankInfo: currentAssignment.freelancerBank,
        stageKey: currentStage.stageKey,
        stageTitle: `Fase ${currentStage.order}: ${currentStage.title}`,
        amount: stageClaimAmount,
        requestedAt: today,
        status: 'pending_review'
      });
    }

    if (isFinalStage && bonusClaimAmount > 0) {
      newPayouts.push({
        id: `PAY-BN-${Date.now().toString().slice(-4)}`,
        assignmentId: currentAssignment.id,
        bookId: currentBook.id,
        bookTitle: currentBook.title,
        freelancerName: currentAssignment.freelancerName,
        bankInfo: currentAssignment.freelancerBank,
        stageKey: 'bonus_tepat_waktu',
        stageTitle: 'Bonus Penyelesaian Tuntas & Publikasi',
        amount: bonusClaimAmount,
        requestedAt: today,
        status: 'pending_review'
      });
    }

    if (newPayouts.length > 0) {
      onUpdatePayouts([...payouts, ...newPayouts]);
    }

    // Move UI focus to next stage if available
    const nextStageObj = currentAssignment.stages.find(s => s.order === nextOrder);
    if (nextStageObj) {
      setSelectedStageKey(nextStageObj.stageKey);
      setStageNoteDraft(nextStageObj.deliverableNote || '');
    }

    const totalClaimedNow = stageClaimAmount + bonusClaimAmount;
    showToast(
      isFinalStage
        ? `Buku "${currentBook.title}" resmi Terbit & Dipasarkan! Klaim honor Fase 6 + Bonus (Rp ${totalClaimedNow.toLocaleString('id-ID')}) masuk antrean pencairan.`
        : `Fase ${currentStage.order} selesai! Progres SIPTA diperbarui dan klaim honor Rp ${stageClaimAmount.toLocaleString('id-ID')} masuk daftar bayaran.`,
      'success'
    );
  };

  // Claim an unassigned manuscript from Queue
  const handleClaimBook = (book: BookProject) => {
    const loggedInProfile =
      !isOwner && loggedInFreelancerName
        ? availableProfiles.find(p => p.name === loggedInFreelancerName) || {
            id: 'FA-LOGIN',
            name: loggedInFreelancerName,
            specialty: 'Admin Freelance Rekrutmen',
            bankInfo: 'Rekening Terdaftar Redaksi'
          }
        : availableProfiles.find(p => p.id === claimProfileId) || availableProfiles[0];
    const pkg = packages.find(p => p.id === claimPackageId) || packages[0];
    const today = new Date().toISOString().slice(0, 10);

    const completedStagesCount = Math.min(
      6,
      Math.max(0, Math.floor((book.currentStep - 1) / 1.5))
    );

    const newAssignment: FreelanceBookAssignment = {
      id: `FA-${book.id}`,
      bookId: book.id,
      freelancerName: loggedInProfile.name,
      freelancerBank: loggedInProfile.bankInfo,
      packageName: pkg ? pkg.packageName : 'Paket Standar Penerbitan',
      assignedDate: today,
      deadlineDate: book.targetCompleteDate,
      onTimeBonus: DEFAULT_FREELANCE_BONUS,
      bonusStatus: 'pending',
      mouNumber: `MOU/PP/${today.replace(/-/g, '')}-${book.id.slice(-3)}`,
      turnitinScore: 0,
      hkiNumber: '',
      printSpecs: {
        paperType: 'Bookpaper 72gr',
        bindingType: 'Softcover Laminasi Doff',
        bookSize: 'UNESCO (15.5 x 23 cm)',
        pageCount: 180,
        printQty: 10,
        trackingResi: ''
      },
      publicationChannels: ['Katalog Pradina'],
      stages: createDefaultFreelanceStages(completedStagesCount, 0)
    };

    onUpdateAssignments([newAssignment, ...assignments]);
    setSelectedAssignmentId(newAssignment.id);
    const activeStage =
      newAssignment.stages.find(s => s.status === 'in_progress') || newAssignment.stages[0];
    setSelectedStageKey(activeStage.stageKey);
    setStageNoteDraft('');
    setActiveView('workbench');
    showToast(`Naskah "${book.title}" berhasil ditugaskan kepada ${loggedInProfile.name}. Siap dikerjakan dari Fase ${activeStage.order}!`);
  };

  // Create new manuscript directly and assign or queue it
  const handleCreateManuscriptInQueue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const randNum = Math.floor(100 + Math.random() * 899);
    const bookId = `PP-2026-F${randNum}`;
    const targetDate = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const newBook: BookProject = {
      id: bookId,
      title: newTitle.trim(),
      author: newAuthor.trim(),
      type: 'mandiri',
      genre: newGenre.trim() || 'Buku Ajar Perkuliahan',
      synopsis:
        newSynopsis.trim() ||
        'Naskah baru siap diproses oleh admin freelance dari tahap inisiasi hingga cetak dan publikasi katalog.',
      currentStep: 1,
      startDate: today,
      targetCompleteDate: targetDate,
      percentage: 10,
      pricePrint: 75000,
      priceEbook: 38000,
      isbnStatus: 'pengajuan',
      editorNote: `Naskah "${newTitle.trim()}" masuk antrean kerja Admin Freelance.`,
      milestones: [
        { step: 1, title: 'Inisiasi & Review Ilmiah', description: 'Pengecekan kelengkapan draf dan format penulisan.', status: 'ongoing', updatedAt: today },
        { step: 2, title: 'Administrasi & MoU Kontrak', description: 'Penandatanganan MoU dan verifikasi biaya paket.', status: 'pending' },
        { step: 3, title: 'Penyuntingan / Editing', description: 'Penyuntingan tata bahasa dan substansi.', status: 'pending' },
        { step: 4, title: 'Proofreading Antik-Saltik', description: 'Uji Turnitin dan penyelarasan akhir ejaan.', status: 'pending' },
        { step: 5, title: 'Tata Letak / Layouting', description: 'Penyusunan margin dan halaman isi standar Dikti.', status: 'pending' },
        { step: 6, title: 'Desain Sampul Custom', description: 'Pembuatan desain kover depan, punggung, belakang.', status: 'pending' },
        { step: 7, title: 'Pendaftaran ISBN & HKI', description: 'Pengajuan ISBN ke Perpusnas RI dan HKI Kemenkumham.', status: 'pending' },
        { step: 8, title: 'Cetak Dummy & Produksi POD', description: 'Pencetakan buku fisik dan pengiriman ke penulis.', status: 'pending' },
        { step: 9, title: 'Terbit & Dipasarkan', description: 'Rilis katalog Pradina, e-book, dan distribusi digital.', status: 'pending' }
      ],
      updatesLog: [
        { date: today, message: `Naskah "${newTitle.trim()}" didaftarkan ke antrean Admin Freelance.`, iconType: 'document' }
      ],
      comments: []
    };

    onUpdateBooks([newBook, ...books]);
    setNewTitle('');
    setNewAuthor('');
    setNewSynopsis('');
    setShowNewManuscriptForm(false);
    showToast(`Naskah baru (${bookId}) masuk antrean. Klik "Ambil Tugas" untuk mulai menggarap dan mengklaim honor.`, 'info');
  };

  // Approve & pay a single payout record
  const handlePayPayout = (record: FreelancePayoutRecord) => {
    if (record.status === 'paid') return;
    const today = new Date().toISOString().slice(0, 10);
    const refCode = `TRF-PP-${Date.now().toString().slice(-5)}`;

    const updatedPayouts = payouts.map(p =>
      p.id === record.id
        ? { ...p, status: 'paid' as const, paidAt: today, transferRef: refCode }
        : p
    );
    onUpdatePayouts(updatedPayouts);

    const updatedAssignments = assignments.map(a => {
      if (a.id !== record.assignmentId) return a;
      if (record.stageKey === 'bonus_tepat_waktu') {
        return { ...a, bonusStatus: 'paid' as const };
      }
      return {
        ...a,
        stages: a.stages.map(st =>
          st.stageKey === record.stageKey
            ? { ...st, status: 'paid' as const, paidAt: today, paymentRef: refCode }
            : st
        )
      };
    });
    onUpdateAssignments(updatedAssignments);
    showToast(
      `Transfer honor Rp ${record.amount.toLocaleString('id-ID')} kepada ${record.freelancerName} berhasil dicatat (Ref: ${refCode}).`
    );
  };

  // Pay all pending payouts in batch
  const handlePayAllPending = () => {
    const pendingList = visiblePayouts.filter(p => p.status === 'pending_review');
    if (pendingList.length === 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const batchRef = `TRF-BATCH-${Date.now().toString().slice(-4)}`;
    const pendingIds = new Set(pendingList.map(p => p.id));

    const updatedPayouts = payouts.map(p =>
      pendingIds.has(p.id)
        ? { ...p, status: 'paid' as const, paidAt: today, transferRef: batchRef }
        : p
    );
    onUpdatePayouts(updatedPayouts);

    const updatedAssignments = assignments.map(a => {
      const matchingPayouts = pendingList.filter(p => p.assignmentId === a.id);
      if (matchingPayouts.length === 0) return a;

      const hasBonus = matchingPayouts.some(p => p.stageKey === 'bonus_tepat_waktu');
      const stageKeys = new Set(matchingPayouts.map(p => p.stageKey));

      return {
        ...a,
        bonusStatus: hasBonus ? ('paid' as const) : a.bonusStatus,
        stages: a.stages.map(st =>
          stageKeys.has(st.stageKey)
            ? { ...st, status: 'paid' as const, paidAt: today, paymentRef: batchRef }
            : st
        )
      };
    });
    onUpdateAssignments(updatedAssignments);

    const totalBatch = pendingList.reduce((s, p) => s + p.amount, 0);
    showToast(`Pencairan massal ${pendingList.length} item sebesar Rp ${totalBatch.toLocaleString('id-ID')} selesai (Ref: ${batchRef}).`);
  };

  const getStageStatusLabel = (status: FreelanceStageProgress['status']) => {
    switch (status) {
      case 'paid':
        return { text: 'Lunas Dibayar', classes: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      case 'pending_review':
        return { text: 'Menunggu Bayaran', classes: 'text-amber-700 bg-amber-50 border-amber-200' };
      case 'in_progress':
        return { text: 'Sedang Dikerjakan', classes: 'text-slate-900 bg-slate-100 border-slate-300' };
      default:
        return { text: 'Menunggu Fase Sebelumnya', classes: 'text-slate-400 bg-slate-50 border-slate-200' };
    }
  };

  return (
    <div className="space-y-8" id="freelance-admin-workflow">
      {/* Top Workspace Header */}
      <div className="bg-emerald-950 text-white rounded-3xl p-6 md:p-8 border border-emerald-900 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
            <span>Operasional Penerbitan End-to-End</span>
            <span aria-hidden="true">·</span>
            <span>Portal Internal Rekrutmen Pradina Pustaka</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Alur Kerja &amp; Honorarium Admin Freelance
          </h2>
          <p className="text-xs md:text-sm text-emerald-100/85 leading-relaxed">
            Kelola setiap buku dari naskah mentah, penyuntingan, layout &amp; kover, legalitas ISBN/HKI, produksi cetak POD, hingga rilis katalog &amp; pengajuan honorarium per fase.
          </p>
        </div>

        {/* Freelancer Profile Selector (Owner Supervisor vs Scoped Freelancer) */}
        {isOwner ? (
          <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 space-y-2 shrink-0 min-w-[260px]">
            <label className="block text-xs font-medium text-amber-300">
              Filter Akun Admin Freelance
            </label>
            <select
              value={activeFreelancerFilter}
              onChange={(e) => setActiveFreelancerFilter(e.target.value)}
              className="w-full text-xs font-semibold bg-emerald-950 text-white border border-emerald-700 rounded-xl px-3 py-2 outline-none focus:border-amber-400"
            >
              <option value="ALL">Semua Admin Freelance ({assignments.length} Buku)</option>
              {availableProfiles.map(prof => (
                <option key={prof.id} value={prof.name}>
                  {prof.name}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-emerald-200/80 font-mono truncate">
              {activeFreelancerFilter === 'ALL'
                ? 'Mode Supervisor Owner / Multi-Admin'
                : availableProfiles.find(p => p.name === activeFreelancerFilter)?.bankInfo || 'Rekening Terdaftar'}
            </div>
          </div>
        ) : (
          <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 space-y-1 shrink-0 min-w-[240px]">
            <span className="text-[11px] font-medium text-amber-300 block">Akun Admin Freelance Aktif</span>
            <strong className="text-sm font-serif text-white block">{loggedInFreelancerName}</strong>
            <div className="text-[11px] text-emerald-200/80 font-mono truncate">
              {availableProfiles.find(p => p.name === loggedInFreelancerName)?.bankInfo || 'Rekening Terdaftar Redaksi'}
            </div>
          </div>
        )}
      </div>

      {/* Inline Toast Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-4 text-xs font-medium ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-500 block">Naskah Ditangani</span>
          <div className="text-2xl font-serif font-bold text-slate-900 font-mono tabular-nums">
            {kpiStats.totalBooks} Buku
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            {kpiStats.activeCount} Aktif · {kpiStats.completedCount} Selesai Terbit
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-500 block">Rata-Rata Progres Pipeline</span>
          <div className="text-2xl font-serif font-bold text-slate-900 font-mono tabular-nums">
            {kpiStats.avgProgress}%
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-amber-600 transition-all duration-300"
              style={{ width: `${kpiStats.avgProgress}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-500 block">Honor Menunggu Pencairan</span>
          <div className="text-2xl font-serif font-bold text-amber-700 font-mono tabular-nums">
            Rp {kpiStats.pendingAmount.toLocaleString('id-ID')}
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            {kpiStats.pendingCount} item menunggu verifikasi
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-500 block">Total Honor Sudah Dibayar</span>
          <div className="text-2xl font-serif font-bold text-emerald-700 font-mono tabular-nums">
            Rp {kpiStats.paidAmount.toLocaleString('id-ID')}
          </div>
          <div className="text-xs text-slate-500">
            Transfer langsung ke rekening admin
          </div>
        </div>
      </div>

      {/* Workspace Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveView('workbench')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'workbench'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Meja Kerja Penerbitan (6 Fase)
          </button>
          <button
            type="button"
            onClick={() => setActiveView('queue')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'queue'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Antrean Naskah Baru ({unassignedBooks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveView('payouts')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'payouts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bayaran &amp; Pencairan Honor ({kpiStats.pendingCount} Menunggu)
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveView('queue');
            setShowNewManuscriptForm(true);
          }}
          className="text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-amber-300" />
          <span>Input Naskah Baru ke Alur</span>
        </button>
      </div>

      {/* ================================================================= */}
      {/* VIEW 1: MEJA KERJA PENERBITAN (6-STAGE PIPELINE) */}
      {/* ================================================================= */}
      {activeView === 'workbench' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Assigned Books List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-base text-slate-900">
                  Daftar Buku Tugas
                </h3>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {visibleAssignments.length} Judul
                </span>
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  placeholder="Cari kode atau judul buku..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'active', label: 'Berjalan' },
                  { id: 'done', label: 'Selesai' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBookStatusFilter(tab.id as any)}
                    className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                      bookStatusFilter === tab.id
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
              {visibleAssignments.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-xs text-slate-500">
                    Tidak ada buku tugas yang cocok dengan filter ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveView('queue')}
                    className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                  >
                    Ambil dari Antrean Naskah Baru
                  </button>
                </div>
              ) : (
                visibleAssignments.map(a => {
                  const book = books.find(b => b.id === a.bookId);
                  const isSelected = currentAssignment?.id === a.id;
                  const doneCount = a.stages.filter(
                    s => s.status === 'pending_review' || s.status === 'paid'
                  ).length;
                  const pct = Math.round((doneCount / a.stages.length) * 100);
                  const earnedFee = a.stages
                    .filter(s => s.status === 'pending_review' || s.status === 'paid')
                    .reduce((sum, s) => sum + s.feeAmount, 0);

                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleSelectAssignment(a)}
                      className={`w-full text-left py-4 px-3 transition-colors cursor-pointer rounded-xl ${
                        isSelected ? 'bg-amber-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums mb-1">
                        <span>{a.bookId}</span>
                        <span>Fase {Math.min(6, doneCount + 1)}/6 · {pct}%</span>
                      </div>
                      <div className="font-serif font-bold text-sm text-slate-900 line-clamp-2 leading-snug">
                        {book?.title || a.bookId}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 truncate">
                        {book?.author || '-'} · {a.freelancerName}
                      </div>

                      <div className="mt-2.5 space-y-1.5">
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              pct === 100 ? 'bg-emerald-600' : 'bg-amber-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <span className="text-slate-500">Honor Terklaim</span>
                          <span className="font-semibold text-slate-800">
                            Rp {earnedFee.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Selected Book Pipeline Execution */}
          <div className="lg:col-span-8 space-y-6">
            {currentAssignment && currentBook && currentStage ? (
              <>
                {/* Book Summary & Actions */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">{currentBook.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{currentAssignment.packageName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Target: {currentAssignment.deadlineDate}</span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-slate-900 leading-snug">
                        {currentBook.title}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Penulis: <strong className="text-slate-800">{currentBook.author}</strong> · PJ Admin:{' '}
                        <strong className="text-slate-800">{currentAssignment.freelancerName}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onNavigateToTracker && (
                        <button
                          type="button"
                          onClick={() => onNavigateToTracker(currentBook.id)}
                          className="text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>Pantau di SIPTA</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {onNavigateToCatalog && currentBook.currentStep >= 6 && (
                        <button
                          type="button"
                          onClick={onNavigateToCatalog}
                          className="text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>Lihat di Katalog</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 6-Stage Horizontal Stepper */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Alur Penerbitan &amp; Honorarium per Fase
                      </span>
                      <span className="font-mono tabular-nums">
                        Bonus Tepat Waktu: Rp {currentAssignment.onTimeBonus.toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      {currentAssignment.stages.map(st => {
                        const IconComp = STAGE_ICONS[st.stageKey];
                        const isSelected = st.stageKey === currentStage.stageKey;
                        return (
                          <button
                            key={st.stageKey}
                            type="button"
                            onClick={() => {
                              setSelectedStageKey(st.stageKey);
                              setStageNoteDraft(st.deliverableNote || '');
                            }}
                            className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                              isSelected
                                ? 'border-emerald-900 bg-emerald-900 text-white'
                                : st.status === 'paid'
                                ? 'border-emerald-200 bg-emerald-50/40 text-slate-800 hover:border-emerald-300'
                                : st.status === 'pending_review'
                                ? 'border-amber-200 bg-amber-50/40 text-slate-800 hover:border-amber-300'
                                : st.status === 'in_progress'
                                ? 'border-emerald-300 bg-white text-slate-900 hover:border-emerald-400'
                                : 'border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-600'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-mono font-bold tabular-nums">
                                0{st.order}
                              </span>
                              {st.status === 'paid' ? (
                                <CheckCircle2 className={`h-3.5 w-3.5 ${isSelected ? 'text-emerald-400' : 'text-emerald-600'}`} />
                              ) : st.status === 'pending_review' ? (
                                <Clock className={`h-3.5 w-3.5 ${isSelected ? 'text-amber-300' : 'text-amber-600'}`} />
                              ) : st.status === 'in_progress' ? (
                                <IconComp className={`h-3.5 w-3.5 ${isSelected ? 'text-amber-400' : 'text-slate-700'}`} />
                              ) : (
                                <Lock className="h-3.5 w-3.5 opacity-60" />
                              )}
                            </div>

                            <div className="space-y-0.5">
                              <div className="text-[11px] font-semibold leading-tight line-clamp-2">
                                {st.title}
                              </div>
                              <div
                                className={`text-[10px] font-mono tabular-nums ${
                                  isSelected ? 'text-amber-300' : 'text-slate-500'
                                }`}
                              >
                                Rp {st.feeAmount.toLocaleString('id-ID')}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Active Stage Operational Detail Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <span>Fase 0{currentStage.order} dari 06</span>
                        <span aria-hidden="true">·</span>
                        <span>Sinkron SIPTA Tahap {currentStage.mappedSteps.join('–')}</span>
                      </div>
                      <h4 className="font-serif text-lg font-bold text-slate-900">
                        {currentStage.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                        {currentStage.subtitle}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0 space-y-1">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${
                          getStageStatusLabel(currentStage.status).classes
                        }`}
                      >
                        {getStageStatusLabel(currentStage.status).text}
                      </span>
                      <div className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        Honor: Rp {currentStage.feeAmount.toLocaleString('id-ID')}
                      </div>
                    </div>
                  </div>

                  {/* Checklist Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-bold text-slate-800">
                        Daftar Tugas Operasional Fase Ini
                      </h5>
                      {currentStage.status === 'in_progress' && (
                        <button
                          type="button"
                          onClick={handleCheckAllInStage}
                          className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                        >
                          Tandai Semua Selesai
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {currentStage.checklist.map(item => {
                        const disabled =
                          currentStage.status === 'locked' || currentStage.status === 'paid';
                        return (
                          <label
                            key={item.id}
                            className={`flex items-center gap-3 px-4 py-3 text-xs transition-colors ${
                              disabled ? 'bg-slate-50 text-slate-500' : 'bg-white hover:bg-slate-50 cursor-pointer'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={item.done}
                              disabled={disabled}
                              onChange={() => handleToggleChecklistItem(item.id)}
                              className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                            />
                            <span className={item.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}>
                              {item.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stage-Specific Deliverable Inputs (Synced Live to BookProject) */}
                  <div className="space-y-4 pt-2 border-t border-slate-100">
                    <h5 className="text-xs font-bold text-slate-800">
                      Data Luaran &amp; Sinkronisasi Sistem
                    </h5>

                    {currentStage.stageKey === 'inisiasi_mou' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Nomor Surat Kontrak MoU
                          </label>
                          <input
                            type="text"
                            value={currentAssignment.mouNumber || ''}
                            onChange={(e) =>
                              updateAssignmentField(a => ({ ...a, mouNumber: e.target.value }))
                            }
                            placeholder="cth: MOU/PP/2026/001"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500 font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Paket Layanan Disepakati
                          </label>
                          <input
                            type="text"
                            value={currentAssignment.packageName}
                            onChange={(e) =>
                              updateAssignmentField(a => ({ ...a, packageName: e.target.value }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>
                    )}

                    {currentStage.stageKey === 'editing_proofread' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Skor Similarity Turnitin (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={currentAssignment.turnitinScore ?? 0}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                turnitinScore: Number(e.target.value)
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500 font-mono tabular-nums"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Standar Kelayakan Plagiasi
                          </label>
                          <div className="text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-700">
                            {(currentAssignment.turnitinScore ?? 0) <= 20
                              ? 'Lolos Standar Penerbit (< 20%)'
                              : 'Perlu Parafrasa Ulang (>= 20%)'}
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStage.stageKey === 'layout_cover' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Ukuran Kertas Layout
                          </label>
                          <select
                            value={currentAssignment.printSpecs.bookSize}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                printSpecs: { ...a.printSpecs, bookSize: e.target.value }
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500"
                          >
                            <option value="UNESCO (15.5 x 23 cm)">UNESCO (15.5 x 23 cm)</option>
                            <option value="A5 Standar (14.8 x 21 cm)">A5 Standar (14.8 x 21 cm)</option>
                            <option value="B5 Akademik (17.6 x 25 cm)">B5 Akademik (17.6 x 25 cm)</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Jumlah Halaman Final
                          </label>
                          <input
                            type="number"
                            min={40}
                            value={currentAssignment.printSpecs.pageCount}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                printSpecs: {
                                  ...a.printSpecs,
                                  pageCount: Number(e.target.value)
                                }
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500 font-mono tabular-nums"
                          />
                        </div>
                      </div>
                    )}

                    {currentStage.stageKey === 'isbn_hki' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Nomor ISBN Resmi (Perpusnas)
                          </label>
                          <input
                            type="text"
                            value={currentBook.isbnNumber || ''}
                            onChange={(e) =>
                              updateBookField(b => ({
                                ...b,
                                isbnNumber: e.target.value,
                                isbnStatus: e.target.value.includes('978') ? 'terbit' : 'pengajuan'
                              }))
                            }
                            placeholder="cth: 978-623-7451-88-4"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500 font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Status Pendaftaran ISBN
                          </label>
                          <select
                            value={currentBook.isbnStatus || 'pengajuan'}
                            onChange={(e) =>
                              updateBookField(b => ({
                                ...b,
                                isbnStatus: e.target.value as 'terbit' | 'pengajuan' | 'tidak'
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500"
                          >
                            <option value="pengajuan">Dalam Pengajuan</option>
                            <option value="terbit">Resmi Terbit</option>
                            <option value="tidak">Tanpa ISBN</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Nomor Pencatatan HKI
                          </label>
                          <input
                            type="text"
                            value={currentAssignment.hkiNumber || ''}
                            onChange={(e) =>
                              updateAssignmentField(a => ({ ...a, hkiNumber: e.target.value }))
                            }
                            placeholder="cth: EC00202609112"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500 font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {currentStage.stageKey === 'cetak_pod' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Jenis Kertas Isi
                          </label>
                          <select
                            value={currentAssignment.printSpecs.paperType}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                printSpecs: { ...a.printSpecs, paperType: e.target.value }
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                          >
                            <option value="Bookpaper 72gr">Bookpaper 72gr</option>
                            <option value="Bookpaper 72gr Premium">Bookpaper 72gr Premium</option>
                            <option value="HVS 80gr">HVS 80gr</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Jenis Jilid &amp; Kover
                          </label>
                          <select
                            value={currentAssignment.printSpecs.bindingType}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                printSpecs: { ...a.printSpecs, bindingType: e.target.value }
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                          >
                            <option value="Softcover Laminasi Doff">Softcover Laminasi Doff</option>
                            <option value="Softcover Laminasi Glossy">Softcover Laminasi Glossy</option>
                            <option value="Hardcover Emboss Emas">Hardcover Emboss Emas</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            Oplah Cetak (Eks)
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={currentAssignment.printSpecs.printQty}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                printSpecs: {
                                  ...a.printSpecs,
                                  printQty: Number(e.target.value)
                                }
                              }))
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none font-mono tabular-nums"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-slate-600">
                            No. Resi Pengiriman
                          </label>
                          <input
                            type="text"
                            value={currentAssignment.printSpecs.trackingResi || ''}
                            onChange={(e) =>
                              updateAssignmentField(a => ({
                                ...a,
                                printSpecs: { ...a.printSpecs, trackingResi: e.target.value }
                              }))
                            }
                            placeholder="cth: JNE-PP-772109"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {currentStage.stageKey === 'publikasi_distribusi' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="block text-xs font-medium text-slate-600">
                              Harga Jual Cetak di Katalog (Rp)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={currentBook.pricePrint ?? 75000}
                              onChange={(e) =>
                                updateBookField(b => ({
                                  ...b,
                                  pricePrint: Number(e.target.value)
                                }))
                              }
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none font-mono tabular-nums"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-xs font-medium text-slate-600">
                              Harga Jual E-Book Digital (Rp)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={currentBook.priceEbook ?? 38000}
                              onChange={(e) =>
                                updateBookField(b => ({
                                  ...b,
                                  priceEbook: Number(e.target.value)
                                }))
                              }
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none font-mono tabular-nums"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-xs font-medium text-slate-600">
                            Kanal Publikasi &amp; Distribusi Aktif
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {ALL_CHANNELS.map(ch => {
                              const active = currentAssignment.publicationChannels.includes(ch);
                              return (
                                <button
                                  key={ch}
                                  type="button"
                                  onClick={() => handleToggleChannel(ch)}
                                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                                    active
                                      ? 'bg-emerald-900 text-white border-emerald-900'
                                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {active && <Check className="h-3 w-3 text-amber-400" />}
                                  <span>{ch}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Progress Note */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-slate-600">
                        Catatan Deliverables &amp; Pembaruan ke SIPTA
                      </label>
                      <textarea
                        rows={2}
                        value={stageNoteDraft || currentStage.deliverableNote || ''}
                        onChange={(e) => setStageNoteDraft(e.target.value)}
                        placeholder="Tuliskan ringkasan hasil pengerjaan fase ini untuk arsip redaksi dan pelacakan penulis..."
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-amber-500 resize-none"
                      />
                    </div>
                  </div>

                  {/* Stage Action Footer */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {currentStage.status === 'locked' && (
                      <div className="text-xs text-slate-500">
                        Fase ini terbuka otomatis setelah fase sebelumnya selesai dikerjakan.
                      </div>
                    )}

                    {currentStage.status === 'in_progress' && (
                      <>
                        <div className="text-xs text-slate-600">
                          Menyelesaikan fase ini akan memajukan status SIPTA dan mengajukan klaim honor{' '}
                          <strong className="font-mono text-slate-900">
                            Rp {currentStage.feeAmount.toLocaleString('id-ID')}
                          </strong>.
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleSaveStageDraft}
                            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Simpan Draf
                          </button>
                          <button
                            type="button"
                            onClick={handleCompleteStageAndClaim}
                            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <CheckCircle2 className="h-4 w-4 text-amber-300" />
                            <span>
                              Selesaikan Fase &amp; Klaim Rp {currentStage.feeAmount.toLocaleString('id-ID')}
                            </span>
                          </button>
                        </div>
                      </>
                    )}

                    {currentStage.status === 'pending_review' && (
                      <>
                        <div className="text-xs text-amber-800">
                          Fase selesai pada <span className="font-mono">{currentStage.completedAt}</span> · Klaim honor{' '}
                          <strong className="font-mono">Rp {currentStage.feeAmount.toLocaleString('id-ID')}</strong> menunggu pencairan Keuangan.
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleSaveStageDraft}
                            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Perbarui Data
                          </button>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => setActiveView('payouts')}
                              className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-amber-400 hover:bg-amber-500 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Proses Bayaran Sekarang
                            </button>
                          )}
                        </div>
                      </>
                    )}

                    {currentStage.status === 'paid' && (
                      <>
                        <div className="text-xs text-emerald-800">
                          Tuntas &amp; Lunas · Dibayar pada <span className="font-mono">{currentStage.paidAt}</span> (Ref:{' '}
                          <span className="font-mono font-semibold">{currentStage.paymentRef}</span>)
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const matched = payouts.find(
                              p =>
                                p.assignmentId === currentAssignment.id &&
                                p.stageKey === currentStage.stageKey
                            );
                            if (matched) setSlipRecord(matched);
                            else setActiveView('payouts');
                          }}
                          className="px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          <span>Lihat Slip Honor</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
                <p className="text-sm font-serif font-bold text-slate-800">
                  Belum Ada Buku yang Dipilih
                </p>
                <p className="text-xs text-slate-500">
                  Pilih buku di daftar sebelah kiri atau ambil naskah baru dari antrean.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: ANTREAN NASKAH BARU (CLAIM OR CREATE) */}
      {/* ================================================================= */}
      {activeView === 'queue' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Antrean Naskah Masuk &amp; Penugasan Admin Freelance
                </h3>
                <p className="text-xs text-slate-600">
                  Naskah yang baru dikirim penulis (via Kirim Naskah Baru) muncul di sini untuk diambil dan diproses hingga cetak &amp; publikasi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewManuscriptForm(prev => !prev)}
                className="text-xs font-semibold px-4 py-2 rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showNewManuscriptForm ? 'Tutup Form Tambah Naskah' : '+ Tambah Naskah Uji Coba'}
              </button>
            </div>

            {showNewManuscriptForm && (
              <form
                onSubmit={handleCreateManuscriptInQueue}
                className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4"
              >
                <div className="text-xs font-bold text-slate-800">
                  Simulasi Naskah Masuk Baru (Langsung Masuk Antrean Freelance)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-600">Judul Buku *</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="cth: Manajemen Rantai Pasok Digital"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-600">Nama Penulis *</label>
                    <input
                      type="text"
                      required
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value)}
                      placeholder="cth: Dr. Hendra Wijaya, M.T."
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-600">Jenis Buku</label>
                    <input
                      type="text"
                      value={newGenre}
                      onChange={(e) => setNewGenre(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">Sinopsis Singkat</label>
                  <textarea
                    rows={2}
                    value={newSynopsis}
                    onChange={(e) => setNewSynopsis(e.target.value)}
                    placeholder="Ringkasan isi buku..."
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500 resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl transition-colors cursor-pointer"
                  >
                    Masukkan ke Antrean Naskah
                  </button>
                </div>
              </form>
            )}

            {/* Assignment Config Defaults */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">
                  Admin Freelance Pengambil Tugas
                </label>
                {isOwner ? (
                  <select
                    value={claimProfileId}
                    onChange={(e) => setClaimProfileId(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none"
                  >
                    {availableProfiles.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.specialty})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full text-xs px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl font-semibold text-emerald-950">
                    {loggedInFreelancerName}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">
                  Paket Penerbitan Penulis
                </label>
                <select
                  value={claimPackageId}
                  onChange={(e) => setClaimPackageId(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none"
                >
                  {packages.map(pkg => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.packageName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {unassignedBooks.length === 0 ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 rounded-2xl">
                <p className="text-sm font-serif font-bold text-slate-800">
                  Semua Naskah Sudah Memiliki Admin Freelance
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Klik tombol "+ Tambah Naskah Uji Coba" di atas atau kirim naskah lewat menu "Kirim Naskah Baru" untuk mensimulasikan naskah masuk baru.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {unassignedBooks.map(book => (
                  <div
                    key={book.id}
                    className="p-5 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <span className="font-bold text-slate-800">{book.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{book.genre}</span>
                        <span aria-hidden="true">·</span>
                        <span>Masuk: {book.startDate}</span>
                      </div>
                      <h4 className="font-serif text-base font-bold text-slate-900">
                        {book.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        Penulis: <strong>{book.author}</strong> — {book.synopsis}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleClaimBook(book)}
                        className="px-4 py-2.5 text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ambil Tugas &amp; Mulai
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 3: BAYARAN & PENCAIRAN HONORARIUM */}
      {/* ================================================================= */}
      {activeView === 'payouts' && (
        <div className="space-y-6">
          {/* Rate Card Summary */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Rincian Honorarium Admin Freelance per Fase
                </h3>
                <p className="text-xs text-slate-500">
                  Honorarium dibayarkan bertahap setelah setiap fase pekerjaan operasional selesai diverifikasi.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {createDefaultFreelanceStages(0, 0).map(st => (
                <div
                  key={st.stageKey}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1"
                >
                  <div className="text-[11px] font-mono text-slate-500">Fase 0{st.order}</div>
                  <div className="text-xs font-semibold text-slate-800 leading-snug min-h-[32px]">
                    {st.title}
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 tabular-nums pt-1">
                    Rp {st.feeAmount.toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                <div className="text-[11px] font-mono text-amber-800 flex items-center gap-1">
                  <Award className="h-3 w-3" /> Bonus
                </div>
                <div className="text-xs font-semibold text-slate-800 leading-snug min-h-[32px]">
                  Publikasi Tuntas Tepat Waktu
                </div>
                <div className="text-sm font-mono font-bold text-amber-800 tabular-nums pt-1">
                  Rp {DEFAULT_FREELANCE_BONUS.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </div>

          {/* Payout Ledger Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Buku Besar Klaim &amp; Pencairan Honorarium
                </h3>
                <p className="text-xs text-slate-500">
                  Verifikasi klaim fase yang telah diselesaikan admin freelance dan catat bukti transfer pembayaran.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'pending_review', label: 'Menunggu Bayaran' },
                    { id: 'paid', label: 'Sudah Dibayar' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPayoutStatusFilter(tab.id as any)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        payoutStatusFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {isOwner && kpiStats.pendingCount > 0 && (
                  <button
                    type="button"
                    onClick={handlePayAllPending}
                    className="px-4 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Banknote className="h-4 w-4" />
                    <span>Bayar Semua ({kpiStats.pendingCount})</span>
                  </button>
                )}
              </div>
            </div>

            {visiblePayouts.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                Belum ada riwayat klaim honorarium pada filter yang dipilih.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                      <th className="py-3 px-4">ID &amp; Tanggal</th>
                      <th className="py-3 px-4">Buku &amp; Fase Pekerjaan</th>
                      <th className="py-3 px-4">Admin Freelance &amp; Rekening</th>
                      <th className="py-3 px-4 text-right">Nominal Honor</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {visiblePayouts.map(record => (
                      <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{record.id}</div>
                          <div className="text-[11px] text-slate-500">{record.requestedAt}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 line-clamp-1">
                            {record.bookId} · {record.bookTitle}
                          </div>
                          <div className="text-[11px] text-slate-500">{record.stageTitle}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">{record.freelancerName}</div>
                          <div className="text-[11px] text-slate-500 font-mono">{record.bankInfo}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                          Rp {record.amount.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {record.status === 'paid' ? (
                            <div className="text-emerald-700 font-semibold">
                              Lunas · <span className="font-mono text-[11px]">{record.transferRef}</span>
                            </div>
                          ) : (
                            <div className="text-amber-700 font-semibold">
                              Menunggu Pencairan Owner
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {record.status === 'pending_review' ? (
                            isOwner ? (
                              <button
                                type="button"
                                onClick={() => handlePayPayout(record)}
                                className="px-3 py-1.5 text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg transition-colors cursor-pointer"
                              >
                                Verifikasi &amp; Transfer
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-amber-700">
                                Menunggu Transfer
                              </span>
                            )
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSlipRecord(record)}
                              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                            >
                              Lihat Slip
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PAYOUT SLIP MODAL */}
      {/* ================================================================= */}
      {slipRecord && (
        <div className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs text-slate-500">Pradina Pustaka · Bukti Pembayaran</span>
                <h4 className="font-serif text-lg font-bold text-slate-900">
                  Slip Honorarium Admin Freelance
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSlipRecord(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                aria-label="Tutup slip"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Nomor Slip</span>
                <span className="font-mono font-semibold text-slate-900">{slipRecord.id}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Referensi Transfer</span>
                <span className="font-mono font-semibold text-emerald-700">
                  {slipRecord.transferRef || '-'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Tanggal Dibayar</span>
                <span className="font-mono text-slate-900">{slipRecord.paidAt || '-'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Penerima</span>
                <span className="font-semibold text-slate-900">{slipRecord.freelancerName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Rekening Tujuan</span>
                <span className="font-mono text-slate-800">{slipRecord.bankInfo}</span>
              </div>
              <div className="py-1.5 border-b border-slate-100 space-y-0.5">
                <span className="text-slate-500 block">Buku &amp; Pekerjaan</span>
                <span className="font-semibold text-slate-900 block">
                  {slipRecord.bookId} · {slipRecord.bookTitle}
                </span>
                <span className="text-slate-600 block">{slipRecord.stageTitle}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="font-bold text-slate-700">Total Ditransfer</span>
                <span className="text-lg font-mono font-bold text-emerald-700 tabular-nums">
                  Rp {slipRecord.amount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSlipRecord(null)}
                className="px-4 py-2 text-xs font-semibold bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl transition-colors cursor-pointer"
              >
                Tutup Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
