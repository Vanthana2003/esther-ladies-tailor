import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import {
  CORE_SERVICES,
  SPECIALTY_CUTS,
  TRANSLATIONS,
} from '../data/catalogData';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import {
  GLASS_BTN_EMERALD,
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
} from '../lib/buttonStyles';
import {
  generateDraftToken,
  generateId,
  savePublicInquiry,
} from '../services/atelierStore';
import type {
  InquiryRecord,
  InquiryType,
  Language,
  StudioSettings,
  TailoringServiceItem,
} from '../types';
import { useToast } from './ToastProvider';

interface BookingSectionProps {
  lang: Language;
  shopSettings: StudioSettings;
  services?: TailoringServiceItem[];
  preselectedService: string;
  preselectedMeasurement?: string;
  focusSignal?: number;
  onInquirySaved?: (record: InquiryRecord) => void;
}

const MEASUREMENT_LABELS: Record<string, string> = {
  visit_shop: 'In-Shop Body Measurement',
  sample_garment: 'Sample Blouse / Dress Drop-off',
  whatsapp_measurements: 'WhatsApp / Phone Measurements',
  international_video: 'International Video Call & Courier',
  home_pickup: 'Madurai Local Pickup / Drop Enquiry',
};

function resolveInquiryTypeForService(
  serviceTitle: string,
  allServices?: TailoringServiceItem[]
): InquiryType {
  const matched = allServices?.find((s) => s.titleEn === serviceTitle);
  if (matched?.inquiryType) return matched.inquiryType;
  const lower = serviceTitle.toLowerCase();
  if (lower.includes('bridal') || lower.includes('aari') || lower.includes('gown')) {
    return 'Bridal & Couture Fitting';
  }
  if (lower.includes('alteration') || lower.includes('finishing')) {
    return 'Precision Alterations';
  }
  if (
    lower.includes('uniform') ||
    lower.includes('chudidhar') ||
    lower.includes('salwar')
  ) {
    return 'Custom Everyday & Suits';
  }
  return 'Traditional & Festive Wear';
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  lang,
  shopSettings,
  services,
  preselectedService,
  preselectedMeasurement,
  focusSignal = 0,
  onInquirySaved,
}) => {
  const t = TRANSLATIONS[lang];
  const { showToast } = useToast();
  const activeCoreServices = (services ?? CORE_SERVICES).filter(
    (s) => s.isActive !== false && s.kind !== 'specialty'
  );
  const activeSpecialtyCuts = services
    ? services.filter((s) => s.isActive !== false && s.kind === 'specialty')
    : SPECIALTY_CUTS;

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [serviceType, setServiceType] = useState(
    preselectedService || activeCoreServices[0]?.titleEn || ''
  );
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState('');
  const [measurementPreference, setMeasurementPreference] = useState(
    preselectedMeasurement || 'visit_shop'
  );
  const [garmentDetails, setGarmentDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Smart auto-save for partial leads
  const draftIdRef = useRef<string>(generateId('inq'));
  const draftTokenRef = useRef<string>(generateDraftToken());
  const createdInFirestoreRef = useRef<boolean>(false);
  const debounceRef = useRef<number | null>(null);
  const isSubmittingRef = useRef<boolean>(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setServiceType(preselectedService);
    }
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedMeasurement) {
      setMeasurementPreference(preselectedMeasurement);
    }
  }, [preselectedMeasurement]);

  useEffect(() => {
    if (focusSignal > 0) {
      const timer = window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [focusSignal]);

  const buildNotesPayload = () => {
    const methodLabel =
      MEASUREMENT_LABELS[measurementPreference] || measurementPreference;
    return `Measurement: ${methodLabel}${
      garmentDetails.trim() ? ` | ${garmentDetails.trim()}` : ''
    }`;
  };

  useEffect(() => {
    if (isSubmittingRef.current || !shopSettings.autoSaveEnabled) return;
    const hasContent =
      customerName.trim().length >= 2 ||
      mobileNumber.replace(/\D/g, '').length >= 6 ||
      garmentDetails.trim().length >= 4;
    if (!hasContent) return;

    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      if (isSubmittingRef.current) return;
      const res = await savePublicInquiry({
        id: draftIdRef.current,
        clientDraftToken: draftTokenRef.current,
        name: customerName,
        phone: mobileNumber,
        email: '',
        inquiryType: resolveInquiryTypeForService(serviceType, services),
        selectedClassOrService: serviceType,
        preferredDate: preferredDeliveryDate,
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
    customerName,
    mobileNumber,
    serviceType,
    preferredDeliveryDate,
    measurementPreference,
    garmentDetails,
    shopSettings.autoSaveEnabled,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanDigits = mobileNumber.replace(/\D/g, '');
    if (customerName.trim().length < 2) {
      setFormError(
        lang === 'en'
          ? 'Please enter your name (at least 2 characters).'
          : 'உங்கள் பெயரை உள்ளிடவும்.'
      );
      return;
    }
    if (cleanDigits.length < 8) {
      setFormError(
        lang === 'en'
          ? 'Please enter a valid 8–15 digit mobile number.'
          : 'சரியான கைபேசி எண்ணை உள்ளிடவும்.'
      );
      return;
    }

    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    isSubmittingRef.current = true;
    setSubmitting(true);
    try {
      const cleanName = customerName.trim();
      const chosenService = serviceType;
      const res = await savePublicInquiry({
        id: draftIdRef.current,
        clientDraftToken: draftTokenRef.current,
        name: cleanName,
        phone: mobileNumber,
        email: '',
        inquiryType: resolveInquiryTypeForService(chosenService, services),
        selectedClassOrService: chosenService,
        preferredDate: preferredDeliveryDate,
        notes: buildNotesPayload(),
        formStatus: 'Submitted',
        existsInFirestore: createdInFirestoreRef.current,
      });
      if (res.createdInFirestore) {
        createdInFirestoreRef.current = true;
      }
      onInquirySaved?.(res.record);

      showToast({
        title: t.orderSuccessTitle,
        description: `${cleanName} · ${chosenService}`,
      });
      setCustomerName('');
      setMobileNumber('');
      setPreferredDeliveryDate('');
      setGarmentDetails('');

      draftIdRef.current = generateId('inq');
      draftTokenRef.current = generateDraftToken();
      createdInFirestoreRef.current = false;
    } catch {
      setFormError(
        lang === 'en'
          ? 'Unable to save service booking. Please try again.'
          : 'சேவை பதிவைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
      );
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  const whatsappText = [
    'Hello Esther Ladies Tailor, I want to book a tailoring service.',
    customerName.trim() ? `Customer: ${customerName.trim()}` : '',
    mobileNumber.trim() ? `Mobile: ${mobileNumber.trim()}` : '',
    `Service: ${serviceType}`,
    `Measurement Method: ${MEASUREMENT_LABELS[measurementPreference] || measurementPreference}`,
    preferredDeliveryDate ? `Needed By: ${preferredDeliveryDate}` : '',
    garmentDetails.trim() ? `Details: ${garmentDetails.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = buildWhatsAppUrl(shopSettings.whatsappNumber, whatsappText);

  return (
    <section
      id="book-service"
      className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-white border-b border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 sm:gap-8">
            <div>
              <p className="text-sm font-semibold text-[#831835] mb-2">
                {lang === 'en' ? 'Custom Tailoring Services' : 'வாடிக்கையாளர் தையல் சேவை'}
              </p>
              <h2 className="font-display text-2xl sm:text-[2.4rem] font-semibold tracking-tight text-[#181412] leading-[1.15] mb-3 sm:mb-4">
                {t.orderSectionTitle}
              </h2>
              <p className="text-sm sm:text-lg text-[#4A433E] leading-[1.65]">
                {t.orderSectionSubtitle}
              </p>
            </div>

            <div className="bg-[#FBF9F6] border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {lang === 'en' ? 'How Your Service Works' : 'சேவை பதிவு செயல்முறை'}
                </p>
                <ol className="space-y-4 text-sm sm:text-[15px] text-stone-700 leading-relaxed">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#831835] pt-1 tabular-nums">
                      01
                    </span>
                    <span>
                      {lang === 'en'
                        ? 'Choose your blouse, saree gown, Aari work, school uniform, or international courier service.'
                        : 'பிளவுஸ், சேலை கவுன், ஆரி வேலை, பள்ளி சீருடை அல்லது வெளிநாட்டு சேவையைத் தேர்வு செய்யுங்கள்.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#831835] pt-1 tabular-nums">
                      02
                    </span>
                    <span>
                      {lang === 'en'
                        ? 'Visit our Madurai workshop, drop off a sample garment, or book a guided video measurement session.'
                        : 'மதுரை கடைக்கு நேரில் வந்து அளவு கொடுக்கலாம் அல்லது வீடியோ கால் மூலம் அளவு வழங்கலாம்.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#831835] pt-1 tabular-nums">
                      03
                    </span>
                    <span>
                      {lang === 'en'
                        ? 'Receive clean finishing, fit verification, and on-time shop pickup or global dispatch.'
                        : 'நேர்த்தியான பினிஷிங், அளவு சரிபார்ப்பு மற்றும் குறித்த நேரத்தில் டெலிவரி.'}
                    </span>
                  </li>
                </ol>
              </div>

              <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href={`tel:${shopSettings.phone.replace(/\s+/g, '')}`}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl ${GLASS_BTN_LIGHT}`}
                >
                  <Phone className="w-3.5 h-3.5 text-[#831835]" aria-hidden="true" />
                  <span className="tabular-nums">{shopSettings.phone}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl ${GLASS_BTN_EMERALD}`}
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'WhatsApp Shop' : 'WhatsApp தொடர்பு'}</span>
                </a>
              </div>
            </div>
          </div>

          <div id="booking-form-card" className="lg:col-span-7 flex scroll-mt-24">
            <div className="w-full bg-[#FBF9F6] border border-stone-200 rounded-2xl p-5 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                  {formError && (
                    <div
                      role="alert"
                      className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs sm:text-sm text-rose-900"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="order-customer-name"
                        className="block text-xs sm:text-sm font-medium text-stone-700 mb-1.5"
                      >
                        {lang === 'en' ? 'Customer Name *' : 'வாடிக்கையாளர் பெயர் *'}
                      </label>
                      <input
                        ref={nameInputRef}
                        id="order-customer-name"
                        type="text"
                        required
                        maxLength={100}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={lang === 'en' ? 'Your full name' : 'உங்கள் பெயர்'}
                        className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-white border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="order-mobile"
                        className="block text-xs sm:text-sm font-medium text-stone-700 mb-1.5"
                      >
                        {t.fieldMobile} *
                      </label>
                      <input
                        id="order-mobile"
                        type="tel"
                        required
                        maxLength={20}
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="84384 18377"
                        className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-white border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="order-service"
                        className="block text-xs sm:text-sm font-medium text-stone-700 mb-1.5"
                      >
                        {lang === 'en' ? 'Tailoring Service *' : 'தையல் சேவை *'}
                      </label>
                      <select
                        id="order-service"
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-white border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835]"
                      >
                        {activeCoreServices.map((svc) => (
                          <option key={svc.id} value={svc.titleEn}>
                            {lang === 'en'
                              ? svc.titleEn
                              : `${svc.titleTa} (${svc.titleEn})`}
                          </option>
                        ))}
                        {activeSpecialtyCuts.map((cut) => (
                          <option key={cut.id} value={cut.titleEn}>
                            {lang === 'en'
                              ? cut.titleEn
                              : `${cut.titleTa} (${cut.titleEn})`}
                          </option>
                        ))}
                        {!activeCoreServices.some((s) => s.titleEn === serviceType) &&
                          !activeSpecialtyCuts.some((c) => c.titleEn === serviceType) &&
                          serviceType && (
                            <option value={serviceType}>{serviceType}</option>
                          )}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="order-delivery-date"
                        className="block text-xs sm:text-sm font-medium text-stone-700 mb-1.5"
                      >
                        {lang === 'en' ? 'Preferred Delivery Date' : 'தேவைப்படும் தேதி'}
                      </label>
                      <input
                        id="order-delivery-date"
                        type="date"
                        value={preferredDeliveryDate}
                        onChange={(e) => setPreferredDeliveryDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-white border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-measurement"
                      className="block text-xs sm:text-sm font-medium text-stone-700 mb-1.5"
                    >
                      {lang === 'en' ? 'Measurement Preference' : 'அளவு எடுக்கும் முறை'}
                    </label>
                    <select
                      id="order-measurement"
                      value={measurementPreference}
                      onChange={(e) => setMeasurementPreference(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-white border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835]"
                    >
                      <option value="visit_shop">
                        {lang === 'en'
                          ? 'In-Shop Body Measurement (Visit Our Shop)'
                          : 'கடைக்கு நேரில் வந்து உடல் அளவு கொடுக்கிறேன்'}
                      </option>
                      <option value="sample_garment">
                        {lang === 'en'
                          ? 'Drop Off Best-Fitting Sample Blouse / Dress'
                          : 'சரியான அளவுள்ள மாதிரி பிளவுஸ் / உடை கொடுக்கிறேன்'}
                      </option>
                      <option value="whatsapp_measurements">
                        {lang === 'en'
                          ? 'Send Measurements via WhatsApp / Phone Call'
                          : 'WhatsApp அல்லது போன் மூலம் அளவு விவரம் அனுப்புகிறேன்'}
                      </option>
                      <option value="international_video">
                        {lang === 'en'
                          ? 'International Video Call & Worldwide Courier Order'
                          : 'வெளிநாட்டு வீடியோ கால் அளவெடுப்பு & கூரியர் டெலிவரி'}
                      </option>
                      <option value="home_pickup">
                        {lang === 'en'
                          ? 'Enquire About Local Pickup / Fitting Drop (Madurai)'
                          : 'மதுரைக்குள் பிக்-அப் / டிராப் வசதி குறித்து விசாரிக்கவும்'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="order-details"
                      className="block text-xs sm:text-sm font-medium text-stone-700 mb-1.5"
                    >
                      {lang === 'en'
                        ? 'Fabric & Design Notes'
                        : 'துணி மற்றும் டிசைன் விவரங்கள்'}
                    </label>
                    <textarea
                      id="order-details"
                      rows={3}
                      maxLength={600}
                      value={garmentDetails}
                      onChange={(e) => setGarmentDetails(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'Saree blouse lining, sleeve length, neck style, country/shipping city (if international), or number of garments...'
                          : 'லைனிங், கை நீளம், கழுத்து மாடல், வெளிநாட்டு டெலிவரி நாடு/நகரம் போன்ற விவரங்கள்...'
                      }
                      className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-white border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835] resize-y"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`w-full sm:w-auto px-6 py-3 text-sm sm:text-base font-medium rounded-xl disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
                    >
                      {submitting
                        ? lang === 'en'
                          ? 'Submitting...'
                          : 'பதிவு செய்யப்படுகிறது...'
                        : t.orderSubmitBtn}
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-medium rounded-xl ${GLASS_BTN_EMERALD}`}
                    >
                      <MessageCircle
                        className="w-4 h-4 text-white"
                        aria-hidden="true"
                      />
                      <span>
                        {lang === 'en' ? 'Send via WhatsApp' : 'WhatsApp-ல் அனுப்ப'}
                      </span>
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
