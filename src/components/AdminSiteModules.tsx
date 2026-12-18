import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Save, Scissors, Sparkles, Trash2 } from 'lucide-react';
import { REF_IMAGES } from '../data/catalogData';
import { INITIAL_SETTINGS } from '../data/sampleData';
import {
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
  GLASS_BTN_ROSE,
} from '../lib/buttonStyles';
import type {
  SiteBlockItem,
  SiteBlockSection,
  SiteSectionContent,
  StudioSettings,
  TailoringServiceItem,
} from '../types';
import { ImageUploadField } from './ImageUploadField';
import { useToast } from './ToastProvider';

interface SiteBlockListProps {
  title: string;
  subtitle: string;
  addLabel: string;
  items: SiteBlockItem[];
  onAdd: () => void;
  onEdit: (item: SiteBlockItem) => void;
  onRequestRemove: (item: SiteBlockItem) => void;
}

const SiteBlockTable: React.FC<SiteBlockListProps> = ({
  title,
  subtitle,
  addLabel,
  items,
  onAdd,
  onEdit,
  onRequestRemove,
}) => (
  <section className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
    <div className="p-4 sm:p-6 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-[#FBF9F6]">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">{title}</h2>
        <p className="text-xs sm:text-sm text-stone-600 mt-0.5">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto ${GLASS_BTN_PRIMARY}`}
      >
        <Plus className="w-3.5 h-3.5" />
        {addLabel}
      </button>
    </div>

    {/* Mobile Cards */}
    <div className="md:hidden divide-y divide-stone-200">
      {items.length === 0 ? (
        <div className="py-8 px-4 text-center text-sm text-stone-500">
          No cards configured yet. Click &ldquo;{addLabel}&rdquo; to add one.
        </div>
      ) : (
        items.map((item) => (
          <article key={item.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-medium text-sm text-[#181412]">{item.titleEn}</h3>
              <span
                className={
                  item.isActive
                    ? 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                }
              >
                {item.isActive ? 'Visible' : 'Hidden'}
              </span>
            </div>
            <p className="text-xs text-stone-600 line-clamp-3">{item.detailEn || '—'}</p>
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onEdit(item)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
              <button
                type="button"
                aria-label={`Remove ${item.titleEn}`}
                onClick={() => onRequestRemove(item)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_ROSE}`}
              >
                <Trash2 className="w-3 h-3" />
                Remove
              </button>
            </div>
          </article>
        ))
      )}
    </div>

    {/* Desktop Table */}
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[540px]">
        <thead>
          <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-600">
            <th className="py-3 px-4">Title</th>
            <th className="py-3 px-4">Details</th>
            <th className="py-3 px-4">Visibility</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 text-sm">
          {items.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-8 px-4 text-center text-sm text-stone-500">
                No cards configured yet. Click &ldquo;{addLabel}&rdquo; to add one.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="hover:bg-[#FBF9F6]/80 align-top">
                <td className="py-3.5 px-4">
                  <div className="font-medium text-[#181412]">{item.titleEn}</div>
                </td>
                <td className="py-3.5 px-4 text-xs text-stone-600 max-w-[340px]">
                  <p className="line-clamp-2">{item.detailEn || '—'}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={
                      item.isActive
                        ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                    }
                  >
                    {item.isActive ? 'Visible' : 'Hidden'}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.titleEn}`}
                      onClick={() => onRequestRemove(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_ROSE}`}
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
);

// ---------- 1. HOME & HERO MODULE ----------
interface HomeModuleProps {
  siteContent: SiteSectionContent;
  highlights: SiteBlockItem[];
  onSaveSiteContent: (content: Omit<SiteSectionContent, 'updatedAt'>) => Promise<void>;
  onAddHighlight: () => void;
  onEditHighlight: (item: SiteBlockItem) => void;
  onRemoveHighlight: (item: SiteBlockItem) => void;
}

export const HomeAdminModule: React.FC<HomeModuleProps> = ({
  siteContent,
  highlights,
  onSaveSiteContent,
  onAddHighlight,
  onEditHighlight,
  onRemoveHighlight,
}) => {
  const [draft, setDraft] = useState(siteContent);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _u, ...payload } = draft;
      await onSaveSiteContent(payload);
      showToast({
        title: 'Home & Hero Updated',
        description: 'Hero copy, photo, and automatic Tamil translation saved.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
          Home & Hero Banner
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Edit Home hero headlines, buttons, showcase photo, and highlight cards. Tamil translates automatically on save.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-stone-200 pb-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">
            Hero Banner Content
          </h2>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Home Content'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Top Tagline
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.heroTopTaglineEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, heroTopTaglineEn: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Hero Kicker
            </label>
            <input
              type="text"
              maxLength={200}
              value={draft.heroKickerEn}
              onChange={(e) => setDraft((p) => ({ ...p, heroKickerEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Hero Main Headline *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={240}
            value={draft.heroTitleEn}
            onChange={(e) => setDraft((p) => ({ ...p, heroTitleEn: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Hero Subtitle
          </label>
          <textarea
            rows={3}
            maxLength={600}
            value={draft.heroSubtitleEn}
            onChange={(e) => setDraft((p) => ({ ...p, heroSubtitleEn: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Primary Button Label
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.heroPrimaryCtaEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, heroPrimaryCtaEn: e.target.value }))
              }
              className="w-full px-3.5 py-2 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Secondary Button Label
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.heroSecondaryCtaEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, heroSecondaryCtaEn: e.target.value }))
              }
              className="w-full px-3.5 py-2 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-stone-200 space-y-4">
          <ImageUploadField
            label="Hero Showcase Image"
            value={draft.heroImageUrl}
            onChange={(url) => setDraft((p) => ({ ...p, heroImageUrl: url }))}
            aspectClass="aspect-[16/10]"
            previewAlt="Hero banner preview"
          />

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Hero Photo Caption
            </label>
            <input
              type="text"
              maxLength={200}
              value={draft.heroImageCaptionEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, heroImageCaptionEn: e.target.value }))
              }
              placeholder="Caption displayed beneath the hero photo"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>
      </form>

      <SiteBlockTable
        title="Home Trust & Highlight Cards"
        subtitle="4-column highlights shown below the hero section (Experience, Qualification, Specialty, Training)."
        addLabel="Add Highlight"
        items={highlights}
        onAdd={onAddHighlight}
        onEdit={onEditHighlight}
        onRequestRemove={onRemoveHighlight}
      />
    </div>
  );
};

// ---------- 2. ABOUT & FOUNDER MODULE ----------
interface AboutModuleProps {
  settings: StudioSettings;
  siteContent: SiteSectionContent;
  pillars: SiteBlockItem[];
  onSaveSettings: (data: Omit<StudioSettings, 'updatedAt'>) => Promise<void>;
  onSaveSiteContent: (content: Omit<SiteSectionContent, 'updatedAt'>) => Promise<void>;
  onAddPillar: () => void;
  onEditPillar: (item: SiteBlockItem) => void;
  onRemovePillar: (item: SiteBlockItem) => void;
}

export const AboutAdminModule: React.FC<AboutModuleProps> = ({
  settings,
  siteContent,
  pillars,
  onSaveSettings,
  onSaveSiteContent,
  onAddPillar,
  onEditPillar,
  onRemovePillar,
}) => {
  const [ownerName, setOwnerName] = useState(
    settings.ownerName ?? INITIAL_SETTINGS.ownerName ?? 'Esther'
  );
  const [founderPhotoUrl, setFounderPhotoUrl] = useState(
    settings.founderPhotoUrl ?? REF_IMAGES.founderEsther
  );
  const [founderRoleEn, setFounderRoleEn] = useState(
    settings.founderRoleEn ?? INITIAL_SETTINGS.founderRoleEn ?? ''
  );
  const [founderBioEn, setFounderBioEn] = useState(
    settings.founderBioEn ?? INITIAL_SETTINGS.founderBioEn ?? ''
  );
  const [contentDraft, setContentDraft] = useState(siteContent);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setOwnerName(settings.ownerName ?? INITIAL_SETTINGS.ownerName ?? 'Esther');
    setFounderPhotoUrl(settings.founderPhotoUrl ?? REF_IMAGES.founderEsther);
    setFounderRoleEn(settings.founderRoleEn ?? INITIAL_SETTINGS.founderRoleEn ?? '');
    setFounderBioEn(settings.founderBioEn ?? INITIAL_SETTINGS.founderBioEn ?? '');
  }, [settings]);

  useEffect(() => {
    setContentDraft(siteContent);
  }, [siteContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _su, ...restSettings } = settings;
      await onSaveSettings({
        ...restSettings,
        ownerName: ownerName.trim() || 'Esther',
        founderPhotoUrl: founderPhotoUrl.trim() || REF_IMAGES.founderEsther,
        founderRoleEn: founderRoleEn.trim(),
        founderBioEn: founderBioEn.trim(),
      });
      const { updatedAt: _cu, ...restContent } = contentDraft;
      await onSaveSiteContent(restContent);
      showToast({
        title: 'About & Founder Profile Saved',
        description: 'Founder bio, photo, and About section headlines updated.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
          About & Founder Profile
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Manage Esther&rsquo;s founder photo, credentials, story copy, and expertise pillars. Tamil updates automatically on save.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-stone-200 pb-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">
            Founder Details & About Story
          </h2>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save About Section'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <ImageUploadField
              label="Founder Photo"
              value={founderPhotoUrl}
              onChange={setFounderPhotoUrl}
              aspectClass="aspect-[3/4]"
              objectPosition="top"
              previewAlt={ownerName || 'Founder photo'}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1">
                  Founder Name
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1">
                  Founder Credential / Role
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={founderRoleEn}
                  onChange={(e) => setFounderRoleEn(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1">
                Founder Bio
              </label>
              <textarea
                rows={4}
                maxLength={800}
                value={founderBioEn}
                onChange={(e) => setFounderBioEn(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-stone-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1">
                About Section Kicker
              </label>
              <input
                type="text"
                maxLength={160}
                value={contentDraft.aboutKickerEn}
                onChange={(e) =>
                  setContentDraft((p) => ({ ...p, aboutKickerEn: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1">
                About Main Headline *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={240}
                value={contentDraft.aboutTitleEn}
                onChange={(e) =>
                  setContentDraft((p) => ({ ...p, aboutTitleEn: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              About Subtitle
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={contentDraft.aboutSubtitleEn}
              onChange={(e) =>
                setContentDraft((p) => ({ ...p, aboutSubtitleEn: e.target.value }))
              }
              className="w-full px-3.5 py-2 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Workshop Story Description
            </label>
            <textarea
              rows={3}
              maxLength={800}
              value={contentDraft.aboutDescriptionEn}
              onChange={(e) =>
                setContentDraft((p) => ({ ...p, aboutDescriptionEn: e.target.value }))
              }
              className="w-full px-3.5 py-2 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>
      </form>

      <SiteBlockTable
        title="About Expertise Pillars"
        subtitle="Feature cards at the bottom of the About section."
        addLabel="Add Pillar"
        items={pillars}
        onAdd={onAddPillar}
        onEdit={onEditPillar}
        onRequestRemove={onRemovePillar}
      />
    </div>
  );
};

// ---------- 3. SERVICES & SPECIALTY CUTS MODULE ----------
interface ServicesModuleProps {
  services: TailoringServiceItem[];
  onAddService: (defaultKind: 'core' | 'specialty') => void;
  onEditService: (svc: TailoringServiceItem) => void;
  onRemoveService: (svc: TailoringServiceItem) => void;
}

export const ServicesAdminModule: React.FC<ServicesModuleProps> = ({
  services,
  onAddService,
  onEditService,
  onRemoveService,
}) => {
  const [kindFilter, setKindFilter] = useState<'all' | 'core' | 'specialty'>('all');

  const coreCount = services.filter((s) => s.kind !== 'specialty').length;
  const specialtyCount = services.filter((s) => s.kind === 'specialty').length;

  const visibleServices = services.filter((s) => {
    const k = s.kind === 'specialty' ? 'specialty' : 'core';
    if (kindFilter === 'all') return true;
    return k === kindFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
            Tailoring Services & Specialty Cuts
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Add, edit, or remove custom tailoring cards, blouse cuts, and booking dropdown options.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAddService('specialty')}
            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_ROSE}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Add Specialty Cut
          </button>
          <button
            type="button"
            onClick={() => onAddService('core')}
            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Core Service
          </button>
        </div>
      </div>

      {/* Filter Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all' as const, label: `All (${services.length})` },
          { id: 'core' as const, label: `Core Services (${coreCount})` },
          { id: 'specialty' as const, label: `Specialty Cuts (${specialtyCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setKindFilter(tab.id)}
            className={`px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
              kindFilter === tab.id ? GLASS_BTN_PRIMARY : GLASS_BTN_LIGHT
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mobile Services Cards */}
      <div className="md:hidden space-y-3">
        {visibleServices.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-6 text-center text-sm text-stone-500 shadow-xs">
            No tailoring services match this tab yet.
          </div>
        ) : (
          visibleServices.map((svc) => {
            const isSpecialty = svc.kind === 'specialty';
            return (
              <article
                key={svc.id}
                className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-[#181412] flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5 text-[#831835] shrink-0" />
                      <span>{svc.titleEn}</span>
                    </div>
                    {svc.descriptionEn && (
                      <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                        {svc.descriptionEn}
                      </p>
                    )}
                  </div>
                  <span
                    className={
                      svc.isActive
                        ? 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                    }
                  >
                    {svc.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 pt-1">
                  <span>{isSpecialty ? 'Specialty Cut' : 'Core Card'}</span>
                  <span className="font-mono text-[#181412]">{svc.turnaroundEn || '—'}</span>
                </div>

                <div className="pt-2.5 border-t border-stone-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEditService(svc)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove service ${svc.titleEn}`}
                    onClick={() => onRemoveService(svc)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_ROSE}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Desktop Services Table */}
      <div className="hidden md:block bg-white border border-stone-200 rounded-2xl overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse min-w-[660px]">
          <thead>
            <tr className="border-b border-stone-200 bg-[#FBF9F6] text-xs font-semibold text-stone-600">
              <th className="py-3.5 px-4">Service Name</th>
              <th className="py-3.5 px-4">Group</th>
              <th className="py-3.5 px-4">Turnaround</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 text-sm">
            {visibleServices.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-4 text-center text-sm text-stone-500">
                  No tailoring services match this tab yet.
                </td>
              </tr>
            ) : (
              visibleServices.map((svc) => {
                const isSpecialty = svc.kind === 'specialty';
                return (
                  <tr key={svc.id} className="hover:bg-[#FBF9F6]/80 align-top">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#181412] flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5 text-[#831835] shrink-0" />
                        <span>{svc.titleEn}</span>
                      </div>
                      {svc.descriptionEn && (
                        <p className="text-xs text-stone-500 mt-1 line-clamp-1 max-w-[320px]">
                          {svc.descriptionEn}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-600 whitespace-nowrap">
                      {isSpecialty ? 'Specialty Cut' : 'Core Card'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#181412] whitespace-nowrap">
                      {svc.turnaroundEn || '—'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={
                          svc.isActive
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-stone-200'
                        }
                      >
                        {svc.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEditService(svc)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove service ${svc.titleEn}`}
                          onClick={() => onRemoveService(svc)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${GLASS_BTN_ROSE}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ---------- 4. INTERNATIONAL ORDERS MODULE ----------
interface InternationalModuleProps {
  siteContent: SiteSectionContent;
  steps: SiteBlockItem[];
  specialties: SiteBlockItem[];
  onSaveSiteContent: (content: Omit<SiteSectionContent, 'updatedAt'>) => Promise<void>;
  onAddBlock: (section: SiteBlockSection) => void;
  onEditBlock: (item: SiteBlockItem) => void;
  onRemoveBlock: (item: SiteBlockItem) => void;
}

export const InternationalAdminModule: React.FC<InternationalModuleProps> = ({
  siteContent,
  steps,
  specialties,
  onSaveSiteContent,
  onAddBlock,
  onEditBlock,
  onRemoveBlock,
}) => {
  const [draft, setDraft] = useState(siteContent);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _u, ...payload } = draft;
      await onSaveSiteContent(payload);
      showToast({
        title: 'International Orders Section Updated',
        description: 'Global shipping headline, description, and countries saved.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
          International & NRI Orders
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Edit overseas shipping banner copy, destination countries, 3-step workflow, and NRI specialties. Tamil updates automatically on save.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-stone-200 pb-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">
            Global Desk Headline & Countries
          </h2>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save International Copy'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Section Tagline
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.intlBadgeEn}
              onChange={(e) => setDraft((p) => ({ ...p, intlBadgeEn: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Shipping Countries List
            </label>
            <input
              type="text"
              maxLength={240}
              value={draft.intlCountriesEn}
              onChange={(e) =>
                setDraft((p) => ({ ...p, intlCountriesEn: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Headline *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={240}
            value={draft.intlTitleEn}
            onChange={(e) => setDraft((p) => ({ ...p, intlTitleEn: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Description
          </label>
          <textarea
            rows={3}
            maxLength={800}
            value={draft.intlDescriptionEn}
            onChange={(e) =>
              setDraft((p) => ({ ...p, intlDescriptionEn: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>
      </form>

      <SiteBlockTable
        title="International Workflow Steps"
        subtitle="Step-by-step guide showing overseas clients how video measurement and shipping work."
        addLabel="Add Workflow Step"
        items={steps}
        onAdd={() => onAddBlock('intl_step')}
        onEdit={onEditBlock}
        onRequestRemove={onRemoveBlock}
      />

      <SiteBlockTable
        title="Overseas Stitching Specialties"
        subtitle="Highlighted garment types frequently ordered by NRI & international customers."
        addLabel="Add Overseas Specialty"
        items={specialties}
        onAdd={() => onAddBlock('intl_specialty')}
        onEdit={onEditBlock}
        onRequestRemove={onRemoveBlock}
      />
    </div>
  );
};
