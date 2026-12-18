import React, { useState } from 'react';
import { ArrowRight, Scissors } from 'lucide-react';
import { TRANSLATIONS } from '../data/catalogData';
import { GLASS_BTN_PRIMARY, GLASS_BTN_ROSE } from '../lib/buttonStyles';
import type { GalleryCategoryKey, Language, PortfolioItem } from '../types';

interface GallerySectionProps {
  lang: Language;
  galleryItems: PortfolioItem[];
  onRequestDesign: (designTitle: string) => void;
}

type GalleryTab = 'all' | GalleryCategoryKey;

function resolveGalleryGroup(item: PortfolioItem): GalleryCategoryKey {
  if (item.galleryGroup) return item.galleryGroup;
  const hay = `${item.title} ${item.category} ${item.description}`.toLowerCase();
  if (hay.includes('uniform') || hay.includes('pinafore')) return 'uniforms';
  if (hay.includes('aari') || hay.includes('maggam')) return 'aari';
  if (hay.includes('gown') || hay.includes('pavadai')) return 'gowns';
  return 'blouses';
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  lang,
  galleryItems,
  onRequestDesign,
}) => {
  const [activeTab, setActiveTab] = useState<GalleryTab>('all');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const t = TRANSLATIONS[lang];

  const filtered =
    activeTab === 'all'
      ? galleryItems
      : galleryItems.filter((item) => resolveGalleryGroup(item) === activeTab);

  const tabs: Array<{ key: GalleryTab; labelEn: string; labelTa: string }> = [
    { key: 'all', labelEn: 'All Designs', labelTa: 'அனைத்தும்' },
    { key: 'blouses', labelEn: 'All-State Blouses', labelTa: 'டிசைனர் பிளவுஸ்' },
    {
      key: 'gowns',
      labelEn: 'Saree Gowns & Pavadai',
      labelTa: 'சேலை கவுன் & பாவாடை',
    },
    { key: 'aari', labelEn: 'Aari & Bridal Work', labelTa: 'ஆரி & மணமகள் வேலை' },
    {
      key: 'uniforms',
      labelEn: 'School Uniforms & Pinafore',
      labelTa: 'பள்ளி சீருடை & பினாஃபோர்',
    },
  ];

  return (
    <section id="gallery" className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-5 sm:space-y-6 mb-8 sm:mb-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#831835] mb-2">
              {lang === 'en' ? 'Tailoring Lookbook' : 'தையல் மாதிரி தொகுப்பு'}
            </p>
            <h2 className="font-display text-3xl sm:text-[2.4rem] font-semibold tracking-tight text-[#181412] leading-[1.15] mb-3">
              {t.galleryTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#4A433E] leading-[1.65]">
              {t.gallerySubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Design gallery categories"
            className="flex sm:inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F5F1EB]/80 backdrop-blur-md border border-stone-200/80 rounded-xl max-w-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.key
                    ? GLASS_BTN_PRIMARY
                    : 'text-[#57504A] hover:text-[#181412] hover:bg-white/60'
                }`}
              >
                {lang === 'en' ? tab.labelEn : tab.labelTa}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((item) => {
            const title = lang === 'en' ? item.title : item.titleTa || item.title;
            const craftNote =
              lang === 'en' ? item.description : item.descriptionTa || item.description;
            const canShowImg = Boolean(item.imageUrl) && !imgErrors[item.id];

            return (
              <article
                key={item.id}
                className="flex flex-col bg-[#FBF9F6] border border-stone-200 rounded-2xl overflow-hidden hover:border-[#831835]/30 transition-colors"
              >
                <div className="aspect-square w-full bg-[#F3EFEA] overflow-hidden border-b border-stone-200">
                  {canShowImg ? (
                    <img
                      src={item.imageUrl}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className={`w-full h-full ${
                        item.fitMode === 'contain' ? 'object-contain p-2' : 'object-cover'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-stone-600">
                      <Scissors className="w-8 h-8 text-[#831835] mb-2" />
                      <span className="text-sm font-medium text-center">{title}</span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-[#6B625B] mb-2">{craftNote}</p>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#181412] mb-4 leading-snug">
                      {title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRequestDesign(item.title)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer self-start ${GLASS_BTN_ROSE}`}
                  >
                    <span>
                      {lang === 'en'
                        ? 'Book Service for This Style'
                        : 'இந்த மாடலுக்கு சேவை பதிவு செய்க'}
                    </span>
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
