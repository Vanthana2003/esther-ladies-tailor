import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Scissors, Shield, X } from 'lucide-react';
import { CORE_SERVICES, TRANSLATIONS } from '../data/catalogData';
import { GLASS_BTN_LIGHT, GLASS_BTN_PRIMARY } from '../lib/buttonStyles';
import type { Language, TailoringServiceItem } from '../types';
import { BrandLogo } from './BrandLogo';

interface PublicHeaderProps {
  lang: Language;
  studioName: string;
  services?: TailoringServiceItem[];
  onNavigateSection: (sectionId: string) => void;
  onSelectService: (serviceTitle: string) => void;
  onNavigateAdmin: () => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({
  lang,
  studioName,
  services,
  onNavigateSection,
  onSelectService,
  onNavigateAdmin,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];
  const sourceServices = services && services.length > 0 ? services : CORE_SERVICES;
  const activeServices = sourceServices.filter(
    (s) => s.isActive !== false && s.kind !== 'specialty'
  );

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const openServicesDropdown = () => {
    if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    setServicesDropdownOpen(true);
  };

  const scheduleCloseServicesDropdown = () => {
    if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = window.setTimeout(() => {
      setServicesDropdownOpen(false);
    }, 140);
  };

  const goSection = (sectionId: string) => {
    setMobileOpen(false);
    setServicesDropdownOpen(false);
    onNavigateSection(sectionId);
  };

  const chooseService = (serviceTitle: string) => {
    setServicesDropdownOpen(false);
    setMobileOpen(false);
    onSelectService(serviceTitle);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F6]/95 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            goSection('top');
          }}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-[15px] sm:text-xl font-semibold tracking-tight text-[#181412] min-w-0"
        >
          <BrandLogo size="sm" />
          <span className="truncate">{studioName || t.brand}</span>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] xl:text-sm font-medium text-stone-700"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              goSection('top');
            }}
            className="hover:text-[#831835] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navHome}
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              goSection('about');
            }}
            className="hover:text-[#831835] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navAbout}
          </a>

          <div
            className="relative"
            ref={dropdownRef}
            onMouseEnter={openServicesDropdown}
            onMouseLeave={scheduleCloseServicesDropdown}
          >
            <button
              type="button"
              aria-expanded={servicesDropdownOpen}
              aria-haspopup="menu"
              onClick={() => setServicesDropdownOpen((v) => !v)}
              className={`inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                servicesDropdownOpen
                  ? 'text-[#831835] font-semibold'
                  : 'hover:text-[#831835]'
              }`}
            >
              <span>{t.navServices}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  servicesDropdownOpen ? 'rotate-180 text-[#831835]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {servicesDropdownOpen && (
              <div
                role="menu"
                aria-label={t.navServices}
                onMouseEnter={openServicesDropdown}
                onMouseLeave={scheduleCloseServicesDropdown}
                className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[560px] z-50"
              >
                <div className="bg-white border border-stone-200 rounded-2xl shadow-xl shadow-stone-900/10 overflow-hidden">
                  <div className="px-4 py-3 bg-[#FBF9F6] border-b border-stone-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-stone-900">
                      <Scissors className="w-3.5 h-3.5 text-[#831835]" aria-hidden="true" />
                      <span>
                        {lang === 'en' ? 'Tailoring Specialties' : 'சிறப்பு தையல் சேவைகள்'}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => goSection('services')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#831835] hover:text-[#6B122A] cursor-pointer"
                    >
                      <span>{lang === 'en' ? 'Browse Section' : 'அனைத்தையும் பார்க்க'}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="p-3 grid grid-cols-2 gap-1.5 max-h-80 overflow-y-auto">
                    {activeServices.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        role="menuitem"
                        onClick={() => chooseService(svc.titleEn)}
                        className="group text-left p-2.5 rounded-xl border border-transparent hover:border-[#831835]/20 hover:bg-[#831835]/5 transition-all cursor-pointer flex items-start gap-2.5"
                      >
                        <span className="font-mono text-[11px] font-semibold text-[#831835]/75 group-hover:text-[#831835] pt-0.5 tabular-nums shrink-0">
                          {svc.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-stone-800 group-hover:text-[#831835] leading-snug">
                            {lang === 'en' ? svc.titleEn : svc.titleTa}
                          </p>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            {lang === 'en' ? svc.turnaroundEn : svc.turnaroundTa}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="px-4 py-2.5 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-3">
                    <span className="text-xs text-stone-600">
                      {lang === 'en'
                        ? 'Click any service to prefill your booking'
                        : 'சேவையைத் தேர்ந்தெடுத்து முன்பதிவு செய்யுங்கள்'}
                    </span>
                    <button
                      type="button"
                      onClick={() => goSection('booking-form-card')}
                      className="text-xs font-semibold text-[#831835] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {t.navCta} →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <a
            href="#international-orders"
            onClick={(e) => {
              e.preventDefault();
              goSection('international-orders');
            }}
            className="hover:text-[#831835] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navInternational}
          </a>
          <a
            href="#classes"
            onClick={(e) => {
              e.preventDefault();
              goSection('classes');
            }}
            className="hover:text-[#831835] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navClasses}
          </a>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              goSection('gallery');
            }}
            className="hover:text-[#831835] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navGallery}
          </a>
          <a
            href="#location-reviews"
            onClick={(e) => {
              e.preventDefault();
              goSection('location-reviews');
            }}
            className="hover:text-[#831835] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navLocationReviews}
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateAdmin();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            <Shield className="w-3.5 h-3.5 text-[#831835]" aria-hidden="true" />
            <span>{t.navAdmin}</span>
          </button>

          <button
            type="button"
            onClick={() => goSection('booking-form-card')}
            className={`hidden sm:inline-flex px-4 py-2 text-xs sm:text-sm font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            {t.navCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`lg:hidden p-2 rounded-xl cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-1.5 max-h-[calc(100vh-4rem)] overflow-y-auto shadow-lg">
          <button
            type="button"
            onClick={() => goSection('top')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {t.navHome}
          </button>
          <button
            type="button"
            onClick={() => goSection('about')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {t.navAbout}
          </button>

          <div>
            <button
              type="button"
              onClick={() => setMobileServicesExpanded((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
            >
              <span>{t.navServices}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileServicesExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {mobileServicesExpanded && (
              <div className="pl-4 pr-2 py-1 space-y-1 border-l border-stone-200 ml-3">
                <button
                  type="button"
                  onClick={() => goSection('services')}
                  className="block w-full text-left px-2.5 py-1.5 text-xs font-semibold text-[#831835] hover:bg-stone-50 rounded cursor-pointer"
                >
                  {lang === 'en' ? 'All Services' : 'அனைத்து சேவைகள்'}
                </button>
                {activeServices.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => chooseService(svc.titleEn)}
                    className="block w-full text-left px-2.5 py-1.5 text-xs text-stone-600 hover:bg-[#831835]/5 hover:text-[#831835] rounded cursor-pointer"
                  >
                    {lang === 'en' ? svc.titleEn : svc.titleTa}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => goSection('international-orders')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {t.navInternational}
          </button>
          <button
            type="button"
            onClick={() => goSection('classes')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {t.navClasses}
          </button>
          <button
            type="button"
            onClick={() => goSection('gallery')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {t.navGallery}
          </button>
          <button
            type="button"
            onClick={() => goSection('location-reviews')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {t.navLocationReviews}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateAdmin();
            }}
            className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-[#831835] hover:bg-rose-50/50 rounded-lg cursor-pointer"
          >
            {t.navAdmin}
          </button>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => goSection('booking-form-card')}
              className={`w-full py-3 px-4 text-sm font-semibold rounded-xl cursor-pointer ${GLASS_BTN_PRIMARY}`}
            >
              {t.navCta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
