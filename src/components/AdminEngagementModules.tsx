import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bot,
  Clock,
  ExternalLink,
  Link as LinkIcon,
  MapPin,
  MessageSquareText,
  MonitorSmartphone,
  Pencil,
  Phone,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import {
  DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
  DEFAULT_FOOTER_QUICK_LINKS,
} from '../data/sampleData';
import {
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
  GLASS_BTN_ROSE,
} from '../lib/buttonStyles';
import { generateId } from '../services/atelierStore';
import type {
  ChatbotConfig,
  ChatbotKnowledgeItem,
  ChatLogRecord,
  CustomerReviewItem,
  FooterConfig,
  FooterQuickLink,
  MapReviewsConfig,
  StudioSettings,
} from '../types';
import { useToast } from './ToastProvider';

// ---------- 1. WEBSITE FOOTER MODULE ----------
interface FooterAdminModuleProps {
  footerConfig: FooterConfig;
  settings: StudioSettings;
  canEdit: boolean;
  onSaveFooterConfig: (config: Omit<FooterConfig, 'updatedAt'>) => Promise<void>;
  onSaveSettings: (settings: Omit<StudioSettings, 'updatedAt'>) => Promise<void>;
}

function buildContactDraft(s: StudioSettings): Omit<StudioSettings, 'updatedAt'> {
  const { updatedAt: _u, ...rest } = s;
  return rest;
}

function normalizeQuickLinks(links?: FooterQuickLink[]): FooterQuickLink[] {
  if (Array.isArray(links) && links.length > 0) {
    return links.map((l) => ({ ...l }));
  }
  return DEFAULT_FOOTER_QUICK_LINKS.map((l) => ({ ...l }));
}

export const FooterAdminModule: React.FC<FooterAdminModuleProps> = ({
  footerConfig,
  settings,
  canEdit,
  onSaveFooterConfig,
  onSaveSettings,
}) => {
  const [draft, setDraft] = useState<Omit<FooterConfig, 'updatedAt'>>(() => {
    const { updatedAt: _u, ...rest } = footerConfig;
    return {
      ...rest,
      quickLinks: normalizeQuickLinks(rest.quickLinks),
    };
  });
  const [contactDraft, setContactDraft] = useState<Omit<StudioSettings, 'updatedAt'>>(() =>
    buildContactDraft(settings)
  );
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkTarget, setNewLinkTarget] = useState('#services');
  const [confirmRemoveLinkId, setConfirmRemoveLinkId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const { updatedAt: _u, ...rest } = footerConfig;
    setDraft({
      ...rest,
      quickLinks: normalizeQuickLinks(rest.quickLinks),
    });
  }, [footerConfig]);

  useEffect(() => {
    setContactDraft(buildContactDraft(settings));
  }, [settings]);

  const quickLinks = draft.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS;

  const handleUpdateQuickLink = (
    id: string,
    patch: Partial<Pick<FooterQuickLink, 'labelEn' | 'target' | 'isActive'>>
  ) => {
    setDraft((prev) => ({
      ...prev,
      quickLinks: (prev.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS).map((link) =>
        link.id === id
          ? {
              ...link,
              ...patch,
              ...(patch.labelEn !== undefined ? { labelTa: '' } : {}),
            }
          : link
      ),
    }));
  };

  const handleRequestRemoveQuickLink = (id: string) => {
    if (quickLinks.length <= 1) {
      showToast({
        title: 'Minimum Link Required',
        description: 'Keep at least one Quick Link in the website footer.',
      });
      return;
    }
    setConfirmRemoveLinkId(id);
  };

  const handleConfirmRemoveQuickLink = (id: string) => {
    if (quickLinks.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      quickLinks: (prev.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS).filter(
        (link) => link.id !== id
      ),
    }));
    setConfirmRemoveLinkId(null);
  };

  const handleAddQuickLink = () => {
    const labelClean = newLinkLabel.trim();
    const targetClean = newLinkTarget.trim() || '#top';
    if (!labelClean) return;
    if (quickLinks.length >= 20) {
      showToast({
        title: 'Quick Links Limit Reached',
        description: 'Up to 20 Quick Links can be configured in the footer.',
      });
      return;
    }
    const created: FooterQuickLink = {
      id: generateId('ql'),
      labelEn: labelClean,
      labelTa: '',
      target: targetClean.startsWith('#') || /^(https?:\/\/|tel:|mailto:)/i.test(targetClean)
        ? targetClean
        : `#${targetClean}`,
      isActive: true,
    };
    setDraft((prev) => ({
      ...prev,
      quickLinks: [...(prev.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS), created],
    }));
    setNewLinkLabel('');
    setNewLinkTarget('#services');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const cleanedLinks = (draft.quickLinks ?? DEFAULT_FOOTER_QUICK_LINKS)
        .map((ql) => ({
          ...ql,
          labelEn: ql.labelEn.trim(),
          target: ql.target.trim() || '#top',
        }))
        .filter((ql) => ql.labelEn.length > 0);

      await Promise.all([
        onSaveFooterConfig({
          ...draft,
          quickLinks: cleanedLinks,
        }),
        onSaveSettings(contactDraft),
      ]);
      showToast({
        title: 'Website Footer Updated',
        description:
          'Footer phone, address, Quick Links, and automatic Tamil translation are now live.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
          Website Footer Manager
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Edit footer phone number, WhatsApp, opening hours, shop address, Quick Links, and
          footer studio copy. Tamil translations update automatically on save.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-5xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-7 shadow-xs"
      >
        {/* Studio Contact, Hours & Address Displayed in Footer */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-stone-100">
            <Phone className="w-4 h-4 text-[#831835]" />
            <h2 className="font-display text-xl font-semibold text-[#181412]">
              Footer Phone, Timings &amp; Address
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Phone Number *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={contactDraft.phone}
                onChange={(e) =>
                  setContactDraft((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91 98421 00000"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                WhatsApp Number *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={contactDraft.whatsappNumber}
                onChange={(e) =>
                  setContactDraft((p) => ({ ...p, whatsappNumber: e.target.value }))
                }
                placeholder="+91 98421 00000"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Studio Email *
              </label>
              <input
                type="email"
                required
                maxLength={140}
                value={contactDraft.email}
                onChange={(e) =>
                  setContactDraft((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Shop Opening Hours *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={contactDraft.hours}
                onChange={(e) =>
                  setContactDraft((p) => ({ ...p, hours: e.target.value }))
                }
                placeholder="Mon – Sat · 10:00 AM – 8:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Shop Address *
              </label>
              <input
                type="text"
                required
                maxLength={240}
                value={contactDraft.address}
                onChange={(e) =>
                  setContactDraft((p) => ({ ...p, address: e.target.value }))
                }
                placeholder="2nd Street, Near Anna Bus Stand, Madurai"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>
        </div>

        {/* Footer Text & Headings */}
        <div className="space-y-4 pt-2 border-t border-stone-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Brand Credential Tagline *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={draft.badgeTaglineEn}
                onChange={(e) => setDraft((p) => ({ ...p, badgeTaglineEn: e.target.value }))}
                placeholder="30 Years Craft · DDDM Certified"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Copyright Location / Suffix *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={draft.copyrightSuffixEn}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, copyrightSuffixEn: e.target.value }))
                }
                placeholder="All custom measurements crafted in Madurai."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Footer Studio Bio / Note *
            </label>
            <textarea
              rows={3}
              required
              maxLength={600}
              value={draft.studioNoteEn}
              onChange={(e) => setDraft((p) => ({ ...p, studioNoteEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Timings Card Heading *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={draft.timingsHeadingEn}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, timingsHeadingEn: e.target.value }))
                }
                placeholder="Studio Timings & Address"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Quick Links Column Heading *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={draft.exploreHeadingEn}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, exploreHeadingEn: e.target.value }))
                }
                placeholder="Quick Links"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Bottom Specialty Strip *
            </label>
            <input
              type="text"
              required
              maxLength={240}
              value={draft.specialtyStripEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, specialtyStripEn: e.target.value }))
              }
              placeholder="Custom Blouses · Bridal Aari Work · School Uniforms · Worldwide NRI Orders"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        {/* Quick Links CRUD Manager */}
        <div className="space-y-4 pt-3 border-t border-stone-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-[#831835]" />
              <h2 className="font-display text-xl font-semibold text-[#181412]">
                Quick Links ({quickLinks.length})
              </h2>
            </div>
            <p className="text-xs text-stone-500">
              Use section IDs like <span className="font-mono">#services</span>,{' '}
              <span className="font-mono">#gallery</span>, or full{' '}
              <span className="font-mono">https://</span> URLs.
            </p>
          </div>

          <datalist id="footer-quicklink-targets">
            <option value="#top" />
            <option value="#about" />
            <option value="#services" />
            <option value="#international-orders" />
            <option value="#classes" />
            <option value="#gallery" />
            <option value="#location-reviews" />
            <option value="#booking-form-card" />
          </datalist>

          <div className="space-y-2.5">
            {quickLinks.map((link, idx) => (
              <div
                key={link.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl bg-[#FBF9F6] border border-stone-200"
              >
                <div className="sm:col-span-5">
                  <label className="sr-only">Quick Link {idx + 1} Label</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={link.labelEn}
                    onChange={(e) =>
                      handleUpdateQuickLink(link.id, { labelEn: e.target.value })
                    }
                    placeholder="Link label (e.g. Services)"
                    className="w-full px-3 py-2 rounded-lg text-xs sm:text-sm bg-white border border-stone-200 focus:outline-none focus:border-[#831835]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="sr-only">Quick Link {idx + 1} Target</label>
                  <input
                    type="text"
                    required
                    maxLength={240}
                    list="footer-quicklink-targets"
                    value={link.target}
                    onChange={(e) =>
                      handleUpdateQuickLink(link.id, { target: e.target.value })
                    }
                    placeholder="#services or https://..."
                    className="w-full px-3 py-2 rounded-lg text-xs font-mono bg-white border border-stone-200 focus:outline-none focus:border-[#831835]"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={link.isActive !== false}
                      onChange={(e) =>
                        handleUpdateQuickLink(link.id, { isActive: e.target.checked })
                      }
                      className="accent-[#831835]"
                    />
                    Show
                  </label>
                  {confirmRemoveLinkId === link.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => handleConfirmRemoveQuickLink(link.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveLinkId(null)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canEdit}
                      aria-label={`Remove quick link ${link.labelEn}`}
                      onClick={() => handleRequestRemoveQuickLink(link.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_ROSE}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center pt-1">
            <div className="sm:col-span-5">
              <input
                type="text"
                maxLength={80}
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddQuickLink();
                  }
                }}
                placeholder="New link label (e.g. Bridal Blouses)"
                className="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-white border border-stone-300 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div className="sm:col-span-4">
              <input
                type="text"
                maxLength={240}
                list="footer-quicklink-targets"
                value={newLinkTarget}
                onChange={(e) => setNewLinkTarget(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddQuickLink();
                  }
                }}
                placeholder="#services or https://..."
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-white border border-stone-300 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="button"
                disabled={!canEdit || !newLinkLabel.trim()}
                onClick={handleAddQuickLink}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 ${GLASS_BTN_LIGHT}`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Quick Link
              </button>
            </div>
          </div>
        </div>

        <label className="flex items-start gap-3 p-4 rounded-xl bg-[#FBF9F6] border border-stone-200 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.showAdminLink}
            onChange={(e) =>
              setDraft((p) => ({ ...p, showAdminLink: e.target.checked }))
            }
            className="mt-0.5 accent-[#831835]"
          />
          <div>
            <span className="block text-xs font-semibold text-[#181412]">
              Show Admin Login Link in Website Footer
            </span>
            <span className="block text-xs text-stone-600 mt-0.5">
              Uncheck to hide the Admin Panel link from the public footer while keeping direct /admin
              URL access enabled.
            </span>
          </div>
        </label>

        <div className="flex justify-end pt-2 border-t border-stone-200">
          <button
            type="submit"
            disabled={saving || !canEdit}
            className={`inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Footer & Contact'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- 2. REVIEWS & GOOGLE MAP MODULE ----------
interface ReviewsMapAdminModuleProps {
  mapReviewsConfig: MapReviewsConfig;
  reviews: CustomerReviewItem[];
  canEdit: boolean;
  canDelete: boolean;
  onSaveMapReviewsConfig: (config: Omit<MapReviewsConfig, 'updatedAt'>) => Promise<void>;
  onAddReview: () => void;
  onEditReview: (review: CustomerReviewItem) => void;
  onRemoveReview: (review: CustomerReviewItem) => void;
}

export const ReviewsMapAdminModule: React.FC<ReviewsMapAdminModuleProps> = ({
  mapReviewsConfig,
  reviews,
  canEdit,
  canDelete,
  onSaveMapReviewsConfig,
  onAddReview,
  onEditReview,
  onRemoveReview,
}) => {
  const [draft, setDraft] = useState<Omit<MapReviewsConfig, 'updatedAt'>>(() => {
    const { updatedAt: _u, ...rest } = mapReviewsConfig;
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const { updatedAt: _u, ...rest } = mapReviewsConfig;
    setDraft(rest);
  }, [mapReviewsConfig]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      await onSaveMapReviewsConfig(draft);
      showToast({
        title: 'Reviews & Map Settings Saved',
        description: 'Map location pin, Google link, and section headings updated.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
          Reviews &amp; Google Map
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Configure the Madurai shop map pin coordinates, Google Maps share link, and curated
          customer testimonials shown on the website.
        </p>
      </div>

      {/* Map & Section Config Form */}
      <form
        onSubmit={handleSaveConfig}
        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#831835]" />
            <h2 className="font-display text-xl font-semibold text-[#181412]">
              Google Map &amp; Section Copy
            </h2>
          </div>
          {draft.googleMapsUrl && (
            <a
              href={draft.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#831835] hover:underline"
            >
              Open Map Link
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Section Kicker *
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={draft.kickerEn}
              onChange={(e) => setDraft((p) => ({ ...p, kickerEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Main Section Heading *
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={draft.headingEn}
              onChange={(e) => setDraft((p) => ({ ...p, headingEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1.5">
            Section Subtitle *
          </label>
          <textarea
            rows={2}
            required
            maxLength={500}
            value={draft.subtitleEn}
            onChange={(e) => setDraft((p) => ({ ...p, subtitleEn: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Reviews Panel Heading *
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={draft.reviewsHeadingEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, reviewsHeadingEn: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Directions Button Label *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={draft.directionsBtnEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, directionsBtnEn: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Google Review Button Label *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={draft.reviewBtnEn}
              onChange={(e) => setDraft((p) => ({ ...p, reviewBtnEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Google Maps Share Link *
            </label>
            <input
              type="url"
              required
              maxLength={500}
              value={draft.googleMapsUrl}
              onChange={(e) =>
                setDraft((p) => ({ ...p, googleMapsUrl: e.target.value }))
              }
              placeholder="https://share.google/..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Shop Latitude
            </label>
            <input
              type="number"
              step="0.000001"
              min={-90}
              max={90}
              value={draft.latitude}
              onChange={(e) =>
                setDraft((p) => ({ ...p, latitude: Number(e.target.value) || 0 }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Shop Longitude
            </label>
            <input
              type="number"
              step="0.000001"
              min={-180}
              max={180}
              value={draft.longitude}
              onChange={(e) =>
                setDraft((p) => ({ ...p, longitude: Number(e.target.value) || 0 }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <label className="flex items-start gap-3 p-4 rounded-xl bg-[#FBF9F6] border border-stone-200 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.showLiveGoogleReviews}
            onChange={(e) =>
              setDraft((p) => ({ ...p, showLiveGoogleReviews: e.target.checked }))
            }
            className="mt-0.5 accent-[#831835]"
          />
          <div>
            <span className="block text-xs font-semibold text-[#181412]">
              Fetch Live Google Places Reviews When Available
            </span>
            <span className="block text-xs text-stone-600 mt-0.5">
              Combines Google Maps Places reviews with your curated studio reviews below.
            </span>
          </div>
        </label>

        <div className="flex justify-end pt-2 border-t border-stone-200">
          <button
            type="submit"
            disabled={saving || !canEdit}
            className={`inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Map & Reviews Settings'}
          </button>
        </div>
      </form>

      {/* Curated Customer Reviews CRUD Table */}
      <section className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 sm:p-6 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-[#FBF9F6]">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">
              Customer Reviews ({reviews.length})
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              Add verified client feedback for bridal blouses, gowns, international shipping, and
              tailoring classes.
            </p>
          </div>
          <button
            type="button"
            disabled={!canEdit}
            onClick={onAddReview}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 self-start sm:self-auto ${GLASS_BTN_PRIMARY}`}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Review
          </button>
        </div>

        {/* Mobile Reviews Cards */}
        <div className="md:hidden divide-y divide-stone-200">
          {reviews.length === 0 ? (
            <div className="py-8 px-4 text-center text-sm text-stone-500">
              No curated reviews added yet. Click &ldquo;Add Review&rdquo; to publish one.
            </div>
          ) : (
            reviews.map((rev) => (
              <article key={rev.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-medium text-sm text-[#181412]">{rev.customerName}</h3>
                    {rev.customerLocation && (
                      <p className="text-xs text-stone-500">{rev.customerLocation}</p>
                    )}
                  </div>
                  <span
                    className={
                      rev.isActive
                        ? 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                    }
                  >
                    {rev.isActive ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-stone-700 font-medium">
                    {rev.serviceTag || 'Custom Stitching'}
                  </span>
                  <div className="inline-flex items-center gap-0.5 text-amber-500 font-mono text-xs tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span className="text-[#181412] font-semibold ml-1">{rev.rating}/5</span>
                  </div>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {rev.reviewText}
                </p>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => onEditReview(rev)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!canDelete}
                    onClick={() => onRemoveReview(rev)}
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

        {/* Desktop Reviews Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Service Tag</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Review</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-sm">
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-sm text-stone-500">
                    No curated reviews added yet. Click &ldquo;Add Review&rdquo; to publish one.
                  </td>
                </tr>
              ) : (
                reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-[#FBF9F6]/80 align-top">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#181412]">{rev.customerName}</div>
                      {rev.customerLocation && (
                        <div className="text-xs text-stone-500">{rev.customerLocation}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-700 whitespace-nowrap">
                      {rev.serviceTag || 'Custom Stitching'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5 text-amber-500 font-mono text-xs tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span className="text-[#181412] font-semibold ml-1">{rev.rating}/5</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-600 max-w-[320px]">
                      <p className="line-clamp-2">{rev.reviewText}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={
                          rev.isActive
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                        }
                      >
                        {rev.isActive ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => onEditReview(rev)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={!canDelete}
                          onClick={() => onRemoveReview(rev)}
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
      </section>
    </div>
  );
};

// ---------- 3. AI CHATBOT, KNOWLEDGE DESK & VISITOR CHAT LOGS MODULE ----------
const KNOWLEDGE_CATEGORIES = [
  'Blouses & Stitching',
  'Bridal & Gowns',
  'Tailoring Classes',
  'NRI & Courier',
  'Alterations & Uniforms',
  'Shop & Booking',
  'General',
];

interface ChatbotAdminModuleProps {
  chatbotConfig: ChatbotConfig;
  chatLogs: ChatLogRecord[];
  canEdit: boolean;
  canDelete: boolean;
  onSaveChatbotConfig: (config: Omit<ChatbotConfig, 'updatedAt'>) => Promise<void>;
  onRemoveChatLog: (log: ChatLogRecord) => void;
}

export const ChatbotAdminModule: React.FC<ChatbotAdminModuleProps> = ({
  chatbotConfig,
  chatLogs,
  canEdit,
  canDelete,
  onSaveChatbotConfig,
  onRemoveChatLog,
}) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'knowledge' | 'config'>('logs');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLogId, setSelectedLogId] = useState<string | null>(
    () => chatLogs[0]?.id ?? null
  );
  const [draft, setDraft] = useState<Omit<ChatbotConfig, 'updatedAt'>>(() => {
    const { updatedAt: _u, ...rest } = chatbotConfig;
    return {
      ...rest,
      knowledgeItems:
        Array.isArray(rest.knowledgeItems) && rest.knowledgeItems.length > 0
          ? rest.knowledgeItems
          : DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
    };
  });
  const [newQuestion, setNewQuestion] = useState('');
  const [confirmRemoveStarterIdx, setConfirmRemoveStarterIdx] = useState<number | null>(null);
  const [kbSearch, setKbSearch] = useState('');
  const [kbCategoryFilter, setKbCategoryFilter] = useState<string>('All');
  const [editingKbId, setEditingKbId] = useState<string | 'new' | null>(null);
  const [kbCategoryInput, setKbCategoryInput] = useState('Blouses & Stitching');
  const [kbQuestionInput, setKbQuestionInput] = useState('');
  const [kbAnswerInput, setKbAnswerInput] = useState('');
  const [kbActiveInput, setKbActiveInput] = useState(true);
  const [confirmRemoveKbId, setConfirmRemoveKbId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const { updatedAt: _u, ...rest } = chatbotConfig;
    setDraft({
      ...rest,
      knowledgeItems: Array.isArray(rest.knowledgeItems)
        ? rest.knowledgeItems
        : DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
    });
  }, [chatbotConfig]);

  const knowledgeItems = useMemo(
    () => draft.knowledgeItems ?? DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
    [draft.knowledgeItems]
  );

  const filteredKnowledge = useMemo(() => {
    const q = kbSearch.trim().toLowerCase();
    return knowledgeItems.filter((item) => {
      if (kbCategoryFilter !== 'All' && item.category !== kbCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return `${item.category} ${item.questionEn} ${item.answerEn}`
        .toLowerCase()
        .includes(q);
    });
  }, [knowledgeItems, kbSearch, kbCategoryFilter]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chatLogs;
    return chatLogs.filter((log) => {
      const hay = `${log.visitorId} ${log.visitorName ?? ''} ${log.visitorEmail ?? ''} ${
        log.location ?? ''
      } ${log.lastUserMessage} ${log.messages.map((m) => m.text).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [chatLogs, searchQuery]);

  useEffect(() => {
    if (filteredLogs.length === 0) {
      setSelectedLogId(null);
      return;
    }
    if (!selectedLogId || !filteredLogs.some((l) => l.id === selectedLogId)) {
      setSelectedLogId(filteredLogs[0].id);
    }
  }, [filteredLogs, selectedLogId]);

  const selectedLog = useMemo(
    () => filteredLogs.find((l) => l.id === selectedLogId) ?? null,
    [filteredLogs, selectedLogId]
  );

  const handleAddStarterQuestion = () => {
    const clean = newQuestion.trim();
    if (!clean) return;
    if (draft.starterQuestionsEn.length >= 6) {
      showToast({
        title: 'Quick Question Limit',
        description: 'Keep up to 6 quick starter questions (3 common questions recommended).',
      });
      return;
    }
    setDraft((p) => ({
      ...p,
      starterQuestionsEn: [...p.starterQuestionsEn, clean],
      starterQuestionsTa: [...(p.starterQuestionsTa ?? []), clean],
    }));
    setNewQuestion('');
  };

  const handleUpdateQuestion = (idx: number, val: string) => {
    setDraft((p) => ({
      ...p,
      starterQuestionsEn: p.starterQuestionsEn.map((q, i) => (i === idx ? val : q)),
    }));
  };

  const handleConfirmRemoveQuestion = (idx: number) => {
    setDraft((p) => ({
      ...p,
      starterQuestionsEn: p.starterQuestionsEn.filter((_, i) => i !== idx),
      starterQuestionsTa: (p.starterQuestionsTa ?? []).filter((_, i) => i !== idx),
    }));
    setConfirmRemoveStarterIdx(null);
  };

  const persistChatbotDraft = async (nextDraft: Omit<ChatbotConfig, 'updatedAt'>) => {
    setSaving(true);
    try {
      const cleanQuestions = nextDraft.starterQuestionsEn
        .map((q) => q.trim())
        .filter(Boolean);
      const nextPayload: Omit<ChatbotConfig, 'updatedAt'> = {
        ...nextDraft,
        defaultModel: nextDraft.defaultModel === 'fast' ? 'fast' : 'balanced',
        starterQuestionsEn: cleanQuestions,
        knowledgeItems: nextDraft.knowledgeItems ?? DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
      };
      await onSaveChatbotConfig(nextPayload);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    await persistChatbotDraft(draft);
    showToast({
      title: 'AI Chatbot Settings Saved',
      description: 'Chatbot greeting, quick questions, and studio instructions are now live.',
    });
  };

  const openNewKbEditor = () => {
    setEditingKbId('new');
    setKbCategoryInput('Blouses & Stitching');
    setKbQuestionInput('');
    setKbAnswerInput('');
    setKbActiveInput(true);
    setConfirmRemoveKbId(null);
  };

  const openEditKbEditor = (item: ChatbotKnowledgeItem) => {
    setEditingKbId(item.id);
    setKbCategoryInput(item.category || 'General');
    setKbQuestionInput(item.questionEn);
    setKbAnswerInput(item.answerEn);
    setKbActiveInput(item.isActive !== false);
    setConfirmRemoveKbId(null);
  };

  const handleSaveKbItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const qClean = kbQuestionInput.trim();
    const aClean = kbAnswerInput.trim();
    if (!qClean || !aClean) return;

    const isNew = editingKbId === 'new';
    const nextItem: ChatbotKnowledgeItem = {
      id: isNew ? generateId('kb') : String(editingKbId),
      category: kbCategoryInput.trim() || 'General',
      questionEn: qClean,
      questionTa:
        !isNew
          ? knowledgeItems.find((k) => k.id === editingKbId)?.questionEn === qClean
            ? knowledgeItems.find((k) => k.id === editingKbId)?.questionTa || ''
            : ''
          : '',
      answerEn: aClean,
      answerTa:
        !isNew
          ? knowledgeItems.find((k) => k.id === editingKbId)?.answerEn === aClean
            ? knowledgeItems.find((k) => k.id === editingKbId)?.answerTa || ''
            : ''
          : '',
      isActive: kbActiveInput,
    };

    const nextItems = isNew
      ? [nextItem, ...knowledgeItems].slice(0, 50)
      : knowledgeItems.map((item) => (item.id === nextItem.id ? nextItem : item));

    const nextDraft = { ...draft, knowledgeItems: nextItems };
    setDraft(nextDraft);
    setEditingKbId(null);
    await persistChatbotDraft(nextDraft);
    showToast({
      title: isNew ? 'Knowledge Q&A Added' : 'Knowledge Q&A Updated',
      description: 'AI Stitch Advisor will now use this answer for customer questions.',
    });
  };

  const handleToggleKbActive = async (id: string) => {
    if (!canEdit) return;
    const nextItems = knowledgeItems.map((item) =>
      item.id === id ? { ...item, isActive: !item.isActive } : item
    );
    const nextDraft = { ...draft, knowledgeItems: nextItems };
    setDraft(nextDraft);
    await persistChatbotDraft(nextDraft);
  };

  const handleConfirmRemoveKbItem = async (id: string) => {
    if (!canDelete) return;
    const target = knowledgeItems.find((k) => k.id === id);
    const nextItems = knowledgeItems.filter((item) => item.id !== id);
    const nextDraft = { ...draft, knowledgeItems: nextItems };
    setDraft(nextDraft);
    setConfirmRemoveKbId(null);
    if (editingKbId === id) {
      setEditingKbId(null);
    }
    await persistChatbotDraft(nextDraft);
    showToast({
      title: 'Knowledge Q&A Removed',
      description: target
        ? `"${target.questionEn.slice(0, 60)}" removed from Knowledge Desk.`
        : 'Q&A removed from Knowledge Desk.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
            AI Chatbot, Knowledge Desk &amp; Logs
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Inspect visitor conversations, train the AI assistant with Knowledge Desk Q&amp;As, and
            configure quick starter prompts.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chatbot module tabs"
          className="flex flex-wrap sm:inline-flex max-w-full bg-white/80 backdrop-blur-md border border-stone-200 rounded-xl p-1 gap-1 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'logs'}
            onClick={() => setActiveTab('logs')}
            className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'logs'
                ? GLASS_BTN_PRIMARY
                : 'text-stone-600 hover:text-[#181412] hover:bg-stone-100/70'
            }`}
          >
            Visitor Chat Logs ({chatLogs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'knowledge'}
            onClick={() => setActiveTab('knowledge')}
            className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'knowledge'
                ? GLASS_BTN_PRIMARY
                : 'text-stone-600 hover:text-[#181412] hover:bg-stone-100/70'
            }`}
          >
            Knowledge Desk ({knowledgeItems.filter((k) => k.isActive !== false).length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'config'}
            onClick={() => setActiveTab('config')}
            className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'config'
                ? GLASS_BTN_PRIMARY
                : 'text-stone-600 hover:text-[#181412] hover:bg-stone-100/70'
            }`}
          >
            Chatbot Settings
          </button>
        </div>
      </div>

      {activeTab === 'logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {/* Left Column: Search & Session List */}
          <section className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col shadow-xs">
            <div className="p-3.5 sm:p-4 border-b border-stone-200 bg-[#FBF9F6]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search visitor ID, name, location, or chat..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-white border border-stone-200 focus:outline-none focus:border-[#831835]"
                />
              </div>
            </div>

            <div className="divide-y divide-stone-100 max-h-[340px] lg:max-h-[560px] overflow-y-auto">
              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-stone-500">
                  No visitor chatbot conversations match your filter yet.
                </div>
              ) : (
                filteredLogs.map((log) => {
                  const isSelected = selectedLog?.id === log.id;
                  return (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => setSelectedLogId(log.id)}
                      className={`w-full text-left p-4 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-rose-50/70 border-l-4 border-[#831835]'
                          : 'hover:bg-[#FBF9F6]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#181412] truncate">
                            {log.visitorName || 'Guest Visitor'}
                          </p>
                          <p className="font-mono text-[11px] text-[#831835] tabular-nums">
                            {log.visitorId}
                            {log.deviceType ? ` · ${log.deviceType}` : ''}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-stone-500 tabular-nums whitespace-nowrap shrink-0">
                          {new Date(log.updatedAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          {new Date(log.updatedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 line-clamp-2 mt-2">
                        &ldquo;{log.lastUserMessage}&rdquo;
                      </p>

                      <div className="flex items-center justify-between gap-2 mt-2 text-[11px] text-stone-500">
                        <span className="truncate">
                          {log.location || 'Approximate location unknown'}
                        </span>
                        <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                          {log.messageCount} msgs
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Right Column: Full Conversation Transcript */}
          <section className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col shadow-xs">
            {!selectedLog ? (
              <div className="p-10 text-center text-sm text-stone-500 my-auto">
                Select a visitor chat session on the left to read the full conversation transcript.
              </div>
            ) : (
              <>
                <div className="p-4 sm:p-5 border-b border-stone-200 bg-[#FBF9F6] flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <User className="w-4 h-4 text-[#831835] shrink-0" />
                      <h2 className="font-display text-lg sm:text-xl font-semibold text-[#181412] truncate">
                        {selectedLog.visitorName || 'Guest Visitor'}
                      </h2>
                      <span className="font-mono text-xs text-[#831835] font-medium">
                        ({selectedLog.visitorId})
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
                      {selectedLog.visitorEmail && <span>{selectedLog.visitorEmail}</span>}
                      {selectedLog.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-stone-400" />
                          {selectedLog.location}
                        </span>
                      )}
                      {selectedLog.deviceType && (
                        <span className="inline-flex items-center gap-1">
                          <MonitorSmartphone className="w-3 h-3 text-stone-400" />
                          {selectedLog.deviceType}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
                        <Clock className="w-3 h-3 text-stone-400" />
                        Started {new Date(selectedLog.startedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canDelete}
                    onClick={() => onRemoveChatLog(selectedLog)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-40 whitespace-nowrap ${GLASS_BTN_ROSE}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Log
                  </button>
                </div>

                <div className="p-4 sm:p-5 space-y-3.5 max-h-[420px] lg:max-h-[520px] overflow-y-auto bg-[#FBF9F6]/50">
                  {selectedLog.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.sender === 'visitor' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-1 px-1">
                        {m.sender === 'visitor' ? 'Visitor' : 'AI Stitch Advisor'} ·{' '}
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <div
                        className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words ${
                          m.sender === 'visitor'
                            ? 'bg-[#831835] text-white rounded-br-sm'
                            : 'bg-white border border-stone-200 text-[#181412] rounded-bl-sm shadow-xs'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {activeTab === 'knowledge' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-[#831835] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#181412]">
                  Studio Knowledge Desk (LLM Q&amp;A Grounding)
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-0.5 max-w-3xl">
                  Every active Q&amp;A here is fed directly into the AI chatbot alongside your live
                  Services, Tailoring Classes, and Shop Contact details so customers receive
                  accurate answers in English &amp; தமிழ்.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!canEdit || knowledgeItems.length >= 50}
              onClick={openNewKbEditor}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 self-start lg:self-auto ${GLASS_BTN_PRIMARY}`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Q&amp;A
            </button>
          </div>

          {editingKbId !== null && (
            <form
              onSubmit={handleSaveKbItem}
              className="bg-white border-2 border-[#831835]/30 rounded-2xl p-4 sm:p-6 lg:p-7 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
                <h3 className="font-display text-xl font-semibold text-[#181412]">
                  {editingKbId === 'new'
                    ? 'Add Customer Q&A to Knowledge Desk'
                    : 'Edit Knowledge Desk Q&A'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingKbId(null)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                    Topic Category *
                  </label>
                  <select
                    value={kbCategoryInput}
                    onChange={(e) => setKbCategoryInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                  >
                    {KNOWLEDGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FBF9F6] border border-stone-200 text-xs font-semibold text-[#181412] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kbActiveInput}
                      onChange={(e) => setKbActiveInput(e.target.checked)}
                      className="accent-[#831835]"
                    />
                    Active (Use in AI Chatbot Answers)
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                  Common Customer Question (English) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={kbQuestionInput}
                  onChange={(e) => setKbQuestionInput(e.target.value)}
                  placeholder="e.g. How long does a bridal Aari blouse take?"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                  Accurate Studio Answer (English) *
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={1200}
                  value={kbAnswerInput}
                  onChange={(e) => setKbAnswerInput(e.target.value)}
                  placeholder="Write the exact studio answer. Tamil updates automatically on save."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingKbId(null)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !canEdit}
                  className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save to Knowledge Desk'}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...KNOWLEDGE_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setKbCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                    kbCategoryFilter === cat
                      ? GLASS_BTN_PRIMARY
                      : 'bg-[#FBF9F6] text-stone-700 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={kbSearch}
                onChange={(e) => setKbSearch(e.target.value)}
                placeholder="Search Q&As..."
                className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredKnowledge.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
                No Knowledge Desk Q&amp;As match your current filter.
              </div>
            ) : (
              filteredKnowledge.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#FBF9F6] border border-stone-200 text-[#831835]">
                          {item.category}
                        </span>
                        <button
                          type="button"
                          disabled={!canEdit || saving}
                          onClick={() => void handleToggleKbActive(item.id)}
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            item.isActive !== false
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-stone-100 text-stone-600 border border-stone-200'
                          }`}
                        >
                          {item.isActive !== false ? 'Active in AI' : 'Paused'}
                        </button>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#181412] pt-1">
                        Q: {item.questionEn}
                      </h3>
                    </div>

                    <div className="inline-flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => openEditKbEditor(item)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_LIGHT}`}
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={!canDelete}
                        onClick={() => setConfirmRemoveKbId(item.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-40 ${GLASS_BTN_ROSE}`}
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed bg-[#FBF9F6] border border-stone-100 rounded-xl p-3.5">
                    {item.answerEn}
                  </p>

                  {confirmRemoveKbId === item.id && (
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200">
                      <p className="text-xs font-semibold text-rose-950">
                        Are you sure you want to remove this Q&amp;A from the Knowledge Desk?
                      </p>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveKbId(null)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleConfirmRemoveKbItem(item.id)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                        >
                          Confirm Remove
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <form
          onSubmit={handleSubmit}
          className="max-w-4xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 text-[#831835] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#181412]">
                  Enable Public AI Stitching Assistant
                </p>
                <p className="text-xs text-stone-500">
                  Toggle whether visitors see the floating AI advisor button on the storefront.
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181412] cursor-pointer px-3.5 py-2 rounded-xl bg-[#FBF9F6] border border-stone-200">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => setDraft((p) => ({ ...p, enabled: e.target.checked }))}
                className="accent-[#831835]"
              />
              {draft.enabled ? 'Enabled on Website' : 'Disabled'}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Assistant Title *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={draft.assistantNameEn}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, assistantNameEn: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Floating Button Label *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.buttonLabelEn}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, buttonLabelEn: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Header Subtitle *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={draft.subtitleEn}
                onChange={(e) => setDraft((p) => ({ ...p, subtitleEn: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1.5">
                Booking CTA Button Label *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.ctaLabelEn}
                onChange={(e) => setDraft((p) => ({ ...p, ctaLabelEn: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Welcome Message *
            </label>
            <textarea
              rows={2}
              required
              maxLength={600}
              value={draft.welcomeEn}
              onChange={(e) => setDraft((p) => ({ ...p, welcomeEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Studio AI System Instructions (Role &amp; Tone) *
            </label>
            <textarea
              rows={4}
              required
              maxLength={2000}
              value={draft.systemPrompt}
              onChange={(e) => setDraft((p) => ({ ...p, systemPrompt: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835] leading-relaxed"
            />
          </div>

          {/* Starter Questions List (3 Basic Common Questions Default) */}
          <div className="space-y-3 pt-2 border-t border-stone-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareText className="w-4 h-4 text-[#831835]" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#181412]">
                  Default Quick Questions ({draft.starterQuestionsEn.length})
                </h3>
              </div>
              <span className="text-[11px] text-stone-500">
                3 basic common customer questions shown when chat opens.
              </span>
            </div>

            <div className="space-y-2">
              {draft.starterQuestionsEn.map((q, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <input
                      type="text"
                      maxLength={240}
                      value={q}
                      onChange={(e) => handleUpdateQuestion(idx, e.target.value)}
                      className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl text-xs sm:text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
                    />
                    {confirmRemoveStarterIdx === idx ? (
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => handleConfirmRemoveQuestion(idx)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_PRIMARY}`}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveStarterIdx(null)}
                          className={`px-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canEdit}
                        aria-label={`Remove starter question ${idx + 1}`}
                        onClick={() => setConfirmRemoveStarterIdx(idx)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-40 shrink-0 ${GLASS_BTN_ROSE}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
              <input
                type="text"
                maxLength={240}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddStarterQuestion();
                  }
                }}
                placeholder="Add another quick question for customers..."
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm bg-white border border-stone-300 focus:outline-none focus:border-[#831835]"
              />
              <button
                type="button"
                disabled={!canEdit || !newQuestion.trim()}
                onClick={handleAddStarterQuestion}
                className={`inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 shrink-0 ${GLASS_BTN_LIGHT}`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Question
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-stone-200">
            <button
              type="submit"
              disabled={saving || !canEdit}
              className={`inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save AI Chatbot Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

