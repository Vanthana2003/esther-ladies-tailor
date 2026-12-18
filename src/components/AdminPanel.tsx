import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Database,
  Eye,
  EyeOff,
  Footprints,
  Globe,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  MonitorSmartphone,
  Pencil,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { REF_IMAGES } from '../data/catalogData';
import {
  INITIAL_CLASSES,
  INITIAL_GALLERY,
  INITIAL_INQUIRIES,
  INITIAL_REVIEWS,
  INITIAL_ROLES,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_SITE_BLOCKS,
  INITIAL_VISITORS,
} from '../data/sampleData';
import {
  GLASS_BTN_EMERALD,
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
  GLASS_BTN_ROSE,
} from '../lib/buttonStyles';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import type {
  AdminRole,
  AdminSection,
  ChatbotConfig,
  ChatLogRecord,
  CustomerReviewItem,
  FollowUpStatus,
  FormStatus,
  FooterConfig,
  InquiryRecord,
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
import { AdminDashboard } from './AdminDashboard';
import {
  ClassEditorPage,
  ConfirmDeletePage,
  GalleryEditorPage,
  InquiryDetailPage,
  ReviewEditorPage,
  ServiceEditorPage,
  SiteBlockEditorPage,
} from './AdminEditors';
import {
  ChatbotAdminModule,
  FooterAdminModule,
  ReviewsMapAdminModule,
} from './AdminEngagementModules';
import { AdminRolesModule } from './AdminRolesModule';
import {
  AboutAdminModule,
  HomeAdminModule,
  InternationalAdminModule,
  ServicesAdminModule,
} from './AdminSiteModules';
import { BrandLogo } from './BrandLogo';
import { ImageUploadField } from './ImageUploadField';
import { useToast } from './ToastProvider';

function formatVisitorDuration(seconds?: number): string {
  const total = Math.max(1, Math.round(seconds ?? 1));
  if (total < 60) return `${total}s`;
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

function maskIpAddress(ip?: string): string {
  const clean = (ip ?? '').trim();
  if (!clean) return 'Restricted';
  const v4 = clean.split('.');
  if (v4.length === 4) {
    return `${v4[0]}.${v4[1]}.•••.${v4[3]}`;
  }
  if (clean.length > 8) {
    return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
  }
  return '•••.•••';
}

interface AdminPanelProps {
  mode: 'firebase' | 'sample';
  userEmail: string | null;
  isOwnerAdmin?: boolean;
  staffGrant?: StaffAccessGrant | null;
  loading: boolean;
  errorMsg: string | null;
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
  onRefresh: () => Promise<void>;
  onSeedSamples: () => Promise<void>;
  onUpdateInquiryStatus: (
    id: string,
    followUpStatus: FollowUpStatus,
    adminNotes?: string
  ) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onSaveClass: (data: Omit<TailoringClass, 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteClass: (id: string) => Promise<void>;
  onSaveGalleryItem: (
    data: Omit<PortfolioItem, 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  onDeleteGalleryItem: (id: string) => Promise<void>;
  onSaveService: (
    data: Omit<TailoringServiceItem, 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
  onSaveSiteItem: (data: Omit<SiteBlockItem, 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteSiteItem: (id: string) => Promise<void>;
  onSaveSiteContent: (content: Omit<SiteSectionContent, 'updatedAt'>) => Promise<void>;
  onSaveSettings: (data: Omit<StudioSettings, 'updatedAt'>) => Promise<void>;
  onSaveRole: (data: Omit<AdminRole, 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteRole: (id: string) => Promise<void>;
  onSaveFooterConfig: (data: Omit<FooterConfig, 'updatedAt'>) => Promise<void>;
  onSaveMapReviewsConfig: (data: Omit<MapReviewsConfig, 'updatedAt'>) => Promise<void>;
  onSaveReview: (data: Omit<CustomerReviewItem, 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteReview: (id: string) => Promise<void>;
  onSaveChatbotConfig: (data: Omit<ChatbotConfig, 'updatedAt'>) => Promise<void>;
  onDeleteChatLog: (id: string) => Promise<void>;
  onDeleteVisitor: (id: string) => Promise<void>;
  onSignOut: () => void;
  onBackToWebsite: () => void;
}

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'home', label: 'Home & Hero', icon: Home },
  { id: 'about', label: 'About & Founder', icon: User },
  { id: 'services', label: 'Services & Cuts', icon: Scissors },
  { id: 'classes', label: 'Tailoring Classes', icon: BookOpen },
  { id: 'gallery', label: 'Portfolio Gallery', icon: ImageIcon },
  { id: 'international', label: 'International Orders', icon: Globe },
  { id: 'footer', label: 'Website Footer', icon: Footprints },
  { id: 'reviews_map', label: 'Reviews & Map', icon: MapPin },
  { id: 'chatbot', label: 'AI Chatbot', icon: Bot },
  { id: 'inquiries', label: 'Enquiries', icon: Inbox },
  { id: 'visitors', label: 'Visitor Logs', icon: MonitorSmartphone },
  { id: 'roles', label: 'Roles & Access', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

const FOLLOW_UP_STATUSES: FollowUpStatus[] = [
  'New',
  'Contacted',
  'Converted',
  'Closed',
];

function buildSettingsDraft(settings: StudioSettings): Omit<StudioSettings, 'updatedAt'> {
  return {
    studioName: settings.studioName,
    ownerName: settings.ownerName ?? INITIAL_SETTINGS.ownerName,
    founderPhotoUrl: settings.founderPhotoUrl ?? REF_IMAGES.founderEsther,
    founderRoleEn: settings.founderRoleEn ?? INITIAL_SETTINGS.founderRoleEn,
    founderRoleTa: settings.founderRoleTa ?? INITIAL_SETTINGS.founderRoleTa,
    founderBioEn: settings.founderBioEn ?? INITIAL_SETTINGS.founderBioEn,
    founderBioTa: settings.founderBioTa ?? INITIAL_SETTINGS.founderBioTa,
    phone: settings.phone,
    whatsappNumber: settings.whatsappNumber || INITIAL_SETTINGS.whatsappNumber,
    email: settings.email,
    address: settings.address,
    addressTa: settings.addressTa ?? INITIAL_SETTINGS.addressTa,
    hours: settings.hours,
    hoursTa: settings.hoursTa ?? INITIAL_SETTINGS.hoursTa,
    autoSaveEnabled: settings.autoSaveEnabled,
  };
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  mode,
  userEmail,
  isOwnerAdmin = false,
  staffGrant = null,
  loading,
  errorMsg,
  inquiries,
  classes,
  gallery,
  services,
  siteItems,
  siteContent,
  visitors,
  settings,
  roles,
  footerConfig,
  mapReviewsConfig,
  reviews,
  chatbotConfig,
  chatLogs,
  onRefresh,
  onSeedSamples,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onSaveClass,
  onDeleteClass,
  onSaveGalleryItem,
  onDeleteGalleryItem,
  onSaveService,
  onDeleteService,
  onSaveSiteItem,
  onDeleteSiteItem,
  onSaveSiteContent,
  onSaveSettings,
  onSaveRole,
  onDeleteRole,
  onSaveFooterConfig,
  onSaveMapReviewsConfig,
  onSaveReview,
  onDeleteReview,
  onSaveChatbotConfig,
  onDeleteChatLog,
  onDeleteVisitor,
  onSignOut,
  onBackToWebsite,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [revealVisitorIps, setRevealVisitorIps] = useState(false);

  // Inquiry Filters
  const [formFilter, setFormFilter] = useState<'All' | FormStatus>('All');
  const [followUpFilter, setFollowUpFilter] = useState<'All' | FollowUpStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Visitor Log Filters
  const [visitorDeviceFilter, setVisitorDeviceFilter] = useState<
    'All' | 'Desktop' | 'Mobile' | 'Tablet'
  >('All');
  const [visitorReferrerFilter, setVisitorReferrerFilter] = useState('All');
  const [visitorSearchQuery, setVisitorSearchQuery] = useState('');

  // Dedicated Full-Page Editor States (rendered inside <main>, no popup modals)
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [editingClass, setEditingClass] = useState<TailoringClass | null | undefined>(
    undefined
  );
  const [editingGallery, setEditingGallery] = useState<
    PortfolioItem | null | undefined
  >(undefined);
  const [editingService, setEditingService] = useState<{
    item: TailoringServiceItem | null;
    defaultKind: 'core' | 'specialty';
  } | null>(null);
  const [editingSiteBlock, setEditingSiteBlock] = useState<{
    item: SiteBlockItem | null;
    section: SiteBlockSection;
  } | null>(null);
  const [editingReview, setEditingReview] = useState<
    CustomerReviewItem | null | undefined
  >(undefined);
  const [pendingDelete, setPendingDelete] = useState<{
    title: string;
    label: string;
    toastTitle: string;
    action: () => Promise<void>;
  } | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<Omit<StudioSettings, 'updatedAt'>>(() =>
    buildSettingsDraft(settings)
  );
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');
  const [seeding, setSeeding] = useState(false);
  const { showToast } = useToast();

  React.useEffect(() => {
    setSettingsDraft(buildSettingsDraft(settings));
  }, [settings]);

  const clearActiveEditors = () => {
    setSelectedInquiry(null);
    setEditingClass(undefined);
    setEditingGallery(undefined);
    setEditingService(null);
    setEditingSiteBlock(null);
    setEditingReview(undefined);
    setPendingDelete(null);
  };

  const matchedUserRole = useMemo(() => {
    if (isOwnerAdmin) return null;
    if (staffGrant) {
      return {
        id: staffGrant.roleId,
        name: staffGrant.roleName,
        permissions: staffGrant.permissions,
        canEdit: staffGrant.canEdit,
        canDelete: staffGrant.canDelete,
        assignedEmails: staffGrant.email,
        isActive: staffGrant.isActive,
        updatedAt: staffGrant.updatedAt,
      } satisfies AdminRole;
    }
    if (!userEmail) return null;
    const emailLower = userEmail.trim().toLowerCase();
    return (
      roles.find((r) => {
        if (!r.isActive || !r.assignedEmails) return false;
        const emails = r.assignedEmails
          .split(/[\s,;]+/)
          .map((e) => e.trim().toLowerCase())
          .filter(Boolean);
        return emails.includes(emailLower);
      }) ?? null
    );
  }, [isOwnerAdmin, staffGrant, roles, userEmail]);

  const effectiveRole = matchedUserRole;
  const allowedSections = useMemo<AdminSection[]>(
    () =>
      effectiveRole
        ? effectiveRole.permissions
        : SIDEBAR_ITEMS.map((item) => item.id),
    [effectiveRole]
  );
  const canEditItems = effectiveRole ? effectiveRole.canEdit : true;
  const canDeleteItems = effectiveRole ? effectiveRole.canDelete : true;
  const canViewRestrictedIp =
    isOwnerAdmin ||
    effectiveRole?.id === 'role-super-admin' ||
    effectiveRole?.permissions.includes('roles') ||
    false;

  React.useEffect(() => {
    if (!allowedSections.includes(activeSection)) {
      setActiveSection(allowedSections[0] ?? 'dashboard');
    }
  }, [allowedSections, activeSection]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (formFilter !== 'All' && item.formStatus !== formFilter) return false;
      if (followUpFilter !== 'All' && item.followUpStatus !== followUpFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.phone} ${item.inquiryType} ${
          item.selectedClassOrService ?? ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [inquiries, formFilter, followUpFilter, searchQuery]);

  const visitorBreakdown = useMemo(() => {
    const counts = { Desktop: 0, Mobile: 0, Tablet: 0 };
    for (const v of visitors) {
      counts[v.deviceType] = (counts[v.deviceType] ?? 0) + 1;
    }
    return counts;
  }, [visitors]);

  const visitorReferrers = useMemo(() => {
    const set = new Set<string>();
    for (const v of visitors) {
      set.add((v.referrer || 'Direct').trim() || 'Direct');
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    const q = visitorSearchQuery.trim().toLowerCase();
    return visitors.filter((v) => {
      if (visitorDeviceFilter !== 'All' && v.deviceType !== visitorDeviceFilter) {
        return false;
      }
      const refVal = (v.referrer || 'Direct').trim() || 'Direct';
      if (visitorReferrerFilter !== 'All' && refVal !== visitorReferrerFilter) {
        return false;
      }
      if (q) {
        const hay = `${v.visitorId || v.id} ${v.location || ''} ${v.browser || ''} ${
          v.os || ''
        } ${v.visitedPage || ''} ${v.exitPage || ''} ${refVal}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visitors, visitorDeviceFilter, visitorReferrerFilter, visitorSearchQuery]);

  const homeHighlights = useMemo(
    () => siteItems.filter((item) => item.section === 'home_highlight'),
    [siteItems]
  );
  const aboutPillars = useMemo(
    () => siteItems.filter((item) => item.section === 'about_pillar'),
    [siteItems]
  );
  const intlSteps = useMemo(
    () => siteItems.filter((item) => item.section === 'intl_step'),
    [siteItems]
  );
  const intlSpecialties = useMemo(
    () => siteItems.filter((item) => item.section === 'intl_specialty'),
    [siteItems]
  );

  const handleNavClick = (section: AdminSection) => {
    clearActiveEditors();
    setActiveSection(section);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSeedClick = async () => {
    setSeeding(true);
    try {
      await onSeedSamples();
      showToast({
        title: mode === 'firebase' ? 'Sample Data Seeded' : 'Sample Data Reset',
        description:
          'Tailoring classes, gallery items, reviews, and sample inquiries are ready.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSavedMsg('');
    await onSaveSettings(settingsDraft);
    setSettingsSavedMsg('Studio settings updated.');
    showToast({
      title: 'Studio Settings Saved',
      description: 'Public contact, founder profile, and auto-save settings are updated.',
    });
  };

  const hasDedicatedPageOpen = Boolean(
    pendingDelete ||
      selectedInquiry ||
      editingClass !== undefined ||
      editingGallery !== undefined ||
      editingService ||
      editingSiteBlock ||
      editingReview !== undefined
  );

  const sectionLabel =
    SIDEBAR_ITEMS.find((s) => s.id === activeSection)?.label ?? 'Dashboard';

  const renderInquiriesTable = (rows: InquiryRecord[]) => (
    <>
      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-6 text-center text-sm text-stone-500 shadow-xs">
            No inquiries match the selected filters.
          </div>
        ) : (
          rows.map((row) => (
            <article
              key={row.id}
              className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-[#181412] truncate">
                    {row.name || 'Unnamed Lead'}
                  </h3>
                  <p className="font-mono text-[11px] text-stone-500 tabular-nums mt-0.5">
                    {new Date(row.updatedAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    ·{' '}
                    {new Date(row.updatedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span
                  className={
                    row.formStatus === 'Submitted'
                      ? 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200'
                  }
                >
                  {row.formStatus}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-500">Phone</span>
                  <span className="font-mono text-[#181412] tabular-nums">
                    {row.phone || '—'}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-stone-500 shrink-0">Inquiry</span>
                  <span className="font-medium text-[#181412] text-right">
                    {row.inquiryType}
                  </span>
                </div>
                {row.selectedClassOrService && (
                  <p className="text-stone-600 break-words">
                    {row.selectedClassOrService}
                  </p>
                )}
                {(row.preferredDate || row.notes) && (
                  <p className="text-[11px] text-stone-500 break-words">
                    {row.preferredDate ? `Date: ${row.preferredDate}` : ''}
                    {row.preferredDate && row.notes ? ' · ' : ''}
                    {row.notes || ''}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                <select
                  aria-label={`Follow-up status for ${row.name || row.id}`}
                  value={row.followUpStatus}
                  onChange={(e) => {
                    const nextStatus = e.target.value as FollowUpStatus;
                    void onUpdateInquiryStatus(row.id, nextStatus).then(() => {
                      showToast({
                        title: 'Follow-Up Status Updated',
                        description: `${row.name || 'Visitor lead'} marked as ${nextStatus}.`,
                      });
                    });
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835] cursor-pointer"
                >
                  {FOLLOW_UP_STATUSES.map((statusOpt) => (
                    <option key={statusOpt} value={statusOpt}>
                      {statusOpt}
                    </option>
                  ))}
                </select>

                <div className="inline-flex items-center gap-2">
                  {row.phone && row.phone.replace(/\D/g, '').length >= 7 && (
                    <a
                      href={buildWhatsAppUrl(
                        row.phone,
                        `Hello ${row.name || ''}, this is ${settings.studioName} following up regarding your ${row.inquiryType} inquiry.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium ${GLASS_BTN_EMERALD}`}
                    >
                      <MessageCircle className="w-3 h-3" />
                      WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedInquiry(row)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    disabled={!canDeleteItems}
                    aria-label={`Delete inquiry from ${row.name || row.id}`}
                    onClick={() =>
                      setPendingDelete({
                        title: 'Remove Inquiry',
                        label: row.name || row.phone || 'this lead',
                        toastTitle: 'Inquiry Removed',
                        action: () => onDeleteInquiry(row.id),
                      })
                    }
                    className="p-1.5 rounded-lg text-stone-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white border border-stone-200 rounded-2xl overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-stone-200 bg-[#FBF9F6] text-xs font-semibold text-stone-600">
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Inquiry Type</th>
              <th className="py-3.5 px-4">Form Status</th>
              <th className="py-3.5 px-4">Follow-Up Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 text-sm">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center text-sm text-stone-500">
                  No inquiries match the selected filters.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#FBF9F6]/80 transition-colors align-middle"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#181412]">
                      {row.name || 'Unnamed Lead'}
                    </div>
                    <div className="font-mono text-xs text-stone-500 tabular-nums">
                      {new Date(row.updatedAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      ·{' '}
                      {new Date(row.updatedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#181412] tabular-nums whitespace-nowrap">
                    {row.phone || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-xs font-medium text-[#181412]">
                      {row.inquiryType}
                    </div>
                    {row.selectedClassOrService && (
                      <div className="text-xs text-stone-600 truncate max-w-[230px]">
                        {row.selectedClassOrService}
                      </div>
                    )}
                    {(row.preferredDate || row.notes) && (
                      <div className="text-[11px] text-stone-500 truncate max-w-[240px] mt-0.5">
                        {row.preferredDate ? `Date: ${row.preferredDate}` : ''}
                        {row.preferredDate && row.notes ? ' · ' : ''}
                        {row.notes || ''}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={
                        row.formStatus === 'Submitted'
                          ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200'
                      }
                    >
                      {row.formStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <select
                      aria-label={`Follow-up status for ${row.name || row.id}`}
                      value={row.followUpStatus}
                      onChange={(e) => {
                        const nextStatus = e.target.value as FollowUpStatus;
                        void onUpdateInquiryStatus(row.id, nextStatus).then(() => {
                          showToast({
                            title: 'Follow-Up Status Updated',
                            description: `${row.name || 'Visitor lead'} marked as ${nextStatus}.`,
                          });
                        });
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835] cursor-pointer"
                    >
                      {FOLLOW_UP_STATUSES.map((statusOpt) => (
                        <option key={statusOpt} value={statusOpt}>
                          {statusOpt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {row.phone && row.phone.replace(/\D/g, '').length >= 7 && (
                        <a
                          href={buildWhatsAppUrl(
                            row.phone,
                            `Hello ${row.name || ''}, this is ${settings.studioName} following up regarding your ${row.inquiryType} inquiry.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Reply on WhatsApp"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${GLASS_BTN_EMERALD}`}
                        >
                          <MessageCircle className="w-3 h-3" />
                          WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedInquiry(row)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        disabled={!canDeleteItems}
                        aria-label={`Delete inquiry from ${row.name || row.id}`}
                        onClick={() =>
                          setPendingDelete({
                            title: 'Remove Inquiry',
                            label: row.name || row.phone || 'this lead',
                            toastTitle: 'Inquiry Removed',
                            action: () => onDeleteInquiry(row.id),
                          })
                        }
                        className="p-1.5 rounded-lg text-stone-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F5F1EB] text-[#181412] flex overflow-x-hidden">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (264px) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-[100dvh] lg:h-screen w-[264px] max-w-[85vw] shrink-0 bg-[#FBF9F6] border-r border-stone-200 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="h-16 px-4 sm:px-5 border-b border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size="sm" />
              <div className="min-w-0">
                <span className="font-display text-base font-semibold text-[#181412] block truncate leading-tight">
                  {settings.studioName}
                </span>
                <span className="text-[11px] font-medium text-[#831835] block">
                  Shop Admin
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:text-[#181412] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Admin Sidebar" className="p-3.5 sm:p-4 space-y-1">
            {SIDEBAR_ITEMS.filter((item) => allowedSections.includes(item.id)).map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer text-left whitespace-nowrap ${
                    isActive
                      ? GLASS_BTN_PRIMARY
                      : 'text-stone-700 hover:text-[#181412] hover:bg-white/70 hover:backdrop-blur-sm'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3.5 sm:p-4 border-t border-stone-200 space-y-2.5 shrink-0">
          <div className="px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-xs">
            <p className="font-semibold text-[#181412]">
              {isOwnerAdmin
                ? 'Studio Owner · Super Admin'
                : staffGrant?.roleName || matchedUserRole?.name || 'Authorized Staff'}
            </p>
            <p className="text-stone-500 truncate mt-0.5">
              {userEmail || 'Authorized Admin'}
            </p>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToWebsite();
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${GLASS_BTN_LIGHT}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </a>

          <button
            type="button"
            onClick={onSignOut}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap ${GLASS_BTN_ROSE}`}
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 min-h-16 bg-[#FBF9F6]/95 backdrop-blur border-b border-stone-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1.5 rounded-lg text-[#181412] hover:bg-stone-200/60 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm text-stone-500 truncate min-w-0">
              <span className="hidden sm:inline">Shop Admin</span>
              <span className="hidden sm:inline mx-2" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#181412]">{sectionLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isOwnerAdmin && mode === 'firebase' && inquiries.length === 0 && classes.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedClick}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_ROSE}`}
              >
                <Database className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">{seeding ? 'Seeding...' : 'Seed'}</span>
                <span className="hidden sm:inline">{seeding ? 'Seeding...' : 'Seed Sample Data'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-medium disabled:opacity-50 cursor-pointer whitespace-nowrap ${GLASS_BTN_LIGHT}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onBackToWebsite();
              }}
              className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
            >
              Back to Website
            </a>
          </div>
        </header>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6 sm:space-y-8">
          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900"
            >
              {errorMsg}
            </div>
          )}

          {/* FULL DEDICATED ADD / EDIT / DELETE PAGES (NO POPUP MODALS) */}
          {pendingDelete ? (
            <ConfirmDeletePage
              title={pendingDelete.title}
              itemLabel={pendingDelete.label}
              onCancel={() => setPendingDelete(null)}
              onConfirm={async () => {
                await pendingDelete.action();
                showToast({
                  title: pendingDelete.toastTitle,
                  description: `"${pendingDelete.label}" has been removed.`,
                });
              }}
            />
          ) : selectedInquiry ? (
            <InquiryDetailPage
              inquiry={selectedInquiry}
              onBack={() => setSelectedInquiry(null)}
              onSave={onUpdateInquiryStatus}
            />
          ) : editingClass !== undefined ? (
            <ClassEditorPage
              initialClass={editingClass}
              onBack={() => setEditingClass(undefined)}
              onSave={onSaveClass}
            />
          ) : editingGallery !== undefined ? (
            <GalleryEditorPage
              initialItem={editingGallery}
              onBack={() => setEditingGallery(undefined)}
              onSave={onSaveGalleryItem}
            />
          ) : editingService ? (
            <ServiceEditorPage
              initialService={editingService.item}
              defaultKind={editingService.defaultKind}
              nextSortOrder={
                services.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 1
              }
              onBack={() => setEditingService(null)}
              onSave={onSaveService}
            />
          ) : editingSiteBlock ? (
            <SiteBlockEditorPage
              initialItem={editingSiteBlock.item}
              section={editingSiteBlock.section}
              nextSortOrder={
                siteItems
                  .filter((b) => b.section === editingSiteBlock.section)
                  .reduce((max, b) => Math.max(max, b.sortOrder), 0) + 1
              }
              onBack={() => setEditingSiteBlock(null)}
              onSave={onSaveSiteItem}
            />
          ) : editingReview !== undefined ? (
            <ReviewEditorPage
              initialReview={editingReview}
              nextSortOrder={
                reviews.reduce((max, r) => Math.max(max, r.sortOrder), 0) + 1
              }
              onBack={() => setEditingReview(undefined)}
              onSave={onSaveReview}
            />
          ) : null}

          {/* SECTION VIEWS (Hidden cleanly when a full dedicated editor page is open) */}
          {!hasDedicatedPageOpen && activeSection === 'dashboard' && (
            <AdminDashboard
              studioName={settings.studioName}
              settings={settings}
              inquiries={inquiries}
              classes={classes}
              gallery={gallery}
              services={services}
              siteItems={siteItems}
              reviews={reviews}
              roles={roles}
              visitors={visitors}
              chatbotConfig={chatbotConfig}
              chatLogs={chatLogs}
              allowedSections={allowedSections}
              canEdit={canEditItems}
              onNavigateSection={handleNavClick}
              onOpenInquiry={(row) => setSelectedInquiry(row)}
              onAddClass={() => setEditingClass(null)}
              onAddGallery={() => setEditingGallery(null)}
              onAddService={() => setEditingService({ item: null, defaultKind: 'core' })}
              onAddSiteBlock={(sec) => setEditingSiteBlock({ item: null, section: sec })}
              onAddReview={() => setEditingReview(null)}
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'home' && (
            <HomeAdminModule
              siteContent={siteContent}
              highlights={homeHighlights}
              onSaveSiteContent={onSaveSiteContent}
              onAddHighlight={() =>
                setEditingSiteBlock({ item: null, section: 'home_highlight' })
              }
              onEditHighlight={(item) =>
                setEditingSiteBlock({ item, section: 'home_highlight' })
              }
              onRemoveHighlight={(item) =>
                setPendingDelete({
                  title: 'Remove Home Highlight',
                  label: item.titleEn,
                  toastTitle: 'Home Highlight Removed',
                  action: () => onDeleteSiteItem(item.id),
                })
              }
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'about' && (
            <AboutAdminModule
              settings={settings}
              siteContent={siteContent}
              pillars={aboutPillars}
              onSaveSettings={onSaveSettings}
              onSaveSiteContent={onSaveSiteContent}
              onAddPillar={() =>
                setEditingSiteBlock({ item: null, section: 'about_pillar' })
              }
              onEditPillar={(item) =>
                setEditingSiteBlock({ item, section: 'about_pillar' })
              }
              onRemovePillar={(item) =>
                setPendingDelete({
                  title: 'Remove About Pillar',
                  label: item.titleEn,
                  toastTitle: 'About Pillar Removed',
                  action: () => onDeleteSiteItem(item.id),
                })
              }
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'services' && (
            <ServicesAdminModule
              services={services}
              onAddService={(defaultKind) =>
                setEditingService({ item: null, defaultKind })
              }
              onEditService={(svc) =>
                setEditingService({
                  item: svc,
                  defaultKind: svc.kind === 'specialty' ? 'specialty' : 'core',
                })
              }
              onRemoveService={(svc) =>
                setPendingDelete({
                  title: 'Remove Tailoring Service',
                  label: svc.titleEn,
                  toastTitle: 'Tailoring Service Removed',
                  action: () => onDeleteService(svc.id),
                })
              }
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'international' && (
            <InternationalAdminModule
              siteContent={siteContent}
              steps={intlSteps}
              specialties={intlSpecialties}
              onSaveSiteContent={onSaveSiteContent}
              onAddBlock={(section) => setEditingSiteBlock({ item: null, section })}
              onEditBlock={(item) =>
                setEditingSiteBlock({ item, section: item.section })
              }
              onRemoveBlock={(item) =>
                setPendingDelete({
                  title: 'Remove International Card',
                  label: item.titleEn,
                  toastTitle: 'International Item Removed',
                  action: () => onDeleteSiteItem(item.id),
                })
              }
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'footer' && (
            <FooterAdminModule
              footerConfig={footerConfig}
              settings={settings}
              canEdit={canEditItems}
              onSaveFooterConfig={onSaveFooterConfig}
              onSaveSettings={onSaveSettings}
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'reviews_map' && (
            <ReviewsMapAdminModule
              mapReviewsConfig={mapReviewsConfig}
              reviews={reviews}
              canEdit={canEditItems}
              canDelete={canDeleteItems}
              onSaveMapReviewsConfig={onSaveMapReviewsConfig}
              onAddReview={() => setEditingReview(null)}
              onEditReview={(rev) => setEditingReview(rev)}
              onRemoveReview={(rev) =>
                setPendingDelete({
                  title: 'Remove Customer Review',
                  label: rev.customerName,
                  toastTitle: 'Review Removed',
                  action: () => onDeleteReview(rev.id),
                })
              }
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'chatbot' && (
            <ChatbotAdminModule
              chatbotConfig={chatbotConfig}
              chatLogs={chatLogs}
              canEdit={canEditItems}
              canDelete={canDeleteItems}
              onSaveChatbotConfig={onSaveChatbotConfig}
              onRemoveChatLog={(log) =>
                setPendingDelete({
                  title: 'Remove Visitor Chat Log',
                  label: `${log.visitorName || log.visitorId} (${log.messageCount} messages)`,
                  toastTitle: 'Chat Log Removed',
                  action: () => onDeleteChatLog(log.id),
                })
              }
            />
          )}

          {!hasDedicatedPageOpen && activeSection === 'inquiries' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
                    Customer Enquiries
                  </h1>
                  <p className="text-sm text-stone-600 mt-1">
                    Filter submitted enquiries and auto-saved partial drafts, and update
                    follow-up status.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div
                    role="group"
                    aria-label="Filter by form status"
                    className="flex flex-wrap sm:inline-flex max-w-full bg-[#FBF9F6]/80 backdrop-blur-md border border-stone-200 rounded-xl p-1 gap-1"
                  >
                    {(['All', 'Submitted', 'Partial'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setFormFilter(status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                          formFilter === status
                            ? GLASS_BTN_PRIMARY
                            : 'text-stone-600 hover:text-[#181412] hover:bg-white/60'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <div className="w-full sm:w-auto flex items-center gap-2">
                    <label
                      htmlFor="followup-filter"
                      className="text-xs font-medium text-stone-600 whitespace-nowrap"
                    >
                      Follow-Up Status:
                    </label>
                    <select
                      id="followup-filter"
                      value={followUpFilter}
                      onChange={(e) =>
                        setFollowUpFilter(e.target.value as 'All' | FollowUpStatus)
                      }
                      className="flex-1 sm:flex-initial min-w-0 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                    >
                      <option value="All">All Statuses</option>
                      {FOLLOW_UP_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative w-full lg:w-64">
                  <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, phone, service..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                  />
                </div>
              </div>

              {renderInquiriesTable(filteredInquiries)}
            </>
          )}

          {!hasDedicatedPageOpen && activeSection === 'visitors' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
                    Visitor Logs
                  </h1>
                  <p className="text-sm text-stone-600 mt-1">
                    Track visitor ID, visit date &amp; time, IP address, location, device,
                    browser, OS, visited page, referrer, session duration, pages viewed, and exit
                    page.
                  </p>
                </div>

                {canViewRestrictedIp ? (
                  <button
                    type="button"
                    onClick={() => setRevealVisitorIps((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto ${
                      revealVisitorIps ? GLASS_BTN_ROSE : GLASS_BTN_LIGHT
                    }`}
                  >
                    {revealVisitorIps ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    {revealVisitorIps ? 'Mask IP (Restricted)' : 'Show IP (Restricted)'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200 text-xs text-stone-600 self-start sm:self-auto">
                    <Lock className="w-3.5 h-3.5" />
                    IP Restricted
                  </span>
                )}
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div
                    role="group"
                    aria-label="Filter visitors by device"
                    className="flex flex-wrap sm:inline-flex max-w-full bg-[#FBF9F6]/80 backdrop-blur-md border border-stone-200 rounded-xl p-1 gap-1"
                  >
                    {(['All', 'Desktop', 'Mobile', 'Tablet'] as const).map((device) => (
                      <button
                        key={device}
                        type="button"
                        onClick={() => setVisitorDeviceFilter(device)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                          visitorDeviceFilter === device
                            ? GLASS_BTN_PRIMARY
                            : 'text-stone-600 hover:text-[#181412] hover:bg-white/60'
                        }`}
                      >
                        {device}
                      </button>
                    ))}
                  </div>

                  <div className="w-full sm:w-auto flex items-center gap-2">
                    <label
                      htmlFor="visitor-referrer-filter"
                      className="text-xs font-medium text-stone-600 whitespace-nowrap"
                    >
                      Referrer:
                    </label>
                    <select
                      id="visitor-referrer-filter"
                      value={visitorReferrerFilter}
                      onChange={(e) => setVisitorReferrerFilter(e.target.value)}
                      className="flex-1 sm:flex-initial min-w-0 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                    >
                      <option value="All">All Referrers</option>
                      {visitorReferrers.map((ref) => (
                        <option key={ref} value={ref}>
                          {ref}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative w-full lg:w-72">
                  <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={visitorSearchQuery}
                    onChange={(e) => setVisitorSearchQuery(e.target.value)}
                    placeholder="Search ID, location, browser, page..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                  />
                </div>
              </div>

              <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3.5 sm:pb-4">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 font-mono text-xs tabular-nums text-stone-600">
                    <span className="font-semibold text-[#181412]">
                      Showing: {filteredVisitors.length} / {visitors.length}
                    </span>
                    <span>Desktop: {visitorBreakdown.Desktop}</span>
                    <span>Mobile: {visitorBreakdown.Mobile}</span>
                    <span>Tablet: {visitorBreakdown.Tablet}</span>
                  </div>
                </div>

                {/* Mobile Visitor Cards */}
                <div className="md:hidden space-y-3">
                  {filteredVisitors.length === 0 ? (
                    <div className="py-8 px-4 text-center text-sm text-stone-500">
                      No visitor logs match the selected filters.
                    </div>
                  ) : (
                    filteredVisitors.map((v) => {
                      const showRawIp = canViewRestrictedIp && revealVisitorIps;
                      const ipDisplay = showRawIp
                        ? v.ipAddress || 'Unavailable'
                        : maskIpAddress(v.ipAddress);
                      return (
                        <article
                          key={v.id}
                          className="p-3.5 rounded-xl bg-[#FBF9F6] border border-stone-200 space-y-2.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-mono text-[#831835] font-semibold truncate">
                                {v.visitorId || v.id}
                              </p>
                              <p className="font-mono text-[11px] text-stone-500 tabular-nums mt-0.5">
                                {new Date(v.visitedAt).toLocaleString()}
                              </p>
                            </div>
                            <span className="shrink-0 px-2 py-0.5 rounded-lg bg-white border border-stone-200 text-[11px] font-medium text-[#181412]">
                              {v.deviceType}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                            <div className="min-w-0">
                              <span className="text-stone-500 block">Location</span>
                              <span className="font-medium text-[#181412] truncate block">
                                {v.location || 'Unknown Location'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-stone-500 block">IP Address</span>
                              <span className="font-mono text-stone-700 inline-flex items-center gap-1 truncate">
                                {!showRawIp && <Lock className="w-2.5 h-2.5 text-stone-400 shrink-0" />}
                                {ipDisplay}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-stone-500 block">Browser / OS</span>
                              <span className="text-stone-700 truncate block">
                                {v.browser || 'Chrome'} · {v.os || 'Unknown'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-stone-500 block">Referrer</span>
                              <span className="text-stone-700 truncate block">
                                {v.referrer || 'Direct'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-stone-500 block">Visited → Exit</span>
                              <span className="font-medium text-[#181412] truncate block">
                                {v.visitedPage || 'Home'} → {v.exitPage || v.visitedPage || 'Home'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-stone-500 block">Session</span>
                              <span className="font-mono text-[#181412] tabular-nums">
                                {formatVisitorDuration(v.sessionDurationSec)} · {v.pagesViewed ?? 1} pages
                              </span>
                            </div>
                          </div>

                          {canDeleteItems && (
                            <div className="pt-2 border-t border-stone-200/80 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({
                                    title: 'Remove Visitor Log',
                                    label: `${v.visitorId || v.id} (${v.location || 'Unknown'})`,
                                    toastTitle: 'Visitor Log Removed',
                                    action: () => onDeleteVisitor(v.id),
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${GLASS_BTN_ROSE}`}
                              >
                                <Trash2 className="w-3 h-3" />
                                Remove
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>

                {/* Desktop Visitor Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs min-w-[1220px]">
                    <thead>
                      <tr className="border-b border-stone-200 bg-[#FBF9F6] text-stone-600">
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Visitor ID</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                          Visit Date &amp; Time
                        </th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">IP Address</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Location</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Device</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Browser</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                          Operating System
                        </th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Visited Page</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Referrer</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                          Session Duration
                        </th>
                        <th className="py-2.5 px-3 font-semibold text-center whitespace-nowrap">
                          Pages Viewed
                        </th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Exit Page</th>
                        {canDeleteItems && (
                          <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                            Action
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredVisitors.length === 0 ? (
                        <tr>
                          <td
                            colSpan={canDeleteItems ? 13 : 12}
                            className="py-10 px-4 text-center text-sm text-stone-500"
                          >
                            No visitor logs match the selected filters.
                          </td>
                        </tr>
                      ) : (
                        filteredVisitors.map((v) => {
                          const showRawIp = canViewRestrictedIp && revealVisitorIps;
                          const ipDisplay = showRawIp
                            ? v.ipAddress || 'Unavailable'
                            : maskIpAddress(v.ipAddress);
                          return (
                            <tr key={v.id} className="hover:bg-[#FBF9F6]/70">
                              <td className="py-2.5 px-3 font-mono text-[#831835] font-medium whitespace-nowrap">
                                {v.visitorId || v.id}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-stone-600 tabular-nums whitespace-nowrap">
                                {new Date(v.visitedAt).toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-stone-600 tabular-nums whitespace-nowrap">
                                <span className="inline-flex items-center gap-1">
                                  {!showRawIp && <Lock className="w-3 h-3 text-stone-400" />}
                                  {ipDisplay}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-[#181412] whitespace-nowrap">
                                {v.location || 'Unknown Location'}
                              </td>
                              <td className="py-2.5 px-3 text-[#181412] whitespace-nowrap">
                                {v.deviceType}
                              </td>
                              <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                                {v.browser || 'Chrome'}
                              </td>
                              <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                                {v.os || 'Unknown'}
                              </td>
                              <td className="py-2.5 px-3 font-medium text-[#181412] whitespace-nowrap">
                                {v.visitedPage || 'Home'}
                              </td>
                              <td className="py-2.5 px-3 text-stone-600 whitespace-nowrap">
                                {v.referrer || 'Direct'}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-[#181412] tabular-nums whitespace-nowrap">
                                {formatVisitorDuration(v.sessionDurationSec)}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-center text-[#181412] tabular-nums whitespace-nowrap">
                                {v.pagesViewed ?? 1}
                              </td>
                              <td className="py-2.5 px-3 font-medium text-[#831835] whitespace-nowrap">
                                {v.exitPage || v.visitedPage || 'Home'}
                              </td>
                              {canDeleteItems && (
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingDelete({
                                        title: 'Remove Visitor Log',
                                        label: `${v.visitorId || v.id} (${v.location || 'Unknown'})`,
                                        toastTitle: 'Visitor Log Removed',
                                        action: () => onDeleteVisitor(v.id),
                                      })
                                    }
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${GLASS_BTN_ROSE}`}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Remove
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* TAILORING CLASSES (Clean columns: Title, Level, Schedule, Status, Actions) */}
          {!hasDedicatedPageOpen && activeSection === 'classes' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
                    Tailoring Classes &amp; Cohorts
                  </h1>
                  <p className="text-sm text-stone-600 mt-1">
                    Manage active practical workshops, skill levels, schedules, and summaries.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleNavClick('gallery')}
                    className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_LIGHT}`}
                  >
                    Switch to Gallery
                  </button>
                  <button
                    type="button"
                    disabled={!canEditItems}
                    onClick={() => setEditingClass(null)}
                    className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 ${GLASS_BTN_PRIMARY}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Class
                  </button>
                </div>
              </div>

              {/* Mobile Classes Cards */}
              <div className="md:hidden space-y-3">
                {classes.length === 0 ? (
                  <div className="bg-white border border-stone-200 rounded-2xl p-6 text-center text-sm text-stone-500 shadow-xs">
                    No tailoring classes added yet. Click &ldquo;Add Class&rdquo; to create your
                    first workshop.
                  </div>
                ) : (
                  classes.map((cls) => (
                    <article
                      key={cls.id}
                      className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-medium text-sm text-[#181412]">{cls.title}</h3>
                          <p className="text-xs text-stone-500 mt-0.5 line-clamp-2">
                            {cls.summary}
                          </p>
                        </div>
                        <span
                          className={
                            cls.status === 'Active'
                              ? 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : cls.status === 'Upcoming'
                              ? 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200'
                              : 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                          }
                        >
                          {cls.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-stone-600 pt-1">
                        <div>
                          <span className="text-[11px] text-stone-400 block">Level</span>
                          <span className="font-medium text-[#181412]">{cls.level}</span>
                        </div>
                        <div>
                          <span className="text-[11px] text-stone-400 block">Schedule</span>
                          <span className="font-medium text-[#181412]">{cls.schedule}</span>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-stone-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={!canEditItems}
                          onClick={() => setEditingClass(cls)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={!canDeleteItems}
                          aria-label={`Delete class ${cls.title}`}
                          onClick={() =>
                            setPendingDelete({
                              title: 'Remove Tailoring Class',
                              label: cls.title,
                              toastTitle: 'Tailoring Class Removed',
                              action: () => onDeleteClass(cls.id),
                            })
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_ROSE}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>

              {/* Desktop Classes Table */}
              <div className="hidden md:block bg-white border border-stone-200 rounded-2xl overflow-x-auto shadow-xs">
                <table className="w-full text-left border-collapse min-w-[660px]">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#FBF9F6] text-xs font-semibold text-stone-600">
                      <th className="py-3.5 px-4">Class Title</th>
                      <th className="py-3.5 px-4">Level</th>
                      <th className="py-3.5 px-4">Schedule</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {classes.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 px-4 text-center text-sm text-stone-500"
                        >
                          No tailoring classes added yet. Click &ldquo;Add Class&rdquo; to
                          create your first workshop.
                        </td>
                      </tr>
                    ) : (
                      classes.map((cls) => (
                        <tr key={cls.id} className="hover:bg-[#FBF9F6]/80">
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-[#181412]">{cls.title}</div>
                            <div className="text-xs text-stone-500 truncate max-w-[300px]">
                              {cls.summary}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-stone-700 whitespace-nowrap">
                            {cls.level}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#181412]">
                            {cls.schedule}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={
                                cls.status === 'Active'
                                  ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : cls.status === 'Upcoming'
                                  ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                              }
                            >
                              {cls.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!canEditItems}
                                onClick={() => setEditingClass(cls)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={!canDeleteItems}
                                aria-label={`Delete class ${cls.title}`}
                                onClick={() =>
                                  setPendingDelete({
                                    title: 'Remove Tailoring Class',
                                    label: cls.title,
                                    toastTitle: 'Tailoring Class Removed',
                                    action: () => onDeleteClass(cls.id),
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_ROSE}`}
                              >
                                <Trash2 className="w-3 h-3" />
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* PORTFOLIO GALLERY */}
          {!hasDedicatedPageOpen && activeSection === 'gallery' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
                    Portfolio Gallery
                  </h1>
                  <p className="text-sm text-stone-600 mt-1">
                    Add or edit blouses, saree-converted gowns, Aari embroidery, and Madurai
                    school uniforms displayed on the public gallery.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleNavClick('classes')}
                    className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_LIGHT}`}
                  >
                    Switch to Classes
                  </button>
                  <button
                    type="button"
                    disabled={!canEditItems}
                    onClick={() => setEditingGallery(null)}
                    className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 ${GLASS_BTN_PRIMARY}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Piece
                  </button>
                </div>
              </div>

              {/* Mobile Gallery Cards */}
              <div className="md:hidden space-y-3">
                {gallery.length === 0 ? (
                  <div className="bg-white border border-stone-200 rounded-2xl p-6 text-center text-sm text-stone-500 shadow-xs">
                    No portfolio pieces yet. Click &ldquo;Add Piece&rdquo; to publish your first
                    garment.
                  </div>
                ) : (
                  gallery.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3 shadow-xs"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-20 rounded-xl object-cover bg-[#EFEAE2] border border-stone-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-medium text-sm text-[#181412] leading-snug">
                              {item.title}
                            </h3>
                            <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FBF9F6] border border-stone-200 text-stone-700">
                              {item.featured ? 'Featured' : 'Standard'}
                            </span>
                          </div>
                          <p className="text-xs text-[#831835] font-medium mt-0.5">
                            {item.category}
                          </p>
                          <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 pt-1">
                        <span className="truncate">{item.fabric}</span>
                        <span className="font-mono text-stone-500 shrink-0">
                          {item.turnaround || '—'}
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-stone-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={!canEditItems}
                          onClick={() => setEditingGallery(item)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={!canDeleteItems}
                          aria-label={`Delete gallery piece ${item.title}`}
                          onClick={() =>
                            setPendingDelete({
                              title: 'Remove Portfolio Piece',
                              label: item.title,
                              toastTitle: 'Portfolio Piece Removed',
                              action: () => onDeleteGalleryItem(item.id),
                            })
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_ROSE}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>

              {/* Desktop Gallery Table */}
              <div className="hidden md:block bg-white border border-stone-200 rounded-2xl overflow-x-auto shadow-xs">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#FBF9F6] text-xs font-semibold text-stone-600">
                      <th className="py-3.5 px-4">Garment Piece</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Fabric</th>
                      <th className="py-3.5 px-4">Turnaround</th>
                      <th className="py-3.5 px-4">Visibility</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {gallery.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 px-4 text-center text-sm text-stone-500"
                        >
                          No portfolio pieces yet. Click &ldquo;Add Piece&rdquo; to publish
                          your first garment.
                        </td>
                      </tr>
                    ) : (
                      gallery.map((item) => (
                        <tr key={item.id} className="hover:bg-[#FBF9F6]/80">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-12 h-14 rounded-lg object-cover bg-[#EFEAE2] border border-stone-200 shrink-0"
                              />
                              <div>
                                <div className="font-medium text-[#181412]">
                                  {item.title}
                                </div>
                                <div className="text-xs text-stone-500 truncate max-w-[240px]">
                                  {item.description}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#181412] whitespace-nowrap">
                            {item.category}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-stone-600">
                            {item.fabric}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-stone-500 whitespace-nowrap">
                            {item.turnaround || '—'}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium whitespace-nowrap">
                            {item.featured ? 'Featured' : 'Standard'}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!canEditItems}
                                onClick={() => setEditingGallery(item)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={!canDeleteItems}
                                aria-label={`Delete gallery piece ${item.title}`}
                                onClick={() =>
                                  setPendingDelete({
                                    title: 'Remove Portfolio Piece',
                                    label: item.title,
                                    toastTitle: 'Portfolio Piece Removed',
                                    action: () => onDeleteGalleryItem(item.id),
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_ROSE}`}
                              >
                                <Trash2 className="w-3 h-3" />
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ROLES & ACCESS CONTROL */}
          {!hasDedicatedPageOpen && activeSection === 'roles' && (
            <AdminRolesModule
              roles={roles}
              allowedSections={allowedSections}
              currentUserRoleId={matchedUserRole?.id ?? null}
              currentUserEmail={userEmail}
              canEdit={canEditItems}
              canDelete={canDeleteItems}
              isOwnerAdmin={isOwnerAdmin}
              onSaveRole={onSaveRole}
              onRemoveRole={(role) =>
                setPendingDelete({
                  title: 'Remove Admin Role',
                  label: role.name,
                  toastTitle: 'Role Removed',
                  action: () => onDeleteRole(role.id),
                })
              }
            />
          )}

          {/* STUDIO SETTINGS */}
          {!hasDedicatedPageOpen && activeSection === 'settings' && (
            <>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
                  Studio Settings
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Configure public shop contact details, founder profile, opening hours, and smart
                  inquiry auto-save behavior.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                <form
                  onSubmit={handleSettingsSubmit}
                  className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                        Shop Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsDraft.studioName}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({ ...p, studioName: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                        Founder / Master Tailor Name
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={settingsDraft.ownerName ?? ''}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({ ...p, ownerName: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                        Studio Phone
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={settingsDraft.phone}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({ ...p, phone: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={settingsDraft.whatsappNumber}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            whatsappNumber: e.target.value,
                          }))
                        }
                        placeholder="918438418377"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                      Studio Email
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={120}
                      value={settingsDraft.email}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, email: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                      Shop Address
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={240}
                      value={settingsDraft.address}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, address: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                        Opening Hours
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={settingsDraft.hours}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({ ...p, hours: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                        Founder Credential / Role
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={settingsDraft.founderRoleEn ?? ''}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({ ...p, founderRoleEn: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Founder Photo"
                    value={settingsDraft.founderPhotoUrl ?? ''}
                    onChange={(url) =>
                      setSettingsDraft((p) => ({ ...p, founderPhotoUrl: url }))
                    }
                    aspectClass="aspect-[3/4]"
                    objectPosition="top"
                    previewAlt={settingsDraft.ownerName || 'Founder photo'}
                  />

                  <p className="text-[11px] text-stone-500">
                    Tamil translations for shop address, hours, and founder role update
                    automatically when saved.
                  </p>

                  <label className="flex items-start gap-3 p-4 rounded-xl bg-[#FBF9F6] border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.autoSaveEnabled}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          autoSaveEnabled: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-[#831835]"
                    />
                    <div>
                      <span className="block text-xs font-semibold text-[#181412]">
                        Enable Smart Partial Inquiry Auto-Save
                      </span>
                      <span className="block text-xs text-stone-600 mt-0.5">
                        Automatically captures in-progress visitor inquiries after 1.2s of
                        inactivity or field blur.
                      </span>
                    </div>
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      className={`px-6 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                    >
                      Save Settings
                    </button>
                    {settingsSavedMsg && (
                      <span className="text-xs font-medium text-emerald-700">
                        {settingsSavedMsg}
                      </span>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 flex flex-col justify-between shadow-xs">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#181412] mb-2">
                      Sample Data &amp; Sync
                    </h2>
                    <p className="text-xs text-stone-600 leading-relaxed mb-6">
                      {mode === 'firebase'
                        ? 'You are connected to live Firebase Firestore. Populate the database with initial sample tailoring classes, gallery pieces, reviews, and sample inquiries if starting fresh.'
                        : 'You are working inside a verified local browser admin session. Connect Owner Google Sign-In above or reset sample studio data anytime.'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedClick}
                      className={`w-full py-3 px-4 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer ${GLASS_BTN_LIGHT}`}
                    >
                      {seeding
                        ? 'Applying Sample Data...'
                        : mode === 'firebase'
                        ? 'Seed Sample Atelier Data to Firestore'
                        : 'Reset Sample Preview Data'}
                    </button>
                    <p className="text-[11px] text-stone-500 font-mono tabular-nums">
                      Default bundle: {INITIAL_INQUIRIES.length} inquiries ·{' '}
                      {INITIAL_SERVICES.length} services · {INITIAL_CLASSES.length} classes ·{' '}
                      {INITIAL_GALLERY.length} gallery items · {INITIAL_SITE_BLOCKS.length} site
                      blocks · {INITIAL_REVIEWS.length} reviews · {INITIAL_ROLES.length} roles ·{' '}
                      {INITIAL_VISITORS.length} visitors
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
