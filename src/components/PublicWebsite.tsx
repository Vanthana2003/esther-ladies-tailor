import React, { useEffect, useState } from 'react';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { User } from 'firebase/auth';
import { DEFAULT_FOOTER_QUICK_LINKS } from '../data/sampleData';
import { TRANSLATIONS } from '../data/catalogData';
import { GLASS_BTN_DARK, GLASS_BTN_EMERALD } from '../lib/buttonStyles';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import type {
  ChatbotConfig,
  ChatLogRecord,
  CustomerReviewItem,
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
} from '../types';
import { AboutSection } from './AboutSection';
import { BookingSection } from './BookingSection';
import { BrandLogo } from './BrandLogo';
import { ClassesSection } from './ClassesSection';
import { GallerySection } from './GallerySection';
import { HeroSection } from './HeroSection';
import { InternationalOrdersSection } from './InternationalOrdersSection';
import { PublicHeader } from './PublicHeader';
import { ServicesSection } from './ServicesSection';
import { ShopReviewsAndMap } from './ShopReviewsAndMap';
import { StitchAssistant } from './StitchAssistant';

interface PublicWebsiteProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  user: User | null;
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
  onNavigateAdmin: () => void;
  onInquirySaved?: (record: InquiryRecord) => void;
  onChatLogged?: (record: ChatLogRecord) => void;
  onTrackPageView?: (pageName: string) => void;
}

const SECTION_PAGE_LABELS: Record<string, string> = {
  top: 'Home',
  about: 'About',
  services: 'Services',
  classes: 'Tailoring Classes',
  gallery: 'Gallery',
  'international-orders': 'International Orders',
  'location-reviews': 'Shop & Map',
  'book-service': 'Book Service',
  'booking-form-card': 'Book Service',
};

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  lang,
  onChangeLang,
  user,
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
  onNavigateAdmin,
  onInquirySaved,
  onChatLogged,
  onTrackPageView,
}) => {
  const [preselectedService, setPreselectedService] = useState('');
  const [preselectedMeasurement, setPreselectedMeasurement] = useState<
    string | undefined
  >(undefined);
  const [bookingFocusSignal, setBookingFocusSignal] = useState(0);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!onTrackPageView || typeof IntersectionObserver === 'undefined') return;
    const sectionIds = [
      'top',
      'about',
      'services',
      'classes',
      'gallery',
      'international-orders',
      'location-reviews',
      'book-service',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const label = SECTION_PAGE_LABELS[entry.target.id];
            if (label) {
              onTrackPageView(label);
            }
          }
        }
      },
      { threshold: 0.35 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [onTrackPageView]);

  const scrollToSection = (sectionId: string) => {
    const label = SECTION_PAGE_LABELS[sectionId];
    if (label) onTrackPageView?.(label);
    window.setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 40);
  };

  const scrollToBookingForm = () => {
    scrollToSection('booking-form-card');
    setBookingFocusSignal((c) => c + 1);
  };

  const handleSelectServiceAndBook = (
    serviceTitle: string,
    measurementMethod?: string
  ) => {
    setPreselectedService(serviceTitle);
    setPreselectedMeasurement(measurementMethod);
    scrollToBookingForm();
  };

  const footerHours =
    lang === 'en' ? settings.hours : settings.hoursTa || settings.hours;
  const footerAddress =
    lang === 'en' ? settings.address : settings.addressTa || settings.address;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#181412]">
      <PublicHeader
        lang={lang}
        studioName={settings.studioName}
        services={services}
        onNavigateSection={scrollToSection}
        onSelectService={(svcTitle) => handleSelectServiceAndBook(svcTitle)}
        onNavigateAdmin={onNavigateAdmin}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          siteContent={siteContent}
          highlights={siteItems.filter((b) => b.section === 'home_highlight' && b.isActive)}
          onChangeLang={onChangeLang}
          onBookService={scrollToBookingForm}
          onExploreClasses={() => scrollToSection('classes')}
        />

        <AboutSection
          lang={lang}
          shopSettings={settings}
          siteContent={siteContent}
          pillars={siteItems.filter((b) => b.section === 'about_pillar' && b.isActive)}
          onBookService={scrollToBookingForm}
          onBrowseServices={() => scrollToSection('services')}
        />

        <ServicesSection
          lang={lang}
          services={services}
          onSelectService={(svcTitle) => handleSelectServiceAndBook(svcTitle)}
        />

        <ClassesSection
          lang={lang}
          classes={classes}
          shopSettings={settings}
          onInquirySaved={onInquirySaved}
        />

        <GallerySection
          lang={lang}
          galleryItems={gallery}
          onRequestDesign={(designTitle) => handleSelectServiceAndBook(designTitle)}
        />

        <InternationalOrdersSection
          lang={lang}
          shopSettings={settings}
          siteContent={siteContent}
          steps={siteItems.filter((b) => b.section === 'intl_step' && b.isActive)}
          specialties={siteItems.filter((b) => b.section === 'intl_specialty' && b.isActive)}
          onBookInternationalOrder={() =>
            handleSelectServiceAndBook(
              'International / Foreign Custom Stitching & Courier Order',
              'international_video'
            )
          }
        />

        <ShopReviewsAndMap
          lang={lang}
          studioName={settings.studioName}
          address={settings.address}
          hours={footerHours}
          mapReviewsConfig={mapReviewsConfig}
          reviews={reviews}
        />

        <BookingSection
          lang={lang}
          shopSettings={settings}
          services={services}
          preselectedService={preselectedService}
          preselectedMeasurement={preselectedMeasurement}
          focusSignal={bookingFocusSignal}
          onInquirySaved={onInquirySaved}
        />
      </main>

      <footer className="bg-[#181412] text-stone-300 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-stone-800">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3.5">
                <BrandLogo size="md" />
                <div>
                  <p className="font-display text-xl font-semibold text-white">
                    {settings.studioName || t.brand}
                  </p>
                  <p className="text-xs text-amber-300/90 font-medium mt-0.5">
                    {lang === 'en'
                      ? footerConfig.badgeTaglineEn
                      : footerConfig.badgeTaglineTa || footerConfig.badgeTaglineEn}
                  </p>
                </div>
              </div>
              <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
                {lang === 'en'
                  ? footerConfig.studioNoteEn
                  : footerConfig.studioNoteTa || footerConfig.studioNoteEn}
              </p>
            </div>

            <div className="md:col-span-5">
              <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-6 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
                  {lang === 'en'
                    ? footerConfig.timingsHeadingEn
                    : footerConfig.timingsHeadingTa || footerConfig.timingsHeadingEn}
                </p>
                <div className="flex items-start gap-3 text-sm text-stone-200">
                  <Clock
                    className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{footerHours}</span>
                </div>
                <div className="flex items-start gap-3 text-sm text-stone-200">
                  <MapPin
                    className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{footerAddress}</span>
                </div>

                <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-medium tabular-nums ${GLASS_BTN_DARK}`}
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>{settings.phone}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      'Hello Esther Ladies Tailor, I would like to book a tailoring service.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-medium ${GLASS_BTN_EMERALD}`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                {lang === 'en'
                  ? footerConfig.exploreHeadingEn || 'Quick Links'
                  : footerConfig.exploreHeadingTa || footerConfig.exploreHeadingEn || 'விரைவு இணைப்புகள்'}
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-stone-300">
                {(footerConfig.quickLinks && footerConfig.quickLinks.length > 0
                  ? footerConfig.quickLinks
                  : DEFAULT_FOOTER_QUICK_LINKS
                )
                  .filter((link) => link.isActive !== false)
                  .map((link) => {
                    const label =
                      lang === 'en' ? link.labelEn : link.labelTa || link.labelEn;
                    const target = (link.target || '#top').trim();
                    const isBooking = target === '#booking-form-card';
                    if (target.startsWith('#')) {
                      const secId = target.slice(1) || 'top';
                      return (
                        <button
                          key={link.id}
                          type="button"
                          onClick={() =>
                            isBooking ? scrollToBookingForm() : scrollToSection(secId)
                          }
                          className={
                            isBooking
                              ? 'text-left text-amber-300 hover:text-amber-200 font-medium transition-colors cursor-pointer col-span-2 pt-1'
                              : 'text-left hover:text-white transition-colors cursor-pointer'
                          }
                        >
                          {isBooking ? `${label} →` : label}
                        </button>
                      );
                    }
                    if (/^(https?:\/\/|tel:|mailto:)/i.test(target)) {
                      const isExternal = /^https?:\/\//i.test(target);
                      return (
                        <a
                          key={link.id}
                          href={target}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          className="text-left hover:text-white transition-colors cursor-pointer"
                        >
                          {label}
                        </a>
                      );
                    }
                    return null;
                  })}
                {footerConfig.showAdminLink && (
                  <button
                    type="button"
                    onClick={onNavigateAdmin}
                    className="text-left text-stone-400 hover:text-white text-xs transition-colors cursor-pointer col-span-2 pt-1"
                  >
                    {t.navAdmin} →
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-500">
            <p>
              © {new Date().getFullYear()} {settings.studioName || t.brand} ·{' '}
              {lang === 'en'
                ? footerConfig.copyrightSuffixEn
                : footerConfig.copyrightSuffixTa || footerConfig.copyrightSuffixEn}
            </p>
            <p>
              {lang === 'en'
                ? footerConfig.specialtyStripEn
                : footerConfig.specialtyStripTa || footerConfig.specialtyStripEn}
            </p>
          </div>
        </div>
      </footer>

      <StitchAssistant
        lang={lang}
        user={user}
        chatbotConfig={chatbotConfig}
        services={services}
        classes={classes}
        settings={settings}
        onBookServiceFromChat={scrollToBookingForm}
        onChatLogged={onChatLogged}
      />
    </div>
  );
};
