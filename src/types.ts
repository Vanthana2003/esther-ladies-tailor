export type Language = 'en' | 'ta';

export type InquiryType =
  | 'Bridal & Couture Fitting'
  | 'Custom Everyday & Suits'
  | 'Precision Alterations'
  | 'Traditional & Festive Wear'
  | 'Tailoring Classes Enrollment'
  | 'General Studio Inquiry';

export type FormStatus = 'Submitted' | 'Partial';

export type FollowUpStatus = 'New' | 'Contacted' | 'Converted' | 'Closed';

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  inquiryType: InquiryType;
  selectedClassOrService?: string;
  preferredDate?: string;
  notes?: string;
  formStatus: FormStatus;
  followUpStatus: FollowUpStatus;
  adminNotes?: string;
  clientDraftToken: string;
  createdAt: string;
  updatedAt: string;
}

export type ClassLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
export type ClassStatus = 'Active' | 'Upcoming' | 'Full';

export interface TailoringClass {
  id: string;
  title: string;
  titleTa?: string;
  level: ClassLevel;
  schedule: string;
  duration?: string;
  fee?: string;
  seatsAvailable?: number;
  status: ClassStatus;
  summary: string;
  summaryTa?: string;
  availability?: 'open' | 'limited' | 'paused';
  updatedAt: string;
}

export type GalleryCategoryKey = 'blouses' | 'gowns' | 'aari' | 'uniforms';

export type PortfolioCategory =
  | 'Bridal & Couture'
  | 'Everyday & Suits'
  | 'Traditional Wear'
  | 'Student Work';

export interface PortfolioItem {
  id: string;
  title: string;
  titleTa?: string;
  category: PortfolioCategory;
  galleryGroup?: GalleryCategoryKey;
  fabric: string;
  description: string;
  descriptionTa?: string;
  imageUrl: string;
  fitMode?: 'cover' | 'contain';
  turnaround?: string;
  featured: boolean;
  updatedAt: string;
}

export interface TailoringServiceItem {
  id: string;
  kind?: 'core' | 'specialty';
  number: string;
  titleEn: string;
  titleTa: string;
  descriptionEn: string;
  descriptionTa: string;
  turnaroundEn: string;
  turnaroundTa: string;
  inquiryType: InquiryType;
  sortOrder: number;
  isActive: boolean;
  updatedAt?: string;
}

export interface SpecialtyCutItem {
  id: string;
  titleEn: string;
  titleTa: string;
}

export interface TrainingTopicItem {
  id: string;
  titleEn: string;
  titleTa: string;
  summaryEn: string;
  summaryTa: string;
  availability: 'open' | 'limited' | 'paused';
  fees: string;
  duration: string;
  timings: string;
  sortOrder: number;
  isActive: boolean;
}

export type SiteBlockSection =
  | 'home_highlight'
  | 'about_pillar'
  | 'intl_step'
  | 'intl_specialty';

export interface SiteBlockItem {
  id: string;
  section: SiteBlockSection;
  badge: string;
  titleEn: string;
  titleTa: string;
  detailEn: string;
  detailTa: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
}

export interface SiteSectionContent {
  heroTopTaglineEn: string;
  heroTopTaglineTa: string;
  heroKickerEn: string;
  heroKickerTa: string;
  heroTitleEn: string;
  heroTitleTa: string;
  heroSubtitleEn: string;
  heroSubtitleTa: string;
  heroImageUrl: string;
  heroImageCaptionEn: string;
  heroImageCaptionTa: string;
  heroPrimaryCtaEn: string;
  heroPrimaryCtaTa: string;
  heroSecondaryCtaEn: string;
  heroSecondaryCtaTa: string;
  aboutKickerEn: string;
  aboutKickerTa: string;
  aboutTitleEn: string;
  aboutTitleTa: string;
  aboutSubtitleEn: string;
  aboutSubtitleTa: string;
  aboutDescriptionEn: string;
  aboutDescriptionTa: string;
  intlBadgeEn: string;
  intlBadgeTa: string;
  intlTitleEn: string;
  intlTitleTa: string;
  intlDescriptionEn: string;
  intlDescriptionTa: string;
  intlCountriesEn: string;
  intlCountriesTa: string;
  updatedAt: string;
}

export interface FooterQuickLink {
  id: string;
  labelEn: string;
  labelTa: string;
  target: string;
  isActive: boolean;
}

export interface FooterConfig {
  badgeTaglineEn: string;
  badgeTaglineTa: string;
  studioNoteEn: string;
  studioNoteTa: string;
  timingsHeadingEn: string;
  timingsHeadingTa: string;
  exploreHeadingEn: string;
  exploreHeadingTa: string;
  specialtyStripEn: string;
  specialtyStripTa: string;
  copyrightSuffixEn: string;
  copyrightSuffixTa: string;
  showAdminLink: boolean;
  quickLinks?: FooterQuickLink[];
  updatedAt: string;
}

export interface MapReviewsConfig {
  kickerEn: string;
  kickerTa: string;
  headingEn: string;
  headingTa: string;
  subtitleEn: string;
  subtitleTa: string;
  reviewsHeadingEn: string;
  reviewsHeadingTa: string;
  directionsBtnEn: string;
  directionsBtnTa: string;
  reviewBtnEn: string;
  reviewBtnTa: string;
  googleMapsUrl: string;
  latitude: number;
  longitude: number;
  showLiveGoogleReviews: boolean;
  updatedAt: string;
}

export interface CustomerReviewItem {
  id: string;
  customerName: string;
  customerLocation: string;
  serviceTag: string;
  rating: number;
  reviewText: string;
  reviewTextTa: string;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface ChatbotKnowledgeItem {
  id: string;
  category: string;
  questionEn: string;
  questionTa: string;
  answerEn: string;
  answerTa: string;
  isActive: boolean;
}

export interface ChatbotConfig {
  enabled: boolean;
  assistantNameEn: string;
  assistantNameTa: string;
  subtitleEn: string;
  subtitleTa: string;
  buttonLabelEn: string;
  buttonLabelTa: string;
  welcomeEn: string;
  welcomeTa: string;
  ctaLabelEn: string;
  ctaLabelTa: string;
  defaultModel: 'balanced' | 'fast';
  systemPrompt: string;
  starterQuestionsEn: string[];
  starterQuestionsTa: string[];
  knowledgeItems?: ChatbotKnowledgeItem[];
  updatedAt: string;
}

export interface ChatLogMessage {
  id: string;
  sender: 'visitor' | 'assistant';
  text: string;
  createdAt: string;
}

export interface ChatLogRecord {
  id: string;
  visitorId: string;
  visitorName?: string;
  visitorEmail?: string;
  location?: string;
  deviceType?: 'Desktop' | 'Tablet' | 'Mobile';
  lastPage?: string;
  messageCount: number;
  lastUserMessage: string;
  messages: ChatLogMessage[];
  clientSessionToken: string;
  startedAt: string;
  updatedAt: string;
}

export interface VisitorSession {
  id: string;
  visitorId: string;
  landingPath: string;
  visitedPage: string;
  referrer?: string;
  deviceType: 'Desktop' | 'Tablet' | 'Mobile';
  browser: string;
  os: string;
  ipAddress?: string;
  location?: string;
  sessionDurationSec: number;
  pagesViewed: number;
  exitPage: string;
  clientSessionToken?: string;
  visitedAt: string;
  updatedAt?: string;
}

export interface StudioSettings {
  studioName: string;
  ownerName?: string;
  founderPhotoUrl?: string;
  founderRoleEn?: string;
  founderRoleTa?: string;
  founderBioEn?: string;
  founderBioTa?: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  addressTa?: string;
  hours: string;
  hoursTa?: string;
  autoSaveEnabled: boolean;
  updatedAt: string;
}

export type AdminSection =
  | 'dashboard'
  | 'home'
  | 'about'
  | 'services'
  | 'classes'
  | 'gallery'
  | 'international'
  | 'footer'
  | 'reviews_map'
  | 'chatbot'
  | 'inquiries'
  | 'visitors'
  | 'roles'
  | 'settings';

export interface AdminRole {
  id: string;
  name: string;
  description?: string;
  permissions: AdminSection[];
  canEdit: boolean;
  canDelete: boolean;
  assignedEmails: string;
  isActive: boolean;
  isSystem?: boolean;
  updatedAt: string;
}

export interface StaffAccessGrant {
  email: string;
  roleId: string;
  roleName: string;
  permissions: AdminSection[];
  canEdit: boolean;
  canDelete: boolean;
  isActive: boolean;
  updatedAt: string;
}
