import type {
  Language,
  SpecialtyCutItem,
  TailoringServiceItem,
  TrainingTopicItem,
} from '../types';

export const REF_IMAGES = {
  heroMaroonBlouse: '/src/assets/images/hero_maroon_blouse_hd_1797082072888.jpg',
  shopInterior: '/src/assets/images/shop_interior_hd_1797082070710.jpg',
  schoolUniformPinafore: '/src/assets/images/school_uniform_pinafore_madurai_1797082503842.jpg',
  maroonPattuGown: '/src/assets/images/gallery_maroon_gown_hd_1797082075106.jpg',
  founderEsther: '/src/assets/images/founder_esther_portrait_hd_1797084548233.jpg',
  emeraldAari: '/src/assets/images/gallery_emerald_aari_hd_1797082072887.jpg',
  rustAari: '/src/assets/images/gallery_rust_aari_hd_1797082071859.jpg',
  scallopBlouse: '/src/assets/images/gallery_scallop_blouse_hd_1797082072568.jpg',
  tealAariBack: '/assets/hd/image_983b88d6_hd.jpg',
  peacockMangoAari: '/assets/hd/image_92d4819c_hd.jpg',
  pinkBluePatchwork: '/assets/hd/image_b782ba61_hd.jpg',
  mustardBlueScallop: '/assets/hd/image_053c919c_hd.jpg',
  royalBlueRustTriangle: '/assets/hd/image_28f2cc97_hd.jpg',
  saffronKeyholeRosette: '/assets/hd/image_1177b0e1_hd.jpg',
  peacockVioletPavadai: '/assets/hd/image_f3633702_hd.jpg',
  royalBlueCrimsonGown: '/assets/hd/image_a4cba014_hd.jpg',
  charcoalSilverGown: '/assets/hd/image_d22e283e_hd.jpg',
} as const;

export const SHOP_PHOTO_PRESETS = [
  { label: 'Madurai School Uniforms & Pinafore', url: REF_IMAGES.schoolUniformPinafore },
  { label: 'Maroon Zari Saree-Converted Long Gown', url: REF_IMAGES.maroonPattuGown },
  { label: 'Maroon Puff-Sleeve Silk Blouse (Hero)', url: REF_IMAGES.heroMaroonBlouse },
  { label: 'Emerald Bridal Gold Zari Aari Sleeve', url: REF_IMAGES.emeraldAari },
  { label: 'Teal Silk Bridal Aari Back & Sleeve', url: REF_IMAGES.tealAariBack },
  { label: 'Rust Orange Mirror & Zari Bridal Blouse', url: REF_IMAGES.rustAari },
  { label: 'Peacock Blue Mango Scallop Blouse', url: REF_IMAGES.peacockMangoAari },
  { label: 'Hot Pink & Royal Blue Silk Blouse', url: REF_IMAGES.pinkBluePatchwork },
  { label: 'Blue & Copper Scalloped Cutwork Blouse', url: REF_IMAGES.scallopBlouse },
  { label: 'Mustard Yellow & Blue Scallop Blouse', url: REF_IMAGES.mustardBlueScallop },
  { label: 'Royal Blue & Rust Triangle Border Blouse', url: REF_IMAGES.royalBlueRustTriangle },
  { label: 'Saffron Keyhole Rosette Silk Blouse', url: REF_IMAGES.saffronKeyholeRosette },
  { label: 'Peacock & Violet Pattu Pavadai Set', url: REF_IMAGES.peacockVioletPavadai },
  { label: 'Royal Blue & Crimson Party Gown', url: REF_IMAGES.royalBlueCrimsonGown },
  { label: 'Charcoal & Silver Brocade Silk Gown', url: REF_IMAGES.charcoalSilverGown },
  { label: 'In-Shop Tailoring Training Workspace', url: REF_IMAGES.shopInterior },
  { label: 'Founder Portrait — Master Tailor Esther', url: REF_IMAGES.founderEsther },
];

export const CORE_SERVICES: TailoringServiceItem[] = [
  {
    id: 'all_state_blouse',
    number: '01',
    titleEn: 'All-State & Custom Blouse Cutting & Stitching',
    titleTa: 'அனைத்து மாநில & மாடல் பிளவுஸ் கட்டிங் & தையல்',
    descriptionEn:
      'Expert cutting and stitching for every regional and state style—South Indian traditional, Katori, Princess Cut, Cross-Cut, Straight Cut, Boat Neck, Collar, and High-Neck blouses.',
    descriptionTa:
      'தென்னிந்திய மற்றும் அனைத்து மாநில பாணிகளிலும் கட்டோரி, பிரின்சஸ் கட், கிராஸ் கட், போட் நெக் மற்றும் காலர் பிளவுஸ் நேர்த்தியாக வெட்டித் தைக்கப்படும்.',
    turnaroundEn: '3–5 Days Standard',
    turnaroundTa: '3–5 நாட்களில் டெலிவரி',
    inquiryType: 'Traditional & Festive Wear',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'bridal_designer_blouse',
    number: '02',
    titleEn: 'Designer & Bridal Blouses',
    titleTa: 'மணமகள் & டிசைனர் பிளவுஸ்',
    descriptionEn:
      'Padded bridal silhouettes, cutwork & scalloped edges, contrast silk piping, elbow sleeves with border matching, and handcrafted pleated tassels.',
    descriptionTa:
      'மணமகள் பேடட் பிளவுஸ், ஸ்காலப் கட்வொர்க், பைப்பிங் மற்றும் பார்டர் பொருத்தத்துடன் கூடிய டிசைனர் தையல்.',
    turnaroundEn: '5–10 Days Custom',
    turnaroundTa: '5–10 நாட்களில் தயாரிப்பு',
    inquiryType: 'Bridal & Couture Fitting',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'saree_converted_gown',
    number: '03',
    titleEn: 'Saree-Converted Long Gown & Pattu Gown',
    titleTa: 'சேலையில் இருந்து லாங் கவுன் தையல்',
    descriptionEn:
      'Transform treasured Kanchipuram silk sarees or heirloom sarees into custom-fitted floor-length pleated gowns, umbrella flare maxis, and festive anarkalis.',
    descriptionTa:
      'உங்கள் பழைய அல்லது புதிய பட்டு சேலைகளை அழகான மடிப்பு லாங் கவுன், அம்பர்லா மேக்ஸி மற்றும் விழாக்கால ஆடைகளாக மாற்றித் தைக்கப்படும்.',
    turnaroundEn: '4–7 Days Custom',
    turnaroundTa: '4–7 நாட்களில் தயாரிப்பு',
    inquiryType: 'Bridal & Couture Fitting',
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'madurai_school_uniforms',
    number: '04',
    titleEn: 'All Types of School Uniforms & Pinafore (Madurai)',
    titleTa: 'அனைத்து மதுரை பள்ளி சீருடைகள் & பினாஃபோர் தையல்',
    descriptionEn:
      'Accurate, durable stitching for all Madurai school uniforms—box-pleated pinafores, divided skirts, uniform shirts, chudidhar sets, and house-colour tunics.',
    descriptionTa:
      'மதுரையின் அனைத்துப் பள்ளிகளுக்குமான பினாஃபோர், மடிப்பு ஸ்கர்ட், சீருடை சட்டை மற்றும் சுடிதார் சீருடைகள் உறுதியாகவும் துல்லியமாகவும் தைக்கப்படும்.',
    turnaroundEn: '3–5 Days Custom Fit',
    turnaroundTa: '3–5 நாட்களில் அளவு தையல்',
    inquiryType: 'Custom Everyday & Suits',
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'chudidhar_salwar',
    number: '05',
    titleEn: 'Chudidhar, Kurti & Salwar Suits',
    titleTa: 'சுடிதார், குர்த்தி & சல்வார் தையல்',
    descriptionEn:
      'Everyday cotton sets, festive Anarkali and A-line kurtis, Patiala pants, palazzo trousers, and neatly finished side slits with soft cotton lining.',
    descriptionTa:
      'தினசரி மற்றும் விழாக்கால சுடிதார், அனார்கலி, பட்டியாலா மற்றும் லைனிங் குர்த்திகள்.',
    turnaroundEn: '4–6 Days Standard',
    turnaroundTa: '4–6 நாட்களில் டெலிவரி',
    inquiryType: 'Custom Everyday & Suits',
    sortOrder: 5,
    isActive: true,
  },
  {
    id: 'aari_embroidery',
    number: '06',
    titleEn: 'Aari Work & Hand Embroidery',
    titleTa: 'ஆரி வேலை & கை எம்பிராய்டரி',
    descriptionEn:
      'Traditional zari, pearl, mirror lattice, cutdana, and zardosi embroidery worked directly onto blouse panels before final custom fitting.',
    descriptionTa:
      'ஜரி, முத்து, மிரர் மற்றும் மணிகளுடன் கூடிய நேர்த்தியான ஆரி எம்பிராய்டரி வேலைப்பாடுகள்.',
    turnaroundEn: '7–14 Days Handwork',
    turnaroundTa: '7–14 நாட்களில் கைவேலை',
    inquiryType: 'Bridal & Couture Fitting',
    sortOrder: 6,
    isActive: true,
  },
  {
    id: 'pavadai_lehenga',
    number: '07',
    titleEn: 'Pattu Pavadai & Half-Saree Sets',
    titleTa: 'பட்டுப் பாவாடை & தாவணி செட்',
    descriptionEn:
      'Traditional pleated silk skirts, matching stitched blouses, and lined festive sets for girls and young women.',
    descriptionTa:
      'மடிப்பு வைத்த பட்டுப் பாவாடை மற்றும் பொருத்தமான சட்டை நேர்த்தியாக தைக்கப்படும்.',
    turnaroundEn: '4–7 Days Custom',
    turnaroundTa: '4–7 நாட்களில் தயாரிப்பு',
    inquiryType: 'Traditional & Festive Wear',
    sortOrder: 7,
    isActive: true,
  },
  {
    id: 'alterations_finishing',
    number: '08',
    titleEn: 'Saree Finishing & Alterations',
    titleTa: 'சேலை ஃபால்ஸ் & ஆல்டரேஷன்',
    descriptionEn:
      'Saree fall & pico stitching, pre-pleating for easy draping, zip replacements, and size alterations for blouses, kurtis, and uniforms.',
    descriptionTa:
      'சேலை ஃபால்ஸ், பீக்கோ, முன்பே மடிப்பு வைத்தல் மற்றும் அளவு மாற்றி தைத்தல்.',
    turnaroundEn: '1–2 Days Express',
    turnaroundTa: '1–2 நாட்களில் விரைவு சேவை',
    inquiryType: 'Precision Alterations',
    sortOrder: 8,
    isActive: true,
  },
];

export const SPECIALTY_CUTS: SpecialtyCutItem[] = [
  {
    id: 'katori_princess_crosscut',
    titleEn: 'Katori, Princess Cut & Cross-Cut State Style Blouses',
    titleTa: 'கட்டோரி, பிரின்சஸ் கட் & கிராஸ் கட் மாநில பிளவுஸ்',
  },
  {
    id: 'school_pinafore_skirts',
    titleEn: 'Madurai School Pinafore, Pleated Skirt & Shirt Uniform',
    titleTa: 'மதுரை பள்ளி பினாஃபோர், ஸ்கர்ட் & சட்டை சீருடை',
  },
  {
    id: 'school_chudidhar_uniform',
    titleEn: 'Girls High School Chudidhar & Overcoat Uniform',
    titleTa: 'பள்ளி மாணவியர் சுடிதார் & ஓவர்கோட் சீருடை',
  },
  {
    id: 'saree_to_gown_custom',
    titleEn: 'Pattu Saree to Floor-Length Designer Gown',
    titleTa: 'பட்டு சேலை லாங் கவுன் வடிவமைப்பு',
  },
  {
    id: 'kids_party_frock',
    titleEn: 'Girls Party Frock & Designer Gown',
    titleTa: 'குழந்தைகள் பார்ட்டி ஃபிராக் & கவுன்',
  },
  {
    id: 'cutwork_patchwork_blouse',
    titleEn: 'Cutwork, Scallop & Patchwork Designer Blouse',
    titleTa: 'கட்வொர்க், ஸ்காலப் & பேட்ச்வொர்க் பிளவுஸ்',
  },
  {
    id: 'bridal_maggam_heavy',
    titleEn: 'Bridal Maggam, Zardosi & Heavy Aari Work',
    titleTa: 'மணமகள் மக்கம், ஜர்தோசி & ஆரி வேலைப்பாடு',
  },
  {
    id: 'international_custom_stitching',
    titleEn: 'International / Foreign Custom Stitching & Courier Order',
    titleTa: 'வெளிநாட்டு வாடிக்கையாளர் தனிப்பயன் தையல் & கூரியர் சேவை',
  },
  {
    id: 'tassels_kuchu',
    titleEn: 'Blouse Back Tie, Pleated Tassels & Saree Kuchu',
    titleTa: 'பிளவுஸ் குஞ்சம் & சேலை குச்சு வேலைப்பாடு',
  },
];

export const TRAINING_TOPICS: TrainingTopicItem[] = [
  {
    id: 'basic_tailoring',
    titleEn: 'Basic Tailoring',
    titleTa: 'அடிப்படை தையல்',
    summaryEn:
      'Machine handling, fabric grain, accurate body measurements, straight seams, hemming, and everyday garment basics.',
    summaryTa:
      'தையல் இயந்திரம் கையாளுதல், துணி அளவு எடுத்தல், நேர்த்தியான தையல் மற்றும் அடிப்படை உடை தைத்தல்.',
    availability: 'open',
    fees: 'Configured by Esther · Enquire',
    duration: 'Flexible Shop Schedule',
    timings: 'Morning & Afternoon Shop Hours',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'blouse_stitching',
    titleEn: 'Blouse Stitching',
    titleTa: 'பிளவுஸ் தையல்',
    summaryEn:
      'Traditional Katori, princess cut, lining attachment, clean neckline finishing, sleeve setting, and perfect shoulder fit.',
    summaryTa:
      'சாதாரண மற்றும் லைனிங் பிளவுஸ் கட்டிங், பிரின்சஸ் கட், கழுத்து மற்றும் கை நேர்த்தியான தையல்.',
    availability: 'open',
    fees: 'Configured by Esther · Enquire',
    duration: 'Practical Hands-on Pace',
    timings: 'Morning & Afternoon Shop Hours',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'designer_blouse_making',
    titleEn: 'Designer Blouse Making',
    titleTa: 'டிசைனர் பிளவுஸ் தையல்',
    summaryEn:
      'Boat necks, deep backs, padded bridal cuts, piping, patchwork motifs, tassels, and custom sleeve drafting.',
    summaryTa:
      'போட் நெக், பேடட் பிளவுஸ், பைப்பிங், பேட்ச் ஒர்க், குஞ்சம் மற்றும் பிரத்யேக கை டிசைன்கள்.',
    availability: 'open',
    fees: 'Configured by Esther · Enquire',
    duration: 'Practical Hands-on Pace',
    timings: 'By Batch Arrangement',
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'chudidhar_salwar_stitching',
    titleEn: 'Chudidhar & Salwar Stitching',
    titleTa: 'சுடிதார் & சல்வார் தையல்',
    summaryEn:
      'Straight kurtis, A-line tops, Patiala salwar, churidar bottoms, palazzo cuts, zip & collar finishing.',
    summaryTa:
      'சுடிதார் டாப், பட்டியாலா, சல்வார், பலாசோ மற்றும் காலர் நெக் கட்டிங் & தையல் பயிற்சி.',
    availability: 'open',
    fees: 'Configured by Esther · Enquire',
    duration: 'Practical Hands-on Pace',
    timings: 'Morning & Afternoon Shop Hours',
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'aari_work_embroidery',
    titleEn: 'Aari Work & Embroidery',
    titleTa: 'ஆரி வேலை & எம்பிராய்டரி',
    summaryEn:
      'Frame setup, chain stitch, zari thread work, sugar beads, stone setting, and bridal sleeve motif placement.',
    summaryTa:
      'ஆரி பிரேம் அமைப்பு, ஜரி நூல் வேலை, பாசி மற்றும் மணிகள் கோர்த்தல், மணமகள் பிளவுஸ் டிசைன்.',
    availability: 'limited',
    fees: 'Configured by Esther · Enquire',
    duration: 'Practical Hands-on Pace',
    timings: 'Small-Group Shop Slots',
    sortOrder: 5,
    isActive: true,
  },
  {
    id: 'advanced_stitching_techniques',
    titleEn: 'Advanced Stitching Techniques',
    titleTa: 'மேம்பட்ட தையல் நுட்பங்கள்',
    summaryEn:
      'Pattern drafting from DDDM principles, fitting correction for all body types, finishing polish, and boutique alterations.',
    summaryTa:
      'DDDM முறையில் பேட்டர்ன் தயாரிப்பு, ஃபிட்டிங் திருத்தங்கள் மற்றும் நவீன தையல் நுட்பங்கள்.',
    availability: 'open',
    fees: 'Configured by Esther · Enquire',
    duration: 'Custom Mentorship',
    timings: 'By Appointment with Esther',
    sortOrder: 6,
    isActive: true,
  },
];

export interface CopyBundle {
  brand: string;
  navHome: string;
  navAbout: string;
  navServices: string;
  navInternational: string;
  navClasses: string;
  navGallery: string;
  navLocationReviews: string;
  navCta: string;
  navAdmin: string;
  langSwitchLabel: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  trustExperienceValue: string;
  trustExperienceLabel: string;
  trustQualificationValue: string;
  trustQualificationLabel: string;
  trustCustomValue: string;
  trustCustomLabel: string;
  trustTrainingValue: string;
  trustTrainingLabel: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutDescription: string;
  aboutPillars: Array<{ title: string; detail: string }>;
  aboutBookCta: string;
  aboutServicesCta: string;
  servicesKicker: string;
  servicesTitle: string;
  servicesSubtitle: string;
  servicesDropdownLabel: string;
  servicesDropdownBtn: string;
  servicesBookCta: string;
  classesBadge: string;
  classesTitle: string;
  classesHeadline: string;
  classesDescription: string;
  classesCredential: string;
  classesLearnMore: string;
  classesEnquireNow: string;
  classesTopicsHeading: string;
  classesTopicsNote: string;
  classesTopicEnquireBtn: string;
  classesAvailability: Record<'open' | 'limited' | 'paused', string>;
  classesFormTitle: string;
  classesFormSubtitle: string;
  fieldStudentName: string;
  fieldMobile: string;
  fieldInterestedTraining: string;
  fieldPreferredDate: string;
  fieldExperience: string;
  fieldAdditionalReq: string;
  submitTrainingBtn: string;
  submittingBtn: string;
  whatsappEnquiryBtn: string;
  enquirySuccessTitle: string;
  enquirySuccessBody: string;
  galleryTitle: string;
  gallerySubtitle: string;
  orderSectionTitle: string;
  orderSectionSubtitle: string;
  orderSubmitBtn: string;
  orderSuccessTitle: string;
  orderSuccessBody: string;
  locationKicker: string;
  locationTitle: string;
  locationSubtitle: string;
  locationDirectionsBtn: string;
  locationReviewBtn: string;
  reviewsHeading: string;
  reviewsEmptyTitle: string;
  reviewsEmptyBody: string;
  footerNote: string;
}

export const TRANSLATIONS: Record<Language, CopyBundle> = {
  en: {
    brand: 'Esther Ladies Tailor',
    navHome: 'Home',
    navAbout: 'About',
    navServices: 'Services',
    navInternational: 'International Orders',
    navClasses: 'Tailoring Classes',
    navGallery: 'Gallery',
    navLocationReviews: 'Reviews & Map',
    navCta: 'Book Service',
    navAdmin: 'Admin',
    langSwitchLabel: 'தமிழ்',
    heroKicker: '30 Years Tailoring Craft · DDDM Certified · Custom Stitching & In-Shop Training',
    heroTitle: 'Precision Ladies Tailoring & Practical Stitching Classes Under One Roof',
    heroSubtitle:
      'All-state blouse styles, saree-converted long gowns, Madurai school uniforms & pinafores, and bridal Aari work—tailored by Esther alongside direct, hands-on training in the same shop.',
    heroPrimaryCta: 'Book Tailoring Service',
    heroSecondaryCta: 'Explore Tailoring Classes',
    trustExperienceValue: '30 Years',
    trustExperienceLabel: 'Hands-on tailoring mastery',
    trustQualificationValue: 'DDDM',
    trustQualificationLabel: 'Diploma in Dress Designing & Dress Making',
    trustCustomValue: 'All-State Fits',
    trustCustomLabel: 'Blouses, saree gowns & school uniforms',
    trustTrainingValue: 'In-Shop',
    trustTrainingLabel: 'Direct practical training with Esther',
    aboutKicker: 'About Our Founder & Madurai Shop',
    aboutTitle: 'Meet Esther — Three Decades of Master Tailoring Craft',
    aboutSubtitle:
      'At Esther Ladies Tailor on Avaniyapuram Bypass Road, Madurai, every bridal blouse, saree gown, and school uniform begins with personal measurement by Esther herself.',
    aboutDescription:
      'Trained with a formal Diploma in Dress Designing and Dress Making (DDDM) and backed by 30 years of hands-on tailoring mastery, Esther personally guides pattern drafting, neck balance, and final finishing so customers across Madurai and overseas enjoy lasting comfort and poise.',
    aboutPillars: [
      {
        title: 'All-State & Regional Blouse Cuts',
        detail:
          'South Indian traditional, Katori, Princess Cut, Cross-Cut, Boat Neck, Collar, and regional bridal silhouettes tailored to zero shoulder slip.',
      },
      {
        title: 'Saree-Converted Long Gowns',
        detail:
          'Turn treasured pattu and designer sarees into pleated floor-length gowns, anarkalis, and festive flared dresses without wasting zari borders.',
      },
      {
        title: 'Madurai School Uniforms & Pinafores',
        detail:
          'Crisp shirts, box-pleated pinafores, divided skirts, and girls chudidhar uniforms stitched accurately for all Madurai schools.',
      },
      {
        title: 'Hands-On Tailoring Classes Inside the Shop',
        detail:
          'Women keen to learn stitching, blouse drafting, or Aari work can train directly beside Esther at her working cutting table.',
      },
    ],
    aboutBookCta: 'Book Tailoring Service',
    aboutServicesCta: 'Browse All Services',
    servicesKicker: 'Custom Garment Craft',
    servicesTitle: 'Our Tailoring Services',
    servicesSubtitle:
      'Choose a service from the dropdown or explore our full range—from all-state blouse cutting and saree-converted gowns to Madurai school uniforms and pinafores.',
    servicesDropdownLabel: 'Quick Service Selector',
    servicesDropdownBtn: 'Book Selected Service',
    servicesBookCta: 'Book This Service',
    classesBadge: 'Additional Service Inside Our Shop',
    classesTitle: 'Learn Tailoring at Esther Ladies Tailor',
    classesHeadline: 'Want to Learn Tailoring? Learn Directly from an Experienced Tailor!',
    classesDescription:
      'Along with professional ladies tailoring services, Esther also teaches tailoring directly at her shop. Women interested in learning stitching, blouse making, dress designing and embroidery can enquire about practical training opportunities.',
    classesCredential:
      'Learn directly from Esther, who has 30 years of tailoring experience and a Diploma in Dress Designing and Dress Making (DDDM).',
    classesLearnMore: 'Learn More',
    classesEnquireNow: 'Enquire Now',
    classesTopicsHeading: 'Practical Training Topics Taught in Our Shop',
    classesTopicsNote:
      'These are practical in-shop training topics. Esther configures actual seat availability, fees, duration, and timings directly based on current batch capacity.',
    classesTopicEnquireBtn: 'Enquire Topic',
    classesAvailability: {
      open: 'Enquiry Open',
      limited: 'Limited Seats',
      paused: 'Batch Full / Enquire',
    },
    classesFormTitle: 'Tailoring Class Enquiry Form',
    classesFormSubtitle:
      'Submit your interest below. Your enquiry is saved directly for Esther to review and follow up with timings and fee details.',
    fieldStudentName: 'Student Name',
    fieldMobile: 'Mobile Number',
    fieldInterestedTraining: 'Interested Training',
    fieldPreferredDate: 'Preferred Start Date',
    fieldExperience: 'Previous Tailoring Experience',
    fieldAdditionalReq: 'Additional Requirements',
    submitTrainingBtn: 'Enquire About Tailoring Classes',
    submittingBtn: 'Saving Enquiry...',
    whatsappEnquiryBtn: 'Enquire on WhatsApp',
    enquirySuccessTitle: 'Training Enquiry Received',
    enquirySuccessBody:
      'Thank you! Your tailoring class enquiry has been saved and Esther Ladies Tailor has been notified in the shop dashboard.',
    galleryTitle: 'Design Gallery',
    gallerySubtitle:
      'Blouses, saree-converted gowns, bridal Aari work, and Madurai school uniforms crafted at our cutting table. Pick any design to book a service.',
    orderSectionTitle: 'Book a Tailoring Service',
    orderSectionSubtitle:
      'Reserve your stitching service for all-state blouses, saree-converted gowns, Madurai school uniforms & pinafores, bridal Aari, or alterations.',
    orderSubmitBtn: 'Book Tailoring Service',
    orderSuccessTitle: 'Tailoring Service Request Saved',
    orderSuccessBody:
      'Your tailoring service booking is logged for Esther Ladies Tailor. We will confirm measurements and delivery timing shortly.',
    locationKicker: 'Madurai Shop Map & Customer Feedback',
    locationTitle: 'Find Us on Google Maps & Read Reviews',
    locationSubtitle:
      'Explore our Madurai workshop location on Google Maps, check directions, and read verified customer reviews.',
    locationDirectionsBtn: 'Open in Google Maps',
    locationReviewBtn: 'Write a Review on Google',
    reviewsHeading: 'Google Customer Reviews',
    reviewsEmptyTitle: 'No Google Reviews Loaded Yet',
    reviewsEmptyBody:
      'Reviews published on Google Maps for this location appear here automatically. Visit us or share your stitching feedback on Google.',
    footerNote: 'Esther Ladies Tailor · Custom Ladies Tailoring & In-Shop Practical Tailoring Classes',
  },
  ta: {
    brand: 'Esther Ladies Tailor',
    navHome: 'முகப்பு',
    navAbout: 'எங்களைப் பற்றி',
    navServices: 'சேவைகள்',
    navInternational: 'வெளிநாட்டு ஆர்டர்கள்',
    navClasses: 'தையல் பயிற்சி',
    navGallery: 'வடிவமைப்புகள்',
    navLocationReviews: 'வரைபடம் & கருத்துக்கள்',
    navCta: 'சேவை பதிவு',
    navAdmin: 'நிர்வாகம்',
    langSwitchLabel: 'English',
    heroKicker: '30 வருட அனுபவம் · DDDM தகுதி · மகளிர் தையல் மற்றும் நேரடி பயிற்சி',
    heroTitle: 'நேர்த்தியான மகளிர் தையல் சேவையும் நேரடி தையல் பயிற்சியும் ஒரே கடையில்',
    heroSubtitle:
      'அனைத்து மாநில பாணி பிளவுஸ், சேலையில் இருந்து தைக்கும் லாங் கவுன், மதுரை பள்ளி சீருடை & பினாஃபோர், மணமகள் ஆரி வேலை மற்றும் நேரடி தையல் பயிற்சி.',
    heroPrimaryCta: 'தையல் சேவை முன்பதிவு',
    heroSecondaryCta: 'தையல் பயிற்சி விவரம்',
    trustExperienceValue: '30 வருடம்',
    trustExperienceLabel: 'தையல் கலை அனுபவம்',
    trustQualificationValue: 'DDDM',
    trustQualificationLabel: 'ஆடை வடிவமைப்பு & தையல் டிப்ளமோ',
    trustCustomValue: 'அனைத்து மாடல்கள்',
    trustCustomLabel: 'பிளவுஸ், சேலை கவுன் & பள்ளி சீருடை',
    trustTrainingValue: 'நேரடி பயிற்சி',
    trustTrainingLabel: 'கடையிலேயே செயல்முறை தையல் கல்வி',
    aboutKicker: 'நிறுவனர் & எங்கள் மதுரை தையல் கடை பற்றி',
    aboutTitle: 'Esther அவர்களை அறிந்து கொள்ளுங்கள் — 30 வருட தையல் கலை அனுபவம்',
    aboutSubtitle:
      'மதுரை அவனியாபுரம் பைபாஸ் ரோட்டில் அமைந்துள்ள Esther Ladies Tailor கடையில் ஒவ்வொரு பிளவுஸ், சேலை கவுன் மற்றும் பள்ளி சீருடையும் Esther அவர்களின் நேரடி அளவெடுப்புடன் தொடங்குகிறது.',
    aboutDescription:
      'Dress Designing and Dress Making (DDDM) டிப்ளமோ தகுதியும் 30 வருட அனுபவமும் கொண்ட Esther, அனைத்து வகை பிளவுஸ், சேலை கவுன், மணமகள் ஆரி மற்றும் பள்ளி சீருடைகளை தனிப்பட்ட கவனத்துடன் வெட்டித் தைக்கிறார்.',
    aboutPillars: [
      {
        title: 'அனைத்து மாநில பிளவுஸ் கட்டிங் & தையல்',
        detail:
          'தென்னிந்திய மற்றும் அனைத்து மாநில மாடல்களிலும் கட்டோரி, பிரின்சஸ் கட், கிராஸ் கட், போட் நெக் மற்றும் காலர் பிளவுஸ்கள்.',
      },
      {
        title: 'சேலையில் இருந்து லாங் கவுன் தையல்',
        detail:
          'பட்டு மற்றும் டிசைனர் சேலைகளின் ஜரி பார்டர் வீணாகாமல் அழகான மடிப்பு லாங் கவுன் மற்றும் அனார்கலி ஆடைகளாக தைக்கப்படும்.',
      },
      {
        title: 'மதுரை பள்ளி சீருடைகள் & பினாஃபோர்',
        detail:
          'மதுரையில் உள்ள அனைத்து பள்ளிகளுக்கும் பினாஃபோர், ஸ்கர்ட், சட்டை மற்றும் சுடிதார் சீருடைகள் உறுதியாகத் தைக்கப்படும்.',
      },
      {
        title: 'கடையிலேயே நேரடி தையல் பயிற்சி',
        detail:
          'தையல் கற்க விரும்பும் பெண்களுக்கு Esther அவர்களின் கட்டிங் மேசையில் நேரடியாக செயல்முறை பயிற்சி வழங்கப்படுகிறது.',
      },
    ],
    aboutBookCta: 'தையல் சேவை முன்பதிவு',
    aboutServicesCta: 'அனைத்து சேவைகள்',
    servicesKicker: 'தனிப்பயன் தையல் சேவைகள்',
    servicesTitle: 'எங்கள் தையல் சேவைகள்',
    servicesSubtitle:
      'கீழே உள்ள பட்டியலில் இருந்து சேவையைத் தேர்ந்தெடுக்கவும் — அனைத்து மாநில பிளவுஸ் தையல், சேலை கவுன் மற்றும் மதுரை பள்ளி சீருடைகள் வரை அனைத்தும் தைக்கப்படும்.',
    servicesDropdownLabel: 'விரைவு சேவை தேர்வு',
    servicesDropdownBtn: 'தேர்ந்தெடுத்த சேவையைப் பதிவு செய்க',
    servicesBookCta: 'சேவையைப் பதிவு செய்க',
    classesBadge: 'எங்கள் கடையில் வழங்கப்படும் கூடுதல் சேவை',
    classesTitle: 'Esther Ladies Tailor-ல் தையல் கற்றுக்கொள்ளுங்கள்!',
    classesHeadline: 'தையல் கற்றுக்கொள்ள விரும்புகிறீர்களா? அனுபவமிக்க தையல் நிபுணரிடம் நேரடியாகக் கற்றுக்கொள்ளுங்கள்!',
    classesDescription:
      'Esther Ladies Tailor கடையில் தையல் சேவைகளுடன் பெண்களுக்கு நேரடியாக தையல் பயிற்சியும் கற்றுக்கொடுக்கப்படுகிறது. 30 வருட அனுபவமும் DDDM தகுதியும் கொண்ட Esther அவர்களிடம் அடிப்படை தையல், பிளவுஸ் தையல், சுடிதார் மற்றும் எம்பிராய்டரி போன்றவற்றைக் கற்றுக்கொள்ளலாம்.',
    classesCredential:
      '30 வருட தையல் அனுபவமும் Dress Designing and Dress Making (DDDM) டிப்ளமோ தகுதியும் கொண்ட Esther அவர்களிடம் நேரடியாகக் கற்றுக்கொள்ளுங்கள்.',
    classesLearnMore: 'மேலும் அறிய',
    classesEnquireNow: 'விசாரணை செய்க',
    classesTopicsHeading: 'கற்றுக்கொடுக்கப்படும் தையல் பயிற்சி தலைப்புகள்',
    classesTopicsNote:
      'இவை கடையில் வழங்கப்படும் செயல்முறை பயிற்சி தலைப்புகள். இடங்கள், கட்டணம், கால அளவு மற்றும் நேரங்களை கடை உரிமையாளர் நேரடியாக உறுதி செய்வார்.',
    classesTopicEnquireBtn: 'விசாரிக்க',
    classesAvailability: {
      open: 'இடங்கள் உள்ளன',
      limited: 'குறைந்த இடங்கள்',
      paused: 'விசாரிக்கவும்',
    },
    classesFormTitle: 'தையல் பயிற்சி விசாரணை படிவம்',
    classesFormSubtitle:
      'உங்கள் விவரங்களை கீழே பதிவு செய்யவும். கடை உரிமையாளர் Esther உங்களைத் தொடர்பு கொண்டு நேரத்தையும் கட்டணத்தையும் தெரிவிப்பார்.',
    fieldStudentName: 'மாணவி பெயர்',
    fieldMobile: 'கைபேசி எண்',
    fieldInterestedTraining: 'கற்றுக்கொள்ள விரும்பும் பயிற்சி',
    fieldPreferredDate: 'தொடங்க விரும்பும் தேதி',
    fieldExperience: 'முந்தைய தையல் அனுபவம்',
    fieldAdditionalReq: 'கூடுதல் விவரங்கள் / தேவைகள்',
    submitTrainingBtn: 'தையல் பயிற்சி குறித்து விசாரிக்கவும்',
    submittingBtn: 'பதிவு செய்யப்படுகிறது...',
    whatsappEnquiryBtn: 'WhatsApp-ல் விசாரிக்கவும்',
    enquirySuccessTitle: 'பயிற்சி விசாரணை பதிவு செய்யப்பட்டது',
    enquirySuccessBody:
      'நன்றி! உங்கள் தையல் பயிற்சி விசாரணை சேமிக்கப்பட்டது. கடை உரிமையாளருக்கு உடனடி தகவல் அனுப்பப்பட்டுள்ளது.',
    galleryTitle: 'வடிவமைப்பு கேலரி',
    gallerySubtitle:
      'எங்கள் கடையில் தைக்கப்பட்ட பிளவுஸ்கள், சேலை கவுன்கள், ஆரி வேலைப்பாடுகள் மற்றும் மதுரை பள்ளி சீருடை வடிவமைப்புகள்.',
    orderSectionTitle: 'தையல் சேவை முன்பதிவு',
    orderSectionSubtitle:
      'பிளவுஸ், சேலை கவுன், மதுரை பள்ளி சீருடை & பினாஃபோர், மணமகள் ஆரி மற்றும் ஆல்டரேஷன் சேவைகளுக்கு முன்பதிவு செய்யுங்கள்.',
    orderSubmitBtn: 'தையல் சேவை பதிவு செய்க',
    orderSuccessTitle: 'தையல் சேவை கோரிக்கை பதிவு செய்யப்பட்டது',
    orderSuccessBody:
      'உங்கள் தையல் சேவை பதிவு செய்யப்பட்டது. அளவு மற்றும் டெலிவரி தேதி குறித்து விரைவில் தொடர்பு கொள்வோம்.',
    locationKicker: 'மதுரை கடை வரைபடம் & வாடிக்கையாளர் கருத்துக்கள்',
    locationTitle: 'Google வரைபடம் & வாடிக்கையாளர் மதிப்புரைகள்',
    locationSubtitle:
      'Google Maps-ல் எங்கள் மதுரை கடையின் இருப்பிடம், வழித்தடம் மற்றும் வாடிக்கையாளர் மதிப்புரைகளைப் பாருங்கள்.',
    locationDirectionsBtn: 'Google Maps-ல் பார்க்க',
    locationReviewBtn: 'Google-ல் கருத்து தெரிவிக்க',
    reviewsHeading: 'Google வாடிக்கையாளர் மதிப்புரைகள்',
    reviewsEmptyTitle: 'Google மதிப்புரைகள் இன்னும் இல்லை',
    reviewsEmptyBody:
      'Google Maps-ல் பதிவிடப்படும் வாடிக்கையாளர் கருத்துக்கள் இங்கே நேரடியாகக் காண்பிக்கப்படும்.',
    footerNote: 'Esther Ladies Tailor · மகளிர் தையல் சேவை & கடையில் நேரடி தையல் பயிற்சி',
  },
};
