import React, { useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Save,
  Star,
  Trash2,
} from 'lucide-react';
import { REF_IMAGES } from '../data/catalogData';
import {
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
  GLASS_BTN_ROSE,
} from '../lib/buttonStyles';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import type {
  ClassLevel,
  ClassStatus,
  CustomerReviewItem,
  FollowUpStatus,
  GalleryCategoryKey,
  InquiryRecord,
  InquiryType,
  PortfolioCategory,
  PortfolioItem,
  SiteBlockItem,
  SiteBlockSection,
  TailoringClass,
  TailoringServiceItem,
} from '../types';
import { ImageUploadField } from './ImageUploadField';
import { useToast } from './ToastProvider';

const FOLLOW_UP_OPTIONS: FollowUpStatus[] = ['New', 'Contacted', 'Converted', 'Closed'];

const EditorHeader: React.FC<{
  backLabel: string;
  title: string;
  subtitle?: string;
  onBack: () => void;
}> = ({ backLabel, title, subtitle, onBack }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
    <div>
      <button
        type="button"
        onClick={onBack}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer mb-3 ${GLASS_BTN_LIGHT}`}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {backLabel}
      </button>
      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">{title}</h1>
      {subtitle && <p className="text-sm text-stone-600 mt-1">{subtitle}</p>}
    </div>
  </div>
);

// ---------- 1. INQUIRY DETAIL DEDICATED PAGE ----------
interface InquiryDetailPageProps {
  inquiry: InquiryRecord;
  onBack: () => void;
  onSave: (id: string, followUpStatus: FollowUpStatus, adminNotes: string) => Promise<void>;
}

export const InquiryDetailPage: React.FC<InquiryDetailPageProps> = ({
  inquiry,
  onBack,
  onSave,
}) => {
  const [followUpStatus, setFollowUpStatus] = useState<FollowUpStatus>(inquiry.followUpStatus);
  const [adminNotes, setAdminNotes] = useState(inquiry.adminNotes ?? '');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(inquiry.id, followUpStatus, adminNotes);
      showToast({
        title: 'Inquiry Follow-Up Saved',
        description: `${inquiry.name || 'Visitor lead'} marked as ${followUpStatus}.`,
      });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        backLabel="Back to Inquiries"
        title={inquiry.name || 'Unnamed Visitor'}
        subtitle={`${inquiry.formStatus} Lead · Updated ${new Date(inquiry.updatedAt).toLocaleString()}`}
        onBack={onBack}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-7 space-y-5 shadow-xs">
          <h2 className="font-display text-xl font-semibold text-[#181412] pb-3 border-b border-stone-100">
            Customer Inquiry Summary
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-stone-500">Phone</dt>
              <dd className="font-mono text-[#181412] tabular-nums flex flex-wrap items-center gap-2 mt-0.5">
                <span>{inquiry.phone || 'Not provided yet'}</span>
                {inquiry.phone && inquiry.phone.replace(/\D/g, '').length >= 7 && (
                  <a
                    href={buildWhatsAppUrl(
                      inquiry.phone,
                      `Hello ${inquiry.name || ''}, this is Esther Ladies Tailor following up on your ${inquiry.inquiryType} inquiry.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-emerald-700 hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Email</dt>
              <dd className="text-[#181412] truncate mt-0.5">
                {inquiry.email || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Inquiry Type</dt>
              <dd className="font-medium text-[#181412] mt-0.5">{inquiry.inquiryType}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Service / Class Focus</dt>
              <dd className="text-[#181412] mt-0.5">
                {inquiry.selectedClassOrService || 'General'}
              </dd>
            </div>
            {inquiry.preferredDate && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-stone-500">Preferred Fitting / Date</dt>
                <dd className="font-mono text-[#181412] mt-0.5">{inquiry.preferredDate}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-stone-500 mb-1.5">Customer Notes</dt>
              <dd className="bg-[#FBF9F6] border border-stone-200 rounded-xl p-3.5 text-sm text-[#181412] leading-relaxed">
                {inquiry.notes || 'No notes entered.'}
              </dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-7 space-y-5 shadow-xs"
        >
          <h2 className="font-display text-xl font-semibold text-[#181412] pb-3 border-b border-stone-100">
            Update Follow-Up Status
          </h2>

          <div>
            <label
              htmlFor="page-followup"
              className="block text-xs font-semibold text-[#181412] mb-1.5"
            >
              Follow-Up Stage
            </label>
            <select
              id="page-followup"
              value={followUpStatus}
              onChange={(e) => setFollowUpStatus(e.target.value as FollowUpStatus)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            >
              {FOLLOW_UP_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="page-admin-notes"
              className="block text-xs font-semibold text-[#181412] mb-1.5"
            >
              Internal Studio Notes
            </label>
            <textarea
              id="page-admin-notes"
              rows={5}
              maxLength={2000}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Measurement appointment date, deposit status, callback notes..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onBack}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Follow-Up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---------- 2. TAILORING CLASS DEDICATED PAGE (NO FEE / SEATS / DURATION / SEAT STATUS) ----------
interface ClassEditorPageProps {
  initialClass: TailoringClass | null;
  onBack: () => void;
  onSave: (data: Omit<TailoringClass, 'updatedAt'>, isNew: boolean) => Promise<void>;
}

export const ClassEditorPage: React.FC<ClassEditorPageProps> = ({
  initialClass,
  onBack,
  onSave,
}) => {
  const isNew = !initialClass;
  const [title, setTitle] = useState(initialClass?.title ?? '');
  const [level, setLevel] = useState<ClassLevel>(initialClass?.level ?? 'Beginner');
  const [schedule, setSchedule] = useState(initialClass?.schedule ?? '');
  const [status, setStatus] = useState<ClassStatus>(initialClass?.status ?? 'Active');
  const [summary, setSummary] = useState(initialClass?.summary ?? '');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !schedule.trim()) return;
    setSaving(true);
    try {
      const id =
        initialClass?.id ??
        `cls-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      await onSave(
        {
          id,
          title: title.trim(),
          titleTa: initialClass?.titleTa ?? '',
          level,
          schedule: schedule.trim(),
          status,
          summary: summary.trim(),
          summaryTa: initialClass?.summaryTa ?? '',
        },
        isNew
      );
      showToast({
        title: isNew ? 'Tailoring Class Created' : 'Tailoring Class Updated',
        description: `"${title.trim()}" saved with automatic Tamil translation.`,
      });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        backLabel="Back to Tailoring Classes"
        title={isNew ? 'Add Tailoring Class' : `Edit Class: ${initialClass?.title}`}
        subtitle="Configure the training topic title, level, schedule, and course summary. Tamil updates automatically on save."
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1.5">
            Class Title *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. All-State Blouse Cutting"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Skill Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as ClassLevel)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="All Levels">All Levels</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1.5">
              Batch Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ClassStatus)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            >
              <option value="Active">Active</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Full">Full</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1.5">
            Class Schedule *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            placeholder="e.g. Mon – Sat · 10:30 AM – 1:00 PM"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1.5">
            Course Summary
          </label>
          <textarea
            rows={4}
            maxLength={600}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Skills covered and practical garments stitched during training..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBack}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isNew ? 'Create Class' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- 3. PORTFOLIO GALLERY DEDICATED PAGE (UPLOAD-ONLY PHOTO) ----------
interface GalleryEditorPageProps {
  initialItem: PortfolioItem | null;
  onBack: () => void;
  onSave: (data: Omit<PortfolioItem, 'updatedAt'>, isNew: boolean) => Promise<void>;
}

export const GalleryEditorPage: React.FC<GalleryEditorPageProps> = ({
  initialItem,
  onBack,
  onSave,
}) => {
  const isNew = !initialItem;
  const [title, setTitle] = useState(initialItem?.title ?? '');
  const [category, setCategory] = useState<PortfolioCategory>(
    initialItem?.category ?? 'Bridal & Couture'
  );
  const [galleryGroup, setGalleryGroup] = useState<GalleryCategoryKey>(
    initialItem?.galleryGroup ?? 'blouses'
  );
  const [fabric, setFabric] = useState(initialItem?.fabric ?? '');
  const [turnaround, setTurnaround] = useState(initialItem?.turnaround ?? '5 days');
  const [imageUrl, setImageUrl] = useState(initialItem?.imageUrl ?? REF_IMAGES.emeraldAari);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>(initialItem?.fitMode ?? 'cover');
  const [description, setDescription] = useState(initialItem?.description ?? '');
  const [featured, setFeatured] = useState(initialItem?.featured ?? true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const id =
        initialItem?.id ??
        `gal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      await onSave(
        {
          id,
          title: title.trim(),
          titleTa: initialItem?.titleTa ?? '',
          category,
          galleryGroup,
          fabric: fabric.trim() || 'Kanchipuram Silk & Zari',
          description: description.trim(),
          descriptionTa: initialItem?.descriptionTa ?? '',
          imageUrl: imageUrl.trim() || REF_IMAGES.emeraldAari,
          fitMode,
          turnaround: turnaround.trim(),
          featured,
        },
        isNew
      );
      showToast({
        title: isNew ? 'Portfolio Piece Added' : 'Portfolio Piece Updated',
        description: `"${title.trim()}" saved to the studio lookbook.`,
      });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        backLabel="Back to Portfolio Gallery"
        title={isNew ? 'Add Portfolio Piece' : `Edit Piece: ${initialItem?.title}`}
        subtitle="Upload garment photography and craft details. Tamil translations update automatically on save."
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-4xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6 shadow-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <ImageUploadField
              label="Portfolio Photograph"
              value={imageUrl}
              onChange={setImageUrl}
              aspectClass="aspect-[4/3]"
              objectFit={fitMode}
              previewAlt={title || 'Portfolio piece preview'}
            />
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1">
                Display Crop Mode
              </label>
              <select
                value={fitMode}
                onChange={(e) => setFitMode(e.target.value as 'cover' | 'contain')}
                className="w-full px-3 py-2 text-xs bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
              >
                <option value="cover">Crop to Fill (Cover)</option>
                <option value="contain">Fit Whole Photo (Contain)</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1">
                Garment Title *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Emerald Gold Zari Aari Blouse"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1">
                  Public Filter Tab
                </label>
                <select
                  value={galleryGroup}
                  onChange={(e) => setGalleryGroup(e.target.value as GalleryCategoryKey)}
                  className="w-full px-3 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
                >
                  <option value="blouses">All-State Blouses</option>
                  <option value="gowns">Saree Gowns & Pavadai</option>
                  <option value="aari">Aari & Bridal Work</option>
                  <option value="uniforms">School Uniforms & Pinafore</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1">
                  Garment Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PortfolioCategory)}
                  className="w-full px-3 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
                >
                  <option value="Bridal & Couture">Bridal & Couture</option>
                  <option value="Everyday & Suits">Everyday & Suits</option>
                  <option value="Traditional Wear">Traditional Wear</option>
                  <option value="Student Work">Student Work</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#181412] mb-1">
                  Fabric & Material
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  placeholder="e.g. Kanchipuram Silk & Zari"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181412] mb-1">
                  Turnaround
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={turnaround}
                  onChange={(e) => setTurnaround(e.target.value)}
                  placeholder="e.g. 5 days"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181412] mb-1">
                Craft Notes
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Construction details, seam finishes, silhouette..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[#181412] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#831835]"
              />
              Feature prominently in public lookbook
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBack}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isNew ? 'Add Piece' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- 4. SERVICE / SPECIALTY CUT DEDICATED PAGE ----------
const INQUIRY_TYPES: InquiryType[] = [
  'Bridal & Couture Fitting',
  'Custom Everyday & Suits',
  'Precision Alterations',
  'Traditional & Festive Wear',
  'Tailoring Classes Enrollment',
  'General Studio Inquiry',
];

interface ServiceEditorPageProps {
  initialService: TailoringServiceItem | null;
  defaultKind?: 'core' | 'specialty';
  nextSortOrder: number;
  onBack: () => void;
  onSave: (data: Omit<TailoringServiceItem, 'updatedAt'>, isNew: boolean) => Promise<void>;
}

export const ServiceEditorPage: React.FC<ServiceEditorPageProps> = ({
  initialService,
  defaultKind = 'core',
  nextSortOrder,
  onBack,
  onSave,
}) => {
  const isNew = !initialService;
  const [kind, setKind] = useState<'core' | 'specialty'>(initialService?.kind ?? defaultKind);
  const [titleEn, setTitleEn] = useState(initialService?.titleEn ?? '');
  const [turnaroundEn, setTurnaroundEn] = useState(
    initialService?.turnaroundEn ??
      (defaultKind === 'specialty' ? 'Custom Specialty' : '3–5 Days')
  );
  const [inquiryType, setInquiryType] = useState<InquiryType>(
    initialService?.inquiryType ?? 'Traditional & Festive Wear'
  );
  const [descriptionEn, setDescriptionEn] = useState(initialService?.descriptionEn ?? '');
  const [isActive, setIsActive] = useState(initialService?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (titleEn.trim().length < 2) return;
    setSaving(true);
    try {
      const id =
        initialService?.id ??
        `svc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const resolvedSortOrder = initialService?.sortOrder ?? nextSortOrder;
      const resolvedNumber =
        initialService?.number ?? String(resolvedSortOrder).padStart(2, '0');
      await onSave(
        {
          id,
          kind,
          number: resolvedNumber,
          titleEn: titleEn.trim(),
          titleTa: initialService?.titleTa ?? '',
          descriptionEn: descriptionEn.trim(),
          descriptionTa: initialService?.descriptionTa ?? '',
          turnaroundEn: turnaroundEn.trim() || '3–5 Days',
          turnaroundTa: initialService?.turnaroundTa ?? '',
          inquiryType,
          sortOrder: resolvedSortOrder,
          isActive,
        },
        isNew
      );
      showToast({
        title: isNew ? 'Tailoring Service Added' : 'Tailoring Service Updated',
        description: `"${titleEn.trim()}" synced with automatic Tamil translation.`,
      });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        backLabel="Back to Services & Cuts"
        title={isNew ? 'Add Tailoring Service / Cut' : `Edit Service: ${initialService?.titleEn}`}
        subtitle="Manage tailoring cards and specialty cuts displayed publicly. Tamil updates automatically on save."
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Section Group
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as 'core' | 'specialty')}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            >
              <option value="core">Core Service Card</option>
              <option value="specialty">Specialty Cut Option</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Turnaround
            </label>
            <input
              type="text"
              maxLength={80}
              value={turnaroundEn}
              onChange={(e) => setTurnaroundEn(e.target.value)}
              placeholder="e.g. 3–5 Days"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Service Name *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="e.g. Designer & Bridal Blouses"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Inquiry Routing Category
          </label>
          <select
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value as InquiryType)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          >
            {INQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Service Description
          </label>
          <textarea
            rows={4}
            maxLength={600}
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            placeholder="Measurement precision, fabric details, finishing touches..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#181412] cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[#831835]"
          />
          Show on public website & service booking selector
        </label>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBack}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isNew ? 'Add Service' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- 5. SITE BLOCK DEDICATED PAGE ----------
const BLOCK_SECTION_LABELS: Record<
  SiteBlockSection,
  { modalTitle: string; titleLabel: string; detailLabel: string }
> = {
  home_highlight: {
    modalTitle: 'Home Hero Highlight Stat',
    titleLabel: 'Stat Value / Headline',
    detailLabel: 'Supporting Description',
  },
  about_pillar: {
    modalTitle: 'About Expertise Pillar',
    titleLabel: 'Pillar Title',
    detailLabel: 'Craft & Guarantee Details',
  },
  intl_step: {
    modalTitle: 'International Workflow Step',
    titleLabel: 'Step Heading',
    detailLabel: 'Step Instructions',
  },
  intl_specialty: {
    modalTitle: 'Overseas Stitching Specialty',
    titleLabel: 'Specialty Title',
    detailLabel: 'Garment & Shipping Details',
  },
};

function detectStepIcon(badge: string | undefined): 'ruler' | 'scissors' | 'package' {
  const lower = (badge ?? '').toLowerCase();
  if (lower.includes('scissor')) return 'scissors';
  if (lower.includes('package')) return 'package';
  return 'ruler';
}

interface SiteBlockEditorPageProps {
  initialItem: SiteBlockItem | null;
  section: SiteBlockSection;
  nextSortOrder: number;
  onBack: () => void;
  onSave: (data: Omit<SiteBlockItem, 'updatedAt'>, isNew: boolean) => Promise<void>;
}

export const SiteBlockEditorPage: React.FC<SiteBlockEditorPageProps> = ({
  initialItem,
  section,
  nextSortOrder,
  onBack,
  onSave,
}) => {
  const isNew = !initialItem;
  const meta = BLOCK_SECTION_LABELS[section];
  const [stepIcon, setStepIcon] = useState<'ruler' | 'scissors' | 'package'>(() =>
    detectStepIcon(initialItem?.badge)
  );
  const [titleEn, setTitleEn] = useState(initialItem?.titleEn ?? '');
  const [detailEn, setDetailEn] = useState(initialItem?.detailEn ?? '');
  const [isActive, setIsActive] = useState(initialItem?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim()) return;
    setSaving(true);
    try {
      const id =
        initialItem?.id ??
        `${section.replace('_', '-')}-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 5)}`;
      const resolvedSortOrder = initialItem?.sortOrder ?? nextSortOrder;
      const numStr = String(resolvedSortOrder).padStart(2, '0');
      const resolvedBadge =
        section === 'intl_step'
          ? `${numStr} · ${stepIcon}`
          : initialItem?.badge || numStr;

      await onSave(
        {
          id,
          section,
          badge: resolvedBadge,
          titleEn: titleEn.trim(),
          titleTa: initialItem?.titleTa ?? '',
          detailEn: detailEn.trim(),
          detailTa: initialItem?.detailTa ?? '',
          sortOrder: resolvedSortOrder,
          isActive,
        },
        isNew
      );
      showToast({
        title: isNew ? `${meta.modalTitle} Added` : `${meta.modalTitle} Updated`,
        description: `"${titleEn.trim()}" is live on the website.`,
      });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        backLabel="Back to Section"
        title={isNew ? `Add ${meta.modalTitle}` : `Edit ${meta.modalTitle}`}
        subtitle="Tamil translation updates automatically when saved."
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        {section === 'intl_step' && (
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Step Icon
            </label>
            <select
              value={stepIcon}
              onChange={(e) =>
                setStepIcon(e.target.value as 'ruler' | 'scissors' | 'package')
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            >
              <option value="ruler">Video Measurement (Ruler)</option>
              <option value="scissors">Custom Stitching (Scissors)</option>
              <option value="package">Courier Dispatch (Package)</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            {meta.titleLabel} *
          </label>
          <input
            type="text"
            required
            maxLength={140}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            {meta.detailLabel}
          </label>
          <textarea
            rows={4}
            maxLength={600}
            value={detailEn}
            onChange={(e) => setDetailEn(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#181412] cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[#831835]"
          />
          Display on public website
        </label>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBack}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isNew ? 'Add Card' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- 6. CUSTOMER REVIEW DEDICATED PAGE ----------
interface ReviewEditorPageProps {
  initialReview: CustomerReviewItem | null;
  nextSortOrder: number;
  onBack: () => void;
  onSave: (data: Omit<CustomerReviewItem, 'updatedAt'>, isNew: boolean) => Promise<void>;
}

export const ReviewEditorPage: React.FC<ReviewEditorPageProps> = ({
  initialReview,
  nextSortOrder,
  onBack,
  onSave,
}) => {
  const isNew = !initialReview;
  const [customerName, setCustomerName] = useState(initialReview?.customerName ?? '');
  const [customerLocation, setCustomerLocation] = useState(
    initialReview?.customerLocation ?? 'Madurai, Tamil Nadu'
  );
  const [serviceTag, setServiceTag] = useState(
    initialReview?.serviceTag ?? 'Custom Silk Blouse'
  );
  const [rating, setRating] = useState(initialReview?.rating ?? 5);
  const [reviewText, setReviewText] = useState(initialReview?.reviewText ?? '');
  const [isActive, setIsActive] = useState(initialReview?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2 || reviewText.trim().length < 4) return;
    setSaving(true);
    try {
      const id =
        initialReview?.id ??
        `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      await onSave(
        {
          id,
          customerName: customerName.trim(),
          customerLocation: customerLocation.trim(),
          serviceTag: serviceTag.trim(),
          rating,
          reviewText: reviewText.trim(),
          reviewTextTa: initialReview?.reviewTextTa ?? '',
          isActive,
          sortOrder: initialReview?.sortOrder ?? nextSortOrder,
        },
        isNew
      );
      showToast({
        title: isNew ? 'Customer Review Added' : 'Customer Review Updated',
        description: `Review from ${customerName.trim()} saved with automatic Tamil translation.`,
      });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        backLabel="Back to Reviews & Map"
        title={isNew ? 'Add Customer Review' : `Edit Review: ${initialReview?.customerName}`}
        subtitle="Featured customer reviews display alongside the Madurai store map. Tamil translates automatically on save."
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Meenakshi S."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              City / Country
            </label>
            <input
              type="text"
              maxLength={120}
              value={customerLocation}
              onChange={(e) => setCustomerLocation(e.target.value)}
              placeholder="e.g. Madurai / Singapore NRI"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#181412] mb-1">
              Service / Course Tag
            </label>
            <input
              type="text"
              maxLength={120}
              value={serviceTag}
              onChange={(e) => setServiceTag(e.target.value)}
              placeholder="e.g. Bridal Aari Blouse"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold text-[#181412] mb-1.5">
              Star Rating
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-label={`Rate ${num} stars`}
                  onClick={() => setRating(num)}
                  className={`p-2 rounded-xl border cursor-pointer transition-colors ${
                    rating >= num
                      ? 'bg-amber-50 border-amber-300 text-amber-500'
                      : 'bg-[#FBF9F6] border-stone-200 text-stone-300'
                  }`}
                >
                  <Star className="w-4 h-4 fill-current" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#181412] mb-1">
            Customer Review Text *
          </label>
          <textarea
            rows={4}
            required
            minLength={4}
            maxLength={800}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share exact feedback about garment fitting, delivery, or tailoring training..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-200 rounded-xl focus:outline-none focus:border-[#831835]"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#181412] cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[#831835]"
          />
          Show review on public website
        </label>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBack}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isNew ? 'Publish Review' : 'Save Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- 7. DEDICATED REMOVE CONFIRMATION VIEW ----------
interface ConfirmDeletePageProps {
  title: string;
  itemLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export const ConfirmDeletePage: React.FC<ConfirmDeletePageProps> = ({
  title,
  itemLabel,
  onCancel,
  onConfirm,
}) => {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
      onCancel();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6 shadow-xs">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 text-[#831835] flex items-center justify-center shrink-0">
          <Trash2 className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#181412]">{title}</h2>
          <p className="text-sm text-stone-600 mt-1.5 leading-relaxed break-words">
            Are you sure you want to permanently remove{' '}
            <span className="font-semibold text-[#181412]">{itemLabel}</span>? This updates the
            public website immediately.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-stone-200">
        <button
          type="button"
          onClick={onCancel}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleConfirm}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_ROSE}`}
        >
          {deleting ? 'Removing...' : 'Confirm Remove'}
        </button>
      </div>
    </div>
  );
};
