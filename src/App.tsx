import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HardDriveUpload } from 'lucide-react';
import { 
  BookProject, CollabProject, PublishPackage, SalesTransaction,
  FreelanceBookAssignment, FreelancePayoutRecord, PortalUser,
  HkiRegistration as HkiRegistrationRecord, DocumentPrefillPayload
} from './types';
import { 
  INITIAL_BOOK_PROJECTS, INITIAL_COLLAB_PROJECTS, PUBLISH_PACKAGES,
  INITIAL_FREELANCE_ASSIGNMENTS, INITIAL_FREELANCE_PAYOUTS, INITIAL_PORTAL_USERS,
  INITIAL_HKI_REGISTRATIONS
} from './mockData';

// Modular Subcomponents
import SelfPublishing from './components/SelfPublishing';
import HomeAcademicBody from './components/HomeAcademicBody';
import CollaborativePublishing from './components/CollaborativePublishing';
import BookTracker from './components/BookTracker';
import ManuscriptSubmission from './components/ManuscriptSubmission';
import BookCatalog from './components/BookCatalog';
import PublisherProfile from './components/PublisherProfile';
import RolePortal from './components/RolePortal';
import HkiRegistration from './components/HkiRegistration';
import Footer from './components/Footer';
import Logo from './components/Logo';
import {
  fetchPublicBootstrap,
  fetchAuthenticatedPortalSync,
  pushPublicEndpoint,
  pushPortalMutation,
  PradinaBackupSnapshot
} from './services/productionSync';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, logOut } from './lib/firebase';
import {
  findBookBySlugOrId,
  getBookProductPath,
  getBookSlugOrIdFromLocation
} from './utils/bookUrl';

type AppTab = 'home' | 'catalog' | 'services' | 'tracker' | 'submission' | 'collab' | 'hki' | 'profile' | 'portal';

export default function App() {
  const [selectedCatalogBookId, setSelectedCatalogBookId] = useState<string | null>(() => getBookSlugOrIdFromLocation());
  const [activeTab, setActiveTab] = useState<AppTab>(() => (getBookSlugOrIdFromLocation() ? 'catalog' : 'home'));
  const [bookProjects, setBookProjects] = useState<BookProject[]>([]);
  const [collabProjects, setCollabProjects] = useState<CollabProject[]>([]);
  const [publishPackages, setPublishPackages] = useState<PublishPackage[]>([]);
  const [transactions, setTransactions] = useState<SalesTransaction[]>([]);
  const [freelanceAssignments, setFreelanceAssignments] = useState<FreelanceBookAssignment[]>([]);
  const [freelancePayouts, setFreelancePayouts] = useState<FreelancePayoutRecord[]>([]);
  const [portalUsers, setPortalUsers] = useState<PortalUser[]>([]);
  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);
  const [hkiRegistrations, setHkiRegistrations] = useState<HkiRegistrationRecord[]>([]);
  const [docPrefill, setDocPrefill] = useState<DocumentPrefillPayload | null>(null);
  const [targetBookId, setTargetBookId] = useState<string>('PP-2026-001');
  const [presetPackage, setPresetPackage] = useState<string>('');
  const [catalogSearchQuery, setCatalogSearchQuery] = useState<string>('');
  
  // Custom admin-controlled royalty settings
  const [royaltyPercentage, setRoyaltyPercentage] = useState<number>(45);
  const [printBaseCost, setPrintBaseCost] = useState<number>(35000);

  // Hydrate states with localStorage for durable persistence across reloads
  useEffect(() => {
    const savedBooks = localStorage.getItem('pradina_books');
    const savedCollab = localStorage.getItem('pradina_collab');
    const savedPackages = localStorage.getItem('pradina_packages');
    const savedTransactions = localStorage.getItem('pradina_transactions');

    if (savedBooks) {
      setBookProjects(JSON.parse(savedBooks));
    } else {
      setBookProjects(INITIAL_BOOK_PROJECTS);
      localStorage.setItem('pradina_books', JSON.stringify(INITIAL_BOOK_PROJECTS));
    }

    if (savedCollab) {
      setCollabProjects(JSON.parse(savedCollab));
    } else {
      setCollabProjects(INITIAL_COLLAB_PROJECTS);
      localStorage.setItem('pradina_collab', JSON.stringify(INITIAL_COLLAB_PROJECTS));
    }

    if (savedPackages) {
      const parsedPackages: PublishPackage[] = JSON.parse(savedPackages).map((pkg: PublishPackage) =>
        pkg.id === 'PKG-PLATINUM' && pkg.packageName.includes('Prosiding')
          ? { ...pkg, packageName: 'Paket Pengukuhan Guru Besar & Institusi' }
          : pkg
      );
      setPublishPackages(parsedPackages);
      localStorage.setItem('pradina_packages', JSON.stringify(parsedPackages));
    } else {
      setPublishPackages(PUBLISH_PACKAGES);
      localStorage.setItem('pradina_packages', JSON.stringify(PUBLISH_PACKAGES));
    }

    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    } else {
      const initTx: SalesTransaction[] = [
        {
          id: 'PP-TX-991201',
          bookId: 'PP-2026-003',
          bookTitle: 'Melangkah Bersama Waktu',
          buyerName: 'Rayhan Malik',
          type: 'ebook',
          amount: 35000,
          date: '2026-06-11',
          status: 'success'
        },
        {
          id: 'PP-TX-991202',
          bookId: 'PP-2026-003',
          bookTitle: 'Melangkah Bersama Waktu',
          buyerName: 'Endang Purwati',
          type: 'cetak',
          amount: 68000,
          date: '2026-06-14',
          status: 'success'
        }
      ];
      setTransactions(initTx);
      localStorage.setItem('pradina_transactions', JSON.stringify(initTx));
    }

    const savedAssignments = localStorage.getItem('pradina_freelance_assignments_v2');
    const savedPayouts = localStorage.getItem('pradina_freelance_payouts_v2');

    if (savedAssignments) {
      setFreelanceAssignments(JSON.parse(savedAssignments));
    } else {
      setFreelanceAssignments(INITIAL_FREELANCE_ASSIGNMENTS);
      localStorage.setItem('pradina_freelance_assignments_v2', JSON.stringify(INITIAL_FREELANCE_ASSIGNMENTS));
    }

    if (savedPayouts) {
      setFreelancePayouts(JSON.parse(savedPayouts));
    } else {
      setFreelancePayouts(INITIAL_FREELANCE_PAYOUTS);
      localStorage.setItem('pradina_freelance_payouts_v2', JSON.stringify(INITIAL_FREELANCE_PAYOUTS));
    }

    let hydratedUsers: PortalUser[] = INITIAL_PORTAL_USERS;
    const savedUsers = localStorage.getItem('pradina_users_v1');
    if (savedUsers) {
      try {
        hydratedUsers = JSON.parse(savedUsers);
      } catch {
        hydratedUsers = INITIAL_PORTAL_USERS;
      }
    } else {
      localStorage.setItem('pradina_users_v1', JSON.stringify(INITIAL_PORTAL_USERS));
    }
    setPortalUsers(hydratedUsers);

    const savedSession = localStorage.getItem('pradina_session_v1');
    if (savedSession) {
      try {
        const parsedSession: PortalUser = JSON.parse(savedSession);
        const validUser = hydratedUsers.find(
          u => u.id === parsedSession.id && u.active
        );
        if (validUser) {
          setCurrentUser(validUser);
        } else {
          localStorage.removeItem('pradina_session_v1');
        }
      } catch {
        localStorage.removeItem('pradina_session_v1');
      }
    }

    const savedHki = localStorage.getItem('pradina_hki_registrations_v1');
    if (savedHki) {
      try {
        setHkiRegistrations(JSON.parse(savedHki));
      } catch {
        setHkiRegistrations(INITIAL_HKI_REGISTRATIONS);
      }
    } else {
      setHkiRegistrations(INITIAL_HKI_REGISTRATIONS);
      localStorage.setItem('pradina_hki_registrations_v1', JSON.stringify(INITIAL_HKI_REGISTRATIONS));
    }
  }, []);

  // Sync browser back/forward navigation for public ISBN book URLs (/product/:slug)
  useEffect(() => {
    const handlePopState = () => {
      const bookKey = getBookSlugOrIdFromLocation();
      setSelectedCatalogBookId(bookKey);
      if (bookKey) {
        setActiveTab('catalog');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update localStorage and Cloud SQL backend when lists change
  const saveBooksToStorage = (updatedList: BookProject[]) => {
    setBookProjects(updatedList);
    localStorage.setItem('pradina_books', JSON.stringify(updatedList));
    void pushPortalMutation('/api/portal/books', { books: updatedList });
  };

  const saveCollabToStorage = (updatedList: CollabProject[]) => {
    setCollabProjects(updatedList);
    localStorage.setItem('pradina_collab', JSON.stringify(updatedList));
    void pushPortalMutation('/api/portal/collab', { collabProjects: updatedList });
  };

  const savePackagesToStorage = (updatedList: PublishPackage[]) => {
    setPublishPackages(updatedList);
    localStorage.setItem('pradina_packages', JSON.stringify(updatedList));
    void pushPortalMutation('/api/portal/packages', { packages: updatedList });
  };

  const saveAssignmentsToStorage = (updatedList: FreelanceBookAssignment[]) => {
    setFreelanceAssignments(updatedList);
    localStorage.setItem('pradina_freelance_assignments_v2', JSON.stringify(updatedList));
    void pushPortalMutation('/api/portal/freelance', { assignments: updatedList });
  };

  const savePayoutsToStorage = (updatedList: FreelancePayoutRecord[]) => {
    setFreelancePayouts(updatedList);
    localStorage.setItem('pradina_freelance_payouts_v2', JSON.stringify(updatedList));
    void pushPortalMutation('/api/portal/freelance', { payouts: updatedList });
  };

  const savePortalUsers = (updatedUsers: PortalUser[]) => {
    setPortalUsers(updatedUsers);
    localStorage.setItem('pradina_users_v1', JSON.stringify(updatedUsers));
    void pushPortalMutation('/api/portal/users', { portalUsers: updatedUsers });
    if (currentUser) {
      const refreshed = updatedUsers.find(u => u.id === currentUser.id);
      if (!refreshed || !refreshed.active) {
        setCurrentUser(null);
        localStorage.removeItem('pradina_session_v1');
      } else {
        setCurrentUser(refreshed);
        localStorage.setItem('pradina_session_v1', JSON.stringify(refreshed));
      }
    }
  };

  const handleLoginUser = (user: PortalUser) => {
    setCurrentUser(user);
    localStorage.setItem('pradina_session_v1', JSON.stringify(user));
  };

  const handleLogoutUser = () => {
    setCurrentUser(null);
    localStorage.removeItem('pradina_session_v1');
    void logOut().catch(() => {});
  };

  const handleSelectCatalogBook = (bookKey: string | null) => {
    const matchedBook = findBookBySlugOrId(bookProjects, bookKey);
    setSelectedCatalogBookId(matchedBook ? matchedBook.id : bookKey);
    if (typeof window !== 'undefined') {
      if (bookKey) {
        const targetPath = matchedBook
          ? getBookProductPath(matchedBook)
          : `/product/${encodeURIComponent(bookKey)}`;
        if (window.location.pathname !== targetPath) {
          window.history.pushState({}, '', targetPath);
        }
        setActiveTab('catalog');
      } else if (
        /^\/(product|buku)\//i.test(window.location.pathname) ||
        new URLSearchParams(window.location.search).has('product') ||
        new URLSearchParams(window.location.search).has('buku')
      ) {
        window.history.pushState({}, '', '/');
      }
    }
  };

  const saveHkiToStorage = (updatedHki: HkiRegistrationRecord[]) => {
    setHkiRegistrations(updatedHki);
    localStorage.setItem('pradina_hki_registrations_v1', JSON.stringify(updatedHki));
    void pushPublicEndpoint('/api/public/hki', { registrations: updatedHki });
  };

  const handleRestoreBackup = (snapshot: PradinaBackupSnapshot) => {
    const { data } = snapshot;
    saveBooksToStorage(data.bookProjects);
    saveCollabToStorage(data.collabProjects);
    savePackagesToStorage(data.publishPackages);
    setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
    localStorage.setItem('pradina_transactions', JSON.stringify(Array.isArray(data.transactions) ? data.transactions : []));
    saveHkiToStorage(Array.isArray(data.hkiRegistrations) ? data.hkiRegistrations : []);
    saveAssignmentsToStorage(Array.isArray(data.freelanceAssignments) ? data.freelanceAssignments : []);
    savePayoutsToStorage(Array.isArray(data.freelancePayouts) ? data.freelancePayouts : []);
    if (Array.isArray(data.portalUsers) && data.portalUsers.length > 0) {
      savePortalUsers(data.portalUsers);
    }
    if (typeof data.royaltyPercentage === 'number') {
      handleUpdateRoyalty(data.royaltyPercentage);
    }
    if (typeof data.printBaseCost === 'number') {
      handleUpdatePrintBaseCost(data.printBaseCost);
    }
  };

  const handleOpenDocumentGenerator = (prefill: DocumentPrefillPayload) => {
    setDocPrefill(prefill);
    navigateTab('portal');
  };

  const navigateTab = (tab: AppTab) => {
    handleSelectCatalogBook(null);
    if (tab !== 'catalog') {
      setCatalogSearchQuery('');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCatalogSearch = (query: string) => {
    handleSelectCatalogBook(null);
    setCatalogSearchQuery(query);
    setActiveTab('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddTransaction = (newTx: SalesTransaction) => {
    const updated = [...transactions, newTx];
    setTransactions(updated);
    localStorage.setItem('pradina_transactions', JSON.stringify(updated));
    void pushPublicEndpoint('/api/public/transactions', { transaction: newTx });
  };

  const handleAddLog = (bookId: string, message: string, iconType: 'document' | 'edit' | 'legal' | 'print' | 'check') => {
    const updated = bookProjects.map(b => {
      if (b.id === bookId) {
        return {
          ...b,
          updatesLog: [
            { date: new Date().toISOString().slice(0, 10), message, iconType },
            ...b.updatesLog
          ]
        };
      }
      return b;
    });
    saveBooksToStorage(updated);
  };

  // Action: Post comment to book project and save
  const handleAddComment = (bookId: string, sender: 'author' | 'editor', senderName: string, message: string) => {
    const updated = bookProjects.map((book) => {
      if (book.id.toLowerCase() === bookId.toLowerCase()) {
        const timestamp = new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5);
        return {
          ...book,
          comments: [
            ...book.comments,
            {
              id: `${book.comments.length + 1}`,
              sender,
              senderName,
              message,
              timestamp,
            }
          ]
        };
      }
      return book;
    });
    setBookProjects(updated);
    localStorage.setItem('pradina_books', JSON.stringify(updated));
    void pushPublicEndpoint('/api/public/comments', { bookId, sender, senderName, message });
  };

  // Action: Register new author to collaborative anthology
  const handleRegisterContributor = (projectId: string, authorName: string, chapterId: string) => {
    const updated = collabProjects.map((project) => {
      if (project.id === projectId) {
        const newSlotsFilled = Math.min(project.slotsTotal, project.slotsFilled + 1);
        const isClosedNow = newSlotsFilled === project.slotsTotal;
        const updatedChapters = (project.chapters || []).map(ch => {
          if (ch.id === chapterId) {
            return { ...ch, assignedAuthor: authorName };
          }
          return ch;
        });
        return {
          ...project,
          slotsFilled: newSlotsFilled,
          registeredAuthors: [...project.registeredAuthors, authorName],
          status: isClosedNow ? ('closed' as const) : ('open' as const),
          chapters: updatedChapters
        };
      }
      return project;
    });
    setCollabProjects(updated);
    localStorage.setItem('pradina_collab', JSON.stringify(updated));
    void pushPublicEndpoint('/api/public/collab/register', { projectId, authorName, chapterId });
  };

  // Action: Add new collaboration book project
  const handleUpdateRoyalty = (val: number) => {
    setRoyaltyPercentage(val);
    localStorage.setItem('pradina_royalty_percentage', String(val));
    void pushPortalMutation('/api/portal/settings', { royaltyPercentage: val, printBaseCost });
  };

  const handleUpdatePrintBaseCost = (val: number) => {
    setPrintBaseCost(val);
    localStorage.setItem('pradina_print_base_cost', String(val));
    void pushPortalMutation('/api/portal/settings', { royaltyPercentage, printBaseCost: val });
  };

  useEffect(() => {
    const savedRoyalty = localStorage.getItem('pradina_royalty_percentage');
    const savedPrintBaseCost = localStorage.getItem('pradina_print_base_cost');
    if (savedRoyalty) setRoyaltyPercentage(Number(savedRoyalty));
    if (savedPrintBaseCost) setPrintBaseCost(Number(savedPrintBaseCost));

    fetchPublicBootstrap().then((remote) => {
      if (!remote) return;
      if (remote.bookProjects.length > 0) {
        setBookProjects(remote.bookProjects);
        localStorage.setItem('pradina_books', JSON.stringify(remote.bookProjects));
      }
      if (remote.collabProjects.length > 0) {
        setCollabProjects(remote.collabProjects);
        localStorage.setItem('pradina_collab', JSON.stringify(remote.collabProjects));
      }
      if (remote.publishPackages.length > 0) {
        setPublishPackages(remote.publishPackages);
        localStorage.setItem('pradina_packages', JSON.stringify(remote.publishPackages));
      }
      if (remote.hkiRegistrations.length > 0) {
        setHkiRegistrations(remote.hkiRegistrations);
        localStorage.setItem('pradina_hki_registrations_v1', JSON.stringify(remote.hkiRegistrations));
      }
      setRoyaltyPercentage(remote.royaltyPercentage);
      setPrintBaseCost(remote.printBaseCost);
    });

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      const synced = await fetchAuthenticatedPortalSync();
      if (!synced || !synced.user) return;
      const portalSessionUser: PortalUser = {
        id: `FB-${synced.user.id}`,
        name: synced.user.name,
        username: synced.user.email,
        accessCode: '',
        role: synced.user.role,
        specialty: synced.user.specialty ?? undefined,
        bankInfo: synced.user.bankInfo ?? undefined,
        active: synced.user.active,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setCurrentUser(portalSessionUser);
      localStorage.setItem('pradina_session_v1', JSON.stringify(portalSessionUser));
      if (synced.bookProjects.length > 0) setBookProjects(synced.bookProjects);
      if (synced.collabProjects.length > 0) setCollabProjects(synced.collabProjects);
      if (synced.publishPackages.length > 0) setPublishPackages(synced.publishPackages);
      if (synced.hkiRegistrations.length > 0) setHkiRegistrations(synced.hkiRegistrations);
      if (Array.isArray(synced.transactions)) setTransactions(synced.transactions);
      if (Array.isArray(synced.freelanceAssignments) && synced.freelanceAssignments.length > 0) {
        setFreelanceAssignments(synced.freelanceAssignments);
      }
      if (Array.isArray(synced.freelancePayouts) && synced.freelancePayouts.length > 0) {
        setFreelancePayouts(synced.freelancePayouts);
      }
      if (Array.isArray(synced.portalUsers) && synced.portalUsers.length > 0) {
        setPortalUsers(synced.portalUsers);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAddCollabProject = (newProject: CollabProject) => {
    const updated = [newProject, ...collabProjects];
    saveCollabToStorage(updated);
  };

  // Action: Submit new manuscript and persist to Cloud SQL + localStorage
  const handleAddManuscript = (newBook: BookProject) => {
    const updated = [newBook, ...bookProjects];
    setBookProjects(updated);
    localStorage.setItem('pradina_books', JSON.stringify(updated));
    void pushPublicEndpoint('/api/public/manuscripts', { book: newBook });
  };

  // Helper: jump screen to tracking layout in one-click
  const handleNavigateToTracker = (newBookId: string) => {
    setTargetBookId(newBookId);
    navigateTab('tracker');
  };

  // Helper: select package from home pricing card to prefill submission
  const handleSelectPackageFromHome = (packageName: string) => {
    setPresetPackage(packageName);
    navigateTab('submission');
  };

  return (
    <div id="pradina-pustaka-app" className="min-h-screen bg-[#fafbf9] text-emerald-950 flex flex-col justify-between">
      
      {/* 1. Navbar area */}
      <header className="no-print bg-white/95 border-b border-emerald-900/10 sticky top-0 z-40 shadow-xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-2">
          {/* Logo Brand */}
          <div 
            onClick={() => navigateTab('home')} 
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity select-none shrink-0"
            id="brand-logo"
          >
            <Logo variant="light" className="h-9 w-auto shrink-0" />
            <span className="hidden sm:inline font-sans text-base font-bold tracking-tight text-emerald-950 whitespace-nowrap">
              Pradina Pustaka
            </span>
          </div>

          {/* Navigation Links Desktop */}
          <nav className="hidden lg:flex items-center gap-5" id="nav-menu">
            <button
              onClick={() => navigateTab('home')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'home'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Beranda
            </button>
            <button
              onClick={() => {
                setCatalogSearchQuery('');
                navigateTab('catalog');
              }}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'catalog'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Katalog
            </button>
            <button
              onClick={() => navigateTab('services')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'services'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Layanan
            </button>
            <button
              onClick={() => navigateTab('collab')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'collab'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Kolaborasi
            </button>
            <button
              onClick={() => navigateTab('hki')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'hki'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Layanan HKI
            </button>
            <button
              onClick={() => navigateTab('tracker')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'tracker'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Lacak SIPTA
            </button>
            <button
              onClick={() => navigateTab('profile')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'profile'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              Profil
            </button>
            <button
              onClick={() => navigateTab('portal')}
              className={`text-xs py-1.5 transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'portal'
                  ? 'text-emerald-950 font-bold border-amber-500'
                  : 'text-slate-600 hover:text-emerald-950 border-transparent'
              }`}
            >
              {currentUser ? `Portal (${currentUser.name.split(' ')[0]})` : 'Portal Peran'}
            </button>
          </nav>

          {/* Call to action button */}
          <button
            onClick={() => {
              setPresetPackage('');
              navigateTab('submission');
            }}
            id="cta-submit-manuscript"
            className="text-xs font-semibold bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg py-2 px-4 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <HardDriveUpload className="h-3.5 w-3.5 text-amber-300" />
            <span>Kirim Naskah</span>
          </button>
        </div>
      </header>

      {/* Mobile Sticky Tab switcher under standard scroll */}
      <div className="no-print lg:hidden bg-white border-b border-emerald-900/10 flex p-1 overflow-x-auto gap-0.5 shrink-0" id="mobile-nav">
        <button
          onClick={() => navigateTab('home')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'home' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Beranda
        </button>
        <button
          onClick={() => {
            setCatalogSearchQuery('');
            navigateTab('catalog');
          }}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'catalog' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Katalog
        </button>
        <button
          onClick={() => navigateTab('services')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'services' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Layanan
        </button>
        <button
          onClick={() => navigateTab('collab')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'collab' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Kolaborasi
        </button>
        <button
          onClick={() => navigateTab('hki')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'hki' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Layanan HKI
        </button>
        <button
          onClick={() => navigateTab('tracker')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'tracker' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Lacak
        </button>
        <button
          onClick={() => navigateTab('profile')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'profile' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          Profil
        </button>
        <button
          onClick={() => navigateTab('portal')}
          className={`shrink-0 text-[10px] px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'portal' ? 'bg-emerald-100 text-emerald-950' : 'text-slate-600'
          }`}
        >
          {currentUser ? 'Portal Saya' : 'Portal Peran'}
        </button>
      </div>

      {/* 2. Main content container routing views */}
      <main className="print-reset max-w-7xl mx-auto px-4 md:px-6 py-10 flex-grow w-full space-y-12">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <HomeAcademicBody
                books={bookProjects}
                onSearchCatalog={handleOpenCatalogSearch}
                onSelectSubject={handleOpenCatalogSearch}
                onSelectBookDetail={(bookId) => handleSelectCatalogBook(bookId)}
                onNavigateCatalog={() => {
                  setCatalogSearchQuery('');
                  navigateTab('catalog');
                }}
                onNavigateSubmission={() => {
                  setPresetPackage('');
                  navigateTab('submission');
                }}
                onNavigateServices={() => navigateTab('services')}
                onNavigateHki={() => navigateTab('hki')}
                onNavigateCollab={() => navigateTab('collab')}
              />
            </motion.div>
          )}

          {activeTab === 'services' && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SelfPublishing 
                onSelectPackage={handleSelectPackageFromHome} 
                packages={publishPackages} 
                royaltyPercentage={royaltyPercentage}
                printBaseCost={printBaseCost}
              />
            </motion.div>
          )}

          {activeTab === 'catalog' && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <BookCatalog 
                books={bookProjects} 
                onAddTransaction={handleAddTransaction}
                selectedBookId={selectedCatalogBookId}
                onSelectBookId={handleSelectCatalogBook}
                initialSearchQuery={catalogSearchQuery}
              />
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <PublisherProfile />
            </motion.div>
          )}

          {activeTab === 'portal' && (
            <motion.div
              key="portal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <RolePortal 
                books={bookProjects}
                packages={publishPackages}
                transactions={transactions}
                collabProjects={collabProjects}
                onUpdateCollabProjects={saveCollabToStorage}
                onUpdatePackages={savePackagesToStorage}
                onUpdateBooks={saveBooksToStorage}
                onAddLog={handleAddLog}
                onAddComment={handleAddComment}
                onAddTransaction={handleAddTransaction}
                royaltyPercentage={royaltyPercentage}
                printBaseCost={printBaseCost}
                onUpdateRoyaltyPercentage={handleUpdateRoyalty}
                onUpdatePrintBaseCost={handleUpdatePrintBaseCost}
                freelanceAssignments={freelanceAssignments}
                freelancePayouts={freelancePayouts}
                onUpdateFreelanceAssignments={saveAssignmentsToStorage}
                onUpdateFreelancePayouts={savePayoutsToStorage}
                onNavigateToTracker={(bookId) => {
                  setTargetBookId(bookId);
                  navigateTab('tracker');
                }}
                onNavigateToCatalog={() => navigateTab('catalog')}
                portalUsers={portalUsers}
                currentUser={currentUser}
                onLoginUser={handleLoginUser}
                onLogoutUser={handleLogoutUser}
                onUpdatePortalUsers={savePortalUsers}
                hkiRegistrations={hkiRegistrations}
                docPrefill={docPrefill}
                onClearDocPrefill={() => setDocPrefill(null)}
                onRestoreBackup={handleRestoreBackup}
              />
            </motion.div>
          )}

          {activeTab === 'tracker' && (
            <motion.div
              key="tracker"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
            >
              <BookTracker books={bookProjects} onAddComment={handleAddComment} initialBookId={targetBookId} />
            </motion.div>
          )}

          {activeTab === 'submission' && (
            <motion.div
              key="submission"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ManuscriptSubmission 
                onAddManuscript={handleAddManuscript} 
                onNavigateToTracker={handleNavigateToTracker}
                presetPackage={presetPackage}
              />
            </motion.div>
          )}

          {activeTab === 'collab' && (
            <motion.div
              key="collab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <CollaborativePublishing 
                collabProjects={collabProjects} 
                onRegisterContributor={handleRegisterContributor} 
                onAddCollabProject={handleAddCollabProject}
              />
            </motion.div>
          )}
          {activeTab === 'hki' && (
            <motion.div
              key="hki"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <HkiRegistration
                books={bookProjects}
                registrations={hkiRegistrations}
                onUpdateRegistrations={saveHkiToStorage}
                onOpenDocumentGenerator={handleOpenDocumentGenerator}
                currentUser={currentUser}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Footer area */}
      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
}
