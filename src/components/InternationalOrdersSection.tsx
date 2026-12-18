import React from 'react';
import {
  ArrowRight,
  Globe,
  MessageCircle,
  PackageCheck,
  Ruler,
  Scissors,
} from 'lucide-react';
import { GLASS_BTN_DARK, GLASS_BTN_PRIMARY } from '../lib/buttonStyles';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import type {
  Language,
  SiteBlockItem,
  SiteSectionContent,
  StudioSettings,
} from '../types';

interface InternationalOrdersSectionProps {
  lang: Language;
  shopSettings: StudioSettings;
  siteContent?: SiteSectionContent;
  steps?: SiteBlockItem[];
  specialties?: SiteBlockItem[];
  onBookInternationalOrder: () => void;
}

function resolveStepIcon(badge: string) {
  const lower = badge.toLowerCase();
  if (lower.includes('scissors') || lower.includes('02')) return Scissors;
  if (lower.includes('package') || lower.includes('03')) return PackageCheck;
  if (lower.includes('globe')) return Globe;
  return Ruler;
}

export const InternationalOrdersSection: React.FC<InternationalOrdersSectionProps> = ({
  lang,
  shopSettings,
  siteContent,
  steps: customSteps,
  specialties: customSpecialties,
  onBookInternationalOrder,
}) => {
  const badge =
    lang === 'en'
      ? siteContent?.intlBadgeEn || 'Worldwide Custom Tailoring & International Shipping'
      : siteContent?.intlBadgeTa || 'உலகளாவிய தனிப்பயன் தையல் & வெளிநாட்டு டெலிவரி';

  const title =
    lang === 'en'
      ? siteContent?.intlTitleEn ||
        'International & NRI Stitching Orders Delivered Worldwide'
      : siteContent?.intlTitleTa ||
        'வெளிநாட்டு ஆர்டர்கள் — உங்கள் அளவிற்கு தைத்து உலகம் முழுவதும் அனுப்பப்படும்';

  const description =
    lang === 'en'
      ? siteContent?.intlDescriptionEn ||
        'Living abroad and missing Madurai boutique fitting? We accept foreign custom tailoring orders from saree purchase to measurement consultation, stitch every garment in our Madurai workshop, and ship neatly packed parcels directly to your doorstep overseas.'
      : siteContent?.intlDescriptionTa ||
        'வெளிநாட்டில் வசிப்பவர்களுக்கும் மதுரை தையல் நேர்த்தி! நீங்கள் சேலை அல்லது துணி அனுப்பினாலோ அல்லது வீடியோ கால் மூலம் அளவு கொடுத்தாலோ, உங்கள் அளவிற்குக் கச்சிதமாகத் தைத்து பாதுகாப்பாக வெளிநாட்டிற்கு அனுப்பி வைக்கிறோம்.';

  const countries =
    lang === 'en'
      ? siteContent?.intlCountriesEn ||
        'USA · UK · UAE · Singapore · Malaysia · Canada · Australia · Europe'
      : siteContent?.intlCountriesTa ||
        'அமெரிக்கா · இங்கிலாந்து · துபாய் (UAE) · சிங்கப்பூர் · மலேசியா · கனடா · ஆஸ்திரேலியா · ஐரோப்பா';

  const whatsappUrl = buildWhatsAppUrl(
    shopSettings.whatsappNumber,
    'Hello Esther Ladies Tailor, I would like to place an International / Foreign Custom Stitching Order with worldwide courier delivery.'
  );

  const steps =
    customSteps && customSteps.length > 0
      ? customSteps.map((step, idx) => ({
          id: step.id,
          num: step.badge.split('·')[0].trim() || String(idx + 1).padStart(2, '0'),
          icon: resolveStepIcon(step.badge),
          title: lang === 'en' ? step.titleEn : step.titleTa || step.titleEn,
          desc: lang === 'en' ? step.detailEn : step.detailTa || step.detailEn,
        }))
      : lang === 'en'
      ? [
          {
            id: 'intl-step-1',
            num: '01',
            icon: Ruler,
            title: 'Guided Video Measurements or Couriered Sample',
            desc: 'Share exact body measurements during a live WhatsApp video guide with Esther, send your measurement chart, or courier silk sarees/fabrics straight to our Madurai workshop.',
          },
          {
            id: 'intl-step-2',
            num: '02',
            icon: Scissors,
            title: 'Master Cutting & Live Fit Preview',
            desc: 'Each blouse, gown, or family festive outfit is personally cut and stitched by Esther (DDDM · 30 yrs experience). Finished garment photos and video previews are shared before packing.',
          },
          {
            id: 'intl-step-3',
            num: '03',
            icon: PackageCheck,
            title: 'Pressed & Worldwide Tracked Dispatch',
            desc: 'Your stitched outfits are cleanly steam-pressed, moisture-sealed, and shipped internationally via DHL, FedEx, or tracked air parcel straight to your overseas address.',
          },
        ]
      : [
          {
            id: 'intl-step-1',
            num: '01',
            icon: Ruler,
            title: 'வீடியோ கால் அளவெடுப்பு அல்லது துணி கூரியர்',
            desc: 'Esther அவர்களுடன் WhatsApp வீடியோ கால் மூலம் அளவு கொடுக்கலாம், அளவு அட்டவணை அனுப்பலாம் அல்லது பட்டு சேலைகளை எங்கள் மதுரை கடைக்கு கூரியரில் அனுப்பலாம்.',
          },
          {
            id: 'intl-step-2',
            num: '02',
            icon: Scissors,
            title: 'நேர்த்தியான தையல் & வீடியோ சரிபார்ப்பு',
            desc: '30 வருட அனுபவமும் DDDM தகுதியும் கொண்ட Esther நேரடியாக வெட்டித் தைப்பார். பேக்கிங் செய்வதற்கு முன் உடையின் புகைப்படம் மற்றும் வீடியோ உங்களுக்கு அனுப்பப்படும்.',
          },
          {
            id: 'intl-step-3',
            num: '03',
            icon: PackageCheck,
            title: 'பாதுகாப்பான வெளிநாட்டு கூரியர் டெலிவரி',
            desc: 'தைத்த உடைகள் நேர்த்தியாக அயர்ன் செய்யப்பட்டு, ஈரப்பதம் புகாத வகையில் பேக் செய்து DHL / FedEx / சர்வதேச கூரியர் மூலம் உங்கள் நாட்டிற்கு அனுப்பப்படும்.',
          },
        ];

  const specialties =
    customSpecialties && customSpecialties.length > 0
      ? customSpecialties.map((item) => ({
          id: item.id,
          title: lang === 'en' ? item.titleEn : item.titleTa || item.titleEn,
          detail: lang === 'en' ? item.detailEn : item.detailTa || item.detailEn,
        }))
      : lang === 'en'
      ? [
          {
            id: 'intl-spec-1',
            title: 'Ready-to-Wear Silk & Bridal Blouses',
            detail:
              'With saree fall, pico, pre-pleating option, and matching pleated tassels.',
          },
          {
            id: 'intl-spec-2',
            title: 'Saree-Converted Designer Long Gowns',
            detail:
              'Kanchipuram & wedding sarees tailored into travel-ready flared gowns.',
          },
          {
            id: 'intl-spec-3',
            title: 'NRI Wedding & Family Bulk Orders',
            detail:
              'Coordinated blouses, silk pavadai sets, and festive wear for overseas ceremonies.',
          },
          {
            id: 'intl-spec-4',
            title: 'Video-Assisted Fit & Alterations Care',
            detail:
              'Generous inner seam allowances stitched inside so future tweaks stay effortless.',
          },
        ]
      : [
          {
            id: 'intl-spec-1',
            title: 'மணமகள் & பட்டு சேலை பிளவுஸ் செட்',
            detail: 'சேலை ஃபால்ஸ், பீக்கோ, முன்பே மடிப்பு வைத்தல் மற்றும் குஞ்சம் வேலைப்பாடுகளுடன்.',
          },
          {
            id: 'intl-spec-2',
            title: 'சேலையில் இருந்து லாங் கவுன் தையல்',
            detail: 'வெளிநாட்டு விழாக்களுக்குப் பட்டு சேலைகளை அழகிய கவுன்களாக மாற்றித் தைத்தல்.',
          },
          {
            id: 'intl-spec-3',
            title: 'திருமணம் & குடும்ப மொத்த ஆர்டர்கள்',
            detail: 'குடும்பத்தினர் அனைவருக்கும் பொருத்தமான பிளவுஸ், பாவாடை சட்டை மற்றும் சுடிதார்.',
          },
          {
            id: 'intl-spec-4',
            title: 'உள் தையல் இடைவெளி & நீடித்த அளவு',
            detail: 'தேவைப்படும்போது அளவு சரிசெய்ய எளிதாக இருக்கும் வகையில் உள் மார்ஜின் தையல்.',
          },
        ];

  return (
    <section
      id="international-orders"
      className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-[#181412] text-stone-100 border-b border-stone-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-end pb-10 sm:pb-12 border-b border-stone-800">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{badge}</span>
            </div>

            <h2 className="font-display text-3xl sm:text-[2.5rem] font-semibold tracking-tight text-white leading-[1.14]">
              {title}
            </h2>

            <p className="text-base sm:text-lg text-stone-300 leading-[1.7] max-w-3xl">
              {description}
            </p>

            <p className="text-xs sm:text-sm font-medium text-amber-200/90 tracking-wide pt-1">
              {countries}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={onBookInternationalOrder}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
            >
              <span>
                {lang === 'en' ? 'Book International Order' : 'வெளிநாட்டு ஆர்டர் பதிவு'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium rounded-xl whitespace-nowrap ${GLASS_BTN_DARK}`}
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>
                {lang === 'en' ? 'WhatsApp Global Desk' : 'WhatsApp விசாரணை'}
              </span>
            </a>
          </div>
        </div>

        {steps.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-12 border-b border-stone-800">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.id}
                  className="p-6 sm:p-7 bg-stone-900/80 border border-stone-800 rounded-2xl space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-semibold text-amber-300 tabular-nums">
                      {step.num}
                    </span>
                    <Icon className="w-5 h-5 text-amber-400/90" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-white leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-[15px] text-stone-300 leading-relaxed">{step.desc}</p>
                </article>
              );
            })}
          </div>
        )}

        {specialties.length > 0 && (
          <div className="pt-10">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-amber-300/90 mb-5">
              {lang === 'en'
                ? 'What Overseas Customers Commonly Stitch With Us'
                : 'வெளிநாட்டு வாடிக்கையாளர்கள் அதிகம் விரும்பும் தையல் சேவைகள்'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {specialties.map((item) => (
                <div
                  key={item.id}
                  className="p-5 bg-stone-900/50 border border-stone-800/90 rounded-xl space-y-2"
                >
                  <h4 className="font-display text-base sm:text-lg font-semibold text-white leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-sm text-stone-400 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
