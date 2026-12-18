import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Scissors } from 'lucide-react';
import {
  CORE_SERVICES,
  REF_IMAGES,
  SPECIALTY_CUTS,
  TRANSLATIONS,
} from '../data/catalogData';
import { GLASS_BTN_LIGHT, GLASS_BTN_PRIMARY, GLASS_BTN_ROSE } from '../lib/buttonStyles';
import type { Language, TailoringServiceItem } from '../types';

interface ServicesSectionProps {
  lang: Language;
  services?: TailoringServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  lang,
  services,
  onSelectService,
}) => {
  const t = TRANSLATIONS[lang];
  const activeServices = useMemo(() => {
    const source = services ?? CORE_SERVICES;
    return source.filter((s) => s.isActive !== false && s.kind !== 'specialty');
  }, [services]);

  const activeSpecialties = useMemo(() => {
    if (services) {
      return services.filter((s) => s.isActive !== false && s.kind === 'specialty');
    }
    return SPECIALTY_CUTS.map((cut, idx) => ({
      id: cut.id,
      kind: 'specialty' as const,
      number: String(idx + 1).padStart(2, '0'),
      titleEn: cut.titleEn,
      titleTa: cut.titleTa,
      descriptionEn: '',
      descriptionTa: '',
      turnaroundEn: 'Custom Specialty',
      turnaroundTa: 'சிறப்பு தையல்',
      inquiryType: 'Traditional & Festive Wear' as const,
      sortOrder: 100 + idx,
      isActive: true,
    }));
  }, [services]);

  const [selectedTitle, setSelectedTitle] = useState<string>(
    activeServices[0]?.titleEn || activeSpecialties[0]?.titleEn || ''
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [uniformImgErr, setUniformImgErr] = useState(false);
  const [gownImgErr, setGownImgErr] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const firstTitle =
      activeServices[0]?.titleEn || activeSpecialties[0]?.titleEn || '';
    if (firstTitle && !selectedTitle) {
      setSelectedTitle(firstTitle);
    }
  }, [activeServices, activeSpecialties, selectedTitle]);

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setDropdownOpen(true);
  };

  const scheduleCloseMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setDropdownOpen(false), 150);
  };

  const allOptions = useMemo(
    () => [
      ...activeServices.map((svc) => ({
        id: svc.id,
        titleEn: svc.titleEn,
        titleTa: svc.titleTa,
        meta: lang === 'en' ? svc.turnaroundEn : svc.turnaroundTa,
        group: 'core' as const,
      })),
      ...activeSpecialties.map((cut) => ({
        id: cut.id,
        titleEn: cut.titleEn,
        titleTa: cut.titleTa,
        meta:
          lang === 'en'
            ? cut.turnaroundEn || 'Custom Specialty'
            : cut.turnaroundTa || 'சிறப்பு தையல்',
        group: 'specialty' as const,
      })),
    ],
    [activeServices, activeSpecialties, lang]
  );

  const currentOption =
    allOptions.find((o) => o.titleEn === selectedTitle) ?? allOptions[0];

  return (
    <section id="services" className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-10 sm:mb-12">
          <div className="min-w-0 flex-1 max-w-2xl">
            <p className="text-sm font-semibold text-[#831835] mb-2">{t.servicesKicker}</p>
            <h2 className="font-display text-3xl sm:text-[2.4rem] font-semibold tracking-tight text-[#181412] leading-[1.15] mb-4">
              {t.servicesTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#4A433E] leading-[1.65]">
              {t.servicesSubtitle}
            </p>
          </div>

          <div className="w-full lg:w-[430px] p-4 sm:p-5 bg-[#FBF9F6] border border-stone-200 rounded-2xl space-y-2.5 shrink-0">
            <span className="block text-xs sm:text-sm font-semibold text-[#181412]">
              {t.servicesDropdownLabel}
            </span>
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
              <div
                ref={dropdownRef}
                onMouseEnter={openMenu}
                onMouseLeave={scheduleCloseMenu}
                className="relative flex-1 min-w-0"
              >
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="listbox"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm rounded-xl cursor-pointer ${GLASS_BTN_LIGHT} ${
                    dropdownOpen ? '!border-[#831835] ring-2 ring-[#831835]/20' : ''
                  }`}
                >
                  <span className="truncate font-medium">
                    {currentOption
                      ? lang === 'en'
                        ? currentOption.titleEn
                        : currentOption.titleTa
                      : ''}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                      dropdownOpen ? 'rotate-180 text-[#831835]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen && (
                  <div
                    role="listbox"
                    onMouseEnter={openMenu}
                    onMouseLeave={scheduleCloseMenu}
                    className="absolute left-0 right-0 sm:w-[400px] max-w-[calc(100vw-2rem)] top-full pt-2 z-30"
                  >
                    <div className="bg-white border border-stone-200 rounded-2xl shadow-xl shadow-stone-900/10 max-h-80 overflow-y-auto p-2 space-y-1">
                      <p className="px-2.5 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                        {lang === 'en' ? 'Core Tailoring Services' : 'முக்கிய சேவைகள்'}
                      </p>
                      {allOptions
                        .filter((o) => o.group === 'core')
                        .map((opt) => {
                          const isSelected = opt.titleEn === selectedTitle;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedTitle(opt.titleEn);
                                setDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-[13px] transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                isSelected
                                  ? 'bg-[#831835] text-white font-medium'
                                  : 'text-stone-700 hover:bg-[#831835]/5 hover:text-[#831835]'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="truncate">
                                  {lang === 'en' ? opt.titleEn : opt.titleTa}
                                </p>
                                <p
                                  className={`text-[11px] mt-0.5 ${
                                    isSelected ? 'text-rose-100' : 'text-stone-400'
                                  }`}
                                >
                                  {opt.meta}
                                </p>
                              </div>
                              {isSelected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}

                      <p className="px-2.5 pt-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400 border-t border-stone-100">
                        {lang === 'en' ? 'Specialty Cuts & Styles' : 'சிறப்பு மாடல்கள்'}
                      </p>
                      {allOptions
                        .filter((o) => o.group === 'specialty')
                        .map((opt) => {
                          const isSelected = opt.titleEn === selectedTitle;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedTitle(opt.titleEn);
                                setDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-[13px] transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                isSelected
                                  ? 'bg-[#831835] text-white font-medium'
                                  : 'text-stone-700 hover:bg-[#831835]/5 hover:text-[#831835]'
                              }`}
                            >
                              <span className="truncate">
                                {lang === 'en' ? opt.titleEn : opt.titleTa}
                              </span>
                              {isSelected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectService(selectedTitle)}
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_PRIMARY}`}
              >
                <span>{t.servicesDropdownBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Two Spotlight Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <article className="grid grid-cols-1 sm:grid-cols-12 bg-[#FBF9F6] border border-stone-200 rounded-2xl overflow-hidden hover:border-stone-300 transition-colors">
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-stone-100 overflow-hidden">
              {uniformImgErr ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-stone-500">
                  <Scissors className="w-8 h-8 text-[#831835] mb-2" />
                  <span className="text-xs font-medium">School Uniforms & Pinafore</span>
                </div>
              ) : (
                <img
                  src={REF_IMAGES.schoolUniformPinafore}
                  alt="Custom Madurai school uniforms, box-pleated pinafore, and uniform shirt stitched at Esther Ladies Tailor"
                  referrerPolicy="no-referrer"
                  onError={() => setUniformImgErr(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#831835] mb-1.5">
                  {lang === 'en'
                    ? 'Madurai Schools · Custom Uniform Stitching'
                    : 'மதுரை பள்ளிகள் · தனிப்பயன் சீருடை தையல்'}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#181412] mb-2.5">
                  {lang === 'en'
                    ? 'All Types of School Uniforms & Pinafores'
                    : 'அனைத்து வகை பள்ளி சீருடைகள் & பினாஃபோர்'}
                </h3>
                <p className="text-[15px] text-[#4A433E] leading-relaxed mb-4">
                  {lang === 'en'
                    ? 'Accurate measurements for box-pleated pinafores, divided skirts, crisp uniform shirts, girls chudidhars, and house uniforms across all Madurai schools.'
                    : 'மதுரையில் உள்ள அனைத்துப் பள்ளிகளுக்குமான மடிப்பு பினாஃபோர், ஸ்கர்ட், சட்டை மற்றும் மாணவியர் சுடிதார் சீருடைகள் உறுதியாகத் தைக்கப்படும்.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSelectService('All Types of School Uniforms & Pinafore (Madurai)')
                }
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer self-start ${GLASS_BTN_ROSE}`}
              >
                <span>{t.servicesBookCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="grid grid-cols-1 sm:grid-cols-12 bg-[#FBF9F6] border border-stone-200 rounded-2xl overflow-hidden hover:border-stone-300 transition-colors">
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#F3EFEA] overflow-hidden">
              {gownImgErr ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-stone-500">
                  <Scissors className="w-8 h-8 text-[#831835] mb-2" />
                  <span className="text-xs font-medium">Saree-Converted Gown</span>
                </div>
              ) : (
                <img
                  src={REF_IMAGES.maroonPattuGown}
                  alt="Maroon and gold zari pattu saree converted into a full-length custom gown at Esther Ladies Tailor"
                  referrerPolicy="no-referrer"
                  onError={() => setGownImgErr(true)}
                  className="w-full h-full object-contain p-2"
                />
              )}
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#831835] mb-1.5">
                  {lang === 'en'
                    ? 'Saree Upcycling · All-State Blouse Cuts'
                    : 'சேலை கவுன் & அனைத்து மாநில பிளவுஸ்'}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#181412] mb-2.5">
                  {lang === 'en'
                    ? 'Saree-Converted Gowns & All-State Blouse Stitching'
                    : 'சேலை கவுன் & அனைத்து மாநில பிளவுஸ் தையல்'}
                </h3>
                <p className="text-[15px] text-[#4A433E] leading-relaxed mb-4">
                  {lang === 'en'
                    ? 'Convert silk sarees into flared long gowns or choose any state blouse style—Katori, Princess Cut, Cross-Cut, Boat Neck, or Bridal Padded.'
                    : 'பட்டு சேலைகளை அழகிய லாங் கவுனாக மாற்றவும், கட்டோரி, பிரின்சஸ் கட், கிராஸ் கட் உள்ளிட்ட அனைத்து மாநில பிளவுஸ் தையலும் செய்யப்படும்.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectService('Saree-Converted Long Gown & Pattu Gown')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer self-start ${GLASS_BTN_ROSE}`}
              >
                <span>{t.servicesBookCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* 8 Core Tailoring Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {activeServices.map((svc) => {
            const title = lang === 'en' ? svc.titleEn : svc.titleTa;
            const desc = lang === 'en' ? svc.descriptionEn : svc.descriptionTa;
            const turnaround = lang === 'en' ? svc.turnaroundEn : svc.turnaroundTa;
            return (
              <article
                key={svc.id}
                className="flex flex-col justify-between p-6 bg-[#FBF9F6] border border-stone-200 rounded-2xl hover:border-[#831835]/35 hover:bg-white transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4 text-xs font-medium text-stone-500">
                    <span className="font-mono font-semibold text-[#831835] tabular-nums">
                      {svc.number}
                    </span>
                    <span>{turnaround}</span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#181412] mb-3 leading-snug">
                    {title}
                  </h3>
                  <p className="text-[15px] text-[#4A433E] leading-relaxed mb-6">{desc}</p>
                </div>

                <div className="pt-4 border-t border-stone-200/80">
                  <button
                    type="button"
                    onClick={() => onSelectService(svc.titleEn)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer ${GLASS_BTN_ROSE}`}
                  >
                    <span>{t.servicesBookCta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
