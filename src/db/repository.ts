import crypto from 'crypto';
import { eq, desc } from 'drizzle-orm';
import { db } from './index.ts';
import {
  appSettings,
  bookProjects,
  collabProjects,
  freelanceAssignments,
  freelancePayouts,
  hkiRegistrations,
  portalTeamAccounts,
  publishPackages,
  salesTransactions,
  users,
} from './schema.ts';
import {
  INITIAL_BOOK_PROJECTS,
  INITIAL_COLLAB_PROJECTS,
  INITIAL_HKI_REGISTRATIONS,
  PUBLISH_PACKAGES,
} from '../mockData.ts';
import type {
  BookProject,
  CollabProject,
  FreelanceBookAssignment,
  FreelancePayoutRecord,
  HkiRegistration,
  PortalUser,
  PublishPackage,
  SalesTransaction,
  UserRole,
} from '../types.ts';

const OWNER_EMAIL = 'androsendy@gmail.com';
const MAX_FREELANCE_FEE_PER_BOOK = 200000;

function sanitizeHttpOrAssetUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return null;
  }
  return null;
}

function hashAccessCode(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export async function ensureSeedData(): Promise<void> {
  try {
    const existingBooks = await db.select({ id: bookProjects.id }).from(bookProjects).limit(1);
    if (existingBooks.length === 0) {
      for (const b of INITIAL_BOOK_PROJECTS) {
        await db
          .insert(bookProjects)
          .values({
            id: b.id,
            slug: b.slug ?? null,
            title: b.title,
            author: b.author,
            coAuthorsJson: b.coAuthors ?? [],
            type: b.type,
            genre: b.genre,
            coverImage: b.coverImage ?? null,
            synopsis: b.synopsis,
            currentStep: b.currentStep,
            startDate: b.startDate,
            targetCompleteDate: b.targetCompleteDate,
            percentage: b.percentage,
            editorNote: b.editorNote ?? '',
            pricePrint: b.pricePrint ?? 0,
            priceEbook: b.priceEbook ?? 0,
            isbnStatus: b.isbnStatus ?? 'pengajuan',
            isbnNumber: b.isbnNumber ?? '',
            ratings: b.ratings ?? 4.8,
            salesCountPrint: b.salesCountPrint ?? 0,
            salesCountEbook: b.salesCountEbook ?? 0,
            authorBio: b.authorBio ?? '',
            authorPhoto: b.authorPhoto ?? null,
            authorCitationsJson: b.authorCitations ?? [],
            previewPagesJson: b.previewPages ?? [],
            milestonesJson: b.milestones ?? [],
            updatesLogJson: b.updatesLog ?? [],
            commentsJson: b.comments ?? [],
          })
          .onConflictDoNothing();
      }
    }

    const existingPackages = await db.select({ id: publishPackages.id }).from(publishPackages).limit(1);
    if (existingPackages.length === 0) {
      for (const p of PUBLISH_PACKAGES) {
        await db
          .insert(publishPackages)
          .values({
            id: p.id,
            packageName: p.packageName,
            price: p.price,
            featuresJson: p.features,
            isPopular: Boolean(p.isPopular),
            targetDays: p.targetDays,
          })
          .onConflictDoNothing();
      }
    }

    const existingCollab = await db.select({ id: collabProjects.id }).from(collabProjects).limit(1);
    if (existingCollab.length === 0) {
      for (const c of INITIAL_COLLAB_PROJECTS) {
        await db
          .insert(collabProjects)
          .values({
            id: c.id,
            title: c.title,
            genre: c.genre,
            synopsis: c.synopsis,
            coverImage: c.coverImage,
            editorName: c.editorName,
            slotsTotal: c.slotsTotal,
            slotsFilled: c.slotsFilled,
            feePerSlot: c.feePerSlot,
            benefitsJson: c.benefits,
            registeredAuthorsJson: c.registeredAuthors,
            status: c.status,
            targetPublishDate: c.targetPublishDate,
            chaptersJson: c.chapters ?? [],
          })
          .onConflictDoNothing();
      }
    }

    const existingHki = await db.select({ id: hkiRegistrations.id }).from(hkiRegistrations).limit(1);
    if (existingHki.length === 0) {
      for (const h of INITIAL_HKI_REGISTRATIONS) {
        await db
          .insert(hkiRegistrations)
          .values({
            id: h.id,
            bookId: h.bookId ?? null,
            title: h.title,
            creationSubType: h.creationSubType,
            holderCategory: h.holderCategory,
            holderName: h.holderName,
            holderTaxId: h.holderTaxId ?? null,
            firstPublishedDate: h.firstPublishedDate,
            firstPublishedCity: h.firstPublishedCity,
            description: h.description,
            driveFolderUrl: h.driveFolderUrl ?? null,
            creatorsJson: h.creators,
            checklistJson: h.checklist,
            status: h.status,
            ecNumber: h.ecNumber ?? null,
            submittedAt: h.submittedAt,
            notes: h.notes ?? null,
          })
          .onConflictDoNothing();
      }
    }

    await db
      .insert(appSettings)
      .values([
        { key: 'royalty_percentage', value: '45' },
        { key: 'print_base_cost', value: '35000' },
      ])
      .onConflictDoNothing();
  } catch (error) {
    console.error('Database seed initialization failed:', error);
    throw new Error('Database initialization failed. Please try again later.', { cause: error });
  }
}

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);

    let resolvedRole: UserRole = 'author';
    let resolvedName = displayName?.trim() || cleanEmail.split('@')[0] || 'Pengguna Pradina';

    if (existing[0]) {
      resolvedRole = existing[0].role as UserRole;
      resolvedName = existing[0].name || resolvedName;
    } else {
      if (cleanEmail === OWNER_EMAIL) {
        resolvedRole = 'owner_admin';
      } else {
        const owners = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.role, 'owner_admin'))
          .limit(1);
        if (owners.length === 0) {
          resolvedRole = 'owner_admin';
        } else {
          const teamMatch = await db
            .select()
            .from(portalTeamAccounts)
            .where(eq(portalTeamAccounts.username, cleanEmail))
            .limit(1);
          if (teamMatch[0] && teamMatch[0].active) {
            resolvedRole = teamMatch[0].role as UserRole;
            resolvedName = teamMatch[0].name;
          }
        }
      }
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email: cleanEmail,
        name: resolvedName,
        role: resolvedRole,
        active: true,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: cleanEmail },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

function mapBookRow(r: typeof bookProjects.$inferSelect): BookProject {
  return {
    id: r.id,
    slug: r.slug ?? undefined,
    title: r.title,
    author: r.author,
    coAuthors: r.coAuthorsJson ?? [],
    type: (r.type as 'mandiri' | 'kolaborasi') || 'mandiri',
    genre: r.genre,
    coverImage: r.coverImage ?? undefined,
    synopsis: r.synopsis,
    currentStep: r.currentStep,
    startDate: r.startDate,
    targetCompleteDate: r.targetCompleteDate,
    percentage: r.percentage,
    editorNote: r.editorNote ?? undefined,
    pricePrint: r.pricePrint ?? 0,
    priceEbook: r.priceEbook ?? 0,
    isbnStatus: (r.isbnStatus as 'terbit' | 'pengajuan' | 'tidak') ?? 'pengajuan',
    isbnNumber: r.isbnNumber ?? undefined,
    ratings: r.ratings ?? 4.8,
    salesCountPrint: r.salesCountPrint ?? 0,
    salesCountEbook: r.salesCountEbook ?? 0,
    authorBio: r.authorBio ?? undefined,
    authorPhoto: r.authorPhoto ?? undefined,
    authorCitations: r.authorCitationsJson ?? [],
    previewPages: r.previewPagesJson ?? [],
    milestones: (r.milestonesJson as BookProject['milestones']) ?? [],
    updatesLog: (r.updatesLogJson as BookProject['updatesLog']) ?? [],
    comments: (r.commentsJson as BookProject['comments']) ?? [],
  };
}

export async function getPublicBootstrapData() {
  try {
    await ensureSeedData();
    const [booksRows, collabRows, packageRows, hkiRows, settingRows] = await Promise.all([
      db.select().from(bookProjects).orderBy(desc(bookProjects.startDate)),
      db.select().from(collabProjects).orderBy(desc(collabProjects.targetPublishDate)),
      db.select().from(publishPackages),
      db.select().from(hkiRegistrations).orderBy(desc(hkiRegistrations.submittedAt)),
      db.select().from(appSettings),
    ]);

    const settingsMap = Object.fromEntries(settingRows.map((s) => [s.key, s.value]));

    return {
      bookProjects: booksRows.map(mapBookRow),
      collabProjects: collabRows.map(
        (c): CollabProject => ({
          id: c.id,
          title: c.title,
          genre: c.genre,
          synopsis: c.synopsis,
          coverImage: c.coverImage,
          editorName: c.editorName,
          slotsTotal: c.slotsTotal,
          slotsFilled: c.slotsFilled,
          feePerSlot: c.feePerSlot,
          benefits: c.benefitsJson ?? [],
          registeredAuthors: c.registeredAuthorsJson ?? [],
          status: (c.status as 'open' | 'review' | 'closed') || 'open',
          targetPublishDate: c.targetPublishDate,
          chapters: (c.chaptersJson as CollabProject['chapters']) ?? [],
        }),
      ),
      publishPackages: packageRows.map(
        (p): PublishPackage => ({
          id: p.id,
          packageName: p.packageName,
          price: p.price,
          features: p.featuresJson ?? [],
          isPopular: p.isPopular,
          targetDays: p.targetDays,
        }),
      ),
      hkiRegistrations: hkiRows.map(
        (h): HkiRegistration => ({
          id: h.id,
          bookId: h.bookId ?? undefined,
          title: h.title,
          creationSubType: h.creationSubType as HkiRegistration['creationSubType'],
          holderCategory: h.holderCategory as HkiRegistration['holderCategory'],
          holderName: h.holderName,
          holderTaxId: h.holderTaxId ?? undefined,
          firstPublishedDate: h.firstPublishedDate,
          firstPublishedCity: h.firstPublishedCity,
          description: h.description,
          driveFolderUrl: h.driveFolderUrl ?? undefined,
          creators: (h.creatorsJson as HkiRegistration['creators']) ?? [],
          checklist: (h.checklistJson as HkiRegistration['checklist']) ?? {
            ktpAllCreators: false,
            fullPdfManuscript: false,
            hkiStatementSigned: false,
            transferLetterIfNeeded: false,
          },
          status: h.status as HkiRegistration['status'],
          ecNumber: h.ecNumber ?? undefined,
          submittedAt: h.submittedAt,
          notes: h.notes ?? undefined,
        }),
      ),
      royaltyPercentage: Number(settingsMap['royalty_percentage'] ?? 45),
      printBaseCost: Number(settingsMap['print_base_cost'] ?? 35000),
    };
  } catch (error) {
    console.error('Failed loading public bootstrap data:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getPortalSyncData(role: UserRole, userName: string) {
  try {
    const publicData = await getPublicBootstrapData();
    const txRows = await db.select().from(salesTransactions).orderBy(desc(salesTransactions.date));
    const transactions: SalesTransaction[] = txRows.map((t) => ({
      id: t.id,
      bookId: t.bookId,
      bookTitle: t.bookTitle,
      buyerName: t.buyerName,
      type: (t.type as 'cetak' | 'ebook') || 'cetak',
      amount: t.amount,
      date: t.date,
      status: (t.status as 'pending' | 'success') || 'success',
      source: (t.source as SalesTransaction['source']) || 'pradina',
    }));

    let assignments: FreelanceBookAssignment[] = [];
    let payouts: FreelancePayoutRecord[] = [];
    let portalUsers: PortalUser[] = [];

    if (role === 'owner_admin' || role === 'admin_freelance') {
      const [assignRows, payoutRows] = await Promise.all([
        db.select().from(freelanceAssignments),
        db.select().from(freelancePayouts).orderBy(desc(freelancePayouts.requestedAt)),
      ]);

      assignments = assignRows
        .filter((a) => role === 'owner_admin' || a.freelancerName.toLowerCase() === userName.toLowerCase())
        .map((a) => ({
          id: a.id,
          bookId: a.bookId,
          freelancerName: a.freelancerName,
          freelancerBank: a.freelancerBank,
          packageName: a.packageName,
          assignedDate: a.assignedDate,
          deadlineDate: a.deadlineDate,
          onTimeBonus: a.onTimeBonus,
          bonusStatus: a.bonusStatus as FreelanceBookAssignment['bonusStatus'],
          stages: (a.stagesJson as FreelanceBookAssignment['stages']) ?? [],
          mouNumber: a.mouNumber ?? undefined,
          turnitinScore: a.turnitinScore ?? undefined,
          hkiNumber: a.hkiNumber ?? undefined,
          printSpecs: (a.printSpecsJson as unknown as FreelanceBookAssignment['printSpecs']) ?? {
            paperType: 'Bookpaper 57gsm',
            bindingType: 'Perfect Binding',
            bookSize: 'UNESCO (15.5 x 23 cm)',
            pageCount: 150,
            printQty: 15,
          },
          publicationChannels: a.publicationChannelsJson ?? [],
        }));

      payouts = payoutRows
        .filter((p) => role === 'owner_admin' || p.freelancerName.toLowerCase() === userName.toLowerCase())
        .map((p) => ({
          id: p.id,
          assignmentId: p.assignmentId,
          bookId: p.bookId,
          bookTitle: p.bookTitle,
          freelancerName: p.freelancerName,
          bankInfo: p.bankInfo,
          stageKey: p.stageKey as FreelancePayoutRecord['stageKey'],
          stageTitle: p.stageTitle,
          amount: p.amount,
          requestedAt: p.requestedAt,
          paidAt: p.paidAt ?? undefined,
          status: p.status as 'pending_review' | 'paid',
          transferRef: p.transferRef ?? undefined,
        }));
    }

    if (role === 'owner_admin') {
      const [dbUsers, teamRows] = await Promise.all([
        db.select().from(users),
        db.select().from(portalTeamAccounts),
      ]);
      const seen = new Set<string>();
      for (const u of dbUsers) {
        seen.add(u.email.toLowerCase());
        portalUsers.push({
          id: `USR-${u.id}`,
          name: u.name,
          username: u.email,
          accessCode: '',
          role: u.role as UserRole,
          specialty: u.specialty ?? undefined,
          bankInfo: u.bankInfo ?? undefined,
          active: u.active,
          createdAt: (u.createdAt ?? new Date()).toISOString().slice(0, 10),
        });
      }
      for (const t of teamRows) {
        if (!seen.has(t.username.toLowerCase())) {
          portalUsers.push({
            id: t.id,
            name: t.name,
            username: t.username,
            accessCode: '',
            role: t.role as UserRole,
            specialty: t.specialty ?? undefined,
            bankInfo: t.bankInfo ?? undefined,
            active: t.active,
            createdAt: t.createdAt,
          });
        }
      }
    }

    return {
      ...publicData,
      transactions,
      freelanceAssignments: assignments,
      freelancePayouts: payouts,
      portalUsers,
    };
  } catch (error) {
    console.error('Failed loading portal sync data:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function insertPublicManuscript(book: BookProject) {
  try {
    await db.insert(bookProjects).values({
      id: book.id,
      slug: book.slug ?? null,
      title: book.title,
      author: book.author,
      coAuthorsJson: book.coAuthors ?? [],
      type: book.type,
      genre: book.genre,
      coverImage: sanitizeHttpOrAssetUrl(book.coverImage),
      synopsis: book.synopsis,
      currentStep: book.currentStep ?? 1,
      startDate: book.startDate,
      targetCompleteDate: book.targetCompleteDate,
      percentage: book.percentage ?? 10,
      editorNote: book.editorNote ?? '',
      pricePrint: book.pricePrint ?? 0,
      priceEbook: book.priceEbook ?? 0,
      isbnStatus: book.isbnStatus ?? 'pengajuan',
      isbnNumber: book.isbnNumber ?? '',
      ratings: book.ratings ?? 4.8,
      salesCountPrint: book.salesCountPrint ?? 0,
      salesCountEbook: book.salesCountEbook ?? 0,
      authorBio: book.authorBio ?? '',
      authorPhoto: sanitizeHttpOrAssetUrl(book.authorPhoto),
      authorCitationsJson: book.authorCitations ?? [],
      previewPagesJson: book.previewPages ?? [],
      milestonesJson: book.milestones ?? [],
      updatesLogJson: book.updatesLog ?? [],
      commentsJson: book.comments ?? [],
    });
  } catch (error) {
    console.error('Failed inserting manuscript:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function upsertBooks(booksList: BookProject[]) {
  try {
    await db.transaction(async (tx) => {
      for (const b of booksList) {
        const values = {
          id: b.id,
          slug: b.slug ?? null,
          title: b.title,
          author: b.author,
          coAuthorsJson: b.coAuthors ?? [],
          type: b.type,
          genre: b.genre,
          coverImage: sanitizeHttpOrAssetUrl(b.coverImage),
          synopsis: b.synopsis,
          currentStep: b.currentStep,
          startDate: b.startDate,
          targetCompleteDate: b.targetCompleteDate,
          percentage: b.percentage,
          editorNote: b.editorNote ?? '',
          pricePrint: b.pricePrint ?? 0,
          priceEbook: b.priceEbook ?? 0,
          isbnStatus: b.isbnStatus ?? 'pengajuan',
          isbnNumber: b.isbnNumber ?? '',
          ratings: b.ratings ?? 4.8,
          salesCountPrint: b.salesCountPrint ?? 0,
          salesCountEbook: b.salesCountEbook ?? 0,
          authorBio: b.authorBio ?? '',
          authorPhoto: sanitizeHttpOrAssetUrl(b.authorPhoto),
          authorCitationsJson: b.authorCitations ?? [],
          previewPagesJson: b.previewPages ?? [],
          milestonesJson: b.milestones ?? [],
          updatesLogJson: b.updatesLog ?? [],
          commentsJson: b.comments ?? [],
          updatedAt: new Date(),
        };
        await tx
          .insert(bookProjects)
          .values(values)
          .onConflictDoUpdate({ target: bookProjects.id, set: values });
      }
    });
  } catch (error) {
    console.error('Failed updating books:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function appendBookComment(
  bookId: string,
  sender: 'author' | 'editor',
  senderName: string,
  message: string,
) {
  try {
    const existing = await db.select().from(bookProjects).where(eq(bookProjects.id, bookId)).limit(1);
    if (!existing[0]) return;
    const currentComments = (existing[0].commentsJson as BookProject['comments']) ?? [];
    const nextComment = {
      id: `${currentComments.length + 1}`,
      sender,
      senderName,
      message,
      timestamp: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5),
    };
    await db
      .update(bookProjects)
      .set({ commentsJson: [...currentComments, nextComment], updatedAt: new Date() })
      .where(eq(bookProjects.id, bookId));
  } catch (error) {
    console.error('Failed appending book comment:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function upsertCollabProjects(list: CollabProject[]) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(collabProjects);
      for (const c of list) {
        await tx.insert(collabProjects).values({
          id: c.id,
          title: c.title,
          genre: c.genre,
          synopsis: c.synopsis,
          coverImage: sanitizeHttpOrAssetUrl(c.coverImage) || '/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png',
          editorName: c.editorName,
          slotsTotal: c.slotsTotal,
          slotsFilled: c.slotsFilled,
          feePerSlot: c.feePerSlot,
          benefitsJson: c.benefits ?? [],
          registeredAuthorsJson: c.registeredAuthors ?? [],
          status: c.status,
          targetPublishDate: c.targetPublishDate,
          chaptersJson: c.chapters ?? [],
        });
      }
    });
  } catch (error) {
    console.error('Failed saving collab projects:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function registerCollabContributor(projectId: string, authorName: string, chapterId: string) {
  try {
    await db.transaction(async (tx) => {
      const rows = await tx.select().from(collabProjects).where(eq(collabProjects.id, projectId)).limit(1);
      const proj = rows[0];
      if (!proj) return;
      const newSlotsFilled = Math.min(proj.slotsTotal, proj.slotsFilled + 1);
      const status = newSlotsFilled === proj.slotsTotal ? 'closed' : 'open';
      const chapters = ((proj.chaptersJson as CollabProject['chapters']) ?? []).map((ch) =>
        ch.id === chapterId ? { ...ch, assignedAuthor: authorName } : ch,
      );
      await tx
        .update(collabProjects)
        .set({
          slotsFilled: newSlotsFilled,
          registeredAuthorsJson: [...(proj.registeredAuthorsJson ?? []), authorName],
          status,
          chaptersJson: chapters,
        })
        .where(eq(collabProjects.id, projectId));
    });
  } catch (error) {
    console.error('Failed registering contributor:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function upsertPackages(list: PublishPackage[]) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(publishPackages);
      for (const p of list) {
        await tx.insert(publishPackages).values({
          id: p.id,
          packageName: p.packageName,
          price: p.price,
          featuresJson: p.features ?? [],
          isPopular: Boolean(p.isPopular),
          targetDays: p.targetDays,
        });
      }
    });
  } catch (error) {
    console.error('Failed updating packages:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function insertTransaction(txRecord: SalesTransaction) {
  try {
    await db.insert(salesTransactions).values({
      id: txRecord.id,
      bookId: txRecord.bookId,
      bookTitle: txRecord.bookTitle,
      buyerName: txRecord.buyerName,
      type: txRecord.type,
      amount: Math.max(0, Number(txRecord.amount || 0)),
      date: txRecord.date,
      status: txRecord.status,
      source: txRecord.source ?? 'pradina',
    });
  } catch (error) {
    console.error('Failed recording sales transaction:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function upsertHkiRegistrations(list: HkiRegistration[]) {
  try {
    await db.transaction(async (tx) => {
      for (const h of list) {
        const values = {
          id: h.id,
          bookId: h.bookId ?? null,
          title: h.title,
          creationSubType: h.creationSubType,
          holderCategory: h.holderCategory,
          holderName: h.holderName,
          holderTaxId: h.holderTaxId ?? null,
          firstPublishedDate: h.firstPublishedDate,
          firstPublishedCity: h.firstPublishedCity,
          description: h.description,
          driveFolderUrl: sanitizeHttpOrAssetUrl(h.driveFolderUrl),
          creatorsJson: h.creators ?? [],
          checklistJson: h.checklist ?? {},
          status: h.status,
          ecNumber: h.ecNumber ?? null,
          submittedAt: h.submittedAt,
          notes: h.notes ?? null,
        };
        await tx
          .insert(hkiRegistrations)
          .values(values)
          .onConflictDoUpdate({ target: hkiRegistrations.id, set: values });
      }
    });
  } catch (error) {
    console.error('Failed saving HKI registrations:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function saveAppSettings(royaltyPercentage: number, printBaseCost: number) {
  try {
    const cleanRoyalty = Math.min(100, Math.max(0, Math.round(royaltyPercentage)));
    const cleanCost = Math.max(0, Math.round(printBaseCost));
    await db.transaction(async (tx) => {
      await tx
        .insert(appSettings)
        .values({ key: 'royalty_percentage', value: String(cleanRoyalty) })
        .onConflictDoUpdate({
          target: appSettings.key,
          set: { value: String(cleanRoyalty) },
        });
      await tx
        .insert(appSettings)
        .values({ key: 'print_base_cost', value: String(cleanCost) })
        .onConflictDoUpdate({
          target: appSettings.key,
          set: { value: String(cleanCost) },
        });
    });
  } catch (error) {
    console.error('Failed saving settings:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function saveFreelanceData(
  role: UserRole,
  userName: string,
  assignments?: FreelanceBookAssignment[],
  payouts?: FreelancePayoutRecord[],
) {
  try {
    await db.transaction(async (tx) => {
      if (Array.isArray(payouts)) {
        const totalsByBook = new Map<string, number>();
        for (const p of payouts) {
          const amt = Math.max(0, Number(p.amount || 0));
          const running = (totalsByBook.get(p.bookId) ?? 0) + amt;
          if (running > MAX_FREELANCE_FEE_PER_BOOK) {
            throw new Error('Total pengajuan honor melebihi ketentuan redaksi.');
          }
          totalsByBook.set(p.bookId, running);
        }

        for (const p of payouts) {
          if (role === 'admin_freelance' && p.freelancerName.toLowerCase() !== userName.toLowerCase()) {
            continue;
          }
          const safeStatus = role === 'owner_admin' ? p.status : 'pending_review';
          const values = {
            id: p.id,
            assignmentId: p.assignmentId,
            bookId: p.bookId,
            bookTitle: p.bookTitle,
            freelancerName: p.freelancerName,
            bankInfo: p.bankInfo,
            stageKey: p.stageKey,
            stageTitle: p.stageTitle,
            amount: Math.max(0, Number(p.amount || 0)),
            requestedAt: p.requestedAt,
            paidAt: role === 'owner_admin' ? (p.paidAt ?? null) : null,
            status: safeStatus,
            transferRef: role === 'owner_admin' ? (p.transferRef ?? null) : null,
          };
          await tx
            .insert(freelancePayouts)
            .values(values)
            .onConflictDoUpdate({ target: freelancePayouts.id, set: values });
        }
      }

      if (Array.isArray(assignments)) {
        for (const a of assignments) {
          if (role === 'admin_freelance' && a.freelancerName.toLowerCase() !== userName.toLowerCase()) {
            continue;
          }
          const values = {
            id: a.id,
            bookId: a.bookId,
            freelancerName: a.freelancerName,
            freelancerBank: a.freelancerBank,
            packageName: a.packageName,
            assignedDate: a.assignedDate,
            deadlineDate: a.deadlineDate,
            onTimeBonus: a.onTimeBonus,
            bonusStatus: a.bonusStatus,
            stagesJson: a.stages ?? [],
            mouNumber: a.mouNumber ?? null,
            turnitinScore: a.turnitinScore ?? null,
            hkiNumber: a.hkiNumber ?? null,
            printSpecsJson: (a.printSpecs ?? {}) as unknown as Record<string, unknown>,
            publicationChannelsJson: a.publicationChannels ?? [],
          };
          await tx
            .insert(freelanceAssignments)
            .values(values)
            .onConflictDoUpdate({ target: freelanceAssignments.id, set: values });
        }
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('ketentuan redaksi')) {
      throw error;
    }
    console.error('Failed saving freelance workflow data:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}

export async function saveTeamAccounts(list: PortalUser[]) {
  try {
    await db.transaction(async (tx) => {
      for (const u of list) {
        const cleanUsername = u.username.trim().toLowerCase();
        if (!cleanUsername) continue;
        const hash = u.accessCode ? hashAccessCode(u.accessCode) : hashAccessCode(crypto.randomBytes(16).toString('hex'));
        await tx
          .insert(portalTeamAccounts)
          .values({
            id: u.id,
            name: u.name,
            username: cleanUsername,
            accessCodeHash: hash,
            role: u.role,
            specialty: u.specialty ?? null,
            bankInfo: u.bankInfo ?? null,
            active: u.active,
            createdAt: u.createdAt,
          })
          .onConflictDoUpdate({
            target: portalTeamAccounts.username,
            set: {
              name: u.name,
              role: u.role,
              specialty: u.specialty ?? null,
              bankInfo: u.bankInfo ?? null,
              active: u.active,
            },
          });

        await tx
          .update(users)
          .set({ role: u.role, active: u.active, name: u.name })
          .where(eq(users.email, cleanUsername));
      }
    });
  } catch (error) {
    console.error('Failed saving team accounts:', error);
    throw new Error('Database write failed. Please try again later.', { cause: error });
  }
}
