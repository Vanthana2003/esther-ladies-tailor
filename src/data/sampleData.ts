import {
  CORE_SERVICES,
  REF_IMAGES,
  SPECIALTY_CUTS,
  TRAINING_TOPICS,
  TRANSLATIONS,
} from './catalogData';
import type {
  AdminRole,
  ChatbotConfig,
  ChatbotKnowledgeItem,
  ChatLogRecord,
  CustomerReviewItem,
  FooterConfig,
  FooterQuickLink,
  InquiryRecord,
  MapReviewsConfig,
  PortfolioItem,
  SiteBlockItem,
  SiteSectionContent,
  StudioSettings,
  TailoringClass,
  TailoringServiceItem,
  VisitorSession,
} from '../types';

export const ATELIER_IMAGES = {
  hero: REF_IMAGES.heroMaroonBlouse,
  founder: REF_IMAGES.founderEsther,
  workshop: REF_IMAGES.shopInterior,
  uniforms: REF_IMAGES.schoolUniformPinafore,
  gown: REF_IMAGES.maroonPattuGown,
} as const;

export const GOOGLE_SHOP_SHARE_URL = 'https://share.google/MQQxlXyPflYK33dhP';

export const INITIAL_SETTINGS: StudioSettings = {
  studioName: 'Esther Ladies Tailor',
  ownerName: 'Esther',
  founderPhotoUrl: REF_IMAGES.founderEsther,
  founderRoleEn: 'Founder & Master Ladies Tailor · DDDM Certified',
  founderRoleTa: 'நிறுவனர் & தலைமை மகளிர் தையல் கலைஞர் · DDDM தகுதி',
  founderBioEn:
    'With a formal Diploma in Dress Designing and Dress Making (DDDM) and over 30 years at the cutting table in Madurai, Esther personally handles master pattern drafting, delicate silk blouse fitting, saree-to-gown conversions, school uniforms, and hands-on training for women learners.',
  founderBioTa:
    'Dress Designing and Dress Making (DDDM) டிப்ளமோ தகுதியும் மதுரையில் 30 வருட நேரடி தையல் அனுபவமும் கொண்ட Esther, ஒவ்வொரு வாடிக்கையாளரின் அளவெடுப்பு, பட்டு பிளவுஸ் கட்டிங், சேலை கவுன் வடிவமைப்பு, பள்ளி சீருடை மற்றும் மகளிர் தையல் பயிற்சியை நேரடியாக வழிநடத்துகிறார்.',
  phone: '+91 84384 18377',
  whatsappNumber: '918438418377',
  email: 'estherladiestailor@gmail.com',
  address:
    'Gladway, Green City, B-1/1, 16th Avenue, Avaniyapuram Bypass Rd, Madurai, Tamil Nadu 625012',
  addressTa:
    'கிளாட்வே, கிரீன் சிட்டி, B-1/1, 16-வது அவென்யூ, அவனியாபுரம் பைபாஸ் ரோடு, மதுரை, தமிழ்நாடு 625012',
  hours: 'Mon – Sat · 10:00 AM – 10:00 PM | Sun · 7:00 PM – 10:00 PM',
  hoursTa: 'திங்கள் – சனி · காலை 10:00 – இரவு 10:00 | ஞாயிறு · மாலை 7:00 – இரவு 10:00',
  autoSaveEnabled: true,
  updatedAt: '2026-12-16T05:00:00.000Z',
};

export const INITIAL_CHAT_LOGS: ChatLogRecord[] = [
  {
    id: 'chat-sample-1',
    visitorId: 'VIS-4101',
    visitorName: 'Meenakshi Sundaram',
    location: 'India, Tamil Nadu, Madurai',
    deviceType: 'Mobile',
    lastPage: 'Services',
    messageCount: 2,
    lastUserMessage: 'Which blouse cut suits a heavy Kanchipuram silk saree?',
    clientSessionToken: 'sample_chat_tok_1_ab',
    startedAt: '2026-12-16T09:15:00.000Z',
    updatedAt: '2026-12-16T09:17:00.000Z',
    messages: [
      {
        id: 'cm-1',
        sender: 'visitor',
        text: 'Which blouse cut suits a heavy Kanchipuram silk saree?',
        createdAt: '2026-12-16T09:15:00.000Z',
      },
      {
        id: 'cm-2',
        sender: 'assistant',
        text: 'For heavy Kanchipuram silk sarees, a Princess-Cut or Katori blouse with cotton inner lining and a broad boat or U-neck holds the zari border gracefully without shoulder slip. You can book a shop fitting with Esther to finalize your sleeve embroidery.',
        createdAt: '2026-12-16T09:15:08.000Z',
      },
    ],
  },
  {
    id: 'chat-sample-2',
    visitorId: 'VIS-4103',
    location: 'Singapore, Central Singapore, Singapore',
    deviceType: 'Desktop',
    lastPage: 'International Orders',
    messageCount: 2,
    lastUserMessage: 'How do overseas NRI customers send measurements?',
    clientSessionToken: 'sample_chat_tok_2_cd',
    startedAt: '2026-12-16T11:40:00.000Z',
    updatedAt: '2026-12-16T11:42:00.000Z',
    messages: [
      {
        id: 'cm-3',
        sender: 'visitor',
        text: 'How do overseas NRI customers send measurements?',
        createdAt: '2026-12-16T11:40:00.000Z',
      },
      {
        id: 'cm-4',
        sender: 'assistant',
        text: 'Overseas customers can book a live WhatsApp video measurement session directly with Esther or courier a well-fitting sample blouse to our Madurai studio. Finished garments are steam-pressed and shipped via DHL or FedEx with tracking.',
        createdAt: '2026-12-16T11:40:07.000Z',
      },
    ],
  },
];


export const INITIAL_CLASSES: TailoringClass[] = TRAINING_TOPICS.map((t) => ({
  id: t.id,
  title: t.titleEn,
  titleTa: t.titleTa,
  level:
    t.id === 'basic_tailoring'
      ? 'Beginner'
      : t.id === 'advanced_stitching_techniques'
      ? 'Advanced'
      : t.id === 'aari_work_embroidery'
      ? 'Intermediate'
      : 'All Levels',
  schedule: t.timings,
  duration: t.duration,
  fee: t.fees,
  seatsAvailable: t.availability === 'limited' ? 3 : 6,
  status: t.availability === 'paused' ? 'Full' : 'Active',
  summary: t.summaryEn,
  summaryTa: t.summaryTa,
  availability: t.availability,
  updatedAt: '2026-12-16T05:00:00.000Z',
}));

export const INITIAL_GALLERY: PortfolioItem[] = [
  {
    id: 'madurai_school_uniform_pinafore',
    title: 'Madurai School Uniforms, Box-Pleated Pinafore & Skirts',
    titleTa: 'மதுரை பள்ளி சீருடை, மடிப்பு பினாஃபோர் & ஸ்கர்ட் தையல்',
    category: 'Everyday & Suits',
    galleryGroup: 'uniforms',
    fabric: 'Crisp Cotton Twill & Suiting',
    description: 'Crisp cotton collar shirt · Double-stitched box pleats · Custom school fit',
    descriptionTa: 'கச்சிதமான காலர் சட்டை · உறுதியான பினாஃபோர் மடிப்பு · பள்ளி அளவு தையல்',
    imageUrl: REF_IMAGES.schoolUniformPinafore,
    fitMode: 'cover',
    turnaround: '3–5 Days',
    featured: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'maroon_pattu_long_gown',
    title: 'Maroon & Gold Zari Saree-Converted Long Gown',
    titleTa: 'மெரூன் & தங்க ஜரி சேலையில் தைக்கப்பட்ட லாங் கவுன்',
    category: 'Bridal & Couture',
    galleryGroup: 'gowns',
    fabric: 'Kanchipuram Pattu Saree',
    description: 'Saree-converted flared pleats · Brocade yoke · Side pleated tassels',
    descriptionTa: 'சேலையில் இருந்து மாற்றிய கவுன் · ப்ரோகேட் மேல் பகுதி · பக்கவாட்டு குஞ்சம்',
    imageUrl: REF_IMAGES.maroonPattuGown,
    fitMode: 'contain',
    turnaround: '4–7 Days',
    featured: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'emerald_bridal_aari_sleeve',
    title: 'Emerald Bridal Gold Zari & Pearl Aari Sleeve',
    titleTa: 'மரகத பச்சை மணமகள் ஜரி & முத்து ஆரி கை வேலை',
    category: 'Bridal & Couture',
    galleryGroup: 'aari',
    fabric: 'Emerald Pure Silk',
    description: 'Dense diamond check · Zardosi floral vine · Bead & stone detailing',
    descriptionTa: 'வைரக் கட்ட ஆரி · ஜர்தோசி கொடி · முத்து மற்றும் கல் வேலைப்பாடு',
    imageUrl: REF_IMAGES.emeraldAari,
    fitMode: 'cover',
    turnaround: '7–14 Days',
    featured: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'teal_bridal_aari_back',
    title: 'Teal Silk Bridal Aari Back & Heavy Sleeve',
    titleTa: 'மயில்நீல பட்டு மணமகள் ஆரி கழுத்து & கை வேலை',
    category: 'Bridal & Couture',
    galleryGroup: 'aari',
    fabric: 'Teal Silk Brocade',
    description: 'Deep U-neck floral border · Custom sleeve cuff · Bridal silk fit',
    descriptionTa: 'கழுத்துப் பூ வேலை · கனமான கை பார்டர் · மணமகள் பினிஷிங்',
    imageUrl: REF_IMAGES.tealAariBack,
    fitMode: 'cover',
    turnaround: '7–14 Days',
    featured: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'rust_orange_aari_blouse',
    title: 'Rust Orange Mirror & Zari Check Bridal Blouse',
    titleTa: 'ஆரஞ்சு மிரர் & ஜரி கட்ட மணமகள் பிளவுஸ்',
    category: 'Bridal & Couture',
    galleryGroup: 'aari',
    fabric: 'Rust Kanjeevaram Silk',
    description: 'Peacock-drop back panel · Mirror lattice · Hand-pleated tassels',
    descriptionTa: 'மயில் வடிவ பின்புறம் · மிரர் கட்ட வேலை · பட்டு குஞ்சம்',
    imageUrl: REF_IMAGES.rustAari,
    fitMode: 'cover',
    turnaround: '7–12 Days',
    featured: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'peacock_blue_mango_aari',
    title: 'Peacock Blue Mango Motif Scallop-Sleeve Blouse',
    titleTa: 'மயில்நீல மாங்காய் டிசைன் ஸ்காலப் பிளவுஸ்',
    category: 'Bridal & Couture',
    galleryGroup: 'aari',
    fabric: 'Peacock Raw Silk',
    description: 'Paisley neckline medallions · Magenta scallop cuff · Contrast piping',
    descriptionTa: 'மாங்காய் எம்பிராய்டரி · ஸ்காலப் கை ஓரம் · பைப்பிங் கழுத்து',
    imageUrl: REF_IMAGES.peacockMangoAari,
    fitMode: 'contain',
    turnaround: '7–10 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'pink_blue_zari_blouse',
    title: 'Hot Pink & Royal Blue Patchwork Silk Blouse',
    titleTa: 'இளஞ்சிவப்பு & நீல பேட்ச்வொர்க் பட்டு பிளவுஸ்',
    category: 'Traditional Wear',
    galleryGroup: 'blouses',
    fabric: 'Contrast Pattu Silk',
    description: 'Zari-checked sleeves · Blue triangle neck border · Silk tassels',
    descriptionTa: 'ஜரி கட்ட கை · முக்கோண கழுத்து டிசைன் · குஞ்சம்',
    imageUrl: REF_IMAGES.pinkBluePatchwork,
    fitMode: 'cover',
    turnaround: '4–6 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'royal_blue_copper_scallop',
    title: 'Blue & Copper Zari Scalloped Cutwork Blouse',
    titleTa: 'நீலம் & காப்பர் ஜரி ஸ்காலப் கட்வொர்க் பிளவுஸ்',
    category: 'Traditional Wear',
    galleryGroup: 'blouses',
    fabric: 'Copper Zari Silk',
    description: 'Layered petal neckline · Triangle border trim · Beaded hang-tassels',
    descriptionTa: 'அடுக்கு ஸ்காலப் கழுத்து · முக்கோண பார்டர் · மணி குஞ்சம்',
    imageUrl: REF_IMAGES.scallopBlouse,
    fitMode: 'cover',
    turnaround: '5–7 Days',
    featured: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'yellow_blue_scallop_blouse',
    title: 'Mustard Yellow & Blue Contrast Scallop Blouse',
    titleTa: 'மஞ்சள் & நீல ஸ்காலப் டிசைனர் பிளவுஸ்',
    category: 'Traditional Wear',
    galleryGroup: 'blouses',
    fabric: 'Festive Brocade Silk',
    description: 'Brocade centre panel · Curved scallop border · Tulip-cap sleeve',
    descriptionTa: 'ப்ரோகேட் நடு டிசைன் · வளைவு ஸ்காலப் ஓரம் · கை டிசைன்',
    imageUrl: REF_IMAGES.mustardBlueScallop,
    fitMode: 'cover',
    turnaround: '4–6 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'royal_blue_orange_potli',
    title: 'Royal Blue & Rust Triangle-Border Blouse',
    titleTa: 'நீல & ஆரஞ்சு முக்கோண பார்டர் பிளவுஸ்',
    category: 'Traditional Wear',
    galleryGroup: 'blouses',
    fabric: 'Royal Blue Silk',
    description: 'Double gold lace trim · Folded fabric triangles · Pleated tassels',
    descriptionTa: 'தங்க லேஸ் பார்டர் · துணி முக்கோண வடிவம் · மடிப்பு குஞ்சம்',
    imageUrl: REF_IMAGES.royalBlueRustTriangle,
    fitMode: 'contain',
    turnaround: '4–6 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'saffron_keyhole_rosette',
    title: 'Saffron Silk Keyhole Back Blouse with Rosettes',
    titleTa: 'குங்குமப்பூ பட்டு கீஹோல் & பூ வேலை பிளவுஸ்',
    category: 'Traditional Wear',
    galleryGroup: 'blouses',
    fabric: 'Saffron Zari Silk',
    description: 'Hand-folded fabric rosette ring · Covered button · Zari sleeve border',
    descriptionTa: 'கையால் மடித்த பூ வளையம் · பட்டன் · ஜரி கை பார்டர்',
    imageUrl: REF_IMAGES.saffronKeyholeRosette,
    fitMode: 'cover',
    turnaround: '4–6 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'blue_purple_pattu_pavadai',
    title: 'Peacock & Violet Silk Pattu Pavadai Set',
    titleTa: 'மயில்நீல & ஊதா பட்டுப் பாவாடை சட்டை',
    category: 'Traditional Wear',
    galleryGroup: 'gowns',
    fabric: 'Traditional Silk & Zari',
    description: 'Matched peacock motif top · Pleated silk skirt · Zari square neckline',
    descriptionTa: 'மயில் டிசைன் சட்டை · மடிப்பு பட்டுப் பாவாடை · சதுர கழுத்து',
    imageUrl: REF_IMAGES.peacockVioletPavadai,
    fitMode: 'contain',
    turnaround: '4–7 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'blue_red_party_gown',
    title: 'Royal Blue & Crimson Embroidered Party Gown',
    titleTa: 'நீலம் & சிவப்பு எம்பிராய்டரி பார்ட்டி கவுன்',
    category: 'Bridal & Couture',
    galleryGroup: 'gowns',
    fabric: 'Embroidered Silk & Satin',
    description: 'Textured rosette bodice · Zari V-neck trim · Hand-beaded flare',
    descriptionTa: 'பூ டிசைன் மேல் பகுதி · ஜரி V-நெக் · மணி வேலைப்பாடு கவுன்',
    imageUrl: REF_IMAGES.royalBlueCrimsonGown,
    fitMode: 'contain',
    turnaround: '5–8 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'charcoal_silver_silk_gown',
    title: 'Charcoal & Silver Brocade Flared Silk Gown',
    titleTa: 'கருஞ்சாம்பல் & வெள்ளி ப்ரோகேட் பட்டு கவுன்',
    category: 'Bridal & Couture',
    galleryGroup: 'gowns',
    fabric: 'Silver Brocade Silk',
    description: 'Full umbrella flare · Ruffled bell cuffs · Silver brocade bodice',
    descriptionTa: 'முழு வட்ட அளவு · ஃபிரில் கை · வெள்ளி ஜரி மேல் பகுதி',
    imageUrl: REF_IMAGES.charcoalSilverGown,
    fitMode: 'contain',
    turnaround: '5–8 Days',
    featured: false,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
];

export const INITIAL_INQUIRIES: InquiryRecord[] = [
  {
    id: 'inq-2001',
    name: 'Meenakshi Sundaram',
    phone: '+91 98421 44190',
    email: 'meenakshi.s@example.com',
    inquiryType: 'Bridal & Couture Fitting',
    selectedClassOrService: 'Emerald Bridal Gold Zari & Pearl Aari Sleeve',
    preferredDate: '2026-12-24',
    notes: 'Measurement: visit_shop | Bridal Kanjeevaram blouse with deep U-neck and pearl tassels.',
    formStatus: 'Submitted',
    followUpStatus: 'Contacted',
    adminNotes: 'Measurement noted at Madurai cutting table.',
    clientDraftToken: 'sample_tok_2001_ab',
    createdAt: '2026-12-14T10:30:00.000Z',
    updatedAt: '2026-12-14T15:10:00.000Z',
  },
  {
    id: 'inq-2002',
    name: 'Divya Bharathi (UK)',
    phone: '+44 7700 900123',
    email: 'divya.uk@example.com',
    inquiryType: 'Traditional & Festive Wear',
    selectedClassOrService: 'International / Foreign Custom Stitching & Courier Order',
    preferredDate: '2027-01-08',
    notes: 'Measurement: international_video | 3 Kanjeevaram blouses + 1 saree-converted long gown for shipping to London.',
    formStatus: 'Submitted',
    followUpStatus: 'Converted',
    adminNotes: 'WhatsApp video call measurement completed; cutting underway.',
    clientDraftToken: 'sample_tok_2002_cd',
    createdAt: '2026-12-13T16:45:00.000Z',
    updatedAt: '2026-12-15T11:20:00.000Z',
  },
  {
    id: 'inq-2003',
    name: 'Kavitha Raj',
    phone: '+91 94431 77820',
    email: '',
    inquiryType: 'Tailoring Classes Enrollment',
    selectedClassOrService: 'Blouse Stitching',
    preferredDate: '2026-12-20',
    notes: 'Experience: beginner | Interested in morning batch Katori & Princess-cut blouse drafting.',
    formStatus: 'Submitted',
    followUpStatus: 'New',
    adminNotes: '',
    clientDraftToken: 'sample_tok_2003_ef',
    createdAt: '2026-12-15T09:15:00.000Z',
    updatedAt: '2026-12-15T09:15:00.000Z',
  },
  {
    id: 'inq-2004',
    name: 'Priyadharshini K.',
    phone: '+91 97890 55102',
    email: '',
    inquiryType: 'Custom Everyday & Suits',
    selectedClassOrService: 'All Types of School Uniforms & Pinafore (Madurai)',
    preferredDate: '',
    notes: '2 sets of box-pleated school pinafore and crisp cotton shirts needed.',
    formStatus: 'Partial',
    followUpStatus: 'New',
    adminNotes: '',
    clientDraftToken: 'sample_tok_2004_gh',
    createdAt: '2026-12-16T07:20:00.000Z',
    updatedAt: '2026-12-16T07:22:00.000Z',
  },
  {
    id: 'inq-2005',
    name: 'Anitha Selvam',
    phone: '+91 99442 60118',
    email: '',
    inquiryType: 'Tailoring Classes Enrollment',
    selectedClassOrService: 'Aari Work & Embroidery',
    preferredDate: '',
    notes: 'Looking for small-group weekend Aari frame embroidery timings.',
    formStatus: 'Partial',
    followUpStatus: 'Contacted',
    adminNotes: 'Shared shop timing options via WhatsApp.',
    clientDraftToken: 'sample_tok_2005_ij',
    createdAt: '2026-12-15T14:10:00.000Z',
    updatedAt: '2026-12-15T16:40:00.000Z',
  },
];

export const INITIAL_SERVICES: TailoringServiceItem[] = [
  ...CORE_SERVICES.map((svc) => ({
    ...svc,
    kind: 'core' as const,
    updatedAt: '2026-12-16T05:00:00.000Z',
  })),
  ...SPECIALTY_CUTS.map((cut, idx) => ({
    id: cut.id,
    kind: 'specialty' as const,
    number: String(idx + 1).padStart(2, '0'),
    titleEn: cut.titleEn,
    titleTa: cut.titleTa,
    descriptionEn: 'Custom specialty cut tailored to personal measurements.',
    descriptionTa: 'தனிப்பட்ட அளவுக்கேற்ப சிறப்பு தையல் மாடல்.',
    turnaroundEn: 'Custom Specialty',
    turnaroundTa: 'சிறப்பு தையல்',
    inquiryType: 'Traditional & Festive Wear' as const,
    sortOrder: 100 + idx + 1,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  })),
];

export const INITIAL_SITE_CONTENT: SiteSectionContent = {
  heroTopTaglineEn:
    'Madurai Ladies Boutique · Worldwide Custom Orders & Practical Tailoring',
  heroTopTaglineTa:
    'மதுரை மகளிர் தையலகம் · வெளிநாட்டு ஆர்டர்கள் & நேரடி தையல் பயிற்சி',
  heroKickerEn: TRANSLATIONS.en.heroKicker,
  heroKickerTa: TRANSLATIONS.ta.heroKicker,
  heroTitleEn: TRANSLATIONS.en.heroTitle,
  heroTitleTa: TRANSLATIONS.ta.heroTitle,
  heroSubtitleEn: TRANSLATIONS.en.heroSubtitle,
  heroSubtitleTa: TRANSLATIONS.ta.heroSubtitle,
  heroImageUrl: REF_IMAGES.heroMaroonBlouse,
  heroImageCaptionEn:
    'Esther · Master Tailor & DDDM Diploma Holder · 30 Years Craftsmanship',
  heroImageCaptionTa:
    'Esther · 30 வருட அனுபவமிக்க தையல் நிபுணர் & DDDM டிப்ளமோ',
  heroPrimaryCtaEn: TRANSLATIONS.en.heroPrimaryCta,
  heroPrimaryCtaTa: TRANSLATIONS.ta.heroPrimaryCta,
  heroSecondaryCtaEn: TRANSLATIONS.en.heroSecondaryCta,
  heroSecondaryCtaTa: TRANSLATIONS.ta.heroSecondaryCta,
  aboutKickerEn: TRANSLATIONS.en.aboutKicker,
  aboutKickerTa: TRANSLATIONS.ta.aboutKicker,
  aboutTitleEn: TRANSLATIONS.en.aboutTitle,
  aboutTitleTa: TRANSLATIONS.ta.aboutTitle,
  aboutSubtitleEn: TRANSLATIONS.en.aboutSubtitle,
  aboutSubtitleTa: TRANSLATIONS.ta.aboutSubtitle,
  aboutDescriptionEn: TRANSLATIONS.en.aboutDescription,
  aboutDescriptionTa: TRANSLATIONS.ta.aboutDescription,
  intlBadgeEn: 'Worldwide Custom Tailoring & International Shipping',
  intlBadgeTa: 'உலகளாவிய தனிப்பயன் தையல் & வெளிநாட்டு டெலிவரி',
  intlTitleEn: 'International & NRI Stitching Orders Delivered Worldwide',
  intlTitleTa:
    'வெளிநாட்டு ஆர்டர்கள் — உங்கள் அளவிற்கு தைத்து உலகம் முழுவதும் அனுப்பப்படும்',
  intlDescriptionEn:
    'Living abroad and missing Madurai boutique fitting? We accept foreign custom tailoring orders from saree purchase to measurement consultation, stitch every garment in our Madurai workshop, and ship neatly packed parcels directly to your doorstep overseas.',
  intlDescriptionTa:
    'வெளிநாட்டில் வசிப்பவர்களுக்கும் மதுரை தையல் நேர்த்தி! நீங்கள் சேலை அல்லது துணி அனுப்பினாலோ அல்லது வீடியோ கால் மூலம் அளவு கொடுத்தாலோ, உங்கள் அளவிற்குக் கச்சிதமாகத் தைத்து பாதுகாப்பாக வெளிநாட்டிற்கு அனுப்பி வைக்கிறோம்.',
  intlCountriesEn:
    'USA · UK · UAE · Singapore · Malaysia · Canada · Australia · Europe',
  intlCountriesTa:
    'அமெரிக்கா · இங்கிலாந்து · துபாய் (UAE) · சிங்கப்பூர் · மலேசியா · கனடா · ஆஸ்திரேலியா · ஐரோப்பா',
  updatedAt: '2026-12-16T05:00:00.000Z',
};

export const INITIAL_SITE_BLOCKS: SiteBlockItem[] = [
  // Home Hero Trust Highlights
  {
    id: 'home-hl-1',
    section: 'home_highlight',
    badge: '01',
    titleEn: TRANSLATIONS.en.trustExperienceValue,
    titleTa: TRANSLATIONS.ta.trustExperienceValue,
    detailEn: TRANSLATIONS.en.trustExperienceLabel,
    detailTa: TRANSLATIONS.ta.trustExperienceLabel,
    sortOrder: 1,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'home-hl-2',
    section: 'home_highlight',
    badge: '02',
    titleEn: TRANSLATIONS.en.trustQualificationValue,
    titleTa: TRANSLATIONS.ta.trustQualificationValue,
    detailEn: TRANSLATIONS.en.trustQualificationLabel,
    detailTa: TRANSLATIONS.ta.trustQualificationLabel,
    sortOrder: 2,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'home-hl-3',
    section: 'home_highlight',
    badge: '03',
    titleEn: TRANSLATIONS.en.trustCustomValue,
    titleTa: TRANSLATIONS.ta.trustCustomValue,
    detailEn: TRANSLATIONS.en.trustCustomLabel,
    detailTa: TRANSLATIONS.ta.trustCustomLabel,
    sortOrder: 3,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'home-hl-4',
    section: 'home_highlight',
    badge: '04',
    titleEn: TRANSLATIONS.en.trustTrainingValue,
    titleTa: TRANSLATIONS.ta.trustTrainingValue,
    detailEn: TRANSLATIONS.en.trustTrainingLabel,
    detailTa: TRANSLATIONS.ta.trustTrainingLabel,
    sortOrder: 4,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  // About Pillars
  ...TRANSLATIONS.en.aboutPillars.map((pillar, idx) => ({
    id: `about-pillar-${idx + 1}`,
    section: 'about_pillar' as const,
    badge: String(idx + 1).padStart(2, '0'),
    titleEn: pillar.title,
    titleTa: TRANSLATIONS.ta.aboutPillars[idx]?.title ?? pillar.title,
    detailEn: pillar.detail,
    detailTa: TRANSLATIONS.ta.aboutPillars[idx]?.detail ?? pillar.detail,
    sortOrder: idx + 1,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  })),
  // International Steps
  {
    id: 'intl-step-1',
    section: 'intl_step',
    badge: '01 · ruler',
    titleEn: 'Guided Video Measurements or Couriered Sample',
    titleTa: 'வீடியோ கால் அளவெடுப்பு அல்லது துணி கூரியர்',
    detailEn:
      'Share exact body measurements during a live WhatsApp video guide with Esther, send your measurement chart, or courier silk sarees/fabrics straight to our Madurai workshop.',
    detailTa:
      'Esther அவர்களுடன் WhatsApp வீடியோ கால் மூலம் அளவு கொடுக்கலாம், அளவு அட்டவணை அனுப்பலாம் அல்லது பட்டு சேலைகளை எங்கள் மதுரை கடைக்கு கூரியரில் அனுப்பலாம்.',
    sortOrder: 1,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'intl-step-2',
    section: 'intl_step',
    badge: '02 · scissors',
    titleEn: 'Master Cutting & Live Fit Preview',
    titleTa: 'நேர்த்தியான தையல் & வீடியோ சரிபார்ப்பு',
    detailEn:
      'Each blouse, gown, or family festive outfit is personally cut and stitched by Esther (DDDM · 30 yrs experience). Finished garment photos and video previews are shared before packing.',
    detailTa:
      '30 வருட அனுபவமும் DDDM தகுதியும் கொண்ட Esther நேரடியாக வெட்டித் தைப்பார். பேக்கிங் செய்வதற்கு முன் உடையின் புகைப்படம் மற்றும் வீடியோ உங்களுக்கு அனுப்பப்படும்.',
    sortOrder: 2,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'intl-step-3',
    section: 'intl_step',
    badge: '03 · package',
    titleEn: 'Pressed & Worldwide Tracked Dispatch',
    titleTa: 'பாதுகாப்பான வெளிநாட்டு கூரியர் டெலிவரி',
    detailEn:
      'Your stitched outfits are cleanly steam-pressed, moisture-sealed, and shipped internationally via DHL, FedEx, or tracked air parcel straight to your overseas address.',
    detailTa:
      'தைத்த உடைகள் நேர்த்தியாக அயர்ன் செய்யப்பட்டு, ஈரப்பதம் புகாத வகையில் பேக் செய்து DHL / FedEx / சர்வதேச கூரியர் மூலம் உங்கள் நாட்டிற்கு அனுப்பப்படும்.',
    sortOrder: 3,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  // International Overseas Specialties
  {
    id: 'intl-spec-1',
    section: 'intl_specialty',
    badge: '01',
    titleEn: 'Ready-to-Wear Silk & Bridal Blouses',
    titleTa: 'மணமகள் & பட்டு சேலை பிளவுஸ் செட்',
    detailEn:
      'With saree fall, pico, pre-pleating option, and matching pleated tassels.',
    detailTa:
      'சேலை ஃபால்ஸ், பீக்கோ, முன்பே மடிப்பு வைத்தல் மற்றும் குஞ்சம் வேலைப்பாடுகளுடன்.',
    sortOrder: 1,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'intl-spec-2',
    section: 'intl_specialty',
    badge: '02',
    titleEn: 'Saree-Converted Designer Long Gowns',
    titleTa: 'சேலையில் இருந்து லாங் கவுன் தையல்',
    detailEn:
      'Kanchipuram & wedding sarees tailored into travel-ready flared gowns.',
    detailTa:
      'வெளிநாட்டு விழாக்களுக்குப் பட்டு சேலைகளை அழகிய கவுன்களாக மாற்றித் தைத்தல்.',
    sortOrder: 2,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'intl-spec-3',
    section: 'intl_specialty',
    badge: '03',
    titleEn: 'NRI Wedding & Family Bulk Orders',
    titleTa: 'திருமணம் & குடும்ப மொத்த ஆர்டர்கள்',
    detailEn:
      'Coordinated blouses, silk pavadai sets, and festive wear for overseas ceremonies.',
    detailTa:
      'குடும்பத்தினர் அனைவருக்கும் பொருத்தமான பிளவுஸ், பாவாடை சட்டை மற்றும் சுடிதார்.',
    sortOrder: 3,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'intl-spec-4',
    section: 'intl_specialty',
    badge: '04',
    titleEn: 'Video-Assisted Fit & Alterations Care',
    titleTa: 'உள் தையல் இடைவெளி & நீடித்த அளவு',
    detailEn:
      'Generous inner seam allowances stitched inside so future tweaks stay effortless.',
    detailTa:
      'தேவைப்படும்போது அளவு சரிசெய்ய எளிதாக இருக்கும் வகையில் உள் மார்ஜின் தையல்.',
    sortOrder: 4,
    isActive: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
];

export const INITIAL_VISITORS: VisitorSession[] = Array.from({ length: 16 }, (_, idx) => {
  const devices: Array<'Desktop' | 'Mobile' | 'Tablet'> = ['Mobile', 'Desktop', 'Mobile', 'Tablet'];
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
  const osList = ['Android', 'Windows', 'iOS', 'Linux'];
  const pages = ['Home', 'Services', 'Gallery', 'Tailoring Classes', 'Shop & Map'];
  const exitPages = ['Services', 'Gallery', 'Book Service', 'Tailoring Classes', 'Shop & Map'];
  const referrers = ['Google', 'Instagram', 'Direct', 'WhatsApp'];
  const locations = [
    'India, Tamil Nadu, Madurai',
    'India, Tamil Nadu, Chennai',
    'United Arab Emirates, Dubai, Dubai',
    'Singapore, Central Singapore, Singapore',
  ];
  const day = 16 - Math.floor(idx / 3);
  const hour = (9 + idx * 2) % 22;
  const page = pages[idx % pages.length];
  return {
    id: `vis-sample-${100 + idx}`,
    visitorId: `VIS-${4100 + idx}`,
    landingPath: page === 'Home' ? '/' : `/#${page.toLowerCase().replace(/\s+/g, '-')}`,
    visitedPage: page,
    referrer: referrers[idx % referrers.length],
    deviceType: devices[idx % devices.length],
    browser: browsers[idx % browsers.length],
    os: osList[idx % osList.length],
    ipAddress: `103.21.${40 + idx}.${18 + idx * 3}`,
    location: locations[idx % locations.length],
    sessionDurationSec: 45 + (idx * 37) % 340,
    pagesViewed: 1 + (idx % 5),
    exitPage: exitPages[idx % exitPages.length],
    visitedAt: `2026-12-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:15:00.000Z`,
    updatedAt: `2026-12-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:18:00.000Z`,
  };
});

export const INITIAL_ROLES: AdminRole[] = [
  {
    id: 'role-super-admin',
    name: 'Super Admin',
    permissions: [
      'dashboard',
      'home',
      'about',
      'services',
      'classes',
      'gallery',
      'international',
      'footer',
      'reviews_map',
      'chatbot',
      'inquiries',
      'visitors',
      'roles',
      'settings',
    ],
    canEdit: true,
    canDelete: true,
    assignedEmails: 'rvanthana02@gmail.com',
    isActive: true,
    isSystem: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
];

export const DEFAULT_FOOTER_QUICK_LINKS: FooterQuickLink[] = [
  { id: 'ql-home', labelEn: 'Home', labelTa: 'முகப்பு', target: '#top', isActive: true },
  { id: 'ql-about', labelEn: 'About', labelTa: 'எங்களை பற்றி', target: '#about', isActive: true },
  { id: 'ql-services', labelEn: 'Services', labelTa: 'சேவைகள்', target: '#services', isActive: true },
  {
    id: 'ql-intl',
    labelEn: 'International',
    labelTa: 'வெளிநாட்டு ஆர்டர்கள்',
    target: '#international-orders',
    isActive: true,
  },
  { id: 'ql-classes', labelEn: 'Classes', labelTa: 'தையல் வகுப்புகள்', target: '#classes', isActive: true },
  { id: 'ql-gallery', labelEn: 'Gallery', labelTa: 'படத்தொகுப்பு', target: '#gallery', isActive: true },
  {
    id: 'ql-reviews-map',
    labelEn: 'Reviews & Map',
    labelTa: 'மதிப்புரை & வரைபடம்',
    target: '#location-reviews',
    isActive: true,
  },
  {
    id: 'ql-book',
    labelEn: 'Book Stitch',
    labelTa: 'சேவை முன்பதிவு',
    target: '#booking-form-card',
    isActive: true,
  },
];

export const INITIAL_FOOTER_CONFIG: FooterConfig = {
  badgeTaglineEn: '30 Years Craft · DDDM Certified',
  badgeTaglineTa: '30 வருட அனுபவம் · DDDM சான்றிதழ்',
  studioNoteEn:
    'Bespoke ladies tailoring, silk blouse cutting, bridal Aari embroidery, and practical tailoring workshops for women in Madurai and worldwide.',
  studioNoteTa:
    'மதுரையிலும் வெளிநாட்டு வாடிக்கையாளர்களுக்கும் தனிப்பயன் மகளிர் தையல், பட்டு பிளவுஸ் கட்டிங், ஆரி எம்பிராய்டரி மற்றும் நேரடி தையல் பயிற்சி.',
  timingsHeadingEn: 'Studio Timings & Address',
  timingsHeadingTa: 'நேரம் & முகவரி',
  exploreHeadingEn: 'Quick Links',
  exploreHeadingTa: 'விரைவு இணைப்புகள்',
  specialtyStripEn:
    'Custom Blouse Fit · Bridal Aari Work · School Uniforms & Pinafore · Worldwide NRI Orders',
  specialtyStripTa:
    'பிளவுஸ் தையல் · மணமகள் ஆரி வேலை · பள்ளி சீருடை · வெளிநாட்டு ஆர்டர்கள்',
  copyrightSuffixEn: 'All custom measurements crafted in Madurai.',
  copyrightSuffixTa: 'மதுரையில் நேர்த்தியாகத் தைக்கப்படுகிறது.',
  showAdminLink: true,
  quickLinks: DEFAULT_FOOTER_QUICK_LINKS,
  updatedAt: '2026-12-16T05:00:00.000Z',
};

export const INITIAL_MAP_REVIEWS_CONFIG: MapReviewsConfig = {
  kickerEn: 'Visit Madurai Studio & Verified Reviews',
  kickerTa: 'மதுரை தையலகம் & வாடிக்கையாளர் கருத்துகள்',
  headingEn: 'Find Our Madurai Tailoring Shop & Read Real Reviews',
  headingTa: 'மதுரை கடையின் இருப்பிடம் & வாடிக்கையாளர் மதிப்புரைகள்',
  subtitleEn:
    'Visit Gladway, Green City near Avaniyapuram Bypass Rd for live custom fittings or read experiences shared by brides, mothers, and students.',
  subtitleTa:
    'அவனியாபுரம் பைபாஸ் ரோடு கிளாட்வே, கிரீன் சிட்டி கடைக்கு நேரில் வரவும் அல்லது வாடிக்கையாளர்களின் அனுபவங்களைப் படிக்கவும்.',
  reviewsHeadingEn: 'Customer Reviews & Studio Ratings',
  reviewsHeadingTa: 'வாடிக்கையாளர் மதிப்புரைகள்',
  directionsBtnEn: 'Open Directions on Google Maps',
  directionsBtnTa: 'Google Maps வழி பார்க்க',
  reviewBtnEn: 'Write a Google Review',
  reviewBtnTa: 'Google-ல் கருத்து பதிவிட',
  googleMapsUrl: GOOGLE_SHOP_SHARE_URL,
  latitude: 9.8825558,
  longitude: 78.1056603,
  showLiveGoogleReviews: true,
  updatedAt: '2026-12-16T05:00:00.000Z',
};

export const INITIAL_REVIEWS: CustomerReviewItem[] = [
  {
    id: 'rev-1',
    customerName: 'Sivagami Narayanan',
    customerLocation: 'Madurai, Tamil Nadu',
    serviceTag: 'Bridal Aari & Pattu Blouse',
    rating: 5,
    reviewText:
      'Esther ma’am stitched my wedding Kanjeevaram blouses with zero shoulder slip and gorgeous pearl Aari work. The fitting felt effortless all day.',
    reviewTextTa:
      'எஸ்தர் அம்மா என் திருமண பட்டு பிளவுஸ்களை தோள்பட்டை சரியாமல் மிக நேர்த்தியான முத்து ஆரி வேலைப்பாட்டுடன் தைத்துக் கொடுத்தார்கள்.',
    isActive: true,
    sortOrder: 1,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'rev-2',
    customerName: 'Lakshmi Venkatesh',
    customerLocation: 'Singapore (NRI Order)',
    serviceTag: 'Saree-to-Gown & Overseas Parcel',
    rating: 5,
    reviewText:
      'Sent measurements over WhatsApp video call from Singapore. Four blouses and my daughter’s pattu gown arrived cleanly pressed and fit on the very first wear.',
    reviewTextTa:
      'சிங்கப்பூரிலிருந்து வீடியோ கால் மூலம் அளவு கொடுத்தோம். 4 பிளவுஸ்கள் மற்றும் பட்டு கவுன் முதல் அணிதலிலேயே கச்சிதமாகப் பொருந்தியது.',
    isActive: true,
    sortOrder: 2,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'rev-3',
    customerName: 'Abirami Karthik',
    customerLocation: 'Avaniyapuram, Madurai',
    serviceTag: 'Tailoring Class Graduate',
    rating: 5,
    reviewText:
      'Learned complete Katori, Princess-cut blouse drafting, and salwar cutting directly from Esther ma’am. Now I confidently take custom orders from home.',
    reviewTextTa:
      'கட்டோரி மற்றும் பிரின்சஸ்-கட் பிளவுஸ் கட்டிங் மற்றும் சுடிதார் தையலை எஸ்தர் அம்மாவிடம் நேரடியாகக் கற்று இப்போது நானே ஆர்டர்கள் எடுக்கிறேன்.',
    isActive: true,
    sortOrder: 3,
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
];

export const DEFAULT_CHATBOT_KNOWLEDGE_ITEMS: ChatbotKnowledgeItem[] = [
  {
    id: 'kb-blouse-cuts',
    category: 'Blouses & Stitching',
    questionEn: 'What blouse styles and cuts do you stitch?',
    questionTa: 'எந்தெந்த பிளவுஸ் மாடல்கள் மற்றும் கட்டிங் தைப்பீர்கள்?',
    answerEn:
      'We stitch all traditional, regional, and modern blouse cuts: Katori cut, Princess cut, Cross-cut, Straight cut, Sabyasachi-style deep V, Boat neck, High collar, Back-open, and Padded bridal blouses tailored accurately to each body posture.',
    answerTa:
      'கட்டோரி கட், பிரின்சஸ் கட், கிராஸ் கட், ஸ்ட்ரெயிட் கட், போட் நெக், ஹை காலர், பேக் ஓபன் மற்றும் பேடட் பிரைடல் பிளவுஸ்கள் உட்பட அனைத்து மாநில மற்றும் நவீன பிளவுஸ் வகைகளையும் கச்சிதமாகத் தைக்கிறோம்.',
    isActive: true,
  },
  {
    id: 'kb-turnaround',
    category: 'Blouses & Stitching',
    questionEn: 'How many days does stitching take and do you offer urgent delivery?',
    questionTa: 'பிளவுஸ் தைக்க எத்தனை நாட்கள் ஆகும்? அவசர ஆர்டர் உண்டா?',
    answerEn:
      'Regular custom blouses and chudidhars take 3 to 5 working days. Designer or hand-worked bridal Aari blouses typically take 7 to 14 days depending on embroidery intricacy. Need an urgent wedding or travel delivery? Let us know your date on WhatsApp (+91 84384 18377) and we prioritize express slots whenever capacity allows.',
    answerTa:
      'சாதாரண பிளவுஸ் மற்றும் சுடிதார் தையலுக்கு 3 முதல் 5 நாட்கள் ஆகும். ஆரி மற்றும் பிரைடல் டிசைனர் பிளவுஸ்களுக்கு வேலைப்பாட்டைப் பொறுத்து 7 முதல் 14 நாட்கள் ஆகும். அவசரத் தேவைக்கு WhatsApp (+91 84384 18377) மூலம் முன்கூட்டியே தெரிவிக்கலாம்.',
    isActive: true,
  },
  {
    id: 'kb-bridal-aari',
    category: 'Bridal & Gowns',
    questionEn: 'Do you do bridal Aari embroidery and maggam handwork blouses?',
    questionTa: 'திருமண ஆரி வேலைப்பாடு மற்றும் எம்பிராய்டரி பிளவுஸ் தைப்பீர்களா?',
    answerEn:
      'Yes! We craft custom bridal Aari hand embroidery with zari, zardosi, beads, stones, cutdana, and silk thread motifs customized to match your wedding saree border, paired with a zero-wrinkle tailored lining finish.',
    answerTa:
      'ஆம், திருமணப் புடவையின் பார்டர் மற்றும் டிசைனுக்கு ஏற்ப ஜரி, மணிகள், கட்-தானா மற்றும் பட்டு நூல் ஆரி வேலைப்பாடுகளுடன் பிரைடல் பிளவுஸ்களைத் தைத்துத் தருகிறோம்.',
    isActive: true,
  },
  {
    id: 'kb-saree-gown',
    category: 'Bridal & Gowns',
    questionEn: 'Can you convert my old or new silk saree into a long gown or lehenga?',
    questionTa: 'சேலையை லாங் கவுன் அல்லது லெஹங்காவாக மாற்றித் தைப்பீர்களா?',
    answerEn:
      'Yes! Saree-to-Long Gown, Pattu Gown, and Anarkali conversion is one of our signature specialties. We carefully plan border placement, flare pleats, concealed zip, and soft cotton or crepe lining so your heirloom silk saree transforms into a graceful festive or party gown.',
    answerTa:
      'நிச்சயமாக! பட்டுப் புடவையை அழகிய லாங் கவுன், பட்டு கவுன் அல்லது லெஹங்காவாக பார்டர் அழகு குலையாமல் முழு லைனிங் மற்றும் பிளீட்ஸ்களுடன் தைத்துத் தருவோம்.',
    isActive: true,
  },
  {
    id: 'kb-kids-pavadai',
    category: 'Bridal & Gowns',
    questionEn: 'Do you stitch Pattu Pavadai, half-sarees, and girls festive frocks?',
    questionTa: 'பட்டுப் பாவாடை, தாவணி செட் மற்றும் குழந்தைகள் உடைகள் தைப்பீர்களா?',
    answerEn:
      'Yes, we stitch Pattu Pavadai Sattai with extra seam allowance for growing kids, Teen Half-Saree sets, Designer Lehengas, and comfortable cotton-lined birthday frocks.',
    answerTa:
      'ஆம், சிறுமியருக்கான பட்டுப் பாவாடை சட்டை, ஹாஃப்-சாரி செட் மற்றும் மென்மையான காட்டன் லைனிங் கொண்ட விழாக்கால உடைகள் தைக்கிறோம்.',
    isActive: true,
  },
  {
    id: 'kb-chudidhar-kurtis',
    category: 'Blouses & Stitching',
    questionEn: 'Do you stitch Chudidhars, Kurtis, Patiala pants, and Salwar suits?',
    questionTa: 'சுடிதார், குர்த்தி மற்றும் சல்வார் செட் தைப்பீர்களா?',
    answerEn:
      'Yes, we tailor fitted and A-line Kurtis, Classic Salwar Kameez, Palazzo sets, Patiala salwars, straight pants with pockets, and boat-neck or Mandarin-collar office wear.',
    answerTa:
      'ஆம், அளவுக்கு ஏற்ற சுடிதார், குர்த்தி, பாட்டியாலா, பலாஸோ மற்றும் பாக்கெட் வைத்த ஸ்ட்ரெயிட் பேண்ட் வகைகள் நேர்த்தியாகத் தைக்கப்படுகின்றன.',
    isActive: true,
  },
  {
    id: 'kb-uniforms',
    category: 'Alterations & Uniforms',
    questionEn: 'Do you stitch school uniforms and pinafores in Madurai?',
    questionTa: 'பள்ளி சீருடைகள் மற்றும் பினாஃபோர் தைப்பீர்களா?',
    answerEn:
      'Yes! We stitch neat, durable uniforms for all Madurai schools—box-pleated pinafores, divided skirts, uniform blouses, collared shirts, and school salwar sets with reinforced seams.',
    answerTa:
      'ஆம், மதுரையில் உள்ள அனைத்து பள்ளிகளின் சீருடைகள்—பாக்ஸ் பிளீட் பினாஃபோர், ஸ்கர்ட், சட்டை மற்றும் சுடிதார் சீருடைகள் உறுதியாகவும் நேர்த்தியாகவும் தைக்கப்படுகின்றன.',
    isActive: true,
  },
  {
    id: 'kb-alterations',
    category: 'Alterations & Uniforms',
    questionEn: 'Do you offer saree fall, pico, and garment alterations?',
    questionTa: 'சேலை ஃபால், பிகோ மற்றும் உடை ஆல்டரேஷன் செய்வீர்களா?',
    answerEn:
      'Yes. We handle saree fall stitching, neat zig-zag pico edging, blouse tightening/loosening, sleeve attaching to sleeveless kurtis, hook/zip replacement, and hemming—often within 24 to 48 hours.',
    answerTa:
      'ஆம், சேலை ஃபால், ஜிக்-ஜாக் பிகோ, பிளவுஸ் அளவு திருத்தம், ஸ்லீவ் இணைத்தல் மற்றும் ஜிப்/ஹுக் மாற்றம் போன்ற ஆல்டரேஷன் வேலைகளை 24–48 மணி நேரத்தில் செய்து தருகிறோம்.',
    isActive: true,
  },
  {
    id: 'kb-measurements-bring',
    category: 'Shop & Booking',
    questionEn: 'What should I bring when visiting the shop for a custom blouse or gown?',
    questionTa: 'பிளவுஸ் அல்லது கவுன் அளவு கொடுக்க கடைக்கு வரும்போது என்ன கொண்டு வர வேண்டும்?',
    answerEn:
      'Bring your saree/fabric and lining cloth if you have it (we also advise on matching 2x2 rubia or pure cotton lining at the shop), plus one well-fitting sample blouse if preferred—or Master Tailor Esther will take fresh body measurements on the spot.',
    answerTa:
      'உங்கள் சேலை அல்லது துணி மற்றும் வைத்திருக்கும் லைனிங் துணியைக் கொண்டு வரலாம். விருப்பப்பட்டால் கச்சிதமாகப் பொருந்தும் மாதிரி பிளவுஸ் ஒன்று கொண்டு வரலாம்; அல்லது எஸ்தர் நேரடியாக முழு அளவு எடுத்துத் தருவார்.',
    isActive: true,
  },
  {
    id: 'kb-classes-details',
    category: 'Tailoring Classes',
    questionEn: 'How do your tailoring classes work and can beginners join?',
    questionTa: 'தையல் பயிற்சி வகுப்புகள் எப்படி நடக்கும்? ஆரம்ப நிலையில் இருப்பவர்கள் சேரலாமா?',
    answerEn:
      'Beginners are warmly welcome! Master Tailor Esther (DDDM Certified with 30+ years experience) personally teaches hands-on cutting and stitching in small batches: Basic Stitching, All-State Blouse Cutting (Katori/Princess/Cross), Designer Blouses, Chudidhar & Salwar, and Aari Embroidery. You practice on real patterns and garments directly inside our Madurai shop.',
    answerTa:
      'புதிதாகக் கற்க வருபவர்களும் எளிதாகச் சேரலாம்! 30+ ஆண்டு அனுபவமுள்ள எஸ்தர் (DDDM) நேரடியாகச் சிறிய குழுக்களில் அடிப்படைத் தையல், அனைத்து பிளவுஸ் கட்டிங், டிசைனர் பிளவுஸ், சுடிதார் மற்றும் ஆரி எம்பிராய்டரி ஆகியவற்றைப் பயிற்சி அளிக்கிறார்.',
    isActive: true,
  },
  {
    id: 'kb-classes-timings',
    category: 'Tailoring Classes',
    questionEn: 'What are the timings for tailoring classes and how do I enroll?',
    questionTa: 'தையல் வகுப்பு நேரங்கள் என்ன, எப்படி முன்பதிவு செய்வது?',
    answerEn:
      'Practical batches run Monday to Saturday during morning (10:30 AM – 1:00 PM) and afternoon (2:30 PM – 5:00 PM) sessions. Use the "Book Appointment / Enroll" form on our website or message +91 84384 18377 on WhatsApp to reserve a batch visit.',
    answerTa:
      'திங்கள் முதல் சனி வரை காலை (10:30 – 1:00) மற்றும் மதியம் (2:30 – 5:00) நேரங்களில் வகுப்புகள் நடைபெறுகின்றன. இணையதளப் படிவம் அல்லது WhatsApp (+91 84384 18377) வழியாக முன்பதிவு செய்யலாம்.',
    isActive: true,
  },
  {
    id: 'kb-nri-measurements',
    category: 'NRI & Courier',
    questionEn: 'How do international / NRI customers give measurements from abroad?',
    questionTa: 'வெளிநாட்டில் உள்ளவர்கள் அளவுகளை எவ்வாறு கொடுப்பது?',
    answerEn:
      'Overseas clients in the USA, UK, UAE, Singapore, Malaysia, Canada, Australia, and Europe can book a 1-on-1 WhatsApp video measurement call with Esther—she guides you step by step with a measuring tape—or send a well-fitting sample blouse/diagram by photo or courier.',
    answerTa:
      'அமெரிக்கா, இங்கிலாந்து, சிங்கப்பூர், மலேசியா, துபாய் போன்ற நாடுகளில் உள்ளவர்கள் WhatsApp வீடியோ கால் மூலம் எஸ்தரின் வழிகாட்டுதலில் எளிதாக அளவு கொடுக்கலாம் அல்லது மாதிரி அளவு அனுப்பலாம்.',
    isActive: true,
  },
  {
    id: 'kb-nri-shipping',
    category: 'NRI & Courier',
    questionEn: 'Do you ship stitched blouses and sarees worldwide?',
    questionTa: 'தைத்த பிளவுஸ் மற்றும் உடைகளை வெளிநாடுகளுக்கு கொரியர் செய்வீர்களா?',
    answerEn:
      'Yes! We finish, steam-press, fold, and pack every international order securely and dispatch via tracked DHL, FedEx, or India Post International courier straight to your doorstep abroad.',
    answerTa:
      'ஆம், வெளிநாட்டு ஆர்டர்களை அயர்ன் செய்து, பாதுகாப்பாக பேக்கிங் செய்து DHL, FedEx அல்லது சர்வதேச கொரியர் மூலம் நேரடியாக உங்கள் முகவரிக்கு அனுப்பி வைக்கிறோம்.',
    isActive: true,
  },
  {
    id: 'kb-location-hours',
    category: 'Shop & Booking',
    questionEn: 'Where is Esther Ladies Tailor located and what are your timings & phone number?',
    questionTa: 'கடை முகவரி, திறந்திருக்கும் நேரம் மற்றும் தொலைபேசி எண் என்ன?',
    answerEn:
      'Shop Address: Gladway, Green City, B-1/1, 16th Avenue, Avaniyapuram Bypass Rd, Madurai, Tamil Nadu 625012. Open Monday to Saturday, 10:00 AM – 8:00 PM (closed Sundays). Phone & WhatsApp: +91 84384 18377.',
    answerTa:
      'முகவரி: Gladway, Green City, B-1/1, 16th Avenue, Avaniyapuram Bypass Rd, மதுரை 625012. நேரம்: திங்கள் – சனி, காலை 10:00 – இரவு 8:00. தொலைபேசி & WhatsApp: +91 84384 18377.',
    isActive: true,
  },
];

export const INITIAL_CHATBOT_CONFIG: ChatbotConfig = {
  enabled: true,
  assistantNameEn: 'Stitch Advisor · AI Helper',
  assistantNameTa: 'தையல் வழிகாட்டி · AI உதவி',
  subtitleEn: 'Madurai Atelier · English & தமிழ்',
  subtitleTa: 'மதுரை தையலகம் · English & தமிழ்',
  buttonLabelEn: 'Ask Stitch Advisor',
  buttonLabelTa: 'தையல் சந்தேகம் கேட்க',
  welcomeEn:
    'Vanakkam! Ask me anything about blouse cutting & delivery time, bridal Aari work, saree-to-gown stitching, tailoring classes, or NRI orders.',
  welcomeTa:
    'வணக்கம்! பிளவுஸ் மாடல்கள், தையல் நாட்கள், ஆரி வேலைப்பாடு, சேலை கவுன் தையல், தையல் பயிற்சி அல்லது வெளிநாட்டு ஆர்டர்கள் குறித்து எதுவும் கேட்கலாம்.',
  ctaLabelEn: 'Book this consultation',
  ctaLabelTa: 'இதற்கு முன்பதிவு செய்க',
  defaultModel: 'balanced',
  systemPrompt:
    'You are the warm, knowledgeable fitting and tailoring assistant for Esther Ladies Tailor in Madurai (founder Esther, DDDM Diploma holder with 30 years of experience). Always answer accurately and specifically using the Studio Knowledge Desk Q&As, live services, tailoring classes, and boutique contact details. Keep answers clear, concise, and practical in English or Tamil matching the visitor.',
  starterQuestionsEn: [
    'What blouse styles do you stitch and how many days does it take?',
    'How can I join your tailoring classes and what are the timings?',
    'What is your Madurai shop address, timings, and phone number?',
  ],
  starterQuestionsTa: [
    'எந்தெந்த பிளவுஸ் மாடல்கள் தைப்பீர்கள், எத்தனை நாட்கள் ஆகும்?',
    'தையல் பயிற்சி வகுப்பில் சேருவது எப்படி, வகுப்பு நேரங்கள் என்ன?',
    'மதுரை கடை முகவரி, திறந்திருக்கும் நேரம் மற்றும் தொலைபேசி எண் என்ன?',
  ],
  knowledgeItems: DEFAULT_CHATBOT_KNOWLEDGE_ITEMS,
  updatedAt: '2026-12-16T05:00:00.000Z',
};

