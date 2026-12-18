import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AdminLogin, VerifiedAdminSession } from './components/AdminLogin';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicWebsite } from './components/PublicWebsite';
import { ToastProvider } from './components/ToastProvider';
import {
  INITIAL_CHAT_LOGS,
  INITIAL_CHATBOT_CONFIG,
  INITIAL_CLASSES,
  INITIAL_FOOTER_CONFIG,
  INITIAL_GALLERY,
  INITIAL_INQUIRIES,
  INITIAL_MAP_REVIEWS_CONFIG,
  INITIAL_REVIEWS,
  INITIAL_ROLES,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_SITE_BLOCKS,
  INITIAL_SITE_CONTENT,
  INITIAL_VISITORS,
} from './data/sampleData';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from './lib/firebase';
import {
  ActiveVisitorSessionHandle,
  adminDeleteChatLog,
  adminDeleteClass,
  adminDeleteGalleryItem,
  adminDeleteInquiry,
  adminDeleteReview,
  adminDeleteRole,
  adminDeleteService,
  adminDeleteSiteItem,
  adminDeleteVisitor,
  adminSaveChatbotConfig,
  adminSaveFooterConfig,
  adminSaveMapReviewsConfig,
  adminSaveSettings,
  adminSaveSiteContent,
  adminSeedFirestoreSamples,
  adminUpdateInquiryStatus,
  adminUpsertClass,
  adminUpsertGalleryItem,
  adminUpsertReview,
  adminUpsertRole,
  adminUpsertService,
  adminUpsertSiteItem,
  autoTranslateChatbotConfig,
  autoTranslateClass,
  autoTranslateFooterConfig,
  autoTranslateGalleryItem,
  autoTranslateMapReviewsConfig,
  autoTranslateReview,
  autoTranslateService,
  autoTranslateSettings,
  autoTranslateSiteContent,
  autoTranslateSiteItem,
  checkFirebaseStaffAccess,
  fetchAdminDashboardData,
  fetchPublicCatalog,
  getLocalChatLogs,
  getLocalChatbotConfig,
  getLocalClasses,
  getLocalFooterConfig,
  getLocalGallery,
  getLocalInquiries,
  getLocalMapReviewsConfig,
  getLocalReviews,
  getLocalRoles,
  getLocalServices,
  getLocalSettings,
  getLocalSiteContent,
  getLocalSiteItems,
  getLocalVisitors,
  recordVisitorSession,
  saveLocalChatLogs,
  saveLocalChatbotConfig,
  saveLocalClasses,
  saveLocalFooterConfig,
  saveLocalGallery,
  saveLocalInquiries,
  saveLocalMapReviewsConfig,
  saveLocalReviews,
  saveLocalRoles,
  saveLocalServices,
  saveLocalSettings,
  saveLocalSiteContent,
  saveLocalSiteItems,
  saveLocalVisitors,
  syncOwnerRolesToStaffAccess,
  updateVisitorActivity,
} from './services/atelierStore';
import { needsAutoTamil, translateTextsToTamil } from './services/translateService';
import type {
  AdminRole,
  ChatbotConfig,
  ChatLogRecord,
  CustomerReviewItem,
  FollowUpStatus,
  FooterConfig,
  InquiryRecord,
  Language,
  MapReviewsConfig,
  PortfolioItem,
  SiteBlockItem,
  SiteSectionContent,
  StudioSettings,
  TailoringClass,
  TailoringServiceItem,
  VisitorSession,
} from './types';

type AppRoute = 'public' | 'admin';

const LANG_STORAGE_KEY = 'esther_atelier_lang';

function getRouteFromLocation(): AppRoute {
  const path = window.location.pathname;
  const hash = window.location.hash;
  if (path === '/admin' || path.startsWith('/admin/') || hash === '#admin') {
    return 'admin';
  }
  return 'public';
}

function collectActiveStaffEmails(roleList: AdminRole[]): string[] {
  const out = new Set<string>();
  for (const r of roleList) {
    if (!r.isActive || !r.assignedEmails) continue;
    for (const part of r.assignedEmails.split(/[\s,;]+/)) {
      const clean = part.trim().toLowerCase();
      if (clean && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        out.add(clean);
      }
    }
  }
  return Array.from(out);
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromLocation());
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  // Strict in-memory admin session gate (never persisted to localStorage, always resets on /admin entry)
  const [adminSession, setAdminSession] = useState<VerifiedAdminSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Shared Atelier State
  const [classes, setClasses] = useState<TailoringClass[]>(() => getLocalClasses());
  const [gallery, setGallery] = useState<PortfolioItem[]>(() => getLocalGallery());
  const [services, setServices] = useState<TailoringServiceItem[]>(() =>
    getLocalServices()
  );
  const [siteItems, setSiteItems] = useState<SiteBlockItem[]>(() => getLocalSiteItems());
  const [siteContent, setSiteContent] = useState<SiteSectionContent>(() =>
    getLocalSiteContent()
  );
  const [settings, setSettings] = useState<StudioSettings>(() => getLocalSettings());
  const [footerConfig, setFooterConfig] = useState<FooterConfig>(() =>
    getLocalFooterConfig()
  );
  const [mapReviewsConfig, setMapReviewsConfig] = useState<MapReviewsConfig>(() =>
    getLocalMapReviewsConfig()
  );
  const [reviews, setReviews] = useState<CustomerReviewItem[]>(() => getLocalReviews());
  const [chatbotConfig, setChatbotConfig] = useState<ChatbotConfig>(() =>
    getLocalChatbotConfig()
  );
  const [chatLogs, setChatLogs] = useState<ChatLogRecord[]>(() => getLocalChatLogs());
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() => getLocalInquiries());
  const [visitors, setVisitors] = useState<VisitorSession[]>(() => getLocalVisitors());
  const [roles, setRoles] = useState<AdminRole[]>(() => getLocalRoles());

  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const visitorSessionRef = useRef<ActiveVisitorSessionHandle | null>(null);
  const visitedPagesSetRef = useRef<Set<string>>(new Set(['Home']));
  const lastTrackedPageRef = useRef<string>('Home');
  const lastActivitySyncRef = useRef<number>(0);
  const autoTranslatedSigRef = useRef<string>('');

  const handleChangeLang = useCallback((nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Listen to browser history navigation
  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = getRouteFromLocation();
      if (nextRoute === 'admin') {
        setAdminSession(null);
        setAuthError(null);
      }
      setRoute(nextRoute);
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigateTo = useCallback((path: '/' | '/admin') => {
    if (path === '/admin') {
      // Strictly require fresh verification whenever opening /admin from the public site
      setAdminSession(null);
      setAuthError(null);
    }
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(getRouteFromLocation());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public catalog & log visitor session when on public website
  useEffect(() => {
    let active = true;
    if (route === 'public') {
      recordVisitorSession(window.location.pathname).then((handle) => {
        if (active && handle) {
          visitorSessionRef.current = handle;
        }
      });
      fetchPublicCatalog().then((catalog) => {
        if (!active) return;
        setClasses(catalog.classes);
        setGallery(catalog.gallery);
        setServices(catalog.services);
        setSiteItems(catalog.siteItems);
        setSiteContent(catalog.siteContent);
        setSettings(catalog.settings);
        setFooterConfig(catalog.footerConfig);
        setMapReviewsConfig(catalog.mapReviewsConfig);
        setReviews(catalog.reviews);
        setChatbotConfig(catalog.chatbotConfig);
      });
    }
    return () => {
      active = false;
    };
  }, [route]);

  const handleTrackPageView = useCallback((pageName: string, force = false) => {
    const clean = (pageName || 'Home').trim() || 'Home';
    const isNewPage = !visitedPagesSetRef.current.has(clean);
    visitedPagesSetRef.current.add(clean);
    lastTrackedPageRef.current = clean;

    const handle = visitorSessionRef.current;
    if (!handle) return;

    const now = Date.now();
    if (!force && !isNewPage && now - lastActivitySyncRef.current < 12000) {
      return;
    }
    lastActivitySyncRef.current = now;
    void updateVisitorActivity(handle, {
      visitedPage: clean,
      pagesViewed: visitedPagesSetRef.current.size,
      exitPage: clean,
    });
  }, []);

  useEffect(() => {
    const flushExit = () => {
      const handle = visitorSessionRef.current;
      if (!handle) return;
      const exitPage = lastTrackedPageRef.current || 'Home';
      void updateVisitorActivity(handle, {
        visitedPage: exitPage,
        pagesViewed: visitedPagesSetRef.current.size,
        exitPage,
      });
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushExit();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', flushExit);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', flushExit);
    };
  }, []);

  // Automatically translate any English fields missing Tamil when viewing site in Tamil
  useEffect(() => {
    if (lang !== 'ta' || route !== 'public') return;

    const pendingTexts: string[] = [];
    const assigners: Array<(translated: string) => void> = [];

    const nextClasses = classes.map((c) => ({ ...c }));
    let classesChanged = false;
    nextClasses.forEach((cls) => {
      if (needsAutoTamil(cls.title, cls.titleTa)) {
        pendingTexts.push(cls.title);
        assigners.push((t) => {
          cls.titleTa = t;
          classesChanged = true;
        });
      }
      if (needsAutoTamil(cls.summary, cls.summaryTa)) {
        pendingTexts.push(cls.summary);
        assigners.push((t) => {
          cls.summaryTa = t;
          classesChanged = true;
        });
      }
    });

    const nextGallery = gallery.map((g) => ({ ...g }));
    let galleryChanged = false;
    nextGallery.forEach((item) => {
      if (needsAutoTamil(item.title, item.titleTa)) {
        pendingTexts.push(item.title);
        assigners.push((t) => {
          item.titleTa = t;
          galleryChanged = true;
        });
      }
      if (needsAutoTamil(item.description, item.descriptionTa)) {
        pendingTexts.push(item.description);
        assigners.push((t) => {
          item.descriptionTa = t;
          galleryChanged = true;
        });
      }
    });

    const nextServices = services.map((s) => ({ ...s }));
    let servicesChanged = false;
    nextServices.forEach((svc) => {
      if (needsAutoTamil(svc.titleEn, svc.titleTa)) {
        pendingTexts.push(svc.titleEn);
        assigners.push((t) => {
          svc.titleTa = t;
          servicesChanged = true;
        });
      }
      if (needsAutoTamil(svc.descriptionEn, svc.descriptionTa)) {
        pendingTexts.push(svc.descriptionEn);
        assigners.push((t) => {
          svc.descriptionTa = t;
          servicesChanged = true;
        });
      }
      if (needsAutoTamil(svc.turnaroundEn, svc.turnaroundTa)) {
        pendingTexts.push(svc.turnaroundEn);
        assigners.push((t) => {
          svc.turnaroundTa = t;
          servicesChanged = true;
        });
      }
    });

    const nextSiteItems = siteItems.map((b) => ({ ...b }));
    let blocksChanged = false;
    nextSiteItems.forEach((blk) => {
      if (needsAutoTamil(blk.titleEn, blk.titleTa)) {
        pendingTexts.push(blk.titleEn);
        assigners.push((t) => {
          blk.titleTa = t;
          blocksChanged = true;
        });
      }
      if (needsAutoTamil(blk.detailEn, blk.detailTa)) {
        pendingTexts.push(blk.detailEn);
        assigners.push((t) => {
          blk.detailTa = t;
          blocksChanged = true;
        });
      }
    });

    const nextSiteContent: SiteSectionContent = { ...siteContent };
    let contentChanged = false;
    const contentPairs: Array<[keyof SiteSectionContent, keyof SiteSectionContent]> = [
      ['heroTopTaglineEn', 'heroTopTaglineTa'],
      ['heroKickerEn', 'heroKickerTa'],
      ['heroTitleEn', 'heroTitleTa'],
      ['heroSubtitleEn', 'heroSubtitleTa'],
      ['heroImageCaptionEn', 'heroImageCaptionTa'],
      ['heroPrimaryCtaEn', 'heroPrimaryCtaTa'],
      ['heroSecondaryCtaEn', 'heroSecondaryCtaTa'],
      ['aboutKickerEn', 'aboutKickerTa'],
      ['aboutTitleEn', 'aboutTitleTa'],
      ['aboutSubtitleEn', 'aboutSubtitleTa'],
      ['aboutDescriptionEn', 'aboutDescriptionTa'],
      ['intlBadgeEn', 'intlBadgeTa'],
      ['intlTitleEn', 'intlTitleTa'],
      ['intlDescriptionEn', 'intlDescriptionTa'],
      ['intlCountriesEn', 'intlCountriesTa'],
    ];
    contentPairs.forEach(([enK, taK]) => {
      const enV = String(nextSiteContent[enK] ?? '');
      const taV = String(nextSiteContent[taK] ?? '');
      if (needsAutoTamil(enV, taV)) {
        pendingTexts.push(enV);
        assigners.push((t) => {
          (nextSiteContent as unknown as Record<string, string>)[taK] = t;
          contentChanged = true;
        });
      }
    });

    const nextSettings: StudioSettings = { ...settings };
    let settingsChanged = false;
    const settingsPairs: Array<
      [
        'founderRoleEn' | 'founderBioEn' | 'address' | 'hours',
        'founderRoleTa' | 'founderBioTa' | 'addressTa' | 'hoursTa',
      ]
    > = [
      ['founderRoleEn', 'founderRoleTa'],
      ['founderBioEn', 'founderBioTa'],
      ['address', 'addressTa'],
      ['hours', 'hoursTa'],
    ];
    settingsPairs.forEach(([enK, taK]) => {
      const enV = String(nextSettings[enK] ?? '');
      const taV = String(nextSettings[taK] ?? '');
      if (needsAutoTamil(enV, taV)) {
        pendingTexts.push(enV);
        assigners.push((t) => {
          nextSettings[taK] = t;
          settingsChanged = true;
        });
      }
    });

    const nextFooter: FooterConfig = { ...footerConfig };
    let footerChanged = false;
    const footerPairs: Array<
      [
        | 'badgeTaglineEn'
        | 'studioNoteEn'
        | 'timingsHeadingEn'
        | 'exploreHeadingEn'
        | 'specialtyStripEn'
        | 'copyrightSuffixEn',
        | 'badgeTaglineTa'
        | 'studioNoteTa'
        | 'timingsHeadingTa'
        | 'exploreHeadingTa'
        | 'specialtyStripTa'
        | 'copyrightSuffixTa',
      ]
    > = [
      ['badgeTaglineEn', 'badgeTaglineTa'],
      ['studioNoteEn', 'studioNoteTa'],
      ['timingsHeadingEn', 'timingsHeadingTa'],
      ['exploreHeadingEn', 'exploreHeadingTa'],
      ['specialtyStripEn', 'specialtyStripTa'],
      ['copyrightSuffixEn', 'copyrightSuffixTa'],
    ];
    footerPairs.forEach(([enK, taK]) => {
      const enV = String(nextFooter[enK] ?? '');
      const taV = String(nextFooter[taK] ?? '');
      if (needsAutoTamil(enV, taV)) {
        pendingTexts.push(enV);
        assigners.push((t) => {
          nextFooter[taK] = t;
          footerChanged = true;
        });
      }
    });

    const nextMapReviews: MapReviewsConfig = { ...mapReviewsConfig };
    let mapReviewsChanged = false;
    const mapPairs: Array<
      [
        | 'kickerEn'
        | 'headingEn'
        | 'subtitleEn'
        | 'reviewsHeadingEn'
        | 'directionsBtnEn'
        | 'reviewBtnEn',
        | 'kickerTa'
        | 'headingTa'
        | 'subtitleTa'
        | 'reviewsHeadingTa'
        | 'directionsBtnTa'
        | 'reviewBtnTa',
      ]
    > = [
      ['kickerEn', 'kickerTa'],
      ['headingEn', 'headingTa'],
      ['subtitleEn', 'subtitleTa'],
      ['reviewsHeadingEn', 'reviewsHeadingTa'],
      ['directionsBtnEn', 'directionsBtnTa'],
      ['reviewBtnEn', 'reviewBtnTa'],
    ];
    mapPairs.forEach(([enK, taK]) => {
      const enV = String(nextMapReviews[enK] ?? '');
      const taV = String(nextMapReviews[taK] ?? '');
      if (needsAutoTamil(enV, taV)) {
        pendingTexts.push(enV);
        assigners.push((t) => {
          nextMapReviews[taK] = t;
          mapReviewsChanged = true;
        });
      }
    });

    const nextReviews = reviews.map((r) => ({ ...r }));
    let reviewsChanged = false;
    nextReviews.forEach((rev) => {
      if (needsAutoTamil(rev.reviewText, rev.reviewTextTa)) {
        pendingTexts.push(rev.reviewText);
        assigners.push((t) => {
          rev.reviewTextTa = t;
          reviewsChanged = true;
        });
      }
    });

    const nextChatbot: ChatbotConfig = {
      ...chatbotConfig,
      starterQuestionsTa: [...(chatbotConfig.starterQuestionsTa ?? [])],
    };
    let chatbotChanged = false;
    const chatPairs: Array<
      [
        'assistantNameEn' | 'subtitleEn' | 'buttonLabelEn' | 'welcomeEn' | 'ctaLabelEn',
        'assistantNameTa' | 'subtitleTa' | 'buttonLabelTa' | 'welcomeTa' | 'ctaLabelTa',
      ]
    > = [
      ['assistantNameEn', 'assistantNameTa'],
      ['subtitleEn', 'subtitleTa'],
      ['buttonLabelEn', 'buttonLabelTa'],
      ['welcomeEn', 'welcomeTa'],
      ['ctaLabelEn', 'ctaLabelTa'],
    ];
    chatPairs.forEach(([enK, taK]) => {
      const enV = String(nextChatbot[enK] ?? '');
      const taV = String(nextChatbot[taK] ?? '');
      if (needsAutoTamil(enV, taV)) {
        pendingTexts.push(enV);
        assigners.push((t) => {
          nextChatbot[taK] = t;
          chatbotChanged = true;
        });
      }
    });
    nextChatbot.starterQuestionsEn.forEach((q, idx) => {
      const qTa = nextChatbot.starterQuestionsTa[idx] ?? '';
      if (needsAutoTamil(q, qTa)) {
        pendingTexts.push(q);
        assigners.push((t) => {
          nextChatbot.starterQuestionsTa[idx] = t;
          chatbotChanged = true;
        });
      }
    });
    if (Array.isArray(nextChatbot.knowledgeItems)) {
      nextChatbot.knowledgeItems = nextChatbot.knowledgeItems.map((kb) => ({ ...kb }));
      nextChatbot.knowledgeItems.forEach((kb) => {
        if (needsAutoTamil(kb.questionEn, kb.questionTa)) {
          pendingTexts.push(kb.questionEn);
          assigners.push((t) => {
            kb.questionTa = t;
            chatbotChanged = true;
          });
        }
        if (needsAutoTamil(kb.answerEn, kb.answerTa)) {
          pendingTexts.push(kb.answerEn);
          assigners.push((t) => {
            kb.answerTa = t;
            chatbotChanged = true;
          });
        }
      });
    }

    if (pendingTexts.length === 0) return;

    const sig = pendingTexts.join('|');
    if (autoTranslatedSigRef.current === sig) return;
    autoTranslatedSigRef.current = sig;

    let cancelled = false;
    translateTextsToTamil(pendingTexts).then((translated) => {
      if (cancelled) return;
      translated.forEach((tr, i) => {
        if (tr && tr !== pendingTexts[i]) {
          assigners[i](tr);
        }
      });
      if (classesChanged) setClasses(nextClasses);
      if (galleryChanged) setGallery(nextGallery);
      if (servicesChanged) setServices(nextServices);
      if (blocksChanged) setSiteItems(nextSiteItems);
      if (contentChanged) setSiteContent(nextSiteContent);
      if (settingsChanged) setSettings(nextSettings);
      if (footerChanged) setFooterConfig(nextFooter);
      if (mapReviewsChanged) setMapReviewsConfig(nextMapReviews);
      if (reviewsChanged) setReviews(nextReviews);
      if (chatbotChanged) setChatbotConfig(nextChatbot);
    });

    return () => {
      cancelled = true;
    };
  }, [
    lang,
    route,
    classes,
    gallery,
    services,
    siteItems,
    siteContent,
    settings,
    footerConfig,
    mapReviewsConfig,
    reviews,
    chatbotConfig,
  ]);

  const syncStaffEmailsToServer = useCallback(
    async (roleList: AdminRole[], userOverride?: User | null) => {
      const targetUser = userOverride ?? firebaseUser;
      if (!targetUser) return;
      const emails = collectActiveStaffEmails(roleList);
      try {
        const idToken = await targetUser.getIdToken();
        await fetch('/api/admin/auth/sync-directory', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ emails }),
        });
      } catch {
        // Non-blocking sync
      }
    },
    [firebaseUser]
  );

  // Load admin data ONLY after explicit Google Sign-In verification via AdminLogin
  const loadAdminData = useCallback(async () => {
    if (!adminSession || !firebaseUser) return;

    setAdminLoading(true);
    setAdminError(null);
    try {
      const allowedSections = adminSession.isOwner
        ? undefined
        : adminSession.staffGrant?.permissions;
      const data = await fetchAdminDashboardData(allowedSections);
      setInquiries(data.inquiries);
      setClasses(data.classes);
      setGallery(data.gallery);
      setServices(data.services);
      setSiteItems(data.siteItems);
      setSiteContent(data.siteContent);
      setFooterConfig(data.footerConfig);
      setMapReviewsConfig(data.mapReviewsConfig);
      setReviews(data.reviews);
      setChatbotConfig(data.chatbotConfig);
      setChatLogs(data.chatLogs);
      setVisitors(data.visitors);
      setSettings(data.settings);
      setRoles(data.roles);
      if (adminSession.isOwner) {
        void syncOwnerRolesToStaffAccess(data.roles);
        void syncStaffEmailsToServer(data.roles, firebaseUser);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
        setAuthError(`Access denied for ${firebaseUser.email ?? 'this account'}.`);
        setAdminSession(null);
      } else {
        setAdminError('Unable to load live Firestore data. Please try refreshing.');
      }
    } finally {
      setAdminLoading(false);
    }
  }, [adminSession, firebaseUser, syncStaffEmailsToServer]);

  useEffect(() => {
    if (route === 'admin' && authReady && adminSession) {
      void loadAdminData();
    }
  }, [route, authReady, adminSession, loadAdminData]);

  // Google-Only Auth Actions (Owner + Active Role-Assigned Emails Only)
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const userEmail = result.user.email?.trim() ?? '';
      const userEmailLower = userEmail.toLowerCase();

      if (!userEmailLower || !result.user.emailVerified) {
        await signOut(auth);
        setAdminSession(null);
        setAuthError('Access denied. Use a verified Google account.');
        return;
      }

      const isOwner = userEmailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      if (isOwner) {
        setAdminSession({
          email: userEmail,
          isOwner: true,
          staffGrant: null,
        });
        return;
      }

      const staffGrant = await checkFirebaseStaffAccess(userEmailLower);
      if (!staffGrant || !staffGrant.isActive) {
        await signOut(auth);
        setAdminSession(null);
        setAuthError(
          `Access denied for ${userEmail}. Contact the studio owner for access.`
        );
        return;
      }

      setAdminSession({
        email: userEmail,
        isOwner: false,
        staffGrant,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Google Sign-In popup was closed before completing.');
      } else if (msg.includes('popup-blocked')) {
        setAuthError('Browser blocked the Google Sign-In popup. Please allow popups for this site and try again.');
      } else {
        setAuthError('Google Sign-In could not complete. Please verify popup permissions and try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAdminSession(null);
    setAuthError(null);
    if (firebaseUser) {
      await signOut(auth);
    }
  };

  const isLiveAdmin = Boolean(adminSession && firebaseUser && !authError);

  const handleUpdateInquiryStatus = async (
    id: string,
    followUpStatus: FollowUpStatus,
    adminNotes?: string
  ) => {
    const nowIso = new Date().toISOString();
    const updated = inquiries.map((item) =>
      item.id === id
        ? {
            ...item,
            followUpStatus,
            adminNotes: adminNotes !== undefined ? adminNotes : item.adminNotes,
            updatedAt: nowIso,
          }
        : item
    );
    setInquiries(updated);
    saveLocalInquiries(updated);

    if (isLiveAdmin) {
      await adminUpdateInquiryStatus(id, followUpStatus, adminNotes);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    const filtered = inquiries.filter((i) => i.id !== id);
    setInquiries(filtered);
    saveLocalInquiries(filtered);

    if (isLiveAdmin) {
      await adminDeleteInquiry(id);
    }
  };

  const handleSaveClass = async (
    data: Omit<TailoringClass, 'updatedAt'>,
    isNew: boolean
  ) => {
    const prev = classes.find((c) => c.id === data.id) ?? null;
    const translated = await autoTranslateClass(data, prev);
    const record: TailoringClass = { ...translated, updatedAt: new Date().toISOString() };
    const next = isNew
      ? [record, ...classes]
      : classes.map((c) => (c.id === record.id ? record : c));
    setClasses(next);
    saveLocalClasses(next);

    if (isLiveAdmin) {
      await adminUpsertClass(translated, isNew);
    }
  };

  const handleDeleteClass = async (id: string) => {
    const next = classes.filter((c) => c.id !== id);
    setClasses(next);
    saveLocalClasses(next);

    if (isLiveAdmin) {
      await adminDeleteClass(id);
    }
  };

  const handleSaveGalleryItem = async (
    data: Omit<PortfolioItem, 'updatedAt'>,
    isNew: boolean
  ) => {
    const prev = gallery.find((g) => g.id === data.id) ?? null;
    const translated = await autoTranslateGalleryItem(data, prev);
    const record: PortfolioItem = { ...translated, updatedAt: new Date().toISOString() };
    const next = isNew
      ? [record, ...gallery]
      : gallery.map((g) => (g.id === record.id ? record : g));
    setGallery(next);
    saveLocalGallery(next);

    if (isLiveAdmin) {
      await adminUpsertGalleryItem(translated, isNew);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    const next = gallery.filter((g) => g.id !== id);
    setGallery(next);
    saveLocalGallery(next);

    if (isLiveAdmin) {
      await adminDeleteGalleryItem(id);
    }
  };

  const handleSaveService = async (
    data: Omit<TailoringServiceItem, 'updatedAt'>,
    isNew: boolean
  ) => {
    const prev = services.find((s) => s.id === data.id) ?? null;
    const translated = await autoTranslateService(data, prev);
    const record: TailoringServiceItem = {
      ...translated,
      updatedAt: new Date().toISOString(),
    };
    const next = (
      isNew
        ? [...services, record]
        : services.map((s) => (s.id === record.id ? record : s))
    ).sort((a, b) => a.sortOrder - b.sortOrder);
    setServices(next);
    saveLocalServices(next);

    if (isLiveAdmin) {
      await adminUpsertService(translated, isNew);
    }
  };

  const handleDeleteService = async (id: string) => {
    const next = services.filter((s) => s.id !== id);
    setServices(next);
    saveLocalServices(next);

    if (isLiveAdmin) {
      await adminDeleteService(id);
    }
  };

  const handleSaveSiteItem = async (
    data: Omit<SiteBlockItem, 'updatedAt'>,
    isNew: boolean
  ) => {
    const prev = siteItems.find((b) => b.id === data.id) ?? null;
    const translated = await autoTranslateSiteItem(data, prev);
    const record: SiteBlockItem = { ...translated, updatedAt: new Date().toISOString() };
    const next = (
      isNew
        ? [...siteItems, record]
        : siteItems.map((b) => (b.id === record.id ? record : b))
    ).sort((a, b) => a.sortOrder - b.sortOrder);
    setSiteItems(next);
    saveLocalSiteItems(next);

    if (isLiveAdmin) {
      await adminUpsertSiteItem(translated, isNew);
    }
  };

  const handleDeleteSiteItem = async (id: string) => {
    const next = siteItems.filter((b) => b.id !== id);
    setSiteItems(next);
    saveLocalSiteItems(next);

    if (isLiveAdmin) {
      await adminDeleteSiteItem(id);
    }
  };

  const handleSaveSiteContent = async (
    content: Omit<SiteSectionContent, 'updatedAt'>
  ) => {
    const translated = await autoTranslateSiteContent(content, siteContent);
    const record: SiteSectionContent = {
      ...translated,
      updatedAt: new Date().toISOString(),
    };
    setSiteContent(record);
    saveLocalSiteContent(record);

    if (isLiveAdmin) {
      await adminSaveSiteContent(translated);
    }
  };

  const handleSaveSettings = async (data: Omit<StudioSettings, 'updatedAt'>) => {
    const translated = await autoTranslateSettings(data, settings);
    const record: StudioSettings = { ...translated, updatedAt: new Date().toISOString() };
    setSettings(record);
    saveLocalSettings(record);

    if (isLiveAdmin) {
      await adminSaveSettings(translated);
    }
  };

  const handleSaveRole = async (data: Omit<AdminRole, 'updatedAt'>, isNew: boolean) => {
    const record: AdminRole = { ...data, updatedAt: new Date().toISOString() };
    const next = isNew
      ? [...roles, record]
      : roles.map((r) => (r.id === record.id ? record : r));
    setRoles(next);
    saveLocalRoles(next);
    void syncStaffEmailsToServer(next);

    if (isLiveAdmin) {
      await adminUpsertRole(data, isNew);
    }
  };

  const handleDeleteRole = async (id: string) => {
    const next = roles.filter((r) => r.id !== id);
    setRoles(next);
    saveLocalRoles(next);
    void syncStaffEmailsToServer(next);

    if (isLiveAdmin) {
      await adminDeleteRole(id);
    }
  };

  const handleSaveFooterConfig = async (data: Omit<FooterConfig, 'updatedAt'>) => {
    const translated = await autoTranslateFooterConfig(data, footerConfig);
    const record: FooterConfig = { ...translated, updatedAt: new Date().toISOString() };
    setFooterConfig(record);
    saveLocalFooterConfig(record);

    if (isLiveAdmin) {
      await adminSaveFooterConfig(translated);
    }
  };

  const handleSaveMapReviewsConfig = async (
    data: Omit<MapReviewsConfig, 'updatedAt'>
  ) => {
    const translated = await autoTranslateMapReviewsConfig(data, mapReviewsConfig);
    const record: MapReviewsConfig = { ...translated, updatedAt: new Date().toISOString() };
    setMapReviewsConfig(record);
    saveLocalMapReviewsConfig(record);

    if (isLiveAdmin) {
      await adminSaveMapReviewsConfig(translated);
    }
  };

  const handleSaveReview = async (
    data: Omit<CustomerReviewItem, 'updatedAt'>,
    isNew: boolean
  ) => {
    const prev = reviews.find((r) => r.id === data.id) ?? null;
    const translated = await autoTranslateReview(data, prev);
    const record: CustomerReviewItem = {
      ...translated,
      updatedAt: new Date().toISOString(),
    };
    const next = (
      isNew
        ? [...reviews, record]
        : reviews.map((r) => (r.id === record.id ? record : r))
    ).sort((a, b) => a.sortOrder - b.sortOrder);
    setReviews(next);
    saveLocalReviews(next);

    if (isLiveAdmin) {
      await adminUpsertReview(translated, isNew);
    }
  };

  const handleDeleteReview = async (id: string) => {
    const next = reviews.filter((r) => r.id !== id);
    setReviews(next);
    saveLocalReviews(next);

    if (isLiveAdmin) {
      await adminDeleteReview(id);
    }
  };

  const handleSaveChatbotConfig = async (data: Omit<ChatbotConfig, 'updatedAt'>) => {
    const translated = await autoTranslateChatbotConfig(data, chatbotConfig);
    const record: ChatbotConfig = { ...translated, updatedAt: new Date().toISOString() };
    setChatbotConfig(record);
    saveLocalChatbotConfig(record);

    if (firebaseUser) {
      try {
        const idToken = await firebaseUser.getIdToken();
        await fetch('/api/admin/chatbot-config', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            assistantName: translated.assistantNameEn,
            systemPrompt: translated.systemPrompt,
            knowledgeItems: translated.knowledgeItems ?? [],
          }),
        });
      } catch {
        // Non-blocking server config sync
      }
    }

    if (isLiveAdmin) {
      await adminSaveChatbotConfig(translated);
    }
  };

  const handleChatLogged = useCallback((record: ChatLogRecord) => {
    setChatLogs((prev) => {
      const idx = prev.findIndex((c) => c.id === record.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });
  }, []);

  const handleDeleteChatLog = async (id: string) => {
    const next = chatLogs.filter((c) => c.id !== id);
    setChatLogs(next);
    saveLocalChatLogs(next);

    if (isLiveAdmin) {
      await adminDeleteChatLog(id);
    }
  };

  const handleDeleteVisitor = async (id: string) => {
    const next = visitors.filter((v) => v.id !== id);
    setVisitors(next);
    saveLocalVisitors(next);

    if (isLiveAdmin) {
      await adminDeleteVisitor(id);
    }
  };

  const handleInquirySaved = useCallback((record: InquiryRecord) => {
    setInquiries((prev) => {
      const idx = prev.findIndex((i) => i.id === record.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });
  }, []);

  const handleSeedSamples = async () => {
    if (isLiveAdmin) {
      await adminSeedFirestoreSamples();
      await loadAdminData();
    } else {
      saveLocalInquiries(INITIAL_INQUIRIES);
      saveLocalClasses(INITIAL_CLASSES);
      saveLocalGallery(INITIAL_GALLERY);
      saveLocalServices(INITIAL_SERVICES);
      saveLocalSiteItems(INITIAL_SITE_BLOCKS);
      saveLocalSiteContent(INITIAL_SITE_CONTENT);
      saveLocalFooterConfig(INITIAL_FOOTER_CONFIG);
      saveLocalMapReviewsConfig(INITIAL_MAP_REVIEWS_CONFIG);
      saveLocalReviews(INITIAL_REVIEWS);
      saveLocalChatbotConfig(INITIAL_CHATBOT_CONFIG);
      saveLocalChatLogs(INITIAL_CHAT_LOGS);
      saveLocalVisitors(INITIAL_VISITORS);
      saveLocalSettings(INITIAL_SETTINGS);
      saveLocalRoles(INITIAL_ROLES);
      setInquiries(INITIAL_INQUIRIES);
      setClasses(INITIAL_CLASSES);
      setGallery(INITIAL_GALLERY);
      setServices(INITIAL_SERVICES);
      setSiteItems(INITIAL_SITE_BLOCKS);
      setSiteContent(INITIAL_SITE_CONTENT);
      setFooterConfig(INITIAL_FOOTER_CONFIG);
      setMapReviewsConfig(INITIAL_MAP_REVIEWS_CONFIG);
      setReviews(INITIAL_REVIEWS);
      setChatbotConfig(INITIAL_CHATBOT_CONFIG);
      setChatLogs(INITIAL_CHAT_LOGS);
      setVisitors(INITIAL_VISITORS);
      setSettings(INITIAL_SETTINGS);
      setRoles(INITIAL_ROLES);
    }
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        {route === 'public' ? (
          <PublicWebsite
            lang={lang}
            onChangeLang={handleChangeLang}
            user={firebaseUser}
            classes={classes}
            gallery={gallery}
            services={services}
            siteItems={siteItems}
            siteContent={siteContent}
            settings={settings}
            footerConfig={footerConfig}
            mapReviewsConfig={mapReviewsConfig}
            reviews={reviews}
            chatbotConfig={chatbotConfig}
            onNavigateAdmin={() => navigateTo('/admin')}
            onInquirySaved={handleInquirySaved}
            onChatLogged={handleChatLogged}
            onTrackPageView={handleTrackPageView}
          />
        ) : !adminSession ? (
          <AdminLogin
            studioName={settings.studioName}
            authLoading={!authReady || authLoading}
            authError={authError}
            signedInEmail={firebaseUser?.email ?? null}
            onGoogleSignIn={handleGoogleSignIn}
            onSignOut={handleSignOut}
            onBackToWebsite={() => navigateTo('/')}
          />
        ) : (
          <AdminPanel
            mode={isLiveAdmin ? 'firebase' : 'sample'}
            userEmail={adminSession.email || firebaseUser?.email || null}
            isOwnerAdmin={adminSession.isOwner}
            staffGrant={adminSession.staffGrant ?? null}
            loading={adminLoading}
            errorMsg={adminError}
            inquiries={inquiries}
            classes={classes}
            gallery={gallery}
            services={services}
            siteItems={siteItems}
            siteContent={siteContent}
            visitors={visitors}
            settings={settings}
            roles={roles}
            footerConfig={footerConfig}
            mapReviewsConfig={mapReviewsConfig}
            reviews={reviews}
            chatbotConfig={chatbotConfig}
            chatLogs={chatLogs}
            onRefresh={loadAdminData}
            onSeedSamples={handleSeedSamples}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            onSaveClass={handleSaveClass}
            onDeleteClass={handleDeleteClass}
            onSaveGalleryItem={handleSaveGalleryItem}
            onDeleteGalleryItem={handleDeleteGalleryItem}
            onSaveService={handleSaveService}
            onDeleteService={handleDeleteService}
            onSaveSiteItem={handleSaveSiteItem}
            onDeleteSiteItem={handleDeleteSiteItem}
            onSaveSiteContent={handleSaveSiteContent}
            onSaveSettings={handleSaveSettings}
            onSaveRole={handleSaveRole}
            onDeleteRole={handleDeleteRole}
            onSaveFooterConfig={handleSaveFooterConfig}
            onSaveMapReviewsConfig={handleSaveMapReviewsConfig}
            onSaveReview={handleSaveReview}
            onDeleteReview={handleDeleteReview}
            onSaveChatbotConfig={handleSaveChatbotConfig}
            onDeleteChatLog={handleDeleteChatLog}
            onDeleteVisitor={handleDeleteVisitor}
            onSignOut={handleSignOut}
            onBackToWebsite={() => navigateTo('/')}
          />
        )}
      </ToastProvider>
    </ErrorBoundary>
  );
}
