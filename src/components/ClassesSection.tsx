import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle, Scissors } from 'lucide-react';
import { REF_IMAGES, TRANSLATIONS } from '../data/catalogData';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import {
  GLASS_BTN_EMERALD,
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
  GLASS_BTN_PRIMARY_ACTIVE,
} from '../lib/buttonStyles';
import {
  generateDraftToken,
  generateId,
  savePublicInquiry,
} from '../services/atelierStore';
import type { InquiryRecord, Language, StudioSettings, TailoringClass } from '../types';
import { useToast } from './ToastProvider';

interface ClassesSectionProps {
  lang: Language;
  classes: TailoringClass[];
  shopSettings: StudioSettings;
  onInquirySaved?: (record: InquiryRecord) => void;
}

const EXPERIENCE_LABELS: Record<string, string> = {
  none: 'Complete Beginner',
  beginner: 'Basic Machine Knowledge',
  intermediate: 'Knows Simple Stitching',
  experienced: 'Looking for Advanced Skills',
};

export const ClassesSection: React.FC<ClassesSectionProps> = ({
  lang,
  classes,
  shopSettings,
  onInquirySaved,
}) => {
  const t = TRANSLATIONS[lang];
  const { showToast } = useToast();
  const visibleClasses = useMemo(
    () => classes.filter((c) => c.status === 'Active' || c.status === 'Upcoming' || c.availability !== 'paused'),
    [classes]
  );

  const [imgError, setImgError] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(
    visibleClasses[0]?.title || 'Basic Tailoring'
  );
  const [preferredStartDate, setPreferredStartDate] = useState('');
  const [experience, setExperience] = useState('none');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Smart auto-save tracking for partial leads
  const draftIdRef = useRef<string>(generateId('inq'));
  const draftTokenRef = useRef<string>(generateDraftToken());
  const createdInFirestoreRef = useRef<boolean>(false);
  const debounceRef = useRef<number | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  const topicsRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (
      visibleClasses.length > 0 &&
      !visibleClasses.some((c) => c.title === selectedTopic)
    ) {
      setSelectedTopic(visibleClasses[0].title);
    }
  }, [visibleClasses, selectedTopic]);

  const buildNotesPayload = () => {
    const expLabel = EXPERIENCE_LABELS[experience] || experience;
    return `Experience: ${expLabel}${notes.trim() ? ` | ${notes.trim()}` : ''}`;
  };

  // Partial Auto-Save when typing
  useEffect(() => {
    if (isSubmittingRef.current || !shopSettings.autoSaveEnabled) return;
    const hasContent =
      studentName.trim().length >= 2 ||
      mobileNumber.replace(/\D/g, '').length >= 6 ||
      notes.trim().length >= 4;
    if (!hasContent) return;

    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      if (isSubmittingRef.current) return;
      const res = await savePublicInquiry({
        id: draftIdRef.current,
        clientDraftToken: draftTokenRef.current,
        name: studentName,
        phone: mobileNumber,
        email: '',
        inquiryType: 'Tailoring Classes Enrollment',
        selectedClassOrService: selectedTopic,
        preferredDate: preferredStartDate,
        notes: buildNotesPayload(),
        formStatus: 'Partial',
        existsInFirestore: createdInFirestoreRef.current,
      });
      if (res.createdInFirestore) {
        createdInFirestoreRef.current = true;
      }
      onInquirySaved?.(res.record);
    }, 900);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [
    studentName,
    mobileNumber,
    selectedTopic,
    preferredStartDate,
    experience,
    notes,
    shopSettings.autoSaveEnabled,
  ]);

  const handleEnquireTopic = (topicTitle?: string) => {
    if (topicTitle) setSelectedTopic(topicTitle);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => nameInputRef.current?.focus({ preventScroll: true }), 450);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanDigits = mobileNumber.replace(/\D/g, '');
    if (studentName.trim().length < 2) {
      setFormError(
        lang === 'en'
          ? 'Please enter the student name (at least 2 characters).'
          : 'மாணவி பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துக்கள்).'
      );
      return;
    }
    if (cleanDigits.length < 8) {
      setFormError(
        lang === 'en'
          ? 'Please enter a valid 8–15 digit mobile number.'
          : 'சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.'
      );
      return;
    }

    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    isSubmittingRef.current = true;
    setSubmitting(true);
    try {
      const cleanName = studentName.trim();
      const chosenTopic = selectedTopic;
      const res = await savePublicInquiry({
        id: draftIdRef.current,
        clientDraftToken: draftTokenRef.current,
        name: cleanName,
        phone: mobileNumber,
        email: '',
        inquiryType: 'Tailoring Classes Enrollment',
        selectedClassOrService: chosenTopic,
        preferredDate: preferredStartDate,
        notes: buildNotesPayload(),
        formStatus: 'Submitted',
        existsInFirestore: createdInFirestoreRef.current,
      });
      if (res.createdInFirestore) {
        createdInFirestoreRef.current = true;
      }
      onInquirySaved?.(res.record);

      showToast({
        title: t.enquirySuccessTitle,
        description: `${cleanName} · ${chosenTopic}`,
      });
      setStudentName('');
      setMobileNumber('');
      setPreferredStartDate('');
      setExperience('none');
      setNotes('');

      // Reset draft IDs for next fresh enquiry
      draftIdRef.current = generateId('inq');
      draftTokenRef.current = generateDraftToken();
      createdInFirestoreRef.current = false;
    } catch {
      setFormError(
        lang === 'en'
          ? 'Unable to submit enquiry right now. Please try again or enquire via WhatsApp.'
          : 'விசாரணையைச் சமர்ப்பிக்க முடியவில்லை. WhatsApp மூலம் தொடர்பு கொள்ளவும்.'
      );
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  const whatsappText = [
    'Hello Esther Ladies Tailor, I would like to enquire about tailoring classes.',
    studentName.trim() ? `Name: ${studentName.trim()}` : '',
    mobileNumber.trim() ? `Mobile: ${mobileNumber.trim()}` : '',
    `Topic: ${selectedTopic}`,
    preferredStartDate ? `Preferred Start Date: ${preferredStartDate}` : '',
    `Experience: ${EXPERIENCE_LABELS[experience] || experience}`,
    notes.trim() ? `Notes: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = buildWhatsAppUrl(shopSettings.whatsappNumber, whatsappText);

  return (
    <section
      id="classes"
      className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-[#F5F1EB] border-b border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-10 sm:pb-14 border-b border-stone-200">
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] lg:h-full rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
              {imgError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-stone-100 to-stone-200 text-stone-700">
                  <Scissors className="w-10 h-10 mb-3 text-[#831835]" />
                  <p className="font-display text-lg font-semibold">{t.classesTitle}</p>
                </div>
              ) : (
                <img
                  src={REF_IMAGES.shopInterior}
                  alt="Woman learning stitching on a sewing machine inside Esther Ladies Tailor shop"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5">
                <p className="text-sm text-white font-medium">
                  {lang === 'en'
                    ? 'Practical in-shop guidance directly with Esther (30 Years Experience · DDDM)'
                    : '30 வருட அனுபவமும் DDDM தகுதியும் கொண்ட Esther அவர்களின் நேரடி பயிற்சி'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#831835] mb-2">{t.classesBadge}</p>
            <h2 className="font-display text-3xl sm:text-[2.4rem] font-semibold tracking-tight text-[#181412] leading-[1.15] mb-3">
              {t.classesTitle}
            </h2>
            <p className="font-display text-lg sm:text-xl font-medium text-[#292320] mb-4">
              {t.classesHeadline}
            </p>
            <p className="text-base sm:text-lg text-[#4A433E] leading-[1.7] mb-4">
              {t.classesDescription}
            </p>
            <p className="text-sm sm:text-[15px] font-medium text-[#181412] leading-relaxed mb-7">
              {t.classesCredential}
            </p>

            <div className="p-4 bg-white border border-stone-200 rounded-lg mb-8">
              <p className="text-xs font-medium text-stone-500 mb-1">
                {lang === 'en' ? 'தமிழ் சுருக்கம்' : 'English Overview'}
              </p>
              <p className="text-sm text-stone-700 leading-relaxed">
                {lang === 'en'
                  ? TRANSLATIONS.ta.classesDescription
                  : TRANSLATIONS.en.classesDescription}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() =>
                  topicsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className={`w-full sm:w-auto px-5 py-3 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_LIGHT}`}
              >
                {t.classesLearnMore}
              </button>
              <button
                type="button"
                onClick={() => handleEnquireTopic()}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_PRIMARY}`}
              >
                <span>{t.classesEnquireNow}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-10 sm:pt-14">
          <div ref={topicsRef} className="lg:col-span-7">
            <div className="mb-6">
              <h3 className="font-display text-2xl font-semibold text-stone-900 mb-2">
                {t.classesTopicsHeading}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {t.classesTopicsNote}
              </p>
            </div>

            <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl bg-white overflow-hidden">
              {visibleClasses.map((cls, idx) => {
                const topicTitle = lang === 'en' ? cls.title : cls.titleTa || cls.title;
                const topicSummary =
                  lang === 'en' ? cls.summary : cls.summaryTa || cls.summary;
                const isSelected = selectedTopic === cls.title;

                return (
                  <div
                    key={cls.id}
                    className={`p-5 sm:p-6 transition-colors ${
                      isSelected ? 'bg-rose-50/40' : 'hover:bg-stone-50/70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500 mb-1.5">
                          <span className="font-mono text-rose-900 font-medium tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-emerald-800">{cls.level}</span>
                          {cls.schedule && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{cls.schedule}</span>
                            </>
                          )}
                        </div>

                        <h4 className="font-display text-lg font-semibold text-stone-900 mb-1.5">
                          {topicTitle}
                        </h4>
                        <p className="text-sm text-stone-600 leading-relaxed">
                          {topicSummary}
                        </p>
                      </div>

                      <div className="shrink-0 w-full sm:w-auto pt-1 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => handleEnquireTopic(cls.title)}
                          className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                            isSelected ? GLASS_BTN_PRIMARY_ACTIVE : GLASS_BTN_PRIMARY
                          }`}
                        >
                          {isSelected && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                          )}
                          <span>{t.classesTopicEnquireBtn}</span>
                          {!isSelected && (
                            <ArrowRight className="w-3.5 h-3.5 text-rose-100/90 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div id="training-enquiry-form" ref={formRef} className="lg:col-span-5 scroll-mt-24">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 shadow-xs">
              <h3 className="font-display text-2xl font-semibold text-stone-900 mb-2">
                {t.classesFormTitle}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed mb-6">
                {t.classesFormSubtitle}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                  {formError && (
                    <div
                      role="alert"
                      className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-900"
                    >
                      {formError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="training-student-name"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      {t.fieldStudentName} *
                    </label>
                    <input
                      ref={nameInputRef}
                      id="training-student-name"
                      type="text"
                      required
                      maxLength={100}
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder={lang === 'en' ? 'e.g. Kavitha Raj' : 'உதா. கவிதா ராஜ்'}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-900/20 focus:border-rose-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="training-mobile"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      {t.fieldMobile} *
                    </label>
                    <input
                      id="training-mobile"
                      type="tel"
                      required
                      maxLength={20}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="84384 18377"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-900/20 focus:border-rose-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="training-topic"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      {t.fieldInterestedTraining} *
                    </label>
                    <select
                      id="training-topic"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-900/20 focus:border-rose-900"
                    >
                      {visibleClasses.map((cls) => (
                        <option key={cls.id} value={cls.title}>
                          {lang === 'en'
                            ? cls.title
                            : `${cls.titleTa || cls.title} (${cls.title})`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="training-start-date"
                        className="block text-xs font-medium text-stone-700 mb-1.5"
                      >
                        {t.fieldPreferredDate}
                      </label>
                      <input
                        id="training-start-date"
                        type="date"
                        value={preferredStartDate}
                        onChange={(e) => setPreferredStartDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-900/20 focus:border-rose-900"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="training-experience"
                        className="block text-xs font-medium text-stone-700 mb-1.5"
                      >
                        {t.fieldExperience}
                      </label>
                      <select
                        id="training-experience"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-900/20 focus:border-rose-900"
                      >
                        <option value="none">
                          {lang === 'en'
                            ? 'Complete Beginner'
                            : 'அனுபவம் இல்லை (புதியவர்)'}
                        </option>
                        <option value="beginner">
                          {lang === 'en'
                            ? 'Basic Machine Knowledge'
                            : 'அடிப்படை இயந்திர அறிவு'}
                        </option>
                        <option value="intermediate">
                          {lang === 'en'
                            ? 'Knows Simple Stitching'
                            : 'சாதாரண தையல் தெரியும்'}
                        </option>
                        <option value="experienced">
                          {lang === 'en'
                            ? 'Looking for Advanced Skills'
                            : 'மேம்பட்ட பயிற்சி தேவை'}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="training-notes"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      {t.fieldAdditionalReq}
                    </label>
                    <textarea
                      id="training-notes"
                      rows={3}
                      maxLength={600}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'Preferred timings (morning/afternoon), questions on fees or duration...'
                          : 'விரும்பும் நேரம் (காலை / மதியம்), கட்டணம் அல்லது கால அளவு பற்றிய கேள்விகள்...'
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-900/20 focus:border-rose-900 resize-y"
                    />
                  </div>

                  <div className="pt-2 space-y-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`w-full px-5 py-3 text-sm sm:text-base font-medium rounded-xl disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
                    >
                      {submitting ? t.submittingBtn : t.submitTrainingBtn}
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl ${GLASS_BTN_EMERALD}`}
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{t.whatsappEnquiryBtn}</span>
                    </a>
                  </div>
                </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
