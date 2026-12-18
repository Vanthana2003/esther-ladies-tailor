import React, { useState } from 'react';
import { ArrowRight, Globe, Scissors } from 'lucide-react';
import { REF_IMAGES, TRANSLATIONS } from '../data/catalogData';
import {
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
} from '../lib/buttonStyles';
import type { Language, SiteBlockItem, SiteSectionContent } from '../types';

interface HeroSectionProps {
  lang: Language;
  siteContent?: SiteSectionContent;
  highlights?: SiteBlockItem[];
  onChangeLang: (lang: Language) => void;
  onBookService: () => void;
  onExploreClasses: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  siteContent,
  highlights,
  onChangeLang,
  onBookService,
  onExploreClasses,
}) => {
  const [imgError, setImgError] = useState(false);
  const t = TRANSLATIONS[lang];

  const topTagline =
    lang === 'en'
      ? siteContent?.heroTopTaglineEn ||
        'Madurai Ladies Boutique · Worldwide Custom Orders & Practical Tailoring'
      : siteContent?.heroTopTaglineTa ||
        'மதுரை மகளிர் தையலகம் · வெளிநாட்டு ஆர்டர்கள் & நேரடி தையல் பயிற்சி';
  const heroKicker =
    lang === 'en'
      ? siteContent?.heroKickerEn || t.heroKicker
      : siteContent?.heroKickerTa || t.heroKicker;
  const heroTitle =
    lang === 'en'
      ? siteContent?.heroTitleEn || t.heroTitle
      : siteContent?.heroTitleTa || t.heroTitle;
  const heroSubtitle =
    lang === 'en'
      ? siteContent?.heroSubtitleEn || t.heroSubtitle
      : siteContent?.heroSubtitleTa || t.heroSubtitle;
  const heroPrimaryCta =
    lang === 'en'
      ? siteContent?.heroPrimaryCtaEn || t.heroPrimaryCta
      : siteContent?.heroPrimaryCtaTa || t.heroPrimaryCta;
  const heroSecondaryCta =
    lang === 'en'
      ? siteContent?.heroSecondaryCtaEn || t.heroSecondaryCta
      : siteContent?.heroSecondaryCtaTa || t.heroSecondaryCta;
  const heroImageUrl = siteContent?.heroImageUrl || REF_IMAGES.heroMaroonBlouse;
  const heroImageCaption =
    lang === 'en'
      ? siteContent?.heroImageCaptionEn ||
        'Esther · Master Tailor & DDDM Diploma Holder · 30 Years Craftsmanship'
      : siteContent?.heroImageCaptionTa ||
        'Esther · 30 வருட அனுபவமிக்க தையல் நிபுணர் & DDDM டிப்ளமோ';

  const highlightItems =
    highlights && highlights.length > 0
      ? highlights.map((item) => ({
          id: item.id,
          value: lang === 'en' ? item.titleEn : item.titleTa || item.titleEn,
          label: lang === 'en' ? item.detailEn : item.detailTa || item.detailEn,
        }))
      : [
          {
            id: 'hl-1',
            value: t.trustExperienceValue,
            label: t.trustExperienceLabel,
          },
          {
            id: 'hl-2',
            value: t.trustQualificationValue,
            label: t.trustQualificationLabel,
          },
          {
            id: 'hl-3',
            value: t.trustCustomValue,
            label: t.trustCustomLabel,
          },
          {
            id: 'hl-4',
            value: t.trustTrainingValue,
            label: t.trustTrainingLabel,
          },
        ];

  return (
    <section id="top" className="scroll-mt-20 border-b border-stone-200 bg-[#FBF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10 sm:pt-6 sm:pb-14 lg:pt-10 lg:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-7 border-b border-stone-200/80">
          <div className="text-sm text-stone-700 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-medium text-[#181412]">{topTagline}</span>
          </div>

          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center gap-1 p-1 bg-white/60 backdrop-blur-md border border-stone-300/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] rounded-xl shrink-0"
          >
            <Globe className="w-4 h-4 text-stone-600 ml-2 mr-1" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-gradient-to-br from-[#9E1D40]/90 to-[#6B122A]/95 text-white shadow-xs border border-white/30'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('ta')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'ta'
                  ? 'bg-gradient-to-br from-[#9E1D40]/90 to-[#6B122A]/95 text-white shadow-xs border border-white/30'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-6 sm:pt-8 lg:pt-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#831835] mb-3 sm:mb-4 tracking-wide">
              {heroKicker}
            </p>
            <h1
              className="font-display font-semibold tracking-tight text-[#181412] leading-[1.12] mb-4 sm:mb-6"
              style={{ fontSize: 'clamp(1.85rem, 4.1vw, 3.65rem)' }}
            >
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-lg text-[#3F3A36] leading-[1.7] max-w-xl mb-6 sm:mb-8">
              {heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onBookService}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_PRIMARY}`}
              >
                <span>{heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onExploreClasses}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${GLASS_BTN_LIGHT}`}
              >
                <span>{heroSecondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:h-full rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
              {imgError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-stone-100 to-stone-200 text-stone-700">
                  <Scissors className="w-10 h-10 mb-3 text-[#831835]" />
                  <p className="font-display text-lg font-semibold">Esther Ladies Tailor</p>
                  <p className="text-sm text-stone-600 mt-1">30 Years Experience · DDDM</p>
                </div>
              ) : (
                <img
                  src={heroImageUrl}
                  alt="Custom silk blouse stitched at Esther Ladies Tailor"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 sm:p-6">
                <p className="text-sm text-white font-medium">{heroImageCaption}</p>
              </div>
            </div>
          </div>
        </div>

        {highlightItems.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-stone-200">
            {highlightItems.map((hl) => (
              <div key={hl.id}>
                <p className="font-display text-xl sm:text-3xl font-semibold text-[#181412] tabular-nums">
                  {hl.value}
                </p>
                <p className="text-xs sm:text-sm text-[#57504A] mt-1">{hl.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
