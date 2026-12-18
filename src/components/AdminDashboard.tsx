import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Clock,
  Footprints,
  Globe,
  Home,
  Image as ImageIcon,
  Inbox,
  MapPin,
  MessageCircle,
  MonitorSmartphone,
  Scissors,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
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
  InquiryRecord,
  PortfolioItem,
  SiteBlockItem,
  SiteBlockSection,
  StudioSettings,
  TailoringClass,
  TailoringServiceItem,
  VisitorSession,
} from '../types';

interface AdminDashboardProps {
  studioName: string;
  settings: StudioSettings;
  inquiries: InquiryRecord[];
  classes: TailoringClass[];
  gallery: PortfolioItem[];
  services: TailoringServiceItem[];
  siteItems: SiteBlockItem[];
  reviews: CustomerReviewItem[];
  roles: AdminRole[];
  visitors: VisitorSession[];
  chatbotConfig: ChatbotConfig;
  chatLogs: ChatLogRecord[];
  allowedSections: AdminSection[];
  canEdit: boolean;
  onNavigateSection: (section: AdminSection) => void;
  onOpenInquiry: (inquiry: InquiryRecord) => void;
  onAddClass: () => void;
  onAddGallery: () => void;
  onAddService: () => void;
  onAddSiteBlock: (section: SiteBlockSection) => void;
  onAddReview: () => void;
}

function formatDurationCompact(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  studioName,
  settings,
  inquiries,
  classes,
  gallery,
  services,
  siteItems,
  reviews,
  roles,
  visitors,
  chatbotConfig,
  chatLogs,
  allowedSections,
  canEdit,
  onNavigateSection,
  onOpenInquiry,
  onAddClass,
  onAddGallery,
  onAddService,
  onAddSiteBlock,
  onAddReview,
}) => {
  const metrics = useMemo(() => {
    const submitted = inquiries.filter((i) => i.formStatus === 'Submitted').length;
    const partial = inquiries.filter((i) => i.formStatus === 'Partial').length;
    const converted = inquiries.filter((i) => i.followUpStatus === 'Converted').length;
    const conversionRate =
      visitors.length > 0 ? Math.min(100, Math.round((submitted / visitors.length) * 100)) : 0;

    const avgDuration =
      visitors.length > 0
        ? Math.round(
            visitors.reduce((acc, v) => acc + (v.sessionDurationSec || 0), 0) / visitors.length
          )
        : 0;
    const avgPages =
      visitors.length > 0
        ? (
            visitors.reduce((acc, v) => acc + (v.pagesViewed || 1), 0) / visitors.length
          ).toFixed(1)
        : '0.0';

    const activeClasses = classes.filter((c) => c.status === 'Active').length;
    const activeServices = services.filter((s) => s.isActive).length;
    const publishedCatalog = activeClasses + activeServices + gallery.length;

    return {
      submitted,
      partial,
      converted,
      conversionRate,
      avgDuration,
      avgPages,
      activeClasses,
      activeServices,
      publishedCatalog,
    };
  }, [inquiries, visitors, classes, services, gallery]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of inquiries) {
      map.set(item.inquiryType, (map.get(item.inquiryType) ?? 0) + 1);
    }
    const total = Math.max(1, inquiries.length);
    return Array.from(map.entries())
      .map(([type, count]) => ({
        type,
        count,
        pct: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [inquiries]);

  const trafficInsights = useMemo(() => {
    const devices = { Desktop: 0, Mobile: 0, Tablet: 0 };
    const referrerMap = new Map<string, number>();
    const pageMap = new Map<string, number>();

    for (const v of visitors) {
      devices[v.deviceType] = (devices[v.deviceType] ?? 0) + 1;
      const ref = (v.referrer || 'Direct').trim() || 'Direct';
      referrerMap.set(ref, (referrerMap.get(ref) ?? 0) + 1);
      const pg = (v.visitedPage || 'Home').trim() || 'Home';
      pageMap.set(pg, (pageMap.get(pg) ?? 0) + 1);
    }

    const totalVisitors = Math.max(1, visitors.length);
    const mobileShare = Math.round((devices.Mobile / totalVisitors) * 100);
    const desktopShare = Math.round((devices.Desktop / totalVisitors) * 100);
    const tabletShare = Math.max(0, 100 - mobileShare - desktopShare);

    const topReferrers = Array.from(referrerMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    const topPages = Array.from(pageMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return {
      devices,
      mobileShare,
      desktopShare,
      tabletShare,
      topReferrers,
      topPages,
    };
  }, [visitors]);

  const priorityQueue = useMemo(() => {
    const rank: Record<string, number> = { New: 0, Contacted: 1, Converted: 2, Closed: 3 };
    return [...inquiries]
      .filter((i) => i.followUpStatus === 'New' || i.followUpStatus === 'Contacted')
      .sort((a, b) => {
        const diff = (rank[a.followUpStatus] ?? 9) - (rank[b.followUpStatus] ?? 9);
        if (diff !== 0) return diff;
        return b.updatedAt.localeCompare(a.updatedAt);
      })
      .slice(0, 5);
  }, [inquiries]);

  const homeHighlightsCount = siteItems.filter((b) => b.section === 'home_highlight').length;
  const aboutPillarsCount = siteItems.filter((b) => b.section === 'about_pillar').length;
  const intlItemsCount = siteItems.filter(
    (b) => b.section === 'intl_step' || b.section === 'intl_specialty'
  ).length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Studio Command Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#831835] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{studioName} · Operations Command</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
            Shop Performance &amp; Content Hub
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Live inquiry funnel, visitor session insights, urgent follow-up queue, and direct controls
            for every public section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {allowedSections.includes('inquiries') && (
            <button
              type="button"
              onClick={() => onNavigateSection('inquiries')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_LIGHT}`}
            >
              <Inbox className="w-3.5 h-3.5" />
              All Enquiries ({inquiries.length})
            </button>
          )}
          {allowedSections.includes('classes') && canEdit && (
            <button
              type="button"
              onClick={onAddClass}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
            >
              + Add Class
            </button>
          )}
        </div>
      </div>

      {/* Top 4 Single-Elevation KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
              Website Visitors
            </span>
            <MonitorSmartphone className="w-4 h-4 text-stone-400" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#181412] tabular-nums">
            {visitors.length}
          </p>
          <p className="font-mono text-xs text-stone-500 tabular-nums mt-2">
            Avg {formatDurationCompact(metrics.avgDuration)} · {metrics.avgPages} pages/visit
          </p>
          {allowedSections.includes('visitors') && (
            <button
              type="button"
              onClick={() => onNavigateSection('visitors')}
              className="mt-2.5 text-xs font-semibold text-[#831835] hover:underline cursor-pointer"
            >
              Open Visitor Logs →
            </button>
          )}
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
              Submitted Inquiries
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-700 tabular-nums">
            {metrics.submitted}
          </p>
          <p className="font-mono text-xs text-stone-500 tabular-nums mt-2">
            {metrics.conversionRate}% lead capture · {metrics.converted} converted
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
              Partial Draft Leads
            </span>
            <Clock className="w-4 h-4 text-amber-700" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-amber-700 tabular-nums">
            {metrics.partial}
          </p>
          <p className="text-xs text-stone-500 mt-2">
            Auto-saved mid-form for WhatsApp recovery
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
              Published Studio Items
            </span>
            <Scissors className="w-4 h-4 text-[#831835]" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#831835] tabular-nums">
            {metrics.publishedCatalog}
          </p>
          <p className="font-mono text-xs text-stone-500 tabular-nums mt-2">
            {metrics.activeServices} services · {metrics.activeClasses} classes · {gallery.length}{' '}
            gallery
          </p>
        </div>
      </div>

      {/* Middle 2-Column Analytics: Inquiry Category Mix & Traffic Snapshot */}
      {(allowedSections.includes('inquiries') || allowedSections.includes('visitors')) && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {allowedSections.includes('inquiries') && (
        <section className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#181412]">
                Enquiry Demand by Category
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Distribution across bridal, everyday suits, alterations &amp; tailoring classes
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#831835] tabular-nums whitespace-nowrap">
              {inquiries.length} total
            </span>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-stone-500 py-8 text-center">
              No enquiries recorded yet. Visitor service &amp; class enquiries will chart here
              automatically.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((row) => (
                <div key={row.type} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-[#181412] truncate">{row.type}</span>
                    <span className="font-mono text-stone-600 tabular-nums whitespace-nowrap shrink-0">
                      {row.count} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#831835]"
                      style={{ width: `${Math.max(4, row.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        )}

        {allowedSections.includes('visitors') && (
        <section className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#181412]">
                Visitor Traffic &amp; Referrers
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Device mix, top acquisition sources, and most-viewed storefront sections
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('visitors')}
              className="text-xs font-semibold text-[#831835] hover:underline cursor-pointer whitespace-nowrap"
            >
              Full Visitor Log →
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-600 font-mono tabular-nums">
              <span>Mobile {trafficInsights.mobileShare}%</span>
              <span>Desktop {trafficInsights.desktopShare}%</span>
              <span>Tablet {trafficInsights.tabletShare}%</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden flex bg-stone-100">
              <div
                className="bg-[#831835]"
                style={{ width: `${trafficInsights.mobileShare}%` }}
                title={`Mobile ${trafficInsights.devices.Mobile}`}
              />
              <div
                className="bg-amber-600"
                style={{ width: `${trafficInsights.desktopShare}%` }}
                title={`Desktop ${trafficInsights.devices.Desktop}`}
              />
              <div
                className="bg-stone-400"
                style={{ width: `${trafficInsights.tabletShare}%` }}
                title={`Tablet ${trafficInsights.devices.Tablet}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-3.5 rounded-xl bg-[#FBF9F6] border border-stone-200 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Top Referrers
              </p>
              {trafficInsights.topReferrers.length === 0 ? (
                <p className="text-xs text-stone-500">No referrer data yet</p>
              ) : (
                trafficInsights.topReferrers.map(([ref, count]) => (
                  <div
                    key={ref}
                    className="flex items-center justify-between gap-2 text-xs text-[#181412]"
                  >
                    <span className="truncate">{ref}</span>
                    <span className="font-mono font-semibold tabular-nums">{count}</span>
                  </div>
                ))
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-[#FBF9F6] border border-stone-200 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Top Visited Sections
              </p>
              {trafficInsights.topPages.length === 0 ? (
                <p className="text-xs text-stone-500">No page view data yet</p>
              ) : (
                trafficInsights.topPages.map(([pg, count]) => (
                  <div
                    key={pg}
                    className="flex items-center justify-between gap-2 text-xs text-[#181412]"
                  >
                    <span className="truncate">{pg}</span>
                    <span className="font-mono font-semibold tabular-nums">{count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
        )}
      </div>
      )}

      {/* Urgent Follow-Up Queue */}
      {allowedSections.includes('inquiries') && (
      <section className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 sm:gap-4 bg-[#FBF9F6]">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">
              Priority Follow-Up Queue
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              Newest customer leads &amp; auto-saved partial drafts awaiting studio reply.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('inquiries')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_ROSE}`}
          >
            Open Full Enquiries Table
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Queue Cards */}
        <div className="md:hidden divide-y divide-stone-200">
          {priorityQueue.length === 0 ? (
            <div className="py-8 px-4 text-center text-sm text-stone-500">
              All pending inquiries have been handled. Great job!
            </div>
          ) : (
            priorityQueue.map((row) => (
              <article key={row.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-medium text-sm text-[#181412] truncate">
                      {row.name || 'Unnamed Lead'}
                    </h3>
                    <p className="font-mono text-[11px] text-stone-500 tabular-nums">
                      {new Date(row.updatedAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="shrink-0 inline-flex items-center gap-1.5">
                    <span
                      className={
                        row.formStatus === 'Submitted'
                          ? 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200'
                      }
                    >
                      {row.formStatus}
                    </span>
                    <span className="text-[11px] text-stone-600">· {row.followUpStatus}</span>
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <div className="font-mono text-[#181412] tabular-nums">
                    {row.phone || 'No phone yet'}
                  </div>
                  <div className="font-medium text-[#181412]">{row.inquiryType}</div>
                  {row.selectedClassOrService && (
                    <div className="text-stone-500 break-words">
                      {row.selectedClassOrService}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                  {row.phone && row.phone.replace(/\D/g, '').length >= 7 && (
                    <a
                      href={buildWhatsAppUrl(
                        row.phone,
                        `Hello ${row.name || ''}, this is ${settings.studioName} regarding your ${row.inquiryType} inquiry.`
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
                    onClick={() => onOpenInquiry(row)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                  >
                    Open Details
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Desktop Queue Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Service / Class</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-sm">
              {priorityQueue.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-sm text-stone-500">
                    All pending inquiries have been handled. Great job!
                  </td>
                </tr>
              ) : (
                priorityQueue.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FBF9F6]/80">
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#181412]">
                        {row.name || 'Unnamed Lead'}
                      </div>
                      <div className="font-mono text-[11px] text-stone-500 tabular-nums">
                        {new Date(row.updatedAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                      {row.phone || '—'}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-700">
                      <div className="font-medium text-[#181412]">{row.inquiryType}</div>
                      {row.selectedClassOrService && (
                        <div className="text-stone-500 truncate max-w-[240px]">
                          {row.selectedClassOrService}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <span
                          className={
                            row.formStatus === 'Submitted'
                              ? 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200'
                          }
                        >
                          {row.formStatus}
                        </span>
                        <span className="text-xs text-stone-600">· {row.followUpStatus}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {row.phone && row.phone.replace(/\D/g, '').length >= 7 && (
                          <a
                            href={buildWhatsAppUrl(
                              row.phone,
                              `Hello ${row.name || ''}, this is ${settings.studioName} regarding your ${row.inquiryType} inquiry.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${GLASS_BTN_EMERALD}`}
                          >
                            <MessageCircle className="w-3 h-3" />
                            WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenInquiry(row)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                        >
                          Open Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      )}

      {/* Complete Studio Content & Engagement Modules Hub */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#181412]">
            Website Modules Hub
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
            Direct dedicated management for every section, map &amp; reviews, footer, AI chatbot,
            and staff roles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allowedSections.includes('home') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Home &amp; Hero
                  </h3>
                  <Home className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Hero headline, banner photo, CTA buttons &amp; {homeHighlightsCount} trust cards.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('home')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Edit Home
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onAddSiteBlock('home_highlight')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Highlight
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('about') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    About &amp; Founder
                  </h3>
                  <User className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Founder portrait, DDDM bio &amp; {aboutPillarsCount} craft pillar cards.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('about')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Edit About
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onAddSiteBlock('about_pillar')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Pillar
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('services') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Services &amp; Cuts ({services.length})
                  </h3>
                  <Scissors className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Core custom tailoring cards, delivery windows &amp; specialty blouse cuts.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('services')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Manage Services
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={onAddService}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Service
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('classes') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Tailoring Classes ({classes.length})
                  </h3>
                  <BookOpen className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Practical in-shop courses, levels, batch timings &amp; curriculum summaries.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('classes')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  View Classes
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={onAddClass}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Class
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('gallery') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Portfolio Gallery ({gallery.length})
                  </h3>
                  <ImageIcon className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Upload bridal blouses, saree-converted gowns, Aari pieces &amp; school uniforms.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('gallery')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  View Gallery
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={onAddGallery}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Piece
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('international') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    International Orders ({intlItemsCount})
                  </h3>
                  <Globe className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Worldwide video measurement flow, NRI specialties &amp; shipping copy.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('international')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Edit Global
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onAddSiteBlock('intl_specialty')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Specialty
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('footer') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Website Footer
                  </h3>
                  <Footprints className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Footer bio, specialty strip, copyright text &amp; Admin link visibility toggle.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('footer')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                >
                  Manage Footer
                </button>
              </div>
            </div>
          )}

          {allowedSections.includes('reviews_map') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Reviews &amp; Map ({reviews.length})
                  </h3>
                  <MapPin className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Google Maps coordinates, share link &amp; curated customer reviews.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('reviews_map')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Manage Map
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={onAddReview}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                  >
                    Add Review
                  </button>
                )}
              </div>
            </div>
          )}

          {allowedSections.includes('chatbot') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    AI Chatbot ({chatLogs.length})
                  </h3>
                  <Bot className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Status:{' '}
                  <span className="font-semibold text-[#181412]">
                    {chatbotConfig.enabled ? 'Enabled' : 'Disabled'}
                  </span>{' '}
                  · {chatLogs.length} visitor conversations ·{' '}
                  {chatbotConfig.starterQuestionsEn.length} quick prompts.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('chatbot')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                >
                  View Chat Logs &amp; Config
                </button>
              </div>
            </div>
          )}

          {allowedSections.includes('inquiries') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Enquiries ({inquiries.length})
                  </h3>
                  <Inbox className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Review submitted forms, partial drafts &amp; follow up via WhatsApp.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('inquiries')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                >
                  Open Enquiries
                </button>
              </div>
            </div>
          )}

          {allowedSections.includes('visitors') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Visitor Logs ({visitors.length})
                  </h3>
                  <MonitorSmartphone className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Track visitor ID, location, device, browser, OS, referrers &amp; exit pages.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('visitors')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                >
                  Open Visitor Logs
                </button>
              </div>
            </div>
          )}

          {allowedSections.includes('roles') && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-xl font-semibold text-[#181412]">
                    Roles &amp; Access
                  </h3>
                  <ShieldCheck className="w-4 h-4 text-[#831835]" />
                </div>
                <p className="text-xs text-stone-600 mb-4">
                  Add staff emails, configure accessible modules &amp; manage role permissions.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateSection('roles')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                >
                  Manage Roles
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
