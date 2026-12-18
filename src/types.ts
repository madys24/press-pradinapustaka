export interface ProgressMilestone {
  step: number;
  title: string;
  description: string;
  status: 'completed' | 'ongoing' | 'pending';
  updatedAt?: string;
  updatedBy?: string;
  notes?: string;
}

export interface BookProject {
  id: string; // e.g., PP-2026-001
  slug?: string; // Optional custom slug for /product/<slug>
  title: string;
  author: string;
  coAuthors?: string[];
  type: 'mandiri' | 'kolaborasi';
  genre: string;
  coverImage?: string;
  synopsis: string;
  currentStep: number; // 1 to 9
  startDate: string;
  targetCompleteDate: string;
  percentage: number;
  milestones: ProgressMilestone[];
  editorNote?: string;
  updatesLog: {
    date: string;
    message: string;
    iconType: 'document' | 'edit' | 'legal' | 'print' | 'check';
  }[];
  comments: {
    id: string;
    sender: 'author' | 'editor';
    senderName: string;
    message: string;
    timestamp: string;
  }[];
  // Extended fields for Catalog, ISBN, Sales & Authors
  pricePrint?: number;
  priceEbook?: number;
  isbnStatus?: 'terbit' | 'pengajuan' | 'tidak';
  isbnNumber?: string;
  ratings?: number;
  salesCountPrint?: number;
  salesCountEbook?: number;
  authorBio?: string;
  authorPhoto?: string;
  authorCitations?: string[];
  previewPages?: { title: string; content: string }[];
}

export interface CollabChapter {
  id: string;
  title: string;
  assignedAuthor?: string; // The author assigned to this chapter
  subChapters?: {
    title: string;
    description?: string; // Keterangan/penjelasan sub bab
  }[];
}

export interface CollabProject {
  id: string;
  title: string;
  genre: string;
  synopsis: string;
  coverImage: string;
  editorName: string;
  slotsTotal: number;
  slotsFilled: number;
  feePerSlot: number; // For collaborative projects with joint contributions
  benefits: string[];
  registeredAuthors: string[];
  status: 'open' | 'review' | 'closed';
  targetPublishDate: string;
  chapters?: CollabChapter[];
}

export interface PublishPackage {
  id: string;
  packageName: string;
  price: number;
  features: string[];
  isPopular?: boolean;
  targetDays: number;
}

export interface SalesTransaction {
  id: string;
  bookId: string;
  bookTitle: string;
  buyerName: string;
  type: 'cetak' | 'ebook';
  amount: number;
  date: string;
  status: 'pending' | 'success';
  source?: 'pradina' | 'playbook' | 'tokopedia' | 'shopee' | 'gramedia' | 'lainnya'; // Multi-channel bookstore source
}

export type FreelanceStageKey =
  | 'inisiasi_mou'
  | 'editing_proofread'
  | 'layout_cover'
  | 'isbn_hki'
  | 'cetak_pod'
  | 'publikasi_distribusi';

export type FreelanceStageStatus =
  | 'locked'
  | 'in_progress'
  | 'pending_review'
  | 'paid';

export interface FreelanceTaskChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface FreelanceStageProgress {
  stageKey: FreelanceStageKey;
  order: number;
  title: string;
  subtitle: string;
  mappedSteps: number[];
  feeAmount: number;
  status: FreelanceStageStatus;
  checklist: FreelanceTaskChecklistItem[];
  deliverableNote?: string;
  completedAt?: string;
  paidAt?: string;
  paymentRef?: string;
}

export interface FreelancePrintSpecs {
  paperType: string;
  bindingType: string;
  bookSize: string;
  pageCount: number;
  printQty: number;
  trackingResi?: string;
}

export interface FreelanceBookAssignment {
  id: string;
  bookId: string;
  freelancerName: string;
  freelancerBank: string;
  packageName: string;
  assignedDate: string;
  deadlineDate: string;
  onTimeBonus: number;
  bonusStatus: 'pending' | 'pending_review' | 'paid';
  stages: FreelanceStageProgress[];
  mouNumber?: string;
  turnitinScore?: number;
  hkiNumber?: string;
  printSpecs: FreelancePrintSpecs;
  publicationChannels: string[];
}

export interface FreelancePayoutRecord {
  id: string;
  assignmentId: string;
  bookId: string;
  bookTitle: string;
  freelancerName: string;
  bankInfo: string;
  stageKey: FreelanceStageKey | 'bonus_tepat_waktu';
  stageTitle: string;
  amount: number;
  requestedAt: string;
  paidAt?: string;
  status: 'pending_review' | 'paid';
  transferRef?: string;
}

export type UserRole = 'owner_admin' | 'admin_freelance' | 'editor' | 'author';

export interface PortalUser {
  id: string;
  name: string;
  username: string;
  accessCode: string;
  role: UserRole;
  specialty?: string;
  bankInfo?: string;
  active: boolean;
  createdAt: string;
}

export interface HkiCreator {
  name: string;
  nik: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface HkiRegistration {
  id: string;
  bookId?: string;
  title: string;
  creationSubType:
    | 'Buku'
    | 'Buku Ajar'
    | 'Monograf'
    | 'Buku Referensi'
    | 'Modul / Panduan Praktikum'
    | 'Karya Tulis Lainnya';
  holderCategory: 'Perorangan' | 'Institusi Pendidikan / Litbang' | 'Penerbit';
  holderName: string;
  holderTaxId?: string;
  firstPublishedDate: string;
  firstPublishedCity: string;
  description: string;
  driveFolderUrl?: string;
  creators: HkiCreator[];
  checklist: {
    ktpAllCreators: boolean;
    fullPdfManuscript: boolean;
    hkiStatementSigned: boolean;
    transferLetterIfNeeded: boolean;
  };
  status: 'menunggu_verifikasi' | 'proses_djki' | 'terbit';
  ecNumber?: string;
  submittedAt: string;
  notes?: string;
}

export type DocumentTemplateType =
  | 'permohonan_isbn'
  | 'keaslian_isbn'
  | 'keaslian_haki'
  | 'pengalihan_haki'
  | 'loa'
  | 'keterangan_terbit'
  | 'sertifikat'
  | 'invoice'
  | 'mou_penerbitan';

export interface DocumentPrefillPayload {
  docType?: DocumentTemplateType;
  bookId?: string;
  title?: string;
  authorName?: string;
  coAuthors?: string;
  authorAddress?: string;
  authorNik?: string;
  authorEmail?: string;
  authorPhone?: string;
  institution?: string;
  isbn?: string;
  pages?: number;
  bookSize?: string;
  publishDate?: string;
  publishCity?: string;
  creationSubType?: string;
  packageName?: string;
  invoiceAmount?: number;
  certificateRole?: string;
}

