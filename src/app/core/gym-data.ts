/**
 * كل محتوى الموقع هنا — عدّل الأسعار والمواعيد وبيانات التواصل من هذا الملف.
 * ⚠️ البيانات المعلَّمة بـ TODO مؤقتة ويجب استبدالها بالبيانات الحقيقية للجيم.
 */

export const GYM = {
  name: 'جولدن جيم',
  nameEn: 'Golden Gym',
  branch: 'فرع 2 – شبرا الخيمة',
  facebook: 'https://www.facebook.com/profile.php?id=100063577764007',
};

/** رمز العملة المعروض بجانب الأسعار. */
export const CURRENCY_LABEL = 'ج.م';

export interface Program {
  icon: string;
  title: string;
  description: string;
  level: string;
  /** Photo under public/images/programs/. */
  image: string;
  duration: string;
  /** 1 (easy) to 5 (very intense). */
  intensity: number;
  benefits: string[];
}

export interface ClassSlot {
  time: string;
  name: string;
  coach: string;
  duration: string;
}

export interface Trainer {
  name: string;
  role: string;
  initials: string;
  years: number;
  specialties: string[];
  bio: string;
  cert: string;
  /** Discipline photo (public/images/programs/) shown behind the monogram when there's no portrait. */
  backdrop: string;
  /** Real portrait file name in public/images/trainers/ (optional). */
  photo?: string;
}

export interface Plan {
  name: string;
  monthly: number;
  tagline: string;
  features: string[];
  featured?: boolean;
}

export type SupplementCategory = 'بروتين' | 'أداء' | 'استشفاء' | 'صحة' | 'أدوات';

export interface Supplement {
  id: string;
  name: string;
  category: SupplementCategory;
  size: string;
  price: number;
  oldPrice?: number;
  rating: number;
  flavor?: string;
  badge?: string;
  /** لون الملصق في رسم المنتج (يظهر لو مفيش صورة). */
  color: string;
  /**
   * صورة المنتج في public/images/products/ — يفضّل PNG أو WebP بخلفية شفافة (مقصوصة)،
   * مربعة تقريبًا، 800×800 بكسل. لو مش موجودة يظهر رسم العلبة بلون `color`.
   */
  image?: string;
  /** وصف قصير يظهر في بانر المنتج المميز. */
  description?: string;
  /** المنتج اللي يظهر في البانر الكبير أعلى المتجر (منتج واحد بس). */
  featured?: boolean;
}

export interface Testimonial {
  name: string;
  result: string;
  quote: string;
  initials: string;
}

// TODO: أرقام تقريبية — عدّلها حسب الواقع.
export const STATS = [
  { value: '+1000', label: 'مشترك' },
  { value: '+30', label: 'حصة أسبوعيًا' },
  { value: '8', label: 'مدربين معتمدين' },
  { value: '7/7', label: 'أيام في الأسبوع' },
];

export const PROGRAMS: Program[] = [
  {
    icon: 'dumbbell',
    title: 'قوة وباورليفتنج',
    description: 'ابنِ قوة حقيقية في السكوات والبنش والديدليفت ببرامج تدريب مدروسة.',
    level: 'كل المستويات',
    image: 'strength',
    duration: '60–90 دقيقة',
    intensity: 4,
    benefits: ['زيادة القوة القصوى', 'تكنيك صح للرفعات الأساسية', 'برنامج تدريجي أسبوعي', 'تجهيز للبطولات'],
  },
  {
    icon: 'flame',
    title: 'تخسيس و HIIT',
    description: 'تمارين عالية الشدة ودوائر حرق بتساعدك تخسر الدهون بسرعة.',
    level: 'من المبتدئ',
    image: 'hiit',
    duration: '30–45 دقيقة',
    intensity: 5,
    benefits: ['حرق دهون أسرع', 'لياقة قلبية أعلى', 'تمارين متنوعة كل حصة', 'نتايج واضحة في 4 أسابيع'],
  },
  {
    icon: 'muscle',
    title: 'كمال أجسام',
    description: 'برامج تضخيم وتقسيمات عضلية وتجهيز للبطولات مع مدربين محترفين.',
    level: 'متوسط فأعلى',
    image: 'bodybuilding',
    duration: '75 دقيقة',
    intensity: 4,
    benefits: ['تقسيمات تضخيم مدروسة', 'متابعة القياسات', 'نظام غذائي مناسب', 'تجهيز للبطولات والبوزينج'],
  },
  {
    icon: 'heart',
    title: 'كارديو ولياقة',
    description: 'أجهزة مشي وعجل وتجديف حديثة مع جلسات لياقة بإشراف مدرب.',
    level: 'كل المستويات',
    image: 'cardio',
    duration: '45–60 دقيقة',
    intensity: 3,
    benefits: ['نَفَس وتحمّل أطول', 'حصص جماعية بروح حلوة', 'مناسب جدًا للمبتدئين', 'أجهزة كارديو حديثة'],
  },
  {
    icon: 'fist',
    title: 'ملاكمة وفنون قتالية',
    description: 'تكنيك وبادات وسبارينج في منطقة مخصصة للفنون القتالية.',
    level: 'كل المستويات',
    image: 'boxing',
    duration: '60 دقيقة',
    intensity: 4,
    benefits: ['تكنيك اللكمات والدفاع', 'بادات وسبارينج آمن', 'ثقة بالنفس ودفاع عن النفس', 'لياقة قتالية عالية'],
  },
  {
    icon: 'leaf',
    title: 'إطالات ومرونة',
    description: 'حسّن مرونتك وقلّل الإصابات واستشفى أسرع بين التمارين.',
    level: 'كل المستويات',
    image: 'mobility',
    duration: '45–60 دقيقة',
    intensity: 2,
    benefits: ['مرونة ومدى حركة أوسع', 'إصابات أقل', 'استشفاء أسرع بين التمارين', 'توتر أقل'],
  },
];

export const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'] as const;
export type Day = (typeof DAYS)[number];

// TODO: جدول حصص مقترح — استبدله بالجدول الفعلي.
export const SCHEDULE: Record<Day, ClassSlot[]> = {
  السبت: [
    { time: '09:00', name: 'HIIT الصبح', coach: 'عمر', duration: '45 دقيقة' },
    { time: '18:00', name: 'نادي الباورليفتنج', coach: 'كريم', duration: '90 دقيقة' },
    { time: '20:00', name: 'ملاكمة للمبتدئين', coach: 'يوسف', duration: '60 دقيقة' },
  ],
  الأحد: [
    { time: '10:00', name: 'إطالات ومرونة', coach: 'لينا', duration: '45 دقيقة' },
    { time: '19:00', name: 'كمال أجسام', coach: 'كريم', duration: '75 دقيقة' },
  ],
  الاثنين: [
    { time: '09:00', name: 'HIIT الصبح', coach: 'عمر', duration: '45 دقيقة' },
    { time: '17:00', name: 'قوة للسيدات', coach: 'سارة', duration: '60 دقيقة' },
    { time: '20:00', name: 'كارديو وحرق', coach: 'عمر', duration: '45 دقيقة' },
  ],
  الثلاثاء: [
    { time: '18:30', name: 'لياقة قتالية', coach: 'يوسف', duration: '60 دقيقة' },
    { time: '20:00', name: 'نادي الباورليفتنج', coach: 'كريم', duration: '90 دقيقة' },
  ],
  الأربعاء: [
    { time: '09:00', name: 'HIIT الصبح', coach: 'عمر', duration: '45 دقيقة' },
    { time: '17:00', name: 'قوة للسيدات', coach: 'سارة', duration: '60 دقيقة' },
    { time: '19:30', name: 'سبارينج ملاكمة', coach: 'يوسف', duration: '60 دقيقة' },
  ],
  الخميس: [
    { time: '18:00', name: 'فول بادي', coach: 'كريم', duration: '60 دقيقة' },
    { time: '20:00', name: 'تمرين جماعي', coach: 'عمر', duration: '60 دقيقة' },
  ],
  الجمعة: [{ time: '16:00', name: 'إطالات واستشفاء', coach: 'لينا', duration: '60 دقيقة' }],
};

// TODO: بيانات مدربين مؤقتة — استبدل الأسماء والنبذة والشهادات بالبيانات الحقيقية،
// ⚠️ الصور الحالية صور مؤقتة من Unsplash (مش الكباتن الحقيقيين) — استبدلها بصور الكباتن
// بنفس الأسماء في public/images/trainers/ قبل نشر الموقع.
export const TRAINERS: Trainer[] = [
  {
    name: 'كابتن كريم',
    role: 'المدرب الرئيسي · قوة',
    initials: 'ك',
    years: 12,
    specialties: ['باورليفتنج', 'كمال أجسام'],
    bio: 'بيبني معاك أساس قوي وتكنيك صح، وبيمشي معاك خطوة بخطوة لحد ما توصل لأرقامك.',
    cert: 'مدرب قوة معتمد',
    backdrop: 'strength',
    photo: 'karim.webp',
  },
  {
    name: 'كابتن سارة',
    role: 'مدربة السيدات',
    initials: 'س',
    years: 8,
    specialties: ['لياقة', 'تخسيس'],
    bio: 'متخصصة في تدريب السيدات وبرامج التخسيس، بجو مريح ومتابعة أسبوعية للنتايج.',
    cert: 'مدربة لياقة معتمدة',
    backdrop: 'cardio',
    photo: 'sara.webp',
  },
  {
    name: 'كابتن يوسف',
    role: 'مدرب فنون قتالية',
    initials: 'ي',
    years: 10,
    specialties: ['ملاكمة', 'MMA'],
    bio: 'من أول وقفة الحراسة لحد السبارينج — تكنيك، سرعة، ولياقة قتالية حقيقية.',
    cert: 'مدرب ملاكمة معتمد',
    backdrop: 'boxing',
    photo: 'youssef.webp',
  },
  {
    name: 'كابتن عمر',
    role: 'مدرب لياقة وتغذية',
    initials: 'ع',
    years: 7,
    specialties: ['HIIT', 'أنظمة غذائية'],
    bio: 'بيجمع بين تمارين الحرق ونظام أكل يناسبك، عشان النتيجة تفضل معاك.',
    cert: 'أخصائي تغذية رياضية',
    backdrop: 'hiit',
    photo: 'omar.webp',
  },
];

// TODO: أسعار تقديرية — عدّلها حسب أسعار الجيم الفعلية.
export const PLANS: Plan[] = [
  {
    name: 'فضي',
    monthly: 350,
    tagline: 'كل اللي تحتاجه عشان تبدأ.',
    features: ['دخول صالة الأجهزة', 'لوكر وشاور', 'تقييم لياقة مجاني', 'برنامج تمرين مبدئي'],
  },
  {
    name: 'ذهبي',
    monthly: 500,
    tagline: 'الاشتراك الأكثر طلبًا.',
    featured: true,
    features: [
      'دخول مفتوح طول أيام الأسبوع',
      'كل الحصص الجماعية',
      'جلسة تدريب شخصي شهريًا',
      'خصم 10% على المكملات',
      'برنامج تمرين مخصص',
    ],
  },
  {
    name: 'بلاتيني',
    monthly: 900,
    tagline: 'متابعة كاملة لنتائج حقيقية.',
    features: [
      'كل مميزات الذهبي',
      '4 جلسات تدريب شخصي شهريًا',
      'نظام غذائي مخصص',
      'خصم 20% على المكملات',
      'متابعة أسبوعية للقياسات',
      'هات صاحبك مجانًا',
    ],
  },
];

// TODO: أسعار تقديرية بالجنيه المصري — عدّلها حسب المتاح في الجيم.
// الصور الحالية صور عامة من Unsplash (بدون ماركات) — استبدلها بصور المنتجات الفعلية لما تتوفر.
export const SUPPLEMENTS: Supplement[] = [
  {
    id: 'gold-whey',
    image: 'whey.webp',
    name: 'واي بروتين أيزوليت',
    category: 'بروتين',
    size: '2 كجم · 66 سكوب',
    price: 4500,
    oldPrice: 5000,
    rating: 4.9,
    flavor: 'شوكولاتة',
    badge: 'الأكثر مبيعًا',
    color: '#d4a537',
    featured: true,
    description:
      'بروتين سريع الامتصاص بنسبة نقاء عالية — مثالي بعد التمرين لبناء العضل والاستشفاء، وقليل الدهون والسكريات.',
  },
  {
    id: 'casein',
    image: 'casein.webp',
    name: 'كازين بروتين',
    category: 'بروتين',
    size: '1.8 كجم · 55 سكوب',
    price: 3600,
    rating: 4.7,
    flavor: 'فانيليا',
    color: '#6b5ca5',
  },
  {
    id: 'mass-gainer',
    image: 'mass-gainer.webp',
    name: 'ماس جينر',
    category: 'بروتين',
    size: '5 كجم · 20 سكوب',
    price: 2800,
    rating: 4.6,
    flavor: 'كوكيز',
    color: '#3a7bd5',
  },
  {
    id: 'creatine',
    image: 'creatine.webp',
    name: 'كرياتين مونوهيدرات',
    category: 'أداء',
    size: '500 جم · 100 سكوب',
    price: 1400,
    rating: 4.9,
    flavor: 'بدون نكهة',
    badge: 'الأعلى تقييمًا',
    color: '#e8e8e8',
  },
  {
    id: 'pre-workout',
    image: 'pre-workout.webp',
    name: 'بري وركاوت',
    category: 'أداء',
    size: '400 جم · 40 سكوب',
    price: 1600,
    oldPrice: 1800,
    rating: 4.8,
    flavor: 'توت أزرق',
    badge: 'جديد',
    color: '#e5484d',
  },
  {
    id: 'bcaa',
    image: 'bcaa.webp',
    name: 'أحماض أمينية BCAA',
    category: 'استشفاء',
    size: '450 جم · 50 سكوب',
    price: 1200,
    rating: 4.5,
    flavor: 'مانجو',
    color: '#3dd68c',
  },
  {
    id: 'glutamine',
    image: 'glutamine.webp',
    name: 'جلوتامين',
    category: 'استشفاء',
    size: '500 جم · 100 سكوب',
    price: 900,
    rating: 4.4,
    flavor: 'بدون نكهة',
    color: '#7fd4e8',
  },
  {
    id: 'multivitamin',
    image: 'multivitamin.webp',
    name: 'ملتي فيتامين',
    category: 'صحة',
    size: '90 قرص',
    price: 600,
    rating: 4.7,
    color: '#f29e4c',
  },
  {
    id: 'omega3',
    image: 'omega3.webp',
    name: 'أوميجا 3',
    category: 'صحة',
    size: '120 كبسولة',
    price: 550,
    rating: 4.6,
    color: '#f2cf6b',
  },
  {
    id: 'shaker',
    image: 'shaker.webp',
    name: 'شيكر جولدن جيم',
    category: 'أدوات',
    size: '700 مل',
    price: 250,
    rating: 4.8,
    color: '#111111',
  },
  {
    id: 'belt',
    image: 'belt.webp',
    name: 'حزام رفع أثقال',
    category: 'أدوات',
    size: 'جلد 10 مم',
    price: 1500,
    rating: 4.9,
    color: '#8a5a2b',
  },
  {
    id: 'straps',
    name: 'ستراب رفع',
    category: 'أدوات',
    size: 'مقاس واحد',
    price: 300,
    rating: 4.5,
    color: '#444444',
  },
];

// TODO: آراء توضيحية — استبدلها بآراء حقيقية من المشتركين.
export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'أحمد ر.',
    result: 'خسر 18 كجم في 6 شهور',
    quote: 'الكباتن عملولي برنامج يناسب مواعيدي، وحصص الـ HIIT خلتني ملتزم. أحسن قرار أخدته.',
    initials: 'أ',
  },
  {
    name: 'محمود س.',
    result: 'أول بطولة باورليفتنج',
    quote: 'بدأت من الصفر وكابتن كريم وصلني إني أنافس. الجو في الجيم بيشجعك تكمل.',
    initials: 'م',
  },
  {
    name: 'مصطفى ك.',
    result: '+7 كجم عضل صافي',
    quote: 'البرنامج والمكملات من نفس المكان سهّلوا عليّا كل حاجة، وخصم المشتركين فرق معايا.',
    initials: 'م',
  },
];

// TODO: أكمل العنوان التفصيلي ورقم التليفون والمواعيد الحقيقية.
export const CONTACT = {
  address: 'شبرا الخيمة، القليوبية',
  phone: '01000000000',
  whatsapp: '201000000000',
  hours: [
    { days: 'السبت – الخميس', time: '8 صباحًا – 12 منتصف الليل' },
    { days: 'الجمعة', time: '2 ظهرًا – 12 منتصف الليل' },
    { days: 'مواعيد السيدات', time: 'يوميًا 10 صباحًا – 4 عصرًا' },
  ],
};

/** WhatsApp chat link to the gym, optionally with a pre-filled message. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${CONTACT.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
