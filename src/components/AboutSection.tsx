import React, { useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Scissors, User } from 'lucide-react';
import { REF_IMAGES, TRANSLATIONS } from '../data/catalogData';
import { INITIAL_SETTINGS } from '../data/sampleData';
import { GLASS_BTN_LIGHT, GLASS_BTN_PRIMARY } from '../lib/buttonStyles';
import type {
  Language,
  SiteBlockItem,
  SiteSectionContent,
  StudioSettings,
} from '../types';

interface AboutSectionProps {
  lang: Language;
  shopSettings: StudioSettings;
  siteContent?: SiteSectionContent;
  pillars?: SiteBlockItem[];
  onBookService: () => void;
  onBrowseServices: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  lang,
  shopSettings,
  siteContent,
  pillars,
  onBookService,
  onBrowseServices,
}) => {
  const t = TRANSLATIONS[lang];
  const [imgError, setImgError] = useState(false);

  const founderPhoto = shopSettings.founderPhotoUrl || REF_IMAGES.founderEsther;
  const ownerName = shopSettings.ownerName || INITIAL_SETTINGS.ownerName || 'Esther';
  const founderRole =
    lang === 'en'
      ? shopSettings.founderRoleEn || INITIAL_SETTINGS.founderRoleEn
      : shopSettings.founderRoleTa || INITIAL_SETTINGS.founderRoleTa;
  const founderBio =
    lang === 'en'
      ? shopSettings.founderBioEn || INITIAL_SETTINGS.founderBioEn
      : shopSettings.founderBioTa || INITIAL_SETTINGS.founderBioTa;

  const aboutKicker =
    lang === 'en'
      ? siteContent?.aboutKickerEn || t.aboutKicker
      : siteContent?.aboutKickerTa || t.aboutKicker;
  const aboutTitle =
    lang === 'en'
      ? siteContent?.aboutTitleEn || t.aboutTitle
      : siteContent?.aboutTitleTa || t.aboutTitle;
  const aboutSubtitle =
    lang === 'en'
      ? siteContent?.aboutSubtitleEn || t.aboutSubtitle
      : siteContent?.aboutSubtitleTa || t.aboutSubtitle;
  const aboutDescription =
    lang === 'en'
      ? siteContent?.aboutDescriptionEn || t.aboutDescription
      : siteContent?.aboutDescriptionTa || t.aboutDescription;

  const displayPillars =
    pillars && pillars.length > 0
      ? pillars.map((item, idx) => ({
          id: item.id,
          badge: item.badge || String(idx + 1).padStart(2, '0'),
          title: lang === 'en' ? item.titleEn : item.titleTa || item.titleEn,
          detail: lang === 'en' ? item.detailEn : item.detailTa || item.detailEn,
        }))
      : t.aboutPillars.map((p, idx) => ({
          id: `fallback-pillar-${idx}`,
          badge: String(idx + 1).padStart(2, '0'),
          title: p.title,
          detail: p.detail,
        }));

  return (
    <section id="about" className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-[#F5F1EB] border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <figure className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="aspect-[4/5] sm:aspect-[3/4] bg-[#EFE9E1] overflow-hidden">
                {imgError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#F5F1EB] to-[#E9E0D5]">
                    <div className="w-16 h-16 rounded-full bg-[#831835]/10 text-[#831835] flex items-center justify-center">
                      <User className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <p className="font-display text-xl font-semibold text-[#181412]">{ownerName}</p>
                    <p className="text-sm text-[#57504A]">{founderRole}</p>
                  </div>
                ) : (
                  <img
                    src={founderPhoto}
                    alt={
                      lang === 'en'
                        ? `${ownerName}, Founder and Master Ladies Tailor at Esther Ladies Tailor Madurai`
                        : `${ownerName} — Esther Ladies Tailor நிறுவனர் மற்றும் தலைமை தையல் கலைஞர்`
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                )}
              </div>

              <figcaption className="p-5 sm:p-6 border-t border-stone-200 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#831835]">
                  <span>
                    {lang === 'en'
                      ? 'Founder & Master Tailor'
                      : 'நிறுவனர் & தலைமை தையல் கலைஞர்'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {lang === 'en' ? '30+ Years Experience' : '30+ வருட அனுபவம்'}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#181412]">
                  {ownerName}
                </h3>
                <p className="text-sm text-[#4A433E] leading-relaxed">{founderRole}</p>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 space-y-6 lg:pt-2">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-[#831835]">{aboutKicker}</p>
              <h2 className="font-display text-3xl sm:text-[2.5rem] font-semibold tracking-tight text-[#181412] leading-[1.15]">
                {aboutTitle}
              </h2>
              <p className="text-base sm:text-lg text-[#292320] font-medium leading-relaxed">
                {aboutSubtitle}
              </p>
              <p className="text-[15px] sm:text-base text-[#4A433E] leading-[1.75]">
                {founderBio}
              </p>
              <p className="text-[15px] sm:text-base text-[#4A433E] leading-[1.75]">
                {aboutDescription}
              </p>
            </div>

            <div className="pt-6 border-t border-stone-300/80 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#831835]">
                  <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Formal Qualification' : 'கல்வித் தகுதி'}</span>
                </div>
                <p className="font-display text-lg font-semibold text-[#181412]">
                  {lang === 'en'
                    ? 'DDDM Certified Designer'
                    : 'DDDM தையல் வடிவமைப்பு டிப்ளமோ'}
                </p>
                <p className="text-sm text-[#57504A] leading-relaxed">
                  {lang === 'en'
                    ? 'Diploma in Dress Designing & Dress Making with technical pattern-drafting mastery.'
                    : 'ஆடை வடிவமைப்பு மற்றும் தையல் கலையில் முறையான டிப்ளமோ சான்றிதழ்.'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#831835]">
                  <Scissors className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Signature Expertise' : 'சிறப்புத் தையல் கலை'}</span>
                </div>
                <p className="font-display text-lg font-semibold text-[#181412]">
                  {lang === 'en'
                    ? 'All-State Cuts & Bridal Wear'
                    : 'அனைத்து மாநில பிளவுஸ் & மணமகள் ஆடை'}
                </p>
                <p className="text-sm text-[#57504A] leading-relaxed">
                  {lang === 'en'
                    ? 'Katori, Princess & Cross-Cut blouses, saree-converted gowns, Aari embroidery, and Madurai school uniforms.'
                    : 'கட்டோரி, பிரின்சஸ் கட், சேலை கவுன், ஆரி வேலைப்பாடு மற்றும் மதுரை பள்ளி சீருடைகள்.'}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#831835]">
                  {lang === 'en' ? 'Personal Supervision' : 'நேரடி கண்காணிப்பு'}
                </p>
                <p className="font-display text-lg font-semibold text-[#181412]">
                  {lang === 'en' ? 'One-on-One Measurement' : 'தனிப்பட்ட அளவெடுப்பு'}
                </p>
                <p className="text-sm text-[#57504A] leading-relaxed">
                  {lang === 'en'
                    ? 'Every garment is personally checked for shoulder balance, armhole comfort, and neat seam finishing.'
                    : 'தோள்பட்டை பொருத்தம், கை அளவு மற்றும் நேர்த்தியான தையல் நிறைவு ஆகியவை நேரடியாகச் சரிபார்க்கப்படும்.'}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#831835]">
                  {lang === 'en' ? 'Mentorship & Global Reach' : 'பயிற்சி & உலகளாவிய சேவை'}
                </p>
                <p className="font-display text-lg font-semibold text-[#181412]">
                  {lang === 'en'
                    ? 'In-Shop Teacher & Foreign Orders'
                    : 'நேரடி பயிற்சி & வெளிநாட்டு ஆர்டர்கள்'}
                </p>
                <p className="text-sm text-[#57504A] leading-relaxed">
                  {lang === 'en'
                    ? 'Trains women at the cutting table in Madurai and stitches custom orders shipped worldwide.'
                    : 'கடையில் பெண்களுக்கு நேரடி தையல் பயிற்சியும், வெளிநாட்டு வாடிக்கையாளர்களுக்கு கூரியர் ஆர்டர்களும் வழங்கப்படுகிறது.'}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
              <button
                type="button"
                onClick={onBookService}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-xl cursor-pointer ${GLASS_BTN_PRIMARY}`}
              >
                <span>{t.aboutBookCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBrowseServices}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-xl cursor-pointer ${GLASS_BTN_LIGHT}`}
              >
                <Scissors className="w-4 h-4 text-[#831835]" aria-hidden="true" />
                <span>{t.aboutServicesCta}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayPillars.map((pillar) => (
            <article
              key={pillar.id}
              className="p-6 bg-white border border-stone-200 rounded-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className="font-mono text-xs font-semibold text-[#831835] tabular-nums">
                    {pillar.badge}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#181412] mb-2.5 leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-[15px] text-[#4A433E] leading-[1.65]">{pillar.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
