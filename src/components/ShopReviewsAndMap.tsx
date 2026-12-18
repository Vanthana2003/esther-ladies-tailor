import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation, RefreshCw, Star } from 'lucide-react';
import { TRANSLATIONS } from '../data/catalogData';
import { GOOGLE_SHOP_SHARE_URL } from '../data/sampleData';
import { GLASS_BTN_LIGHT, GLASS_BTN_PRIMARY } from '../lib/buttonStyles';
import type { CustomerReviewItem, Language, MapReviewsConfig } from '../types';

interface ShopReviewsAndMapProps {
  lang: Language;
  studioName: string;
  address: string;
  hours: string;
  mapReviewsConfig: MapReviewsConfig;
  reviews: CustomerReviewItem[];
}

interface PlaceReviewItem {
  authorName: string;
  authorUri: string | null;
  authorPhotoUri: string | null;
  rating: number | null;
  relativePublishTimeDescription: string | null;
  text: string | null;
}

interface ShopPlaceData {
  placeId: string | null;
  displayName: string;
  formattedAddress: string;
  location: { lat: number; lng: number } | null;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
  weekdayDescriptions: string[];
  reviews: PlaceReviewItem[];
}

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = err instanceof Error ? err.message : String(err);
  const record = err as Record<string, unknown>;
  const status = typeof record.status === 'string' ? record.status : '';
  const code = record.code;
  return (
    code === 429 ||
    status === 'RESOURCE_EXHAUSTED' ||
    status === 'OVER_QUERY_LIMIT' ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('429')
  );
}

function buildDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

const StarRow: React.FC<{ rating: number }> = ({ rating }) => (
  <div
    className="flex items-center gap-0.5 text-amber-500"
    aria-label={`Rated ${rating} out of 5 stars`}
  >
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-3.5 h-3.5 ${
          i < Math.round(rating) ? 'fill-amber-500 text-amber-500' : 'text-stone-300'
        }`}
      />
    ))}
  </div>
);

const CuratedReviewCard: React.FC<{ rev: CustomerReviewItem; lang: Language }> = ({
  rev,
  lang,
}) => (
  <article className="p-4 bg-[#FAF9F7] border border-stone-200 rounded-xl space-y-2">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-7 h-7 rounded-full bg-rose-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
          {rev.customerName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-stone-900 truncate">{rev.customerName}</p>
          <p className="text-[11px] text-stone-500 truncate">
            {[rev.customerLocation, rev.serviceTag].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>
      <StarRow rating={rev.rating} />
    </div>
    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
      {lang === 'ta' ? rev.reviewTextTa || rev.reviewText : rev.reviewText}
    </p>
  </article>
);

const ShopMapCanvas: React.FC<{
  location: { lat: number; lng: number };
  displayName: string;
  formattedAddress: string;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
  directionsLabel: string;
  shareUrl: string;
}> = ({
  location,
  displayName,
  formattedAddress,
  rating,
  userRatingCount,
  googleMapsUri,
  directionsLabel,
  shareUrl,
}) => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={location}
      defaultZoom={16}
      gestureHandling="auto"
      mapTypeControl={false}
      streetViewControl={false}
      fullscreenControl={true}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
    >
      <AdvancedMarker
        ref={markerRef}
        position={location}
        title={displayName}
        onClick={() => setInfoOpen(true)}
      >
        <Pin
          background="#881337"
          borderColor="#4c0519"
          glyphColor="#FEF3C7"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 space-y-1.5 text-stone-900">
            <p className="font-semibold text-sm leading-snug">{displayName}</p>
            <p className="text-xs text-stone-600 leading-snug">{formattedAddress}</p>
            {rating !== null && (
              <p className="text-xs font-medium text-stone-800">
                Google Rating: {rating.toFixed(1)} ★
                {userRatingCount ? ` (${userRatingCount})` : ''}
              </p>
            )}
            <a
              href={googleMapsUri || shareUrl || GOOGLE_SHOP_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-900 hover:underline pt-0.5"
            >
              <span>{directionsLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

const ShopPlacesContent: React.FC<ShopReviewsAndMapProps> = ({
  lang,
  studioName,
  address,
  hours,
  mapReviewsConfig,
  reviews,
}) => {
  const t = TRANSLATIONS[lang];
  const placesLibrary = useMapsLibrary('places');
  const [placeData, setPlaceData] = useState<ShopPlaceData | null>(null);
  const [loading, setLoading] = useState(mapReviewsConfig.showLiveGoogleReviews);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});

  const lastFetchedKeyRef = useRef<string>('');
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);

  const requestKey = `${studioName.trim()}::${address.trim()}::${lang}::${retryToken}::${mapReviewsConfig.showLiveGoogleReviews}`;
  const activeCuratedReviews = reviews.filter((r) => r.isActive);

  useEffect(() => {
    if (!mapReviewsConfig.showLiveGoogleReviews) {
      setLoading(false);
      return;
    }
    if (!placesLibrary) return;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;

    const runLookup = async () => {
      if (!inFlightRef.current || inFlightRef.current.key !== requestKey) {
        const promise = (async () => {
          setLoading(true);
          setFetchError(null);
          try {
            const fields = [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'rating',
              'userRatingCount',
              'reviews',
              'googleMapsURI',
              'regularOpeningHours',
            ];

            let response = await placesLibrary.Place.searchByText({
              textQuery: `${studioName} ${address}`,
              fields,
              language: lang === 'ta' ? 'ta' : 'en',
              region: 'in',
              maxResultCount: 1,
              internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
            });

            if (!response.places || response.places.length === 0) {
              response = await placesLibrary.Place.searchByText({
                textQuery: `${studioName} Madurai`,
                fields,
                language: lang === 'ta' ? 'ta' : 'en',
                region: 'in',
                maxResultCount: 1,
                internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
              });
            }

            if (!response.places || response.places.length === 0) {
              response = await placesLibrary.Place.searchByText({
                textQuery: address,
                fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
                language: lang === 'ta' ? 'ta' : 'en',
                region: 'in',
                maxResultCount: 1,
                internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
              });
            }

            lastFetchedKeyRef.current = requestKey;
            const matched = response.places?.[0];

            if (!matched) {
              if (!cancelled) {
                setPlaceData(null);
                setLoading(false);
              }
              return;
            }

            const loc = matched.location
              ? { lat: matched.location.lat(), lng: matched.location.lng() }
              : null;

            interface RawPlaceReview {
              authorAttribution?: {
                displayName?: string | null;
                uri?: string | null;
                photoURI?: string | null;
              } | null;
              rating?: number | null;
              relativePublishTimeDescription?: string | null;
              text?: string | null;
              originalText?: string | null;
            }

            const rawReviews: RawPlaceReview[] = Array.isArray(matched.reviews)
              ? (matched.reviews as RawPlaceReview[])
              : [];
            const mappedReviews: PlaceReviewItem[] = rawReviews
              .filter((rev) => Boolean(rev.authorAttribution?.displayName))
              .map((rev) => ({
                authorName: rev.authorAttribution?.displayName || 'Google User',
                authorUri: rev.authorAttribution?.uri || null,
                authorPhotoUri: rev.authorAttribution?.photoURI || null,
                rating: typeof rev.rating === 'number' ? rev.rating : 5,
                relativePublishTimeDescription:
                  rev.relativePublishTimeDescription || null,
                text: rev.text || rev.originalText || null,
              }));

            if (!cancelled) {
              setPlaceData({
                placeId: matched.id || null,
                displayName: matched.displayName || studioName,
                formattedAddress: matched.formattedAddress || address,
                location: loc,
                rating: typeof matched.rating === 'number' ? matched.rating : null,
                userRatingCount:
                  typeof matched.userRatingCount === 'number'
                    ? matched.userRatingCount
                    : null,
                googleMapsUri: matched.googleMapsURI || null,
                weekdayDescriptions:
                  matched.regularOpeningHours?.weekdayDescriptions || [],
                reviews: mappedReviews,
              });
              setLoading(false);
            }
          } catch (err) {
            lastFetchedKeyRef.current = requestKey;
            if (isQuotaError(err)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            }
            if (!cancelled) {
              setFetchError(
                lang === 'en'
                  ? 'Unable to load live Google place details right now.'
                  : 'தற்போது Google இட விவரங்களை ஏற்ற முடியவில்லை.'
              );
              setLoading(false);
            }
          } finally {
            inFlightRef.current = null;
          }
        })();

        inFlightRef.current = { key: requestKey, promise };
      }

      await inFlightRef.current.promise;
    };

    void runLookup();

    return () => {
      cancelled = true;
    };
  }, [
    placesLibrary,
    requestKey,
    studioName,
    address,
    lang,
    mapReviewsConfig.showLiveGoogleReviews,
  ]);

  const effectiveMapsUrl =
    placeData?.googleMapsUri || mapReviewsConfig.googleMapsUrl || GOOGLE_SHOP_SHARE_URL;
  const fallbackCoord = {
    lat: mapReviewsConfig.latitude || 9.8825558,
    lng: mapReviewsConfig.longitude || 78.1056603,
  };

  const directionsBtnLabel =
    lang === 'en'
      ? mapReviewsConfig.directionsBtnEn
      : mapReviewsConfig.directionsBtnTa || mapReviewsConfig.directionsBtnEn;
  const reviewBtnLabel =
    lang === 'en'
      ? mapReviewsConfig.reviewBtnEn
      : mapReviewsConfig.reviewBtnTa || mapReviewsConfig.reviewBtnEn;
  const reviewsPanelHeading =
    lang === 'en'
      ? mapReviewsConfig.reviewsHeadingEn
      : mapReviewsConfig.reviewsHeadingTa || mapReviewsConfig.reviewsHeadingEn;

  const livePlaceReviews =
    mapReviewsConfig.showLiveGoogleReviews && placeData ? placeData.reviews : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
      <div className="lg:col-span-7 flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#181412]">
            <MapPin className="w-4 h-4 text-[#831835] shrink-0" aria-hidden="true" />
            <span>
              {lang === 'en' ? 'Interactive Google Shop Map' : 'Google கடை வரைபடம்'}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildDirectionsUrl(placeData?.formattedAddress || address)}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-xl whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{directionsBtnLabel}</span>
            </a>
          </div>
        </div>

        <div className="w-full h-[300px] sm:h-[420px] lg:flex-1 bg-stone-100 relative">
          <ShopMapCanvas
            location={placeData?.location ?? fallbackCoord}
            displayName={placeData?.displayName || studioName}
            formattedAddress={placeData?.formattedAddress || address}
            rating={placeData?.rating ?? null}
            userRatingCount={placeData?.userRatingCount ?? null}
            googleMapsUri={placeData?.googleMapsUri ?? null}
            directionsLabel={directionsBtnLabel}
            shareUrl={mapReviewsConfig.googleMapsUrl}
          />
        </div>

        <div className="px-4 sm:px-5 py-3.5 border-t border-stone-200 bg-[#FBF9F6] flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs text-stone-600">
          <span className="leading-relaxed">{placeData?.formattedAddress || address}</span>
          <span className="font-medium text-stone-700">{hours}</span>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 sm:p-7 flex flex-col justify-between gap-5">
        <div className="space-y-5 flex-1 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-200">
            <div>
              <p className="text-xs font-medium text-rose-900 mb-1">
                Google Maps &amp; Customer Reviews
              </p>
              <h3 className="font-display text-xl font-semibold text-stone-900">
                {reviewsPanelHeading}
              </h3>
              {placeData?.rating ? (
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-display text-2xl font-semibold text-stone-900 tabular-nums">
                    {placeData.rating.toFixed(1)}
                  </span>
                  <StarRow rating={placeData.rating} />
                  {placeData.userRatingCount !== null && (
                    <span className="text-xs text-stone-500 tabular-nums">
                      ({placeData.userRatingCount}{' '}
                      {lang === 'en' ? 'Google reviews' : 'மதிப்புரைகள்'})
                    </span>
                  )}
                </div>
              ) : null}
            </div>

            <a
              href={effectiveMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 ${GLASS_BTN_LIGHT}`}
            >
              <span>{reviewBtnLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center py-12 text-center text-xs text-stone-500">
              <p>
                {lang === 'en'
                  ? 'Loading live Google Maps details & reviews...'
                  : 'Google Maps விவரங்கள் & மதிப்புரைகள் ஏற்றப்படுகிறது...'}
              </p>
            </div>
          ) : livePlaceReviews.length > 0 || activeCuratedReviews.length > 0 ? (
            <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1 flex-1">
              {activeCuratedReviews.map((rev) => (
                <CuratedReviewCard key={rev.id} rev={rev} lang={lang} />
              ))}

              {livePlaceReviews.map((rev, idx) => {
                const avatarKey = `${rev.authorName}-${idx}`;
                return (
                  <article
                    key={avatarKey}
                    className="p-4 bg-[#FAF9F7] border border-stone-200 rounded-xl space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {rev.authorPhotoUri && !avatarErrors[avatarKey] ? (
                          <img
                            src={rev.authorPhotoUri}
                            alt={rev.authorName}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setAvatarErrors((prev) => ({
                                ...prev,
                                [avatarKey]: true,
                              }))
                            }
                            className="w-7 h-7 rounded-full object-cover border border-stone-200 shrink-0"
                          />
                        ) : (
                          <span className="w-7 h-7 rounded-full bg-rose-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                            {rev.authorName.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          {rev.authorUri ? (
                            <a
                              href={rev.authorUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-stone-900 hover:text-rose-900 hover:underline truncate block"
                            >
                              {rev.authorName}
                            </a>
                          ) : (
                            <p className="text-xs font-semibold text-stone-900 truncate">
                              {rev.authorName}
                            </p>
                          )}
                          {rev.relativePublishTimeDescription && (
                            <p className="text-[11px] text-stone-500">
                              {rev.relativePublishTimeDescription}
                            </p>
                          )}
                        </div>
                      </div>
                      {rev.rating !== null && <StarRow rating={rev.rating} />}
                    </div>

                    {rev.text && (
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {rev.text}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : fetchError ? (
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3 text-xs text-stone-700">
              <p>{fetchError}</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    lastFetchedKeyRef.current = '';
                    setRetryToken((c) => c + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-lg cursor-pointer ${GLASS_BTN_LIGHT}`}
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Retry' : 'மீண்டும் முயற்சிக்கவும்'}</span>
                </button>
                <a
                  href={effectiveMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-lg ${GLASS_BTN_PRIMARY}`}
                >
                  <span>{reviewBtnLabel}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center p-6 bg-[#FAF9F7] border border-stone-200 rounded-xl space-y-3">
              <p className="text-sm font-semibold text-stone-900">
                {t.reviewsEmptyTitle}
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {t.reviewsEmptyBody}
              </p>
              <div>
                <a
                  href={effectiveMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl ${GLASS_BTN_PRIMARY}`}
                >
                  <span>{reviewBtnLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>

        <p className="pt-3 border-t border-stone-100 text-[11px] text-stone-500">
          {lang === 'en'
            ? 'Powered by Google Maps Platform · Verified Customer Testimonials'
            : 'Google Maps Platform & வாடிக்கையாளர் கருத்துகள்.'}
        </p>
      </div>
    </div>
  );
};

export const ShopReviewsAndMap: React.FC<ShopReviewsAndMapProps> = (props) => {
  const { mapReviewsConfig, reviews, lang } = props;
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const kicker =
    lang === 'en'
      ? mapReviewsConfig.kickerEn
      : mapReviewsConfig.kickerTa || mapReviewsConfig.kickerEn;
  const heading =
    lang === 'en'
      ? mapReviewsConfig.headingEn
      : mapReviewsConfig.headingTa || mapReviewsConfig.headingEn;
  const subtitle =
    lang === 'en'
      ? mapReviewsConfig.subtitleEn
      : mapReviewsConfig.subtitleTa || mapReviewsConfig.subtitleEn;
  const directionsLabel =
    lang === 'en'
      ? mapReviewsConfig.directionsBtnEn
      : mapReviewsConfig.directionsBtnTa || mapReviewsConfig.directionsBtnEn;
  const reviewBtnLabel =
    lang === 'en'
      ? mapReviewsConfig.reviewBtnEn
      : mapReviewsConfig.reviewBtnTa || mapReviewsConfig.reviewBtnEn;

  const activeCuratedReviews = reviews.filter((r) => r.isActive);

  return (
    <section
      id="location-reviews"
      className="scroll-mt-20 py-12 sm:py-16 lg:py-24 bg-[#F5F1EB] border-b border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8 sm:mb-10">
          <p className="text-sm font-semibold text-[#831835] mb-2">{kicker}</p>
          <h2 className="font-display text-3xl sm:text-[2.4rem] font-semibold tracking-tight text-[#181412] leading-[1.15] mb-3">
            {heading}
          </h2>
          <p className="text-base sm:text-lg text-[#4A433E] leading-[1.65]">
            {subtitle}
          </p>
        </div>

        {!apiKey ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#831835] mb-2">
                  Madurai Shop Location &amp; Google Reviews
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#181412] mb-2">
                  {props.studioName}
                </h3>
                <p className="text-sm text-[#4A433E] max-w-xl leading-relaxed">
                  {props.address}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={mapReviewsConfig.googleMapsUrl || GOOGLE_SHOP_SHARE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl ${GLASS_BTN_PRIMARY}`}
                >
                  <span>{reviewBtnLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={buildDirectionsUrl(props.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl ${GLASS_BTN_LIGHT}`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{directionsLabel}</span>
                </a>
              </div>
            </div>

            {activeCuratedReviews.length > 0 && (
              <div className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-xl font-semibold text-stone-900">
                  {lang === 'en'
                    ? mapReviewsConfig.reviewsHeadingEn
                    : mapReviewsConfig.reviewsHeadingTa ||
                      mapReviewsConfig.reviewsHeadingEn}
                </h3>
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {activeCuratedReviews.map((rev) => (
                    <CuratedReviewCard key={rev.id} rev={rev} lang={lang} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <APIProvider
            apiKey={apiKey}
            libraries={['places', 'marker']}
            language={props.lang === 'ta' ? 'ta' : 'en'}
            region="IN"
          >
            <ShopPlacesContent {...props} />
          </APIProvider>
        )}
      </div>
    </section>
  );
};
