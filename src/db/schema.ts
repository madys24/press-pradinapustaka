import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull().default('Pengguna Pradina'),
  role: text('role').notNull().default('author'),
  specialty: text('specialty'),
  bankInfo: text('bank_info'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const bookProjects = pgTable('book_projects', {
  id: text('id').primaryKey(),
  slug: text('slug'),
  title: text('title').notNull(),
  author: text('author').notNull(),
  coAuthorsJson: jsonb('co_authors_json').$type<string[]>().notNull().default([]),
  type: text('type').notNull().default('mandiri'),
  genre: text('genre').notNull(),
  coverImage: text('cover_image'),
  synopsis: text('synopsis').notNull(),
  currentStep: integer('current_step').notNull().default(1),
  startDate: text('start_date').notNull(),
  targetCompleteDate: text('target_complete_date').notNull(),
  percentage: integer('percentage').notNull().default(10),
  editorNote: text('editor_note'),
  pricePrint: integer('price_print').default(0),
  priceEbook: integer('price_ebook').default(0),
  isbnStatus: text('isbn_status').default('pengajuan'),
  isbnNumber: text('isbn_number'),
  ratings: real('ratings').default(4.8),
  salesCountPrint: integer('sales_count_print').default(0),
  salesCountEbook: integer('sales_count_ebook').default(0),
  authorBio: text('author_bio'),
  authorPhoto: text('author_photo'),
  authorCitationsJson: jsonb('author_citations_json').$type<string[]>().notNull().default([]),
  previewPagesJson: jsonb('preview_pages_json')
    .$type<{ title: string; content: string }[]>()
    .notNull()
    .default([]),
  milestonesJson: jsonb('milestones_json').$type<unknown[]>().notNull().default([]),
  updatesLogJson: jsonb('updates_log_json').$type<unknown[]>().notNull().default([]),
  commentsJson: jsonb('comments_json').$type<unknown[]>().notNull().default([]),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const collabProjects = pgTable('collab_projects', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  genre: text('genre').notNull(),
  synopsis: text('synopsis').notNull(),
  coverImage: text('cover_image').notNull(),
  editorName: text('editor_name').notNull(),
  slotsTotal: integer('slots_total').notNull(),
  slotsFilled: integer('slots_filled').notNull().default(0),
  feePerSlot: integer('fee_per_slot').notNull(),
  benefitsJson: jsonb('benefits_json').$type<string[]>().notNull().default([]),
  registeredAuthorsJson: jsonb('registered_authors_json').$type<string[]>().notNull().default([]),
  status: text('status').notNull().default('open'),
  targetPublishDate: text('target_publish_date').notNull(),
  chaptersJson: jsonb('chapters_json').$type<unknown[]>().notNull().default([]),
});

export const publishPackages = pgTable('publish_packages', {
  id: text('id').primaryKey(),
  packageName: text('package_name').notNull(),
  price: integer('price').notNull(),
  featuresJson: jsonb('features_json').$type<string[]>().notNull().default([]),
  isPopular: boolean('is_popular').notNull().default(false),
  targetDays: integer('target_days').notNull().default(21),
});

export const hkiRegistrations = pgTable('hki_registrations', {
  id: text('id').primaryKey(),
  bookId: text('book_id'),
  title: text('title').notNull(),
  creationSubType: text('creation_sub_type').notNull(),
  holderCategory: text('holder_category').notNull(),
  holderName: text('holder_name').notNull(),
  holderTaxId: text('holder_tax_id'),
  firstPublishedDate: text('first_published_date').notNull(),
  firstPublishedCity: text('first_published_city').notNull(),
  description: text('description').notNull(),
  driveFolderUrl: text('drive_folder_url'),
  creatorsJson: jsonb('creators_json').$type<unknown[]>().notNull().default([]),
  checklistJson: jsonb('checklist_json').$type<Record<string, boolean>>().notNull().default({}),
  status: text('status').notNull().default('menunggu_verifikasi'),
  ecNumber: text('ec_number'),
  submittedAt: text('submitted_at').notNull(),
  notes: text('notes'),
});

export const salesTransactions = pgTable('sales_transactions', {
  id: text('id').primaryKey(),
  bookId: text('book_id').notNull(),
  bookTitle: text('book_title').notNull(),
  buyerName: text('buyer_name').notNull(),
  type: text('type').notNull(),
  amount: integer('amount').notNull(),
  date: text('date').notNull(),
  status: text('status').notNull().default('success'),
  source: text('source').default('pradina'),
});

export const freelanceAssignments = pgTable('freelance_assignments', {
  id: text('id').primaryKey(),
  bookId: text('book_id').notNull(),
  freelancerName: text('freelancer_name').notNull(),
  freelancerBank: text('freelancer_bank').notNull(),
  packageName: text('package_name').notNull(),
  assignedDate: text('assigned_date').notNull(),
  deadlineDate: text('deadline_date').notNull(),
  onTimeBonus: integer('on_time_bonus').notNull().default(0),
  bonusStatus: text('bonus_status').notNull().default('pending'),
  stagesJson: jsonb('stages_json').$type<unknown[]>().notNull().default([]),
  mouNumber: text('mou_number'),
  turnitinScore: integer('turnitin_score'),
  hkiNumber: text('hki_number'),
  printSpecsJson: jsonb('print_specs_json').$type<Record<string, unknown>>().notNull().default({}),
  publicationChannelsJson: jsonb('publication_channels_json').$type<string[]>().notNull().default([]),
});

export const freelancePayouts = pgTable('freelance_payouts', {
  id: text('id').primaryKey(),
  assignmentId: text('assignment_id').notNull(),
  bookId: text('book_id').notNull(),
  bookTitle: text('book_title').notNull(),
  freelancerName: text('freelancer_name').notNull(),
  bankInfo: text('bank_info').notNull(),
  stageKey: text('stage_key').notNull(),
  stageTitle: text('stage_title').notNull(),
  amount: integer('amount').notNull(),
  requestedAt: text('requested_at').notNull(),
  paidAt: text('paid_at'),
  status: text('status').notNull().default('pending_review'),
  transferRef: text('transfer_ref'),
});

export const portalTeamAccounts = pgTable('portal_team_accounts', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  username: text('username').notNull().unique(),
  accessCodeHash: text('access_code_hash').notNull(),
  role: text('role').notNull().default('author'),
  specialty: text('specialty'),
  bankInfo: text('bank_info'),
  active: boolean('active').notNull().default(true),
  createdAt: text('created_at').notNull(),
});

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
