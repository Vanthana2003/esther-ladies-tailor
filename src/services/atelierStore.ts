import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
  DEFAULT_FOOTER_QUICK_LINKS,
  INITIAL_CHATBOT_CONFIG,
  INITIAL_CHAT_LOGS,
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
} from '../data/sampleData';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type {
  AdminRole,
  AdminSection,
  ChatbotConfig,
  ChatbotKnowledgeItem,
  ChatLogMessage,
  ChatLogRecord,
  CustomerReviewItem,
  FollowUpStatus,
  FooterConfig,
  FooterQuickLink,
  FormStatus,
  GalleryCategoryKey,
  InquiryRecord,
  InquiryType,
  MapReviewsConfig,
  PortfolioItem,
  SiteBlockItem,
  SiteBlockSection,
  SiteSectionContent,
  StaffAccessGrant,
  StudioSettings,
  TailoringClass,
  TailoringServiceItem,
  VisitorSession,
} from '../types';

import { hasTamilChars, translateTextsToTamil } from './translateService';

const LS_KEYS = {
  inquiries: 'esther_tailor_inquiries_v2',
  classes: 'esther_tailor_classes_v3',
  gallery: 'esther_tailor_gallery_v3',
  services: 'esther_tailor_services_v1',
  siteItems: 'esther_tailor_site_items_v1',
  siteContent: 'esther_tailor_site_content_v1',
  footerConfig: 'esther_tailor_footer_config_v1',
  mapReviewsConfig: 'esther_tailor_map_reviews_config_v1',
  reviews: 'esther_tailor_reviews_v1',
  chatbotConfig: 'esther_tailor_chatbot_config_v1',
  chatLogs: 'esther_tailor_chat_logs_v1',
  visitors: 'esther_tailor_visitors_v3',
  settings: 'esther_tailor_settings_v3',
  roles: 'esther_tailor_roles_v2',
  visitorPersistentId: 'esther_tailor_visitor_uid_v1',
  visitorSessionMeta: 'esther_tailor_visit_session_v3',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}-${ts}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateDraftToken(): string {
  const a = Math.random().toString(36).slice(2, 12);
  const b = Math.random().toString(36).slice(2, 12);
  return `tok_${a}_${b}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (
    typeof val === 'object' &&
    'toDate' in val &&
    typeof (val as { toDate: () => Date }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function mapClassDoc(id: string, data: Record<string, unknown>): TailoringClass {
  return {
    id,
    title: String(data.title ?? ''),
    titleTa: data.titleTa ? String(data.titleTa) : undefined,
    level: (data.level as TailoringClass['level']) ?? 'Beginner',
    schedule: String(data.schedule ?? ''),
    duration: data.duration ? String(data.duration) : undefined,
    fee: data.fee ? String(data.fee) : undefined,
    seatsAvailable:
      typeof data.seatsAvailable === 'number' ? Number(data.seatsAvailable) : undefined,
    status: (data.status as TailoringClass['status']) ?? 'Active',
    summary: String(data.summary ?? ''),
    summaryTa: data.summaryTa ? String(data.summaryTa) : undefined,
    availability: (data.availability as TailoringClass['availability']) ?? undefined,
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapGalleryDoc(id: string, data: Record<string, unknown>): PortfolioItem {
  return {
    id,
    title: String(data.title ?? ''),
    titleTa: data.titleTa ? String(data.titleTa) : undefined,
    category: (data.category as PortfolioItem['category']) ?? 'Bridal & Couture',
    galleryGroup: (data.galleryGroup as GalleryCategoryKey) ?? undefined,
    fabric: String(data.fabric ?? ''),
    description: String(data.description ?? ''),
    descriptionTa: data.descriptionTa ? String(data.descriptionTa) : undefined,
    imageUrl: String(data.imageUrl ?? ''),
    fitMode: data.fitMode === 'contain' ? 'contain' : 'cover',
    turnaround: data.turnaround ? String(data.turnaround) : undefined,
    featured: Boolean(data.featured),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapServiceDoc(id: string, data: Record<string, unknown>): TailoringServiceItem {
  return {
    id,
    kind: data.kind === 'specialty' ? 'specialty' : 'core',
    number: String(data.number ?? '01'),
    titleEn: String(data.titleEn ?? ''),
    titleTa: String(data.titleTa ?? data.titleEn ?? ''),
    descriptionEn: String(data.descriptionEn ?? ''),
    descriptionTa: String(data.descriptionTa ?? ''),
    turnaroundEn: String(data.turnaroundEn ?? ''),
    turnaroundTa: String(data.turnaroundTa ?? ''),
    inquiryType: (data.inquiryType as InquiryType) ?? 'Traditional & Festive Wear',
    sortOrder: Number(data.sortOrder ?? 1),
    isActive: data.isActive !== false,
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapSiteItemDoc(id: string, data: Record<string, unknown>): SiteBlockItem {
  return {
    id,
    section: (data.section as SiteBlockSection) ?? 'home_highlight',
    badge: String(data.badge ?? ''),
    titleEn: String(data.titleEn ?? ''),
    titleTa: String(data.titleTa ?? data.titleEn ?? ''),
    detailEn: String(data.detailEn ?? ''),
    detailTa: String(data.detailTa ?? ''),
    sortOrder: Number(data.sortOrder ?? 1),
    isActive: data.isActive !== false,
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapSiteContentDoc(data: Record<string, unknown>): SiteSectionContent {
  return {
    heroTopTaglineEn: String(data.heroTopTaglineEn ?? INITIAL_SITE_CONTENT.heroTopTaglineEn),
    heroTopTaglineTa: String(data.heroTopTaglineTa ?? INITIAL_SITE_CONTENT.heroTopTaglineTa),
    heroKickerEn: String(data.heroKickerEn ?? INITIAL_SITE_CONTENT.heroKickerEn),
    heroKickerTa: String(data.heroKickerTa ?? INITIAL_SITE_CONTENT.heroKickerTa),
    heroTitleEn: String(data.heroTitleEn ?? INITIAL_SITE_CONTENT.heroTitleEn),
    heroTitleTa: String(data.heroTitleTa ?? INITIAL_SITE_CONTENT.heroTitleTa),
    heroSubtitleEn: String(data.heroSubtitleEn ?? INITIAL_SITE_CONTENT.heroSubtitleEn),
    heroSubtitleTa: String(data.heroSubtitleTa ?? INITIAL_SITE_CONTENT.heroSubtitleTa),
    heroImageUrl: String(data.heroImageUrl ?? INITIAL_SITE_CONTENT.heroImageUrl),
    heroImageCaptionEn: String(data.heroImageCaptionEn ?? INITIAL_SITE_CONTENT.heroImageCaptionEn),
    heroImageCaptionTa: String(data.heroImageCaptionTa ?? INITIAL_SITE_CONTENT.heroImageCaptionTa),
    heroPrimaryCtaEn: String(data.heroPrimaryCtaEn ?? INITIAL_SITE_CONTENT.heroPrimaryCtaEn),
    heroPrimaryCtaTa: String(data.heroPrimaryCtaTa ?? INITIAL_SITE_CONTENT.heroPrimaryCtaTa),
    heroSecondaryCtaEn: String(data.heroSecondaryCtaEn ?? INITIAL_SITE_CONTENT.heroSecondaryCtaEn),
    heroSecondaryCtaTa: String(data.heroSecondaryCtaTa ?? INITIAL_SITE_CONTENT.heroSecondaryCtaTa),
    aboutKickerEn: String(data.aboutKickerEn ?? INITIAL_SITE_CONTENT.aboutKickerEn),
    aboutKickerTa: String(data.aboutKickerTa ?? INITIAL_SITE_CONTENT.aboutKickerTa),
    aboutTitleEn: String(data.aboutTitleEn ?? INITIAL_SITE_CONTENT.aboutTitleEn),
    aboutTitleTa: String(data.aboutTitleTa ?? INITIAL_SITE_CONTENT.aboutTitleTa),
    aboutSubtitleEn: String(data.aboutSubtitleEn ?? INITIAL_SITE_CONTENT.aboutSubtitleEn),
    aboutSubtitleTa: String(data.aboutSubtitleTa ?? INITIAL_SITE_CONTENT.aboutSubtitleTa),
    aboutDescriptionEn: String(data.aboutDescriptionEn ?? INITIAL_SITE_CONTENT.aboutDescriptionEn),
    aboutDescriptionTa: String(data.aboutDescriptionTa ?? INITIAL_SITE_CONTENT.aboutDescriptionTa),
    intlBadgeEn: String(data.intlBadgeEn ?? INITIAL_SITE_CONTENT.intlBadgeEn),
    intlBadgeTa: String(data.intlBadgeTa ?? INITIAL_SITE_CONTENT.intlBadgeTa),
    intlTitleEn: String(data.intlTitleEn ?? INITIAL_SITE_CONTENT.intlTitleEn),
    intlTitleTa: String(data.intlTitleTa ?? INITIAL_SITE_CONTENT.intlTitleTa),
    intlDescriptionEn: String(data.intlDescriptionEn ?? INITIAL_SITE_CONTENT.intlDescriptionEn),
    intlDescriptionTa: String(data.intlDescriptionTa ?? INITIAL_SITE_CONTENT.intlDescriptionTa),
    intlCountriesEn: String(data.intlCountriesEn ?? INITIAL_SITE_CONTENT.intlCountriesEn),
    intlCountriesTa: String(data.intlCountriesTa ?? INITIAL_SITE_CONTENT.intlCountriesTa),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapSettingsDoc(studioDoc: Record<string, unknown>): StudioSettings {
  return {
    studioName: String(studioDoc.studioName ?? INITIAL_SETTINGS.studioName),
    ownerName: String(studioDoc.ownerName ?? INITIAL_SETTINGS.ownerName ?? 'Esther'),
    founderPhotoUrl: String(studioDoc.founderPhotoUrl ?? INITIAL_SETTINGS.founderPhotoUrl ?? ''),
    founderRoleEn: String(studioDoc.founderRoleEn ?? INITIAL_SETTINGS.founderRoleEn ?? ''),
    founderRoleTa: String(studioDoc.founderRoleTa ?? INITIAL_SETTINGS.founderRoleTa ?? ''),
    founderBioEn: String(studioDoc.founderBioEn ?? INITIAL_SETTINGS.founderBioEn ?? ''),
    founderBioTa: String(studioDoc.founderBioTa ?? INITIAL_SETTINGS.founderBioTa ?? ''),
    phone: String(studioDoc.phone ?? INITIAL_SETTINGS.phone),
    whatsappNumber: String(studioDoc.whatsappNumber ?? INITIAL_SETTINGS.whatsappNumber),
    email: String(studioDoc.email ?? INITIAL_SETTINGS.email),
    address: String(studioDoc.address ?? INITIAL_SETTINGS.address),
    addressTa: String(studioDoc.addressTa ?? INITIAL_SETTINGS.addressTa ?? ''),
    hours: String(studioDoc.hours ?? INITIAL_SETTINGS.hours),
    hoursTa: String(studioDoc.hoursTa ?? INITIAL_SETTINGS.hoursTa ?? ''),
    autoSaveEnabled: Boolean(studioDoc.autoSaveEnabled ?? true),
    updatedAt: toIsoString(studioDoc.updatedAt),
  };
}

function sanitizeQuickLinkTarget(raw: unknown): string {
  const val = typeof raw === 'string' ? raw.trim().slice(0, 240) : '';
  if (!val) return '#top';
  if (val.startsWith('#')) return val;
  if (/^(https?:\/\/|tel:|mailto:)/i.test(val)) return val;
  if (/^[a-zA-Z0-9_-]+$/.test(val)) return `#${val}`;
  return '#top';
}

function mapQuickLinks(raw: unknown): FooterQuickLink[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_FOOTER_QUICK_LINKS;
  }
  const mapped: FooterQuickLink[] = [];
  for (let i = 0; i < raw.length && mapped.length < 20; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const labelEn = clampStr(String(obj.labelEn ?? ''), 80);
    if (!labelEn) continue;
    mapped.push({
      id: clampStr(String(obj.id ?? `ql-${i + 1}`), 64) || `ql-${i + 1}`,
      labelEn,
      labelTa: clampStr(String(obj.labelTa ?? labelEn), 100) || labelEn,
      target: sanitizeQuickLinkTarget(obj.target),
      isActive: obj.isActive !== false,
    });
  }
  return mapped.length > 0 ? mapped : DEFAULT_FOOTER_QUICK_LINKS;
}

function mapFooterConfigDoc(data: Record<string, unknown>): FooterConfig {
  const rawHeadingEn = String(data.exploreHeadingEn ?? '').trim();
  const rawHeadingTa = String(data.exploreHeadingTa ?? '').trim();
  const isLegacyExplore = !rawHeadingEn || rawHeadingEn === 'Explore Atelier';
  return {
    badgeTaglineEn: String(data.badgeTaglineEn ?? INITIAL_FOOTER_CONFIG.badgeTaglineEn),
    badgeTaglineTa: String(data.badgeTaglineTa ?? INITIAL_FOOTER_CONFIG.badgeTaglineTa),
    studioNoteEn: String(data.studioNoteEn ?? INITIAL_FOOTER_CONFIG.studioNoteEn),
    studioNoteTa: String(data.studioNoteTa ?? INITIAL_FOOTER_CONFIG.studioNoteTa),
    timingsHeadingEn: String(data.timingsHeadingEn ?? INITIAL_FOOTER_CONFIG.timingsHeadingEn),
    timingsHeadingTa: String(data.timingsHeadingTa ?? INITIAL_FOOTER_CONFIG.timingsHeadingTa),
    exploreHeadingEn: isLegacyExplore ? 'Quick Links' : rawHeadingEn,
    exploreHeadingTa:
      isLegacyExplore && (!rawHeadingTa || rawHeadingTa === 'பகுதிகள்')
        ? INITIAL_FOOTER_CONFIG.exploreHeadingTa
        : rawHeadingTa || INITIAL_FOOTER_CONFIG.exploreHeadingTa,
    specialtyStripEn: String(data.specialtyStripEn ?? INITIAL_FOOTER_CONFIG.specialtyStripEn),
    specialtyStripTa: String(data.specialtyStripTa ?? INITIAL_FOOTER_CONFIG.specialtyStripTa),
    copyrightSuffixEn: String(data.copyrightSuffixEn ?? INITIAL_FOOTER_CONFIG.copyrightSuffixEn),
    copyrightSuffixTa: String(data.copyrightSuffixTa ?? INITIAL_FOOTER_CONFIG.copyrightSuffixTa),
    showAdminLink: data.showAdminLink !== false,
    quickLinks: mapQuickLinks(data.quickLinks),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapMapReviewsConfigDoc(data: Record<string, unknown>): MapReviewsConfig {
  return {
    kickerEn: String(data.kickerEn ?? INITIAL_MAP_REVIEWS_CONFIG.kickerEn),
    kickerTa: String(data.kickerTa ?? INITIAL_MAP_REVIEWS_CONFIG.kickerTa),
    headingEn: String(data.headingEn ?? INITIAL_MAP_REVIEWS_CONFIG.headingEn),
    headingTa: String(data.headingTa ?? INITIAL_MAP_REVIEWS_CONFIG.headingTa),
    subtitleEn: String(data.subtitleEn ?? INITIAL_MAP_REVIEWS_CONFIG.subtitleEn),
    subtitleTa: String(data.subtitleTa ?? INITIAL_MAP_REVIEWS_CONFIG.subtitleTa),
    reviewsHeadingEn: String(data.reviewsHeadingEn ?? INITIAL_MAP_REVIEWS_CONFIG.reviewsHeadingEn),
    reviewsHeadingTa: String(data.reviewsHeadingTa ?? INITIAL_MAP_REVIEWS_CONFIG.reviewsHeadingTa),
    directionsBtnEn: String(data.directionsBtnEn ?? INITIAL_MAP_REVIEWS_CONFIG.directionsBtnEn),
    directionsBtnTa: String(data.directionsBtnTa ?? INITIAL_MAP_REVIEWS_CONFIG.directionsBtnTa),
    reviewBtnEn: String(data.reviewBtnEn ?? INITIAL_MAP_REVIEWS_CONFIG.reviewBtnEn),
    reviewBtnTa: String(data.reviewBtnTa ?? INITIAL_MAP_REVIEWS_CONFIG.reviewBtnTa),
    googleMapsUrl: String(data.googleMapsUrl ?? INITIAL_MAP_REVIEWS_CONFIG.googleMapsUrl),
    latitude:
      typeof data.latitude === 'number' && Number.isFinite(data.latitude)
        ? data.latitude
        : INITIAL_MAP_REVIEWS_CONFIG.latitude,
    longitude:
      typeof data.longitude === 'number' && Number.isFinite(data.longitude)
        ? data.longitude
        : INITIAL_MAP_REVIEWS_CONFIG.longitude,
    showLiveGoogleReviews: data.showLiveGoogleReviews !== false,
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapReviewDoc(id: string, data: Record<string, unknown>): CustomerReviewItem {
  return {
    id,
    customerName: String(data.customerName ?? ''),
    customerLocation: String(data.customerLocation ?? ''),
    serviceTag: String(data.serviceTag ?? ''),
    rating: Math.min(5, Math.max(1, Number(data.rating ?? 5))),
    reviewText: String(data.reviewText ?? ''),
    reviewTextTa: String(data.reviewTextTa ?? data.reviewText ?? ''),
    isActive: data.isActive !== false,
    sortOrder: Number(data.sortOrder ?? 1),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapKnowledgeItems(raw: unknown): ChatbotKnowledgeItem[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_CHATBOT_KNOWLEDGE_ITEMS;
  }
  const mapped: ChatbotKnowledgeItem[] = [];
  for (let i = 0; i < raw.length && mapped.length < 50; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const questionEn = clampStr(String(obj.questionEn ?? ''), 240);
    const answerEn = clampStr(String(obj.answerEn ?? ''), 1200);
    if (!questionEn || !answerEn) continue;
    mapped.push({
      id: clampStr(String(obj.id ?? `kb-${i + 1}`), 64) || `kb-${i + 1}`,
      category: clampStr(String(obj.category ?? 'General'), 60) || 'General',
      questionEn,
      questionTa: clampStr(String(obj.questionTa ?? questionEn), 300) || questionEn,
      answerEn,
      answerTa: clampStr(String(obj.answerTa ?? answerEn), 1500) || answerEn,
      isActive: obj.isActive !== false,
    });
  }
  return mapped;
}

function mapChatbotConfigDoc(data: Record<string, unknown>): ChatbotConfig {
  const starterEn = Array.isArray(data.starterQuestionsEn)
    ? data.starterQuestionsEn.map((q) => String(q)).filter(Boolean)
    : INITIAL_CHATBOT_CONFIG.starterQuestionsEn;
  const starterTa = Array.isArray(data.starterQuestionsTa)
    ? data.starterQuestionsTa.map((q) => String(q)).filter(Boolean)
    : INITIAL_CHATBOT_CONFIG.starterQuestionsTa;
  return {
    enabled: data.enabled !== false,
    assistantNameEn: String(data.assistantNameEn ?? INITIAL_CHATBOT_CONFIG.assistantNameEn),
    assistantNameTa: String(data.assistantNameTa ?? INITIAL_CHATBOT_CONFIG.assistantNameTa),
    subtitleEn: String(data.subtitleEn ?? INITIAL_CHATBOT_CONFIG.subtitleEn),
    subtitleTa: String(data.subtitleTa ?? INITIAL_CHATBOT_CONFIG.subtitleTa),
    buttonLabelEn: String(data.buttonLabelEn ?? INITIAL_CHATBOT_CONFIG.buttonLabelEn),
    buttonLabelTa: String(data.buttonLabelTa ?? INITIAL_CHATBOT_CONFIG.buttonLabelTa),
    welcomeEn: String(data.welcomeEn ?? INITIAL_CHATBOT_CONFIG.welcomeEn),
    welcomeTa: String(data.welcomeTa ?? INITIAL_CHATBOT_CONFIG.welcomeTa),
    ctaLabelEn: String(data.ctaLabelEn ?? INITIAL_CHATBOT_CONFIG.ctaLabelEn),
    ctaLabelTa: String(data.ctaLabelTa ?? INITIAL_CHATBOT_CONFIG.ctaLabelTa),
    defaultModel: data.defaultModel === 'fast' ? 'fast' : 'balanced',
    systemPrompt: String(data.systemPrompt ?? INITIAL_CHATBOT_CONFIG.systemPrompt),
    starterQuestionsEn: starterEn,
    starterQuestionsTa: starterTa,
    knowledgeItems: mapKnowledgeItems(data.knowledgeItems),
    updatedAt: toIsoString(data.updatedAt),
  };
}

const VALID_ADMIN_SECTIONS: AdminSection[] = [
  'dashboard',
  'home',
  'about',
  'services',
  'classes',
  'gallery',
  'international',
  'footer',
  'reviews_map',
  'chatbot',
  'inquiries',
  'visitors',
  'roles',
  'settings',
];

function normalizePermissions(perms: unknown): AdminSection[] {
  if (!Array.isArray(perms)) return ['dashboard'];
  const filtered = perms.filter((p): p is AdminSection =>
    VALID_ADMIN_SECTIONS.includes(p as AdminSection)
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : ['dashboard'];
}

function mapRoleDoc(id: string, data: Record<string, unknown>): AdminRole {
  return {
    id,
    name: String(data.name ?? ''),
    permissions: normalizePermissions(data.permissions),
    canEdit: data.canEdit !== false,
    canDelete: Boolean(data.canDelete),
    assignedEmails: data.assignedEmails ? String(data.assignedEmails) : '',
    isActive: data.isActive !== false,
    isSystem: Boolean(data.isSystem),
    updatedAt: toIsoString(data.updatedAt),
  };
}

// ---------- Local Sample Store Helpers ----------

export function getLocalInquiries(): InquiryRecord[] {
  const existing = readLocal<InquiryRecord[] | null>(LS_KEYS.inquiries, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.inquiries, INITIAL_INQUIRIES);
  return INITIAL_INQUIRIES;
}

export function saveLocalInquiries(items: InquiryRecord[]): void {
  writeLocal(LS_KEYS.inquiries, items);
}

export function getLocalClasses(): TailoringClass[] {
  const existing = readLocal<TailoringClass[] | null>(LS_KEYS.classes, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.classes, INITIAL_CLASSES);
  return INITIAL_CLASSES;
}

export function saveLocalClasses(items: TailoringClass[]): void {
  writeLocal(LS_KEYS.classes, items);
}

export function getLocalGallery(): PortfolioItem[] {
  const existing = readLocal<PortfolioItem[] | null>(LS_KEYS.gallery, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.gallery, INITIAL_GALLERY);
  return INITIAL_GALLERY;
}

export function saveLocalGallery(items: PortfolioItem[]): void {
  writeLocal(LS_KEYS.gallery, items);
}

export function getLocalServices(): TailoringServiceItem[] {
  const existing = readLocal<TailoringServiceItem[] | null>(LS_KEYS.services, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.services, INITIAL_SERVICES);
  return INITIAL_SERVICES;
}

export function saveLocalServices(items: TailoringServiceItem[]): void {
  writeLocal(LS_KEYS.services, items);
}

export function getLocalSiteItems(): SiteBlockItem[] {
  const existing = readLocal<SiteBlockItem[] | null>(LS_KEYS.siteItems, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.siteItems, INITIAL_SITE_BLOCKS);
  return INITIAL_SITE_BLOCKS;
}

export function saveLocalSiteItems(items: SiteBlockItem[]): void {
  writeLocal(LS_KEYS.siteItems, items);
}

export function getLocalSiteContent(): SiteSectionContent {
  const existing = readLocal<SiteSectionContent | null>(LS_KEYS.siteContent, null);
  if (existing) return { ...INITIAL_SITE_CONTENT, ...existing };
  writeLocal(LS_KEYS.siteContent, INITIAL_SITE_CONTENT);
  return INITIAL_SITE_CONTENT;
}

export function saveLocalSiteContent(content: SiteSectionContent): void {
  writeLocal(LS_KEYS.siteContent, content);
}

export function getLocalVisitors(): VisitorSession[] {
  const existing = readLocal<VisitorSession[] | null>(LS_KEYS.visitors, null);
  if (existing && Array.isArray(existing) && existing.length > 0) return existing;
  writeLocal(LS_KEYS.visitors, INITIAL_VISITORS);
  return INITIAL_VISITORS;
}

export function saveLocalVisitors(items: VisitorSession[]): void {
  writeLocal(LS_KEYS.visitors, items);
}

export function getLocalSettings(): StudioSettings {
  const existing = readLocal<StudioSettings | null>(LS_KEYS.settings, null);
  if (existing) return { ...INITIAL_SETTINGS, ...existing };
  writeLocal(LS_KEYS.settings, INITIAL_SETTINGS);
  return INITIAL_SETTINGS;
}

export function saveLocalSettings(settings: StudioSettings): void {
  writeLocal(LS_KEYS.settings, settings);
}

export function getLocalRoles(): AdminRole[] {
  const existing = readLocal<AdminRole[] | null>(LS_KEYS.roles, null);
  if (existing && Array.isArray(existing) && existing.length > 0) return existing;
  writeLocal(LS_KEYS.roles, INITIAL_ROLES);
  return INITIAL_ROLES;
}

export function saveLocalRoles(items: AdminRole[]): void {
  writeLocal(LS_KEYS.roles, items);
}

export function getLocalFooterConfig(): FooterConfig {
  const existing = readLocal<FooterConfig | null>(LS_KEYS.footerConfig, null);
  if (existing) {
    const isLegacyExplore =
      !existing.exploreHeadingEn || existing.exploreHeadingEn === 'Explore Atelier';
    return {
      ...INITIAL_FOOTER_CONFIG,
      ...existing,
      exploreHeadingEn: isLegacyExplore ? 'Quick Links' : existing.exploreHeadingEn,
      exploreHeadingTa:
        isLegacyExplore && (!existing.exploreHeadingTa || existing.exploreHeadingTa === 'பகுதிகள்')
          ? INITIAL_FOOTER_CONFIG.exploreHeadingTa
          : existing.exploreHeadingTa || INITIAL_FOOTER_CONFIG.exploreHeadingTa,
      quickLinks:
        Array.isArray(existing.quickLinks) && existing.quickLinks.length > 0
          ? existing.quickLinks
          : DEFAULT_FOOTER_QUICK_LINKS,
    };
  }
  writeLocal(LS_KEYS.footerConfig, INITIAL_FOOTER_CONFIG);
  return INITIAL_FOOTER_CONFIG;
}

export function saveLocalFooterConfig(config: FooterConfig): void {
  writeLocal(LS_KEYS.footerConfig, config);
}

export function getLocalMapReviewsConfig(): MapReviewsConfig {
  const existing = readLocal<MapReviewsConfig | null>(LS_KEYS.mapReviewsConfig, null);
  if (existing) return { ...INITIAL_MAP_REVIEWS_CONFIG, ...existing };
  writeLocal(LS_KEYS.mapReviewsConfig, INITIAL_MAP_REVIEWS_CONFIG);
  return INITIAL_MAP_REVIEWS_CONFIG;
}

export function saveLocalMapReviewsConfig(config: MapReviewsConfig): void {
  writeLocal(LS_KEYS.mapReviewsConfig, config);
}

export function getLocalReviews(): CustomerReviewItem[] {
  const existing = readLocal<CustomerReviewItem[] | null>(LS_KEYS.reviews, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.reviews, INITIAL_REVIEWS);
  return INITIAL_REVIEWS;
}

export function saveLocalReviews(items: CustomerReviewItem[]): void {
  writeLocal(LS_KEYS.reviews, items);
}

export function getLocalChatbotConfig(): ChatbotConfig {
  const existing = readLocal<ChatbotConfig | null>(LS_KEYS.chatbotConfig, null);
  if (existing) {
    return {
      ...INITIAL_CHATBOT_CONFIG,
      ...existing,
      knowledgeItems: Array.isArray(existing.knowledgeItems)
        ? existing.knowledgeItems
        : DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
    };
  }
  writeLocal(LS_KEYS.chatbotConfig, INITIAL_CHATBOT_CONFIG);
  return INITIAL_CHATBOT_CONFIG;
}

export function saveLocalChatbotConfig(config: ChatbotConfig): void {
  writeLocal(LS_KEYS.chatbotConfig, config);
}

export function getLocalChatLogs(): ChatLogRecord[] {
  const existing = readLocal<ChatLogRecord[] | null>(LS_KEYS.chatLogs, null);
  if (existing && Array.isArray(existing)) return existing;
  writeLocal(LS_KEYS.chatLogs, INITIAL_CHAT_LOGS);
  return INITIAL_CHAT_LOGS;
}

export function saveLocalChatLogs(items: ChatLogRecord[]): void {
  writeLocal(LS_KEYS.chatLogs, items);
}

// ---------- Public Site Data Loaders ----------

export async function fetchPublicCatalog(): Promise<{
  classes: TailoringClass[];
  gallery: PortfolioItem[];
  services: TailoringServiceItem[];
  siteItems: SiteBlockItem[];
  siteContent: SiteSectionContent;
  settings: StudioSettings;
  footerConfig: FooterConfig;
  mapReviewsConfig: MapReviewsConfig;
  reviews: CustomerReviewItem[];
  chatbotConfig: ChatbotConfig;
  fromFirestore: boolean;
}> {
  try {
    const [clsSnap, galSnap, svcSnap, blkSnap, cntSnap, setSnap, revSnap, cfgSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'classes'), limit(50))),
        getDocs(query(collection(db, 'gallery'), limit(50))),
        getDocs(query(collection(db, 'services'), limit(60))),
        getDocs(query(collection(db, 'site_items'), limit(60))),
        getDocs(query(collection(db, 'site_content'), limit(5))),
        getDocs(query(collection(db, 'settings'), limit(5))),
        getDocs(query(collection(db, 'reviews'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'app_configs'), limit(10))).catch(() => null),
      ]);

    const classes: TailoringClass[] = clsSnap.docs.map((d) => mapClassDoc(d.id, d.data()));
    const gallery: PortfolioItem[] = galSnap.docs.map((d) => mapGalleryDoc(d.id, d.data()));
    const services: TailoringServiceItem[] = svcSnap.docs
      .map((d) => mapServiceDoc(d.id, d.data()))
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const siteItems: SiteBlockItem[] = blkSnap.docs
      .map((d) => mapSiteItemDoc(d.id, d.data()))
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const contentDoc = cntSnap.docs.find((d) => d.id === 'main')?.data();
    const siteContent: SiteSectionContent = contentDoc
      ? mapSiteContentDoc(contentDoc)
      : getLocalSiteContent();

    const studioDoc = setSnap.docs.find((d) => d.id === 'studio')?.data();
    const settings: StudioSettings = studioDoc
      ? mapSettingsDoc(studioDoc)
      : getLocalSettings();

    const reviews: CustomerReviewItem[] = revSnap
      ? revSnap.docs
          .map((d) => mapReviewDoc(d.id, d.data()))
          .sort((a, b) => a.sortOrder - b.sortOrder)
      : [];

    const footerDoc = cfgSnap?.docs.find((d) => d.id === 'footer')?.data();
    const mapReviewsDoc = cfgSnap?.docs.find((d) => d.id === 'reviews_map')?.data();
    const chatbotDoc = cfgSnap?.docs.find((d) => d.id === 'chatbot')?.data();

    return {
      classes: classes.length > 0 ? classes : getLocalClasses(),
      gallery: gallery.length > 0 ? gallery : getLocalGallery(),
      services: services.length > 0 ? services : getLocalServices(),
      siteItems: siteItems.length > 0 ? siteItems : getLocalSiteItems(),
      siteContent,
      settings,
      footerConfig: footerDoc ? mapFooterConfigDoc(footerDoc) : getLocalFooterConfig(),
      mapReviewsConfig: mapReviewsDoc
        ? mapMapReviewsConfigDoc(mapReviewsDoc)
        : getLocalMapReviewsConfig(),
      reviews: reviews.length > 0 ? reviews : getLocalReviews(),
      chatbotConfig: chatbotDoc ? mapChatbotConfigDoc(chatbotDoc) : getLocalChatbotConfig(),
      fromFirestore:
        classes.length > 0 ||
        gallery.length > 0 ||
        services.length > 0 ||
        siteItems.length > 0 ||
        Boolean(contentDoc) ||
        Boolean(studioDoc) ||
        Boolean(footerDoc) ||
        Boolean(mapReviewsDoc) ||
        Boolean(chatbotDoc),
    };
  } catch {
    return {
      classes: getLocalClasses(),
      gallery: getLocalGallery(),
      services: getLocalServices(),
      siteItems: getLocalSiteItems(),
      siteContent: getLocalSiteContent(),
      settings: getLocalSettings(),
      footerConfig: getLocalFooterConfig(),
      mapReviewsConfig: getLocalMapReviewsConfig(),
      reviews: getLocalReviews(),
      chatbotConfig: getLocalChatbotConfig(),
      fromFirestore: false,
    };
  }
}

export interface ActiveVisitorSessionHandle {
  id: string;
  visitorId: string;
  clientSessionToken: string;
  startedAtMs: number;
  createdInFirestore: boolean;
}

function getOrCreatePersistentVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(LS_KEYS.visitorPersistentId);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const created = `VIS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    window.localStorage.setItem(LS_KEYS.visitorPersistentId, created);
    return created;
  } catch {
    return `VIS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  }
}

function detectBrowser(ua: string): string {
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
  if (/Firefox\//i.test(ua) || /FxiOS/i.test(ua)) return 'Firefox';
  if (/Chrome\//i.test(ua) || /CriOS/i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua)) return 'Safari';
  return 'Other';
}

function detectOS(ua: string): string {
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other';
}

function formatReferrerSource(rawReferrer: string): string {
  const ref = rawReferrer.trim();
  if (!ref) return 'Direct';
  const lower = ref.toLowerCase();
  if (lower.includes('google')) return 'Google';
  if (lower.includes('instagram')) return 'Instagram';
  if (lower.includes('facebook') || lower.includes('fb.com')) return 'Facebook';
  if (lower.includes('whatsapp') || lower.includes('wa.me')) return 'WhatsApp';
  if (lower.includes('youtube')) return 'YouTube';
  try {
    const parsed = new URL(ref);
    return clampStr(parsed.hostname.replace(/^www\./, ''), 160) || 'Direct';
  } catch {
    return clampStr(ref, 160) || 'Direct';
  }
}

export function pathToPageName(rawPath: string): string {
  const lower = (rawPath || '/').toLowerCase();
  if (lower.includes('services')) return 'Services';
  if (lower.includes('gallery')) return 'Gallery';
  if (lower.includes('classes')) return 'Tailoring Classes';
  if (lower.includes('international')) return 'International Orders';
  if (lower.includes('location') || lower.includes('map') || lower.includes('reviews')) return 'Shop & Map';
  if (lower.includes('book-service') || lower.includes('booking')) return 'Book Service';
  if (lower.includes('about')) return 'About';
  return 'Home';
}

export function getActiveVisitorSummary(): {
  visitorId: string;
  location?: string;
  deviceType?: 'Desktop' | 'Tablet' | 'Mobile';
  lastPage?: string;
} {
  const persistentId = getOrCreatePersistentVisitorId();
  try {
    const raw = sessionStorage.getItem(LS_KEYS.visitorSessionMeta);
    const parsed = raw ? (JSON.parse(raw) as ActiveVisitorSessionHandle) : null;
    const localVisitors = getLocalVisitors();
    const matched =
      (parsed?.id ? localVisitors.find((v) => v.id === parsed.id) : undefined) ??
      localVisitors.find((v) => v.visitorId === persistentId);
    if (matched) {
      return {
        visitorId: matched.visitorId || persistentId,
        location: matched.location,
        deviceType: matched.deviceType,
        lastPage: matched.visitedPage,
      };
    }
  } catch {
    // Fallback below
  }
  const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const deviceType: 'Desktop' | 'Tablet' | 'Mobile' =
    width < 768 ? 'Mobile' : width < 1024 ? 'Tablet' : 'Desktop';
  return {
    visitorId: persistentId,
    deviceType,
    lastPage: 'Home',
  };
}

function mapVisitorDoc(id: string, data: Record<string, unknown>): VisitorSession {
  const landingPath = String(data.landingPath ?? '/');
  const visitedPage = String(data.visitedPage ?? pathToPageName(landingPath));
  return {
    id,
    visitorId: String(data.visitorId ?? id),
    landingPath,
    visitedPage,
    referrer: data.referrer ? String(data.referrer) : 'Direct',
    deviceType: (data.deviceType as VisitorSession['deviceType']) ?? 'Desktop',
    browser: String(data.browser ?? 'Chrome'),
    os: String(data.os ?? 'Unknown'),
    ipAddress: data.ipAddress ? String(data.ipAddress) : undefined,
    location: data.location ? String(data.location) : undefined,
    sessionDurationSec: Math.max(0, Number(data.sessionDurationSec ?? 0)),
    pagesViewed: Math.max(1, Number(data.pagesViewed ?? 1)),
    exitPage: String(data.exitPage ?? visitedPage),
    visitedAt: toIsoString(data.visitedAt),
    updatedAt: toIsoString(data.updatedAt ?? data.visitedAt),
  };
}

export async function recordVisitorSession(
  landingPath: string
): Promise<ActiveVisitorSessionHandle | null> {
  try {
    const existingRaw = sessionStorage.getItem(LS_KEYS.visitorSessionMeta);
    if (existingRaw) {
      const parsed = JSON.parse(existingRaw) as ActiveVisitorSessionHandle;
      if (parsed && parsed.id && parsed.clientSessionToken) {
        return parsed;
      }
    }
  } catch {
    // Continue even if sessionStorage is unavailable
  }

  const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const deviceType: VisitorSession['deviceType'] =
    width < 768 ? 'Mobile' : width < 1024 ? 'Tablet' : 'Desktop';

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const browser = clampStr(detectBrowser(ua), 60) || 'Chrome';
  const os = clampStr(detectOS(ua), 60) || 'Unknown';
  const visitorId = clampStr(getOrCreatePersistentVisitorId(), 64);

  const id = generateId('vis');
  const clientSessionToken = generateDraftToken();
  const startedAtMs = Date.now();
  const nowIso = new Date(startedAtMs).toISOString();
  const safePath = clampStr(landingPath || '/', 120) || '/';
  const initialPage = clampStr(pathToPageName(safePath), 80);
  const safeReferrer = formatReferrerSource(
    typeof document !== 'undefined' && document.referrer ? document.referrer : ''
  );

  let ipAddress = '';
  let location = 'Unknown Location';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const metaRes = await fetch(
      `/api/visitor-meta?tz=${encodeURIComponent(tz)}`
    );
    if (metaRes.ok) {
      const meta = (await metaRes.json()) as {
        ipAddress?: string;
        location?: string;
      };
      ipAddress = clampStr(meta.ipAddress, 64);
      location = clampStr(meta.location, 120) || location;
    }
  } catch {
    // Non-blocking fallback
  }

  const sessionRecord: VisitorSession = {
    id,
    visitorId,
    landingPath: safePath,
    visitedPage: initialPage,
    referrer: safeReferrer,
    deviceType,
    browser,
    os,
    ipAddress: ipAddress || undefined,
    location,
    sessionDurationSec: 1,
    pagesViewed: 1,
    exitPage: initialPage,
    clientSessionToken,
    visitedAt: nowIso,
    updatedAt: nowIso,
  };

  const localVisitors = getLocalVisitors();
  saveLocalVisitors([sessionRecord, ...localVisitors].slice(0, 100));

  let createdInFirestore = false;
  try {
    const payload: Record<string, unknown> = {
      id,
      visitorId,
      landingPath: safePath,
      visitedPage: initialPage,
      referrer: safeReferrer,
      deviceType,
      browser,
      os,
      location,
      sessionDurationSec: 1,
      pagesViewed: 1,
      exitPage: initialPage,
      clientSessionToken,
      visitedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (ipAddress) {
      payload.ipAddress = ipAddress;
    }
    await setDoc(doc(db, 'visitors', id), payload);
    createdInFirestore = true;
  } catch {
    // Non-blocking for public visitor tracking
  }

  const handle: ActiveVisitorSessionHandle = {
    id,
    visitorId,
    clientSessionToken,
    startedAtMs,
    createdInFirestore,
  };

  try {
    sessionStorage.setItem(LS_KEYS.visitorSessionMeta, JSON.stringify(handle));
  } catch {
    // Ignore sessionStorage errors
  }

  return handle;
}

export async function updateVisitorActivity(
  handle: ActiveVisitorSessionHandle,
  updates: {
    visitedPage: string;
    pagesViewed: number;
    exitPage: string;
  }
): Promise<void> {
  const durationSec = Math.max(
    1,
    Math.min(86400, Math.round((Date.now() - handle.startedAtMs) / 1000))
  );
  const visitedPage = clampStr(updates.visitedPage, 80) || 'Home';
  const exitPage = clampStr(updates.exitPage, 80) || visitedPage;
  const pagesViewed = Math.max(1, Math.min(500, Number(updates.pagesViewed) || 1));
  const nowIso = new Date().toISOString();

  const local = getLocalVisitors();
  const idx = local.findIndex((v) => v.id === handle.id);
  if (idx >= 0) {
    const next = [...local];
    next[idx] = {
      ...next[idx],
      visitedPage,
      pagesViewed,
      exitPage,
      sessionDurationSec: durationSec,
      updatedAt: nowIso,
    };
    saveLocalVisitors(next);
  }

  if (!handle.createdInFirestore) return;
  try {
    await updateDoc(doc(db, 'visitors', handle.id), {
      visitedPage,
      pagesViewed,
      exitPage,
      sessionDurationSec: durationSec,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking activity update
  }
}

export interface InquiryDraftInput {
  id: string;
  clientDraftToken: string;
  name: string;
  phone: string;
  email: string;
  inquiryType: InquiryType;
  selectedClassOrService: string;
  preferredDate: string;
  notes: string;
  formStatus: FormStatus;
  existsInFirestore: boolean;
}

const inquiryWriteQueue = new Map<string, Promise<unknown>>();
const firestoreCreatedIds = new Set<string>();

export async function savePublicInquiry(
  input: InquiryDraftInput
): Promise<{
  savedToFirestore: boolean;
  createdInFirestore: boolean;
  record: InquiryRecord;
}> {
  const nowIso = new Date().toISOString();
  const sanitized = {
    id: input.id,
    name: clampStr(input.name, 120),
    phone: clampStr(input.phone, 40),
    email: clampStr(input.email, 160),
    inquiryType: input.inquiryType,
    selectedClassOrService: clampStr(input.selectedClassOrService, 160),
    preferredDate: clampStr(input.preferredDate, 60),
    notes: clampStr(input.notes, 2000),
    formStatus: input.formStatus,
    followUpStatus: 'New' as FollowUpStatus,
    adminNotes: '',
    clientDraftToken: input.clientDraftToken,
  };

  const existingLocal = getLocalInquiries();
  const foundIdx = existingLocal.findIndex((item) => item.id === sanitized.id);
  const localRecord: InquiryRecord = {
    ...sanitized,
    followUpStatus: foundIdx >= 0 ? existingLocal[foundIdx].followUpStatus : 'New',
    adminNotes: foundIdx >= 0 ? existingLocal[foundIdx].adminNotes : '',
    createdAt: foundIdx >= 0 ? existingLocal[foundIdx].createdAt : nowIso,
    updatedAt: nowIso,
  };
  if (foundIdx >= 0) {
    const next = [...existingLocal];
    next[foundIdx] = localRecord;
    saveLocalInquiries(next);
  } else {
    saveLocalInquiries([localRecord, ...existingLocal]);
  }

  const prevTask = inquiryWriteQueue.get(sanitized.id) ?? Promise.resolve();
  const runWrite = prevTask
    .catch(() => undefined)
    .then(async (): Promise<{
      savedToFirestore: boolean;
      createdInFirestore: boolean;
      record: InquiryRecord;
    }> => {
      const ref = doc(db, 'inquiries', sanitized.id);
      const alreadyCreated = input.existsInFirestore || firestoreCreatedIds.has(sanitized.id);

      const updateFields = {
        name: sanitized.name,
        phone: sanitized.phone,
        email: sanitized.email,
        inquiryType: sanitized.inquiryType,
        selectedClassOrService: sanitized.selectedClassOrService,
        preferredDate: sanitized.preferredDate,
        notes: sanitized.notes,
        formStatus: sanitized.formStatus,
        updatedAt: serverTimestamp(),
      };

      try {
        if (!alreadyCreated) {
          try {
            await setDoc(ref, {
              ...sanitized,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            firestoreCreatedIds.add(sanitized.id);
            return {
              savedToFirestore: true,
              createdInFirestore: true,
              record: localRecord,
            };
          } catch (createErr) {
            await updateDoc(ref, updateFields);
            firestoreCreatedIds.add(sanitized.id);
            return {
              savedToFirestore: true,
              createdInFirestore: true,
              record: localRecord,
            };
          }
        } else {
          try {
            await updateDoc(ref, updateFields);
            return {
              savedToFirestore: true,
              createdInFirestore: true,
              record: localRecord,
            };
          } catch (updateErr) {
            const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
            if (msg.includes('not-found') || msg.includes('No document to update')) {
              await setDoc(ref, {
                ...sanitized,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              firestoreCreatedIds.add(sanitized.id);
              return {
                savedToFirestore: true,
                createdInFirestore: true,
                record: localRecord,
              };
            }
            throw updateErr;
          }
        }
      } catch (error) {
        console.warn('Inquiry Firestore sync fallback:', error);
        return {
          savedToFirestore: false,
          createdInFirestore: alreadyCreated,
          record: localRecord,
        };
      }
    });

  inquiryWriteQueue.set(sanitized.id, runWrite);
  return runWrite;
}

const createdChatLogIds = new Set<string>();

export async function upsertPublicChatLog(input: {
  id: string;
  clientSessionToken: string;
  visitorName?: string;
  visitorEmail?: string;
  messages: ChatLogMessage[];
  existsInFirestore: boolean;
}): Promise<{ savedToFirestore: boolean; record: ChatLogRecord }> {
  const summary = getActiveVisitorSummary();
  const visitorMessages = input.messages.filter((m) => m.sender === 'visitor');
  const lastUserMessage =
    clampStr(visitorMessages[visitorMessages.length - 1]?.text, 1500) ||
    clampStr(input.messages[input.messages.length - 1]?.text, 1500) ||
    'Chat Inquiry';
  const boundedMessages = input.messages.slice(-40).map((m, idx) => ({
    id: clampStr(m.id || `msg-${idx + 1}`, 64) || `msg-${idx + 1}`,
    sender: m.sender === 'assistant' ? ('assistant' as const) : ('visitor' as const),
    text: clampStr(m.text, 2000) || '—',
    createdAt: m.createdAt || new Date().toISOString(),
  }));

  const nowIso = new Date().toISOString();
  const existingLocal = getLocalChatLogs();
  const prevIdx = existingLocal.findIndex((c) => c.id === input.id);
  const startedAt = prevIdx >= 0 ? existingLocal[prevIdx].startedAt : nowIso;

  const localRecord: ChatLogRecord = {
    id: input.id,
    visitorId: summary.visitorId,
    visitorName: clampStr(input.visitorName, 120) || undefined,
    visitorEmail: clampStr(input.visitorEmail, 160) || undefined,
    location: clampStr(summary.location, 120) || undefined,
    deviceType: summary.deviceType,
    lastPage: clampStr(summary.lastPage, 80) || 'Home',
    messageCount: Math.max(1, Math.min(200, input.messages.length)),
    lastUserMessage,
    messages: boundedMessages,
    clientSessionToken: input.clientSessionToken,
    startedAt,
    updatedAt: nowIso,
  };

  if (prevIdx >= 0) {
    const next = [...existingLocal];
    next[prevIdx] = localRecord;
    saveLocalChatLogs(next);
  } else {
    saveLocalChatLogs([localRecord, ...existingLocal].slice(0, 100));
  }

  const ref = doc(db, 'chat_logs', input.id);
  const alreadyCreated = input.existsInFirestore || createdChatLogIds.has(input.id);

  try {
    if (!alreadyCreated) {
      const payload: Record<string, unknown> = {
        id: localRecord.id,
        visitorId: localRecord.visitorId,
        messageCount: localRecord.messageCount,
        lastUserMessage: localRecord.lastUserMessage,
        messages: localRecord.messages,
        clientSessionToken: localRecord.clientSessionToken,
        startedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (localRecord.visitorName) payload.visitorName = localRecord.visitorName;
      if (localRecord.visitorEmail) payload.visitorEmail = localRecord.visitorEmail;
      if (localRecord.location) payload.location = localRecord.location;
      if (localRecord.deviceType) payload.deviceType = localRecord.deviceType;
      if (localRecord.lastPage) payload.lastPage = localRecord.lastPage;

      await setDoc(ref, payload);
      createdChatLogIds.add(input.id);
      return { savedToFirestore: true, record: localRecord };
    }

    const updatePayload: Record<string, unknown> = {
      messageCount: localRecord.messageCount,
      lastUserMessage: localRecord.lastUserMessage,
      messages: localRecord.messages,
      updatedAt: serverTimestamp(),
    };
    if (localRecord.visitorName) updatePayload.visitorName = localRecord.visitorName;
    if (localRecord.visitorEmail) updatePayload.visitorEmail = localRecord.visitorEmail;
    if (localRecord.lastPage) updatePayload.lastPage = localRecord.lastPage;

    await updateDoc(ref, updatePayload);
    return { savedToFirestore: true, record: localRecord };
  } catch {
    return { savedToFirestore: false, record: localRecord };
  }
}

// ---------- Admin Firestore Operations ----------

function parseStaffEmailList(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,;]+/)
        .map((e) => e.trim().toLowerCase())
        .filter(
          (e) =>
            e.length >= 3 &&
            e.length <= 160 &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) &&
            e !== BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
        )
    )
  );
}

export async function checkFirebaseStaffAccess(
  email: string
): Promise<StaffAccessGrant | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return null;
  const path = `staff_access/${cleanEmail}`;
  try {
    const snap = await getDoc(doc(db, 'staff_access', cleanEmail));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data.isActive !== true) return null;
    return {
      email: String(data.email ?? cleanEmail),
      roleId: String(data.roleId ?? ''),
      roleName: String(data.roleName ?? 'Staff'),
      permissions: normalizePermissions(data.permissions),
      canEdit: data.canEdit !== false,
      canDelete: Boolean(data.canDelete),
      isActive: true,
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (
      msg.includes('permission-denied') ||
      msg.includes('Missing or insufficient permissions')
    ) {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function mapChatLogDoc(id: string, data: Record<string, unknown>): ChatLogRecord {
  const rawMsgs = Array.isArray(data.messages) ? data.messages : [];
  const messages: ChatLogMessage[] = rawMsgs
    .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
    .map((m, idx) => ({
      id: String(m.id ?? `msg-${idx + 1}`),
      sender: m.sender === 'assistant' ? ('assistant' as const) : ('visitor' as const),
      text: String(m.text ?? ''),
      createdAt: String(m.createdAt ?? toIsoString(data.updatedAt)),
    }));
  return {
    id,
    visitorId: String(data.visitorId ?? 'VIS-GUEST'),
    visitorName: data.visitorName ? String(data.visitorName) : undefined,
    visitorEmail: data.visitorEmail ? String(data.visitorEmail) : undefined,
    location: data.location ? String(data.location) : undefined,
    deviceType: (data.deviceType as ChatLogRecord['deviceType']) ?? undefined,
    lastPage: data.lastPage ? String(data.lastPage) : undefined,
    messageCount: Math.max(1, Number(data.messageCount ?? messages.length ?? 1)),
    lastUserMessage: String(data.lastUserMessage ?? ''),
    messages,
    clientSessionToken: String(data.clientSessionToken ?? ''),
    startedAt: toIsoString(data.startedAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function fetchAdminDashboardData(
  allowedSections?: AdminSection[]
): Promise<{
  inquiries: InquiryRecord[];
  classes: TailoringClass[];
  gallery: PortfolioItem[];
  services: TailoringServiceItem[];
  siteItems: SiteBlockItem[];
  siteContent: SiteSectionContent;
  visitors: VisitorSession[];
  settings: StudioSettings;
  roles: AdminRole[];
  footerConfig: FooterConfig;
  mapReviewsConfig: MapReviewsConfig;
  reviews: CustomerReviewItem[];
  chatbotConfig: ChatbotConfig;
  chatLogs: ChatLogRecord[];
}> {
  const canReadInquiries = !allowedSections || allowedSections.includes('inquiries');
  const canReadVisitors =
    !allowedSections ||
    allowedSections.includes('visitors') ||
    allowedSections.includes('dashboard');
  const canReadRoles = !allowedSections || allowedSections.includes('roles');
  const canReadChatLogs = !allowedSections || allowedSections.includes('chatbot');

  const [
    inquiriesResult,
    classes,
    gallery,
    services,
    siteItems,
    siteContent,
    visitors,
    settings,
    roles,
    reviews,
    configs,
    chatLogs,
  ] = await Promise.all([
    (async (): Promise<InquiryRecord[]> => {
      if (!canReadInquiries) return [];
      let rows: InquiryRecord[] = [];
      try {
        const inqSnap = await getDocs(
          query(collection(db, 'inquiries'), orderBy('updatedAt', 'desc'), limit(100))
        );
        rows = inqSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            phone: String(data.phone ?? ''),
            email: data.email ? String(data.email) : '',
            inquiryType: (data.inquiryType as InquiryType) ?? 'General Studio Inquiry',
            selectedClassOrService: data.selectedClassOrService
              ? String(data.selectedClassOrService)
              : '',
            preferredDate: data.preferredDate ? String(data.preferredDate) : '',
            notes: data.notes ? String(data.notes) : '',
            formStatus: (data.formStatus as FormStatus) ?? 'Partial',
            followUpStatus: (data.followUpStatus as FollowUpStatus) ?? 'New',
            adminNotes: data.adminNotes ? String(data.adminNotes) : '',
            clientDraftToken: String(data.clientDraftToken ?? ''),
            createdAt: toIsoString(data.createdAt),
            updatedAt: toIsoString(data.updatedAt),
          };
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      }
      const firestoreIds = new Set(rows.map((i) => i.id));
      const localSubmittedUnsynced = getLocalInquiries().filter(
        (localItem) => localItem.formStatus === 'Submitted' && !firestoreIds.has(localItem.id)
      );
      if (localSubmittedUnsynced.length > 0) {
        rows = [...localSubmittedUnsynced, ...rows].sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }
      return rows;
    })(),
    (async (): Promise<TailoringClass[]> => {
      try {
        const clsSnap = await getDocs(query(collection(db, 'classes'), limit(100)));
        return clsSnap.docs.map((d) => mapClassDoc(d.id, d.data()));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'classes');
      }
    })(),
    (async (): Promise<PortfolioItem[]> => {
      try {
        const galSnap = await getDocs(query(collection(db, 'gallery'), limit(100)));
        return galSnap.docs.map((d) => mapGalleryDoc(d.id, d.data()));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'gallery');
      }
    })(),
    (async (): Promise<TailoringServiceItem[]> => {
      try {
        const svcSnap = await getDocs(query(collection(db, 'services'), limit(100)));
        return svcSnap.docs
          .map((d) => mapServiceDoc(d.id, d.data()))
          .sort((a, b) => a.sortOrder - b.sortOrder);
      } catch {
        return getLocalServices();
      }
    })(),
    (async (): Promise<SiteBlockItem[]> => {
      try {
        const blkSnap = await getDocs(query(collection(db, 'site_items'), limit(100)));
        return blkSnap.docs
          .map((d) => mapSiteItemDoc(d.id, d.data()))
          .sort((a, b) => a.sortOrder - b.sortOrder);
      } catch {
        return getLocalSiteItems();
      }
    })(),
    (async (): Promise<SiteSectionContent> => {
      try {
        const cntSnap = await getDocs(query(collection(db, 'site_content'), limit(5)));
        const mainDoc = cntSnap.docs.find((d) => d.id === 'main')?.data();
        return mainDoc ? mapSiteContentDoc(mainDoc) : INITIAL_SITE_CONTENT;
      } catch {
        return getLocalSiteContent();
      }
    })(),
    (async (): Promise<VisitorSession[]> => {
      if (!canReadVisitors) return [];
      try {
        const visSnap = await getDocs(
          query(collection(db, 'visitors'), orderBy('visitedAt', 'desc'), limit(100))
        );
        return visSnap.docs.map((d) => mapVisitorDoc(d.id, d.data()));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'visitors');
      }
    })(),
    (async (): Promise<StudioSettings> => {
      try {
        const setSnap = await getDocs(query(collection(db, 'settings'), limit(5)));
        const studioDoc = setSnap.docs.find((d) => d.id === 'studio')?.data();
        return studioDoc ? mapSettingsDoc(studioDoc) : INITIAL_SETTINGS;
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'settings');
      }
    })(),
    (async (): Promise<AdminRole[]> => {
      if (!canReadRoles) return [];
      try {
        const roleSnap = await getDocs(query(collection(db, 'roles'), limit(50)));
        return roleSnap.docs.map((d) => mapRoleDoc(d.id, d.data()));
      } catch {
        return getLocalRoles();
      }
    })(),
    (async (): Promise<CustomerReviewItem[]> => {
      try {
        const revSnap = await getDocs(query(collection(db, 'reviews'), limit(50)));
        return revSnap.docs
          .map((d) => mapReviewDoc(d.id, d.data()))
          .sort((a, b) => a.sortOrder - b.sortOrder);
      } catch {
        return getLocalReviews();
      }
    })(),
    (async () => {
      let footerConfig: FooterConfig = getLocalFooterConfig();
      let mapReviewsConfig: MapReviewsConfig = getLocalMapReviewsConfig();
      let chatbotConfig: ChatbotConfig = getLocalChatbotConfig();
      try {
        const cfgSnap = await getDocs(query(collection(db, 'app_configs'), limit(10)));
        const footerDoc = cfgSnap.docs.find((d) => d.id === 'footer')?.data();
        const mapReviewsDoc = cfgSnap.docs.find((d) => d.id === 'reviews_map')?.data();
        const chatbotDoc = cfgSnap.docs.find((d) => d.id === 'chatbot')?.data();
        if (footerDoc) footerConfig = mapFooterConfigDoc(footerDoc);
        if (mapReviewsDoc) mapReviewsConfig = mapMapReviewsConfigDoc(mapReviewsDoc);
        if (chatbotDoc) chatbotConfig = mapChatbotConfigDoc(chatbotDoc);
      } catch {
        // Fallback to local defaults
      }
      return { footerConfig, mapReviewsConfig, chatbotConfig };
    })(),
    (async (): Promise<ChatLogRecord[]> => {
      if (!canReadChatLogs) return [];
      try {
        const chatSnap = await getDocs(
          query(collection(db, 'chat_logs'), orderBy('updatedAt', 'desc'), limit(100))
        );
        return chatSnap.docs.map((d) => mapChatLogDoc(d.id, d.data()));
      } catch {
        return getLocalChatLogs();
      }
    })(),
  ]);

  const inquiries = inquiriesResult;
  const { footerConfig, mapReviewsConfig, chatbotConfig } = configs;

  return {
    inquiries,
    classes,
    gallery,
    services: services.length > 0 ? services : getLocalServices(),
    siteItems: siteItems.length > 0 ? siteItems : getLocalSiteItems(),
    siteContent,
    visitors,
    settings,
    roles: roles.length > 0 ? roles : getLocalRoles(),
    footerConfig,
    mapReviewsConfig,
    reviews: reviews.length > 0 ? reviews : getLocalReviews(),
    chatbotConfig,
    chatLogs,
  };
}

async function upsertFirestoreDoc(
  collectionName: string,
  id: string,
  fullPayload: Record<string, unknown>,
  updatePayload: Record<string, unknown>,
  isNew: boolean
): Promise<void> {
  const path = `${collectionName}/${id}`;
  const ref = doc(db, collectionName, id);
  try {
    if (isNew) {
      await setDoc(ref, fullPayload);
      return;
    }
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, fullPayload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function adminUpdateInquiryStatus(
  id: string,
  followUpStatus: FollowUpStatus,
  adminNotes?: string
): Promise<void> {
  const path = `inquiries/${id}`;
  const ref = doc(db, 'inquiries', id);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const payload: Record<string, unknown> = {
        followUpStatus,
        updatedAt: serverTimestamp(),
      };
      if (adminNotes !== undefined) {
        payload.adminNotes = clampStr(adminNotes, 2000);
      }
      await updateDoc(ref, payload);
      return;
    }

    const local = getLocalInquiries().find((item) => item.id === id);
    if (!local) return;

    await setDoc(ref, {
      id: local.id,
      name: clampStr(local.name, 120),
      phone: clampStr(local.phone, 40),
      email: clampStr(local.email, 160),
      inquiryType: local.inquiryType,
      selectedClassOrService: clampStr(local.selectedClassOrService, 160),
      preferredDate: clampStr(local.preferredDate, 60),
      notes: clampStr(local.notes, 2000),
      formStatus: local.formStatus,
      followUpStatus,
      adminNotes:
        adminNotes !== undefined
          ? clampStr(adminNotes, 2000)
          : clampStr(local.adminNotes, 2000),
      clientDraftToken:
        local.clientDraftToken && local.clientDraftToken.length >= 12
          ? local.clientDraftToken
          : generateDraftToken(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpsertClass(
  item: Omit<TailoringClass, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const payload: Record<string, unknown> = {
    id: item.id,
    title: clampStr(item.title, 120),
    level: item.level,
    schedule: clampStr(item.schedule, 120),
    status: item.status,
    summary: clampStr(item.summary, 600),
    updatedAt: serverTimestamp(),
  };
  if (item.duration) payload.duration = clampStr(item.duration, 80);
  if (item.fee) payload.fee = clampStr(item.fee, 40);
  if (typeof item.seatsAvailable === 'number') {
    payload.seatsAvailable = Math.max(0, Math.min(200, Number(item.seatsAvailable) || 0));
  }
  if (item.titleTa) payload.titleTa = clampStr(item.titleTa, 160);
  if (item.summaryTa) payload.summaryTa = clampStr(item.summaryTa, 800);
  if (item.availability) payload.availability = item.availability;

  const { id: _id, ...updatePayload } = payload;
  await upsertFirestoreDoc('classes', item.id, payload, updatePayload, isNew);
}

export async function adminDeleteClass(id: string): Promise<void> {
  const path = `classes/${id}`;
  try {
    await deleteDoc(doc(db, 'classes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpsertGalleryItem(
  item: Omit<PortfolioItem, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const payload: Record<string, unknown> = {
    id: item.id,
    title: clampStr(item.title, 120),
    category: item.category,
    fabric: clampStr(item.fabric, 120),
    description: clampStr(item.description, 500),
    imageUrl: clampStr(item.imageUrl, 500),
    turnaround: clampStr(item.turnaround, 60),
    featured: Boolean(item.featured),
    updatedAt: serverTimestamp(),
  };
  if (item.titleTa) payload.titleTa = clampStr(item.titleTa, 160);
  if (item.descriptionTa) payload.descriptionTa = clampStr(item.descriptionTa, 800);
  if (item.galleryGroup) payload.galleryGroup = item.galleryGroup;
  if (item.fitMode) payload.fitMode = item.fitMode;

  const { id: _id, ...updatePayload } = payload;
  await upsertFirestoreDoc('gallery', item.id, payload, updatePayload, isNew);
}

export async function adminDeleteGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpsertService(
  item: Omit<TailoringServiceItem, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const payload: Record<string, unknown> = {
    id: item.id,
    kind: item.kind === 'specialty' ? 'specialty' : 'core',
    number: clampStr(item.number, 16),
    titleEn: clampStr(item.titleEn, 120),
    titleTa: clampStr(item.titleTa || item.titleEn, 160),
    descriptionEn: clampStr(item.descriptionEn, 600),
    descriptionTa: clampStr(item.descriptionTa || item.descriptionEn, 700),
    turnaroundEn: clampStr(item.turnaroundEn, 80),
    turnaroundTa: clampStr(item.turnaroundTa || item.turnaroundEn, 80),
    inquiryType: item.inquiryType,
    sortOrder: Math.max(0, Math.min(1000, Number(item.sortOrder) || 1)),
    isActive: Boolean(item.isActive),
    updatedAt: serverTimestamp(),
  };

  const { id: _id, ...updatePayload } = payload;
  await upsertFirestoreDoc('services', item.id, payload, updatePayload, isNew);
}

export async function adminDeleteService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpsertSiteItem(
  item: Omit<SiteBlockItem, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const payload: Record<string, unknown> = {
    id: item.id,
    section: item.section,
    badge: clampStr(item.badge, 40),
    titleEn: clampStr(item.titleEn, 140),
    titleTa: clampStr(item.titleTa || item.titleEn, 180),
    detailEn: clampStr(item.detailEn, 600),
    detailTa: clampStr(item.detailTa || item.detailEn, 700),
    sortOrder: Math.max(0, Math.min(1000, Number(item.sortOrder) || 1)),
    isActive: Boolean(item.isActive),
    updatedAt: serverTimestamp(),
  };

  const { id: _id, ...updatePayload } = payload;
  await upsertFirestoreDoc('site_items', item.id, payload, updatePayload, isNew);
}

export async function adminDeleteSiteItem(id: string): Promise<void> {
  const path = `site_items/${id}`;
  try {
    await deleteDoc(doc(db, 'site_items', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveSiteContent(
  content: Omit<SiteSectionContent, 'updatedAt'>
): Promise<void> {
  const path = 'site_content/main';
  const payload: Record<string, unknown> = {
    heroTopTaglineEn: clampStr(content.heroTopTaglineEn, 160),
    heroTopTaglineTa: clampStr(content.heroTopTaglineTa, 200),
    heroKickerEn: clampStr(content.heroKickerEn, 200),
    heroKickerTa: clampStr(content.heroKickerTa, 240),
    heroTitleEn: clampStr(content.heroTitleEn, 240),
    heroTitleTa: clampStr(content.heroTitleTa, 280),
    heroSubtitleEn: clampStr(content.heroSubtitleEn, 600),
    heroSubtitleTa: clampStr(content.heroSubtitleTa, 700),
    heroImageUrl: clampStr(content.heroImageUrl, 500),
    heroImageCaptionEn: clampStr(content.heroImageCaptionEn, 200),
    heroImageCaptionTa: clampStr(content.heroImageCaptionTa, 240),
    heroPrimaryCtaEn: clampStr(content.heroPrimaryCtaEn, 80),
    heroPrimaryCtaTa: clampStr(content.heroPrimaryCtaTa, 100),
    heroSecondaryCtaEn: clampStr(content.heroSecondaryCtaEn, 80),
    heroSecondaryCtaTa: clampStr(content.heroSecondaryCtaTa, 100),
    aboutKickerEn: clampStr(content.aboutKickerEn, 160),
    aboutKickerTa: clampStr(content.aboutKickerTa, 200),
    aboutTitleEn: clampStr(content.aboutTitleEn, 240),
    aboutTitleTa: clampStr(content.aboutTitleTa, 280),
    aboutSubtitleEn: clampStr(content.aboutSubtitleEn, 500),
    aboutSubtitleTa: clampStr(content.aboutSubtitleTa, 600),
    aboutDescriptionEn: clampStr(content.aboutDescriptionEn, 800),
    aboutDescriptionTa: clampStr(content.aboutDescriptionTa, 900),
    intlBadgeEn: clampStr(content.intlBadgeEn, 160),
    intlBadgeTa: clampStr(content.intlBadgeTa, 200),
    intlTitleEn: clampStr(content.intlTitleEn, 240),
    intlTitleTa: clampStr(content.intlTitleTa, 280),
    intlDescriptionEn: clampStr(content.intlDescriptionEn, 800),
    intlDescriptionTa: clampStr(content.intlDescriptionTa, 900),
    intlCountriesEn: clampStr(content.intlCountriesEn, 240),
    intlCountriesTa: clampStr(content.intlCountriesTa, 300),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'site_content', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSaveSettings(
  settings: Omit<StudioSettings, 'updatedAt'>
): Promise<void> {
  const path = 'settings/studio';
  const payload: Record<string, unknown> = {
    studioName: clampStr(settings.studioName, 120),
    ownerName: clampStr(settings.ownerName ?? 'Esther', 120),
    founderPhotoUrl: clampStr(
      settings.founderPhotoUrl ?? INITIAL_SETTINGS.founderPhotoUrl,
      500
    ),
    founderRoleEn: clampStr(
      settings.founderRoleEn ?? INITIAL_SETTINGS.founderRoleEn,
      160
    ),
    founderRoleTa: clampStr(
      settings.founderRoleTa ?? INITIAL_SETTINGS.founderRoleTa,
      200
    ),
    founderBioEn: clampStr(
      settings.founderBioEn ?? INITIAL_SETTINGS.founderBioEn,
      800
    ),
    founderBioTa: clampStr(
      settings.founderBioTa ?? INITIAL_SETTINGS.founderBioTa,
      1000
    ),
    phone: clampStr(settings.phone, 40),
    whatsappNumber: clampStr(settings.whatsappNumber, 40),
    email: clampStr(settings.email, 120),
    address: clampStr(settings.address, 240),
    addressTa: clampStr(settings.addressTa ?? INITIAL_SETTINGS.addressTa, 300),
    hours: clampStr(settings.hours, 160),
    hoursTa: clampStr(settings.hoursTa ?? INITIAL_SETTINGS.hoursTa, 200),
    autoSaveEnabled: Boolean(settings.autoSaveEnabled),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'studio'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminUpsertRole(
  role: Omit<AdminRole, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const cleanPerms = normalizePermissions(role.permissions);
  const payload: Record<string, unknown> = {
    id: role.id,
    name: clampStr(role.name, 80),
    permissions: cleanPerms,
    canEdit: Boolean(role.canEdit),
    canDelete: Boolean(role.canDelete),
    assignedEmails: clampStr(role.assignedEmails, 500),
    isActive: Boolean(role.isActive),
    isSystem: Boolean(role.isSystem),
    updatedAt: serverTimestamp(),
  };

  const { id: _id, isSystem: _sys, ...updatePayload } = payload;
  await upsertFirestoreDoc('roles', role.id, payload, updatePayload, isNew);

  // Sync /staff_access/{email} grants so added emails can sign in immediately via Google
  try {
    const targetEmails = parseStaffEmailList(role.assignedEmails);
    const existingSnap = await getDocs(
      query(
        collection(db, 'staff_access'),
        where('roleId', '==', role.id),
        limit(100)
      )
    );
    const batch = writeBatch(db);
    existingSnap.docs.forEach((docSnap) => {
      if (!targetEmails.includes(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });
    for (const staffEmail of targetEmails) {
      batch.set(doc(db, 'staff_access', staffEmail), {
        email: staffEmail,
        roleId: role.id,
        roleName: clampStr(role.name, 80),
        permissions: cleanPerms,
        canEdit: Boolean(role.canEdit),
        canDelete: Boolean(role.canDelete),
        isActive: Boolean(role.isActive),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staff_access (role ${role.id})`);
  }
}

export async function adminDeleteRole(id: string): Promise<void> {
  const path = `roles/${id}`;
  const ref = doc(db, 'roles', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await deleteDoc(ref);

    // Revoke any staff_access grants linked to this role
    const linkedSnap = await getDocs(
      query(collection(db, 'staff_access'), where('roleId', '==', id), limit(100))
    );
    if (!linkedSnap.empty) {
      const batch = writeBatch(db);
      linkedSnap.docs.forEach((docSnap) => batch.delete(docSnap.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncOwnerRolesToStaffAccess(roleList: AdminRole[]): Promise<void> {
  try {
    const desired = new Map<string, AdminRole>();
    for (const role of roleList) {
      for (const email of parseStaffEmailList(role.assignedEmails)) {
        desired.set(email, role);
      }
    }
    const existingSnap = await getDocs(query(collection(db, 'staff_access'), limit(100)));
    const batch = writeBatch(db);
    let hasWrites = false;

    existingSnap.docs.forEach((docSnap) => {
      if (!desired.has(docSnap.id)) {
        batch.delete(docSnap.ref);
        hasWrites = true;
      }
    });

    desired.forEach((role, staffEmail) => {
      const existing = existingSnap.docs.find((d) => d.id === staffEmail)?.data();
      const desiredPerms = normalizePermissions(role.permissions);
      const needsWrite =
        !existing ||
        existing.roleId !== role.id ||
        existing.roleName !== clampStr(role.name, 80) ||
        existing.canEdit !== Boolean(role.canEdit) ||
        existing.canDelete !== Boolean(role.canDelete) ||
        existing.isActive !== Boolean(role.isActive) ||
        JSON.stringify(existing.permissions ?? []) !== JSON.stringify(desiredPerms);

      if (needsWrite) {
        batch.set(doc(db, 'staff_access', staffEmail), {
          email: staffEmail,
          roleId: role.id,
          roleName: clampStr(role.name, 80),
          permissions: desiredPerms,
          canEdit: Boolean(role.canEdit),
          canDelete: Boolean(role.canDelete),
          isActive: Boolean(role.isActive),
          updatedAt: serverTimestamp(),
        });
        hasWrites = true;
      }
    });

    if (hasWrites) {
      await batch.commit();
    }
  } catch {
    // Non-blocking sync
  }
}

export async function adminSaveFooterConfig(
  config: Omit<FooterConfig, 'updatedAt'>
): Promise<void> {
  const path = 'app_configs/footer';
  const cleanLinks = (config.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS)
    .map((ql, idx) => ({
      id: clampStr(ql.id || `ql-${idx + 1}`, 64) || `ql-${idx + 1}`,
      labelEn: clampStr(ql.labelEn, 80),
      labelTa: clampStr(ql.labelTa || ql.labelEn, 100) || clampStr(ql.labelEn, 80),
      target: sanitizeQuickLinkTarget(ql.target),
      isActive: ql.isActive !== false,
    }))
    .filter((ql) => ql.labelEn.length > 0)
    .slice(0, 20);

  const payload: Record<string, unknown> = {
    badgeTaglineEn: clampStr(config.badgeTaglineEn, 140),
    badgeTaglineTa: clampStr(config.badgeTaglineTa || config.badgeTaglineEn, 180),
    studioNoteEn: clampStr(config.studioNoteEn, 600),
    studioNoteTa: clampStr(config.studioNoteTa || config.studioNoteEn, 700),
    timingsHeadingEn: clampStr(config.timingsHeadingEn, 120),
    timingsHeadingTa: clampStr(config.timingsHeadingTa || config.timingsHeadingEn, 150),
    exploreHeadingEn: clampStr(config.exploreHeadingEn, 120),
    exploreHeadingTa: clampStr(config.exploreHeadingTa || config.exploreHeadingEn, 150),
    specialtyStripEn: clampStr(config.specialtyStripEn, 240),
    specialtyStripTa: clampStr(config.specialtyStripTa || config.specialtyStripEn, 300),
    copyrightSuffixEn: clampStr(config.copyrightSuffixEn, 200),
    copyrightSuffixTa: clampStr(config.copyrightSuffixTa || config.copyrightSuffixEn, 240),
    showAdminLink: Boolean(config.showAdminLink),
    quickLinks: cleanLinks,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'app_configs', 'footer'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSaveMapReviewsConfig(
  config: Omit<MapReviewsConfig, 'updatedAt'>
): Promise<void> {
  const path = 'app_configs/reviews_map';
  const payload: Record<string, unknown> = {
    kickerEn: clampStr(config.kickerEn, 160),
    kickerTa: clampStr(config.kickerTa || config.kickerEn, 200),
    headingEn: clampStr(config.headingEn, 200),
    headingTa: clampStr(config.headingTa || config.headingEn, 240),
    subtitleEn: clampStr(config.subtitleEn, 500),
    subtitleTa: clampStr(config.subtitleTa || config.subtitleEn, 600),
    reviewsHeadingEn: clampStr(config.reviewsHeadingEn, 160),
    reviewsHeadingTa: clampStr(config.reviewsHeadingTa || config.reviewsHeadingEn, 200),
    directionsBtnEn: clampStr(config.directionsBtnEn, 100),
    directionsBtnTa: clampStr(config.directionsBtnTa || config.directionsBtnEn, 120),
    reviewBtnEn: clampStr(config.reviewBtnEn, 100),
    reviewBtnTa: clampStr(config.reviewBtnTa || config.reviewBtnEn, 120),
    googleMapsUrl: clampStr(config.googleMapsUrl, 500),
    latitude: Math.max(-90, Math.min(90, Number(config.latitude) || 9.8825558)),
    longitude: Math.max(-180, Math.min(180, Number(config.longitude) || 78.1056603)),
    showLiveGoogleReviews: Boolean(config.showLiveGoogleReviews),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'app_configs', 'reviews_map'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminUpsertReview(
  review: Omit<CustomerReviewItem, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const payload: Record<string, unknown> = {
    id: review.id,
    customerName: clampStr(review.customerName, 120),
    customerLocation: clampStr(review.customerLocation, 120),
    serviceTag: clampStr(review.serviceTag, 120),
    rating: Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5))),
    reviewText: clampStr(review.reviewText, 800),
    reviewTextTa: clampStr(review.reviewTextTa || review.reviewText, 1000),
    isActive: Boolean(review.isActive),
    sortOrder: Math.max(0, Math.min(1000, Number(review.sortOrder) || 1)),
    updatedAt: serverTimestamp(),
  };
  const { id: _id, ...updatePayload } = payload;
  await upsertFirestoreDoc('reviews', review.id, payload, updatePayload, isNew);
}

export async function adminDeleteReview(id: string): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveChatbotConfig(
  config: Omit<ChatbotConfig, 'updatedAt'>
): Promise<void> {
  const path = 'app_configs/chatbot';
  const starterEn = (config.starterQuestionsEn ?? [])
    .map((q) => clampStr(q, 240))
    .filter(Boolean)
    .slice(0, 10);
  const starterTa = (config.starterQuestionsTa ?? [])
    .map((q) => clampStr(q, 280))
    .filter(Boolean)
    .slice(0, 10);
  const cleanKnowledge = (config.knowledgeItems ?? DEFAULT_CHATBOT_KNOWLEDGE_ITEMS)
    .map((item, idx) => ({
      id: clampStr(item.id || `kb-${idx + 1}`, 64) || `kb-${idx + 1}`,
      category: clampStr(item.category || 'General', 60) || 'General',
      questionEn: clampStr(item.questionEn, 240),
      questionTa: clampStr(item.questionTa || item.questionEn, 300) || clampStr(item.questionEn, 240),
      answerEn: clampStr(item.answerEn, 1200),
      answerTa: clampStr(item.answerTa || item.answerEn, 1500) || clampStr(item.answerEn, 1200),
      isActive: item.isActive !== false,
    }))
    .filter((item) => item.questionEn.length > 0 && item.answerEn.length > 0)
    .slice(0, 50);

  const payload: Record<string, unknown> = {
    enabled: Boolean(config.enabled),
    assistantNameEn: clampStr(config.assistantNameEn, 120),
    assistantNameTa: clampStr(config.assistantNameTa || config.assistantNameEn, 140),
    subtitleEn: clampStr(config.subtitleEn, 140),
    subtitleTa: clampStr(config.subtitleTa || config.subtitleEn, 160),
    buttonLabelEn: clampStr(config.buttonLabelEn, 80),
    buttonLabelTa: clampStr(config.buttonLabelTa || config.buttonLabelEn, 100),
    welcomeEn: clampStr(config.welcomeEn, 600),
    welcomeTa: clampStr(config.welcomeTa || config.welcomeEn, 700),
    ctaLabelEn: clampStr(config.ctaLabelEn, 80),
    ctaLabelTa: clampStr(config.ctaLabelTa || config.ctaLabelEn, 100),
    defaultModel: config.defaultModel === 'fast' ? 'fast' : 'balanced',
    systemPrompt: clampStr(config.systemPrompt, 2000),
    starterQuestionsEn: starterEn,
    starterQuestionsTa: starterTa,
    knowledgeItems: cleanKnowledge,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'app_configs', 'chatbot'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteChatLog(id: string): Promise<void> {
  const path = `chat_logs/${id}`;
  try {
    await deleteDoc(doc(db, 'chat_logs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminDeleteVisitor(id: string): Promise<void> {
  const path = `visitors/${id}`;
  try {
    await deleteDoc(doc(db, 'visitors', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Automatic EN -> TA Translation Helpers ----------

function shouldTranslateField(
  nextEn: string,
  prevEn: string | undefined,
  prevTa: string | undefined
): boolean {
  const cleanEn = nextEn.trim();
  if (!cleanEn) return false;
  if (prevEn !== undefined && prevEn.trim() === cleanEn && hasTamilChars(prevTa)) {
    return false;
  }
  return true;
}

export async function autoTranslateClass(
  next: Omit<TailoringClass, 'updatedAt'>,
  prev?: TailoringClass | null
): Promise<Omit<TailoringClass, 'updatedAt'>> {
  const translateTitle = shouldTranslateField(next.title, prev?.title, prev?.titleTa);
  const translateSummary = shouldTranslateField(next.summary, prev?.summary, prev?.summaryTa);
  const requests: string[] = [];
  if (translateTitle) requests.push(next.title);
  if (translateSummary) requests.push(next.summary);

  if (requests.length === 0) {
    return {
      ...next,
      titleTa: prev?.titleTa || next.titleTa || next.title,
      summaryTa: prev?.summaryTa || next.summaryTa || next.summary,
    };
  }

  const translated = await translateTextsToTamil(requests);
  let cursor = 0;
  return {
    ...next,
    titleTa: translateTitle
      ? translated[cursor++] || next.title
      : prev?.titleTa || next.titleTa || next.title,
    summaryTa: translateSummary
      ? translated[cursor++] || next.summary
      : prev?.summaryTa || next.summaryTa || next.summary,
  };
}

export async function autoTranslateGalleryItem(
  next: Omit<PortfolioItem, 'updatedAt'>,
  prev?: PortfolioItem | null
): Promise<Omit<PortfolioItem, 'updatedAt'>> {
  const translateTitle = shouldTranslateField(next.title, prev?.title, prev?.titleTa);
  const translateDesc = shouldTranslateField(
    next.description,
    prev?.description,
    prev?.descriptionTa
  );
  const requests: string[] = [];
  if (translateTitle) requests.push(next.title);
  if (translateDesc) requests.push(next.description);

  if (requests.length === 0) {
    return {
      ...next,
      titleTa: prev?.titleTa || next.titleTa || next.title,
      descriptionTa: prev?.descriptionTa || next.descriptionTa || next.description,
    };
  }

  const translated = await translateTextsToTamil(requests);
  let cursor = 0;
  return {
    ...next,
    titleTa: translateTitle
      ? translated[cursor++] || next.title
      : prev?.titleTa || next.titleTa || next.title,
    descriptionTa: translateDesc
      ? translated[cursor++] || next.description
      : prev?.descriptionTa || next.descriptionTa || next.description,
  };
}

export async function autoTranslateService(
  next: Omit<TailoringServiceItem, 'updatedAt'>,
  prev?: TailoringServiceItem | null
): Promise<Omit<TailoringServiceItem, 'updatedAt'>> {
  const tTitle = shouldTranslateField(next.titleEn, prev?.titleEn, prev?.titleTa);
  const tDesc = shouldTranslateField(
    next.descriptionEn,
    prev?.descriptionEn,
    prev?.descriptionTa
  );
  const tTurn = shouldTranslateField(
    next.turnaroundEn,
    prev?.turnaroundEn,
    prev?.turnaroundTa
  );
  const requests: string[] = [];
  if (tTitle) requests.push(next.titleEn);
  if (tDesc) requests.push(next.descriptionEn);
  if (tTurn) requests.push(next.turnaroundEn);

  if (requests.length === 0) {
    return {
      ...next,
      titleTa: prev?.titleTa || next.titleTa || next.titleEn,
      descriptionTa: prev?.descriptionTa || next.descriptionTa || next.descriptionEn,
      turnaroundTa: prev?.turnaroundTa || next.turnaroundTa || next.turnaroundEn,
    };
  }

  const translated = await translateTextsToTamil(requests);
  let cursor = 0;
  return {
    ...next,
    titleTa: tTitle
      ? translated[cursor++] || next.titleEn
      : prev?.titleTa || next.titleTa || next.titleEn,
    descriptionTa: tDesc
      ? translated[cursor++] || next.descriptionEn
      : prev?.descriptionTa || next.descriptionTa || next.descriptionEn,
    turnaroundTa: tTurn
      ? translated[cursor++] || next.turnaroundEn
      : prev?.turnaroundTa || next.turnaroundTa || next.turnaroundEn,
  };
}

export async function autoTranslateSiteItem(
  next: Omit<SiteBlockItem, 'updatedAt'>,
  prev?: SiteBlockItem | null
): Promise<Omit<SiteBlockItem, 'updatedAt'>> {
  const tTitle = shouldTranslateField(next.titleEn, prev?.titleEn, prev?.titleTa);
  const tDetail = shouldTranslateField(next.detailEn, prev?.detailEn, prev?.detailTa);
  const requests: string[] = [];
  if (tTitle) requests.push(next.titleEn);
  if (tDetail) requests.push(next.detailEn);

  if (requests.length === 0) {
    return {
      ...next,
      titleTa: prev?.titleTa || next.titleTa || next.titleEn,
      detailTa: prev?.detailTa || next.detailTa || next.detailEn,
    };
  }

  const translated = await translateTextsToTamil(requests);
  let cursor = 0;
  return {
    ...next,
    titleTa: tTitle
      ? translated[cursor++] || next.titleEn
      : prev?.titleTa || next.titleTa || next.titleEn,
    detailTa: tDetail
      ? translated[cursor++] || next.detailEn
      : prev?.detailTa || next.detailTa || next.detailEn,
  };
}

export async function autoTranslateSiteContent(
  next: Omit<SiteSectionContent, 'updatedAt'>,
  prev?: SiteSectionContent | null
): Promise<Omit<SiteSectionContent, 'updatedAt'>> {
  const pairs: Array<
    [
      keyof Omit<SiteSectionContent, 'updatedAt'>,
      keyof Omit<SiteSectionContent, 'updatedAt'>,
    ]
  > = [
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

  const out: Record<string, string> = { ...next };
  const toTranslate: Array<{ taKey: string; text: string }> = [];

  for (const [enKey, taKey] of pairs) {
    const enVal = String(next[enKey] ?? '');
    const prevEn = prev ? String(prev[enKey] ?? '') : undefined;
    const prevTa = prev ? String(prev[taKey] ?? '') : undefined;
    if (shouldTranslateField(enVal, prevEn, prevTa)) {
      toTranslate.push({ taKey, text: enVal });
    } else {
      out[taKey] = prevTa || String(next[taKey] ?? '') || enVal;
    }
  }

  if (toTranslate.length > 0) {
    const translated = await translateTextsToTamil(toTranslate.map((t) => t.text));
    toTranslate.forEach((item, idx) => {
      out[item.taKey] = translated[idx] || item.text;
    });
  }

  return out as Omit<SiteSectionContent, 'updatedAt'>;
}

export async function autoTranslateSettings(
  next: Omit<StudioSettings, 'updatedAt'>,
  prev?: StudioSettings | null
): Promise<Omit<StudioSettings, 'updatedAt'>> {
  const pairs: Array<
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

  const out: Record<string, unknown> = { ...next };
  const toTranslate: Array<{ taKey: string; text: string }> = [];

  for (const [enKey, taKey] of pairs) {
    const enVal = String(next[enKey] ?? '');
    const prevEn = prev ? String(prev[enKey] ?? '') : undefined;
    const prevTa = prev ? String(prev[taKey] ?? '') : undefined;
    if (shouldTranslateField(enVal, prevEn, prevTa)) {
      toTranslate.push({ taKey, text: enVal });
    } else {
      out[taKey] = prevTa || String(next[taKey] ?? '') || enVal;
    }
  }

  if (toTranslate.length > 0) {
    const translated = await translateTextsToTamil(toTranslate.map((t) => t.text));
    toTranslate.forEach((item, idx) => {
      out[item.taKey] = translated[idx] || item.text;
    });
  }

  return out as Omit<StudioSettings, 'updatedAt'>;
}

export async function autoTranslateFooterConfig(
  next: Omit<FooterConfig, 'updatedAt'>,
  prev?: FooterConfig | null
): Promise<Omit<FooterConfig, 'updatedAt'>> {
  const pairs: Array<
    [
      keyof Omit<FooterConfig, 'updatedAt' | 'showAdminLink' | 'quickLinks'>,
      keyof Omit<FooterConfig, 'updatedAt' | 'showAdminLink' | 'quickLinks'>,
    ]
  > = [
    ['badgeTaglineEn', 'badgeTaglineTa'],
    ['studioNoteEn', 'studioNoteTa'],
    ['timingsHeadingEn', 'timingsHeadingTa'],
    ['exploreHeadingEn', 'exploreHeadingTa'],
    ['specialtyStripEn', 'specialtyStripTa'],
    ['copyrightSuffixEn', 'copyrightSuffixTa'],
  ];
  const out: Record<string, unknown> = { ...next };
  const requests: string[] = [];
  const targets: Array<{ kind: 'field'; key: string } | { kind: 'link'; index: number }> = [];

  for (const [enKey, taKey] of pairs) {
    const enVal = String(next[enKey] ?? '');
    const prevEn = prev ? String(prev[enKey] ?? '') : undefined;
    const prevTa = prev ? String(prev[taKey] ?? '') : undefined;
    if (shouldTranslateField(enVal, prevEn, prevTa)) {
      requests.push(enVal);
      targets.push({ kind: 'field', key: taKey });
    } else {
      out[taKey] = prevTa || String(next[taKey] ?? '') || enVal;
    }
  }

  const linksCopy: FooterQuickLink[] = (next.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS).map(
    (link, idx) => {
      const prevLink = prev?.quickLinks?.find((p) => p.id === link.id);
      if (shouldTranslateField(link.labelEn, prevLink?.labelEn, prevLink?.labelTa)) {
        requests.push(link.labelEn);
        targets.push({ kind: 'link', index: idx });
        return { ...link };
      }
      return {
        ...link,
        labelTa: prevLink?.labelTa || link.labelTa || link.labelEn,
      };
    }
  );

  if (requests.length > 0) {
    const translated = await translateTextsToTamil(requests);
    targets.forEach((t, i) => {
      const val = translated[i] || requests[i];
      if (t.kind === 'field') {
        out[t.key] = val;
      } else if (linksCopy[t.index]) {
        linksCopy[t.index].labelTa = val;
      }
    });
  }

  out.quickLinks = linksCopy;
  return out as Omit<FooterConfig, 'updatedAt'>;
}

export async function autoTranslateMapReviewsConfig(
  next: Omit<MapReviewsConfig, 'updatedAt'>,
  prev?: MapReviewsConfig | null
): Promise<Omit<MapReviewsConfig, 'updatedAt'>> {
  const pairs: Array<
    [
      'kickerEn' | 'headingEn' | 'subtitleEn' | 'reviewsHeadingEn' | 'directionsBtnEn' | 'reviewBtnEn',
      'kickerTa' | 'headingTa' | 'subtitleTa' | 'reviewsHeadingTa' | 'directionsBtnTa' | 'reviewBtnTa',
    ]
  > = [
    ['kickerEn', 'kickerTa'],
    ['headingEn', 'headingTa'],
    ['subtitleEn', 'subtitleTa'],
    ['reviewsHeadingEn', 'reviewsHeadingTa'],
    ['directionsBtnEn', 'directionsBtnTa'],
    ['reviewBtnEn', 'reviewBtnTa'],
  ];
  const out: Record<string, unknown> = { ...next };
  const toTranslate: Array<{ taKey: string; text: string }> = [];
  for (const [enKey, taKey] of pairs) {
    const enVal = String(next[enKey] ?? '');
    const prevEn = prev ? String(prev[enKey] ?? '') : undefined;
    const prevTa = prev ? String(prev[taKey] ?? '') : undefined;
    if (shouldTranslateField(enVal, prevEn, prevTa)) {
      toTranslate.push({ taKey, text: enVal });
    } else {
      out[taKey] = prevTa || String(next[taKey] ?? '') || enVal;
    }
  }
  if (toTranslate.length > 0) {
    const translated = await translateTextsToTamil(toTranslate.map((t) => t.text));
    toTranslate.forEach((item, idx) => {
      out[item.taKey] = translated[idx] || item.text;
    });
  }
  return out as Omit<MapReviewsConfig, 'updatedAt'>;
}

export async function autoTranslateReview(
  next: Omit<CustomerReviewItem, 'updatedAt'>,
  prev?: CustomerReviewItem | null
): Promise<Omit<CustomerReviewItem, 'updatedAt'>> {
  const needsTranslation = shouldTranslateField(
    next.reviewText,
    prev?.reviewText,
    prev?.reviewTextTa
  );
  if (!needsTranslation) {
    return {
      ...next,
      reviewTextTa: prev?.reviewTextTa || next.reviewTextTa || next.reviewText,
    };
  }
  const translated = await translateTextsToTamil([next.reviewText]);
  return {
    ...next,
    reviewTextTa: translated[0] || next.reviewText,
  };
}

export async function autoTranslateChatbotConfig(
  next: Omit<ChatbotConfig, 'updatedAt'>,
  prev?: ChatbotConfig | null
): Promise<Omit<ChatbotConfig, 'updatedAt'>> {
  const pairs: Array<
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

  const out: Record<string, unknown> = { ...next };
  const requests: string[] = [];
  const targets: Array<
    | { kind: 'field'; key: string }
    | { kind: 'starter'; index: number }
    | { kind: 'kb_q'; index: number }
    | { kind: 'kb_a'; index: number }
  > = [];

  for (const [enKey, taKey] of pairs) {
    const enVal = String(next[enKey] ?? '');
    const prevEn = prev ? String(prev[enKey] ?? '') : undefined;
    const prevTa = prev ? String(prev[taKey] ?? '') : undefined;
    if (shouldTranslateField(enVal, prevEn, prevTa)) {
      requests.push(enVal);
      targets.push({ kind: 'field', key: taKey });
    } else {
      out[taKey] = prevTa || String(next[taKey] ?? '') || enVal;
    }
  }

  const nextQuestions = next.starterQuestionsEn ?? [];
  const nextQuestionsTa = [...nextQuestions];
  nextQuestions.forEach((q, idx) => {
    const prevQ = prev?.starterQuestionsEn?.[idx];
    const prevQTa = prev?.starterQuestionsTa?.[idx];
    if (shouldTranslateField(q, prevQ, prevQTa)) {
      requests.push(q);
      targets.push({ kind: 'starter', index: idx });
    } else {
      nextQuestionsTa[idx] = prevQTa || next.starterQuestionsTa?.[idx] || q;
    }
  });

  const nextKnowledge = (next.knowledgeItems ?? DEFAULT_CHATBOT_KNOWLEDGE_ITEMS).map((item) => ({
    ...item,
  }));
  nextKnowledge.forEach((item, idx) => {
    const prevItem = prev?.knowledgeItems?.find((k) => k.id === item.id);
    if (shouldTranslateField(item.questionEn, prevItem?.questionEn, prevItem?.questionTa)) {
      requests.push(item.questionEn);
      targets.push({ kind: 'kb_q', index: idx });
    } else {
      item.questionTa = prevItem?.questionTa || item.questionTa || item.questionEn;
    }
    if (shouldTranslateField(item.answerEn, prevItem?.answerEn, prevItem?.answerTa)) {
      requests.push(item.answerEn);
      targets.push({ kind: 'kb_a', index: idx });
    } else {
      item.answerTa = prevItem?.answerTa || item.answerTa || item.answerEn;
    }
  });

  if (requests.length > 0) {
    // translate in chunks of 35 so /api/translate max batch limit (40) is respected cleanly
    const translated: string[] = [];
    for (let i = 0; i < requests.length; i += 35) {
      const chunk = requests.slice(i, i + 35);
      const chunkTranslated = await translateTextsToTamil(chunk);
      translated.push(...chunkTranslated);
    }
    targets.forEach((target, idx) => {
      const val = translated[idx] || requests[idx];
      if (target.kind === 'field') {
        out[target.key] = val;
      } else if (target.kind === 'starter') {
        nextQuestionsTa[target.index] = val;
      } else if (target.kind === 'kb_q' && nextKnowledge[target.index]) {
        nextKnowledge[target.index].questionTa = val;
      } else if (target.kind === 'kb_a' && nextKnowledge[target.index]) {
        nextKnowledge[target.index].answerTa = val;
      }
    });
  }

  out.starterQuestionsTa = nextQuestionsTa;
  out.knowledgeItems = nextKnowledge;
  return out as Omit<ChatbotConfig, 'updatedAt'>;
}

export async function adminSeedFirestoreSamples(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cls of INITIAL_CLASSES) {
      batch.set(doc(db, 'classes', cls.id), {
        ...cls,
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of INITIAL_GALLERY) {
      batch.set(doc(db, 'gallery', item.id), {
        ...item,
        updatedAt: serverTimestamp(),
      });
    }
    for (const svc of INITIAL_SERVICES) {
      batch.set(doc(db, 'services', svc.id), {
        ...svc,
        updatedAt: serverTimestamp(),
      });
    }
    for (const blk of INITIAL_SITE_BLOCKS) {
      batch.set(doc(db, 'site_items', blk.id), {
        ...blk,
        updatedAt: serverTimestamp(),
      });
    }
    for (const inq of INITIAL_INQUIRIES) {
      batch.set(doc(db, 'inquiries', inq.id), {
        ...inq,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const role of INITIAL_ROLES) {
      batch.set(doc(db, 'roles', role.id), {
        ...role,
        updatedAt: serverTimestamp(),
      });
      for (const staffEmail of parseStaffEmailList(role.assignedEmails)) {
        batch.set(doc(db, 'staff_access', staffEmail), {
          email: staffEmail,
          roleId: role.id,
          roleName: clampStr(role.name, 80),
          permissions: normalizePermissions(role.permissions),
          canEdit: Boolean(role.canEdit),
          canDelete: Boolean(role.canDelete),
          isActive: Boolean(role.isActive),
          updatedAt: serverTimestamp(),
        });
      }
    }
    for (const review of INITIAL_REVIEWS) {
      batch.set(doc(db, 'reviews', review.id), {
        ...review,
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'site_content', 'main'), {
      ...INITIAL_SITE_CONTENT,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'studio'), {
      ...INITIAL_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'app_configs', 'footer'), {
      ...INITIAL_FOOTER_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'app_configs', 'reviews_map'), {
      ...INITIAL_MAP_REVIEWS_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'app_configs', 'chatbot'), {
      ...INITIAL_CHATBOT_CONFIG,
      updatedAt: serverTimestamp(),
    });
    for (const chatLog of INITIAL_CHAT_LOGS) {
      batch.set(doc(db, 'chat_logs', chatLog.id), {
        ...chatLog,
        startedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
