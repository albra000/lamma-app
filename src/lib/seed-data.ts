import type { PlaceKind, PlaceStatus } from "./types";

const img = (n: number) => `/images/restaurant-${String(n).padStart(2, "0")}.jpg`;

export interface SeedCategory {
  slug: string;
  name_ar: string;
  emoji: string;
  kind: "restaurant" | "cafe" | "both";
  description: string;
}

export interface SeedState {
  name: string;
  localities: string[];
  lat: number;
  lng: number;
}

export interface SeedPlace {
  slug: string;
  name: string;
  kind: PlaceKind;
  category: string;
  state: string;
  locality: string;
  price: 1 | 2 | 3;
  description: string;
  address: string;
  cover: string;
  gallery: string[];
  features: string[];
  featured?: boolean;
  verified?: boolean;
  delivery?: boolean;
  pickup?: boolean;
  owner?: "owner" | "owner2";
  status?: PlaceStatus;
  offers?: { title: string; description: string; discount: number; code?: string }[];
  createdDaysAgo?: number;
  views?: number;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  { slug: "sudanese", name_ar: "وجبات سودانية", emoji: "🍲", kind: "restaurant", description: "طبيخ بيتي وأطباق سودانية أصيلة" },
  { slug: "grills", name_ar: "مشاوي", emoji: "🍢", kind: "restaurant", description: "شية وكبدة على الفحم" },
  { slug: "breakfast", name_ar: "فطور سوداني", emoji: "🫓", kind: "restaurant", description: "فول وطعمية وشاي الصباح" },
  { slug: "seafood", name_ar: "أسماك ومأكولات بحرية", emoji: "🐟", kind: "restaurant", description: "أسماك طازجة من البحر الأحمر والنيل" },
  { slug: "pizza", name_ar: "بيتزا", emoji: "🍕", kind: "restaurant", description: "عجينة طازجة وجبنة سخية" },
  { slug: "burger", name_ar: "برجر", emoji: "🍔", kind: "restaurant", description: "برجر وساندويتشات لكل الأذواق" },
  { slug: "fastfood", name_ar: "ساندويتشات ووجبات سريعة", emoji: "🥪", kind: "restaurant", description: "وجبات سريعة وساندويتشات" },
  { slug: "drinks", name_ar: "مشروبات وعصائر", emoji: "🥤", kind: "both", description: "عصائر طبيعية ومشروبات منعشة" },
  { slug: "coffee", name_ar: "قهوة وكافيهات", emoji: "☕", kind: "cafe", description: "قهوة مختصة وجلسات كافيه" },
  { slug: "desserts", name_ar: "حلويات", emoji: "🍰", kind: "both", description: "حلويات شرقية وكيك طازج" },
  { slug: "bakery", name_ar: "مخبوزات ومعجنات", emoji: "🥐", kind: "both", description: "خبز ومعجنات يومية" },
  { slug: "icecream", name_ar: "آيس كريم", emoji: "🍦", kind: "cafe", description: "آيس كريم وميلك شيك" },
  { slug: "healthy", name_ar: "وجبات صحية ونباتية", emoji: "🥗", kind: "restaurant", description: "أطباق خفيفة ونباتية" },
];

export const SEED_STATES: SeedState[] = [
  { name: "الخرطوم", lat: 15.5007, lng: 32.5599, localities: ["الخرطوم", "أم درمان", "الخرطوم بحري", "كرري", "جبل أولياء", "شرق النيل", "أمبدة"] },
  { name: "الجزيرة", lat: 14.4012, lng: 33.5199, localities: ["ود مدني", "المناقل", "الحصاحيصا", "رفاعة", "شرق الجزيرة", "أم القرى"] },
  { name: "كسلا", lat: 15.45, lng: 36.4, localities: ["كسلا", "حلفا الجديدة", "أروما", "ريفي كسلا", "خشم القربة"] },
  { name: "البحر الأحمر", lat: 19.6158, lng: 37.2164, localities: ["بورتسودان", "سواكن", "طوكر", "جبيت المعادن", "حلايب", "القنب والأوليب"] },
  { name: "القضارف", lat: 14.128, lng: 35.383, localities: ["القضارف", "الفاو", "القلابات", "الرهد", "وسط القضارف", "قلع النحل"] },
  { name: "سنار", lat: 13.15, lng: 33.9333, localities: ["سنار", "سنجة", "سوك أبو عشر", "الدندر", "الدالي والمزموم"] },
  { name: "النيل الأبيض", lat: 13.1833, lng: 32.7333, localities: ["ربك", "كوستي", "القطينة", "الدويم", "الجبلين", "السلام"] },
  { name: "النيل الأزرق", lat: 11.7833, lng: 34.3667, localities: ["الدمازين", "الروصيرص", "الكرمك", "باو", "قيسان", "التضامن"] },
  { name: "الشمالية", lat: 19.1667, lng: 30.4833, localities: ["دنقلا", "الدبة", "مروي", "كريمة", "القلد", "حلفا"] },
  { name: "نهر النيل", lat: 17.7, lng: 34.0, localities: ["عطبرة", "شندي", "بربر", "أبو حمد", "المتمة", "الدامر"] },
  { name: "شمال كردفان", lat: 13.1833, lng: 30.2167, localities: ["الأبيض", "أم روابة", "الرهاد", "سودري", "بارا", "غبيش"] },
  { name: "جنوب كردفان", lat: 11.0167, lng: 29.7167, localities: ["كادوقلي", "الدلنج", "تلودي", "أبو جبيهة", "رشاد", "هيبان"] },
  { name: "غرب كردفان", lat: 11.7333, lng: 28.35, localities: ["الفولة", "بابنوسة", "المجلد", "النهود", "أبو زبد"] },
  { name: "شمال دارفور", lat: 13.6333, lng: 25.35, localities: ["الفاشر", "كبكابية", "مليط", "كتم", "الطينة", "أم كدادة"] },
  { name: "جنوب دارفور", lat: 12.05, lng: 24.8833, localities: ["نيالا", "كاس", "تلس", "رهيد البردي", "كبم", "منواشي"] },
  { name: "غرب دارفور", lat: 13.45, lng: 22.45, localities: ["الجنينة", "كرينك", "فوربرنقا", "سراف أم رخم", "هبيلا"] },
  { name: "وسط دارفور", lat: 12.9, lng: 23.4667, localities: ["زالنجي", "وادي صالح", "نيرتتي", "أم دخن", "روكل"] },
  { name: "شرق دارفور", lat: 11.4667, lng: 26.1333, localities: ["الضعين", "الفردوس", "أبو كارنكا", "بحر العرب", "ياسين", "العدوة", "شياك"] },
];

const CAFE_FEATURES = ["wifi", "outdoor", "family", "quiet"];
const REST_FEATURES = ["delivery", "family"];

export const SEED_PLACES: SeedPlace[] = [
  // ===== الخرطوم =====
  {
    slug: "lamma-home-kitchen", name: "مطعم لمّة البيتي", kind: "restaurant", category: "sudanese", state: "الخرطوم", locality: "أم درمان",
    price: 2, description: "طبيخ سوداني بيتي بنكهة اللمة، من العصيدة بالويكة والكسرة بالدمعة لحدي شية اللحم الضاني. مطبخنا يطبخ كل يوم طازج وبمحبة.",
    address: "شارع العرضة، أم درمان", cover: img(1), gallery: [img(1), img(2), img(3)], features: ["delivery", "family", "breakfast"],
    featured: true, verified: true, owner: "owner", createdDaysAgo: 120, views: 1280,
    offers: [{ title: "خصم 15% على طلبات اللمة", description: "خصم على الطلبات أونلاين من لمّة أكتر من 10,000 ج.س.", discount: 15, code: "LAMMA15" }],
  },
  {
    slug: "nile-pizza", name: "بيتزا النيل", kind: "restaurant", category: "pizza", state: "الخرطوم", locality: "الخرطوم",
    price: 2, description: "عجينة طازجة تُخبز يوميًا مع تشكيلة إضافات تناسب كل الأذواق، وصوص طماطم بيتي وجبنة موزاريلا سخية.",
    address: "شارع النيل، الخرطوم", cover: img(4), gallery: [img(4), img(5), img(9)], features: ["delivery", "family", "late_night"],
    featured: true, verified: true, owner: "owner", createdDaysAgo: 100, views: 960,
    offers: [{ title: "بيتزا عائلية + مشروب", description: "اطلب أي بيتزا حجم عائلي واحصل على مشروب مجانًا.", discount: 0 }],
  },
  {
    slug: "omdurman-sweets", name: "حلويات أم درمان", kind: "cafe", category: "desserts", state: "الخرطوم", locality: "أم درمان",
    price: 2, description: "حلويات شرقية طازجة تُحضّر يوميًا، مثالية للمناسبات واللمة. بسبوسة بالقشطة، كنافة، ومعمول على الطريقة البيتية.",
    address: "سوق أم درمان، أم درمان", cover: img(10), gallery: [img(10), img(11), img(8)], features: ["family", "delivery"],
    verified: true, owner: "owner", createdDaysAgo: 85, views: 640,
  },
  {
    slug: "lamma-cafe", name: "مقهى لمّة", kind: "cafe", category: "coffee", state: "الخرطوم", locality: "الخرطوم",
    price: 2, description: "قهوة سودانية مختصة وجلسات هادئة وسط البلد، مع واي فاي سريع ومساحة مريحة للعمل والدراسة. تعال جرّب قهوتنا المثلجة.",
    address: "شارع الجمهورية، الخرطوم", cover: img(8), gallery: [img(8), img(10), img(9)], features: ["wifi", "outdoor", "work_friendly", "quiet", "parking"],
    featured: true, verified: true, owner: "owner", createdDaysAgo: 70, views: 890,
  },
  {
    slug: "lamma-healthy", name: "بوفيه لمّة الصحي", kind: "restaurant", category: "healthy", state: "الخرطوم", locality: "شرق النيل",
    price: 2, description: "أطباق خفيفة وسلطات طازجة وبولات كينوا، مع عصائر طبيعية بدون سكر مضاف. خيارك الصحي في شرق النيل.",
    address: "شارع الحاج يوسف، شرق النيل", cover: img(3), gallery: [img(3), img(1), img(9)], features: ["delivery", "family"],
    owner: "owner2", createdDaysAgo: 12, views: 180,
  },
  {
    slug: "lamma-cafe-bahri", name: "مقهى لمّة - فرع بحري", kind: "cafe", category: "coffee", state: "الخرطوم", locality: "الخرطوم بحري",
    price: 2, description: "فرعنا الجديد في الخرطوم بحري: قهوة مختصة، حلويات طازجة، وجلسات عائلية واسعة. بانتظار اعتماد الإدارة للنشر.",
    address: "شارع المعونة، الخرطوم بحري", cover: img(8), gallery: [img(8), img(10), img(11)], features: ["wifi", "outdoor", "family", "parking"],
    owner: "owner", status: "pending", createdDaysAgo: 1, views: 0,
  },
  // ===== الجزيرة =====
  {
    slug: "madani-restaurant", name: "مطعم ود مدني", kind: "restaurant", category: "breakfast", state: "الجزيرة", locality: "ود مدني",
    price: 1, description: "فطور سوداني أصيل ووجبات غداء يومية على الطريقة البيتية. فول مدمس بالزيت الحار، طعمية مقرمشة، وشاي باللبن.",
    address: "شارع النيل، ود مدني", cover: img(1), gallery: [img(1), img(3), img(2)], features: ["delivery", "family", "breakfast"],
    verified: true, owner: "owner", createdDaysAgo: 90, views: 720,
  },
  {
    slug: "burger-al-saha", name: "برجر الساحة", kind: "restaurant", category: "burger", state: "الجزيرة", locality: "المناقل",
    price: 2, description: "برجر لحم طازج مع صوصات خاصة وبطاطس مقلية سخنة. قطع اللحم تُفرم يوميًا وتُشوى على الطلب.",
    address: "الساحة الكبيرة، المناقل", cover: img(6), gallery: [img(6), img(7), img(9)], features: ["delivery", "family", "late_night"],
    featured: true, verified: true, owner: "owner2", createdDaysAgo: 60, views: 810,
    offers: [{ title: "خصم 10% على وجبات البرجر", description: "على كل وجبة برجر + بطاطس + مشروب.", discount: 10, code: "BURGER10" }],
  },
  {
    slug: "bakery-gezira", name: "مخبز الجزيرة", kind: "cafe", category: "bakery", state: "الجزيرة", locality: "الحصاحيصا",
    price: 1, description: "مخبوزات يومية وأفران تقليدية برائحة الخبز السخن. خبز بلدي، فطائر بالجبنة، وكرواسون بالزبدة.",
    address: "شارع السوق، الحصاحيصا", cover: img(12), gallery: [img(12), img(13), img(11)], features: ["family", "delivery"],
    owner: "owner2", createdDaysAgo: 55, views: 430,
  },
  // ===== كسلا =====
  {
    slug: "kassala-grill", name: "مشاوي كسلا", kind: "restaurant", category: "grills", state: "كسلا", locality: "كسلا",
    price: 2, description: "شية وكبدة على الفحم برائحة التوابل السودانية، مع عيش وسلطة وشطة بيتية. جلسات عائلية مفتوحة.",
    address: "شارع المطار، كسلا", cover: img(2), gallery: [img(2), img(1), img(3)], features: ["delivery", "family", "late_night"],
    owner: "owner2", createdDaysAgo: 75, views: 560,
  },
  {
    slug: "kassala-cafe", name: "مقهى كسلا", kind: "cafe", category: "coffee", state: "كسلا", locality: "كسلا",
    price: 1, description: "قهوة سودانية وشاي باللبن في جلسة هادئة وسط المدينة. مكان محبوب للقاءات الصباح وقراءة الجريدة.",
    address: "وسط المدينة، كسلا", cover: img(8), gallery: [img(8), img(9), img(10)], features: ["outdoor", "quiet", "family"],
    verified: true, owner: "owner2", createdDaysAgo: 65, views: 510,
  },
  // ===== البحر الأحمر =====
  {
    slug: "port-sudan-fish", name: "سمك بورتسودان", kind: "restaurant", category: "seafood", state: "البحر الأحمر", locality: "بورتسودان",
    price: 3, description: "أسماك طازجة من البحر الأحمر تُشوى على الفحم، مع السيادية والسلطات. اختار سمكتك وتابع تحضيرها.",
    address: "كورنيش بورتسودان، بورتسودان", cover: img(2), gallery: [img(2), img(1), img(9)], features: ["delivery", "family", "outdoor"],
    featured: true, verified: true, owner: "owner", createdDaysAgo: 110, views: 1040,
    offers: [{ title: "خصم 15% على وجبات السمك المشوي", description: "خصم على السمك المشوي طوال أيام الأسبوع.", discount: 15, code: "SEA15" }],
  },
  {
    slug: "port-sudan-cafe", name: "كافيه الكورنيش", kind: "cafe", category: "drinks", state: "البحر الأحمر", locality: "بورتسودان",
    price: 2, description: "عصائر طبيعية وجلسات تطل على البحر. مانجو، جوافة، وليمون بالنعناع مع هواء البحر الأحمر.",
    address: "كورنيش بورتسودان، مقابل الميناء", cover: img(9), gallery: [img(9), img(8), img(10)], features: ["outdoor", "wifi", "family", "parking"],
    owner: "owner2", createdDaysAgo: 45, views: 470,
  },
  {
    slug: "fajr-bakery", name: "مخبز الفجر", kind: "cafe", category: "bakery", state: "البحر الأحمر", locality: "سواكن",
    price: 1, description: "خبز طازج كل صباح مع معجنات وكرواسون بحشوات متنوعة. ابدأ يومك برائحة المخبوزات السخنة.",
    address: "شارع السوق، سواكن", cover: img(12), gallery: [img(12), img(13), img(11)], features: ["family", "breakfast"],
    owner: "owner2", createdDaysAgo: 50, views: 390,
  },
  // ===== القضارف =====
  {
    slug: "gadaref-grills", name: "مشاوي القضارف", kind: "restaurant", category: "grills", state: "القضارف", locality: "القضارف",
    price: 2, description: "لحوم بلدية مشوية على الفحم مع الكفتة والكبدة. جلسات مريحة وخدمة سريعة للعائلات.",
    address: "شارع البشير، القضارف", cover: img(2), gallery: [img(2), img(1), img(6)], features: ["delivery", "family", "late_night"],
    owner: "owner2", createdDaysAgo: 58, views: 430,
  },
  {
    slug: "gadaref-juice", name: "عصائر القضارف", kind: "cafe", category: "drinks", state: "القضارف", locality: "القضارف",
    price: 1, description: "عصائر طبيعية بالفواكه الموسمية وكركديه بارد منعش. بدون ألوان أو نكهات صناعية.",
    address: "سوق القضارف الكبير، القضارف", cover: img(9), gallery: [img(9), img(8), img(10)], features: ["delivery", "family", "outdoor"],
    verified: true, owner: "owner2", createdDaysAgo: 40, views: 350,
  },
  // ===== سنار =====
  {
    slug: "sennar-kitchen", name: "مطعم السوك", kind: "restaurant", category: "sudanese", state: "سنار", locality: "سنار",
    price: 1, description: "أكل بيتي وأطباق يومية بأسعار في متناول الجميع. عصيدة، كسرة، ودمعة على أصولها.",
    address: "شارع السوق، سنار", cover: img(1), gallery: [img(1), img(2), img(3)], features: ["delivery", "family", "breakfast"],
    owner: "owner2", createdDaysAgo: 48, views: 310,
  },
  {
    slug: "sennar-cafe", name: "كافيه الدندر", kind: "cafe", category: "coffee", state: "سنار", locality: "الدندر",
    price: 2, description: "قهوة مختصة وحلويات طازجة في جلسة هادئة قريبة من محمية الدندر. مكان مثالي للاسترخاء.",
    address: "طريق الدندر، الدندر", cover: img(8), gallery: [img(8), img(10), img(11)], features: ["outdoor", "wifi", "family", "parking", "quiet"],
    owner: "owner2", createdDaysAgo: 33, views: 290,
  },
  // ===== النيل الأبيض =====
  {
    slug: "white-nile-fastfood", name: "ساندويتشات ربك", kind: "restaurant", category: "fastfood", state: "النيل الأبيض", locality: "ربك",
    price: 1, description: "شاورما وفلافل ووجبات سريعة طازجة على مدار اليوم. شاورما دجاج، برجر، وبطاطس سخنة.",
    address: "شارع المحطة، ربك", cover: img(7), gallery: [img(7), img(6), img(9)], features: ["delivery", "family", "late_night"],
    owner: "owner2", createdDaysAgo: 42, views: 340,
  },
  {
    slug: "kosti-icecream", name: "آيس كريم كوستي", kind: "cafe", category: "icecream", state: "النيل الأبيض", locality: "كوستي",
    price: 1, description: "آيس كريم وميلك شيك بخلطات طازجة، مع جلسات عائلية على شارع النيل. جرّب آيس كريم المانجو.",
    address: "شارع النيل، كوستي", cover: img(10), gallery: [img(10), img(11), img(9)], features: ["family", "outdoor"],
    owner: "owner2", createdDaysAgo: 28, views: 260,
  },
  // ===== النيل الأزرق =====
  {
    slug: "blue-nile-restaurant", name: "مطعم النيل الأزرق", kind: "restaurant", category: "sudanese", state: "النيل الأزرق", locality: "الدمازين",
    price: 2, description: "أطباق سودانية بلمسة دمازين: شية، عصيدة، وكسرة مع سلطات بلدية طازجة. جلسات عائلية واسعة.",
    address: "شارع النيل، الدمازين", cover: img(1), gallery: [img(1), img(3), img(2)], features: ["delivery", "family", "outdoor"],
    owner: "owner2", createdDaysAgo: 38, views: 280,
  },
  {
    slug: "rosaires-cafe", name: "كافيه الروصيرص", kind: "cafe", category: "coffee", state: "النيل الأزرق", locality: "الروصيرص",
    price: 1, description: "قهوة وشاي وجلسات عائلية بإطلالة على النيل الأزرق. أسعار مناسبة وخدمة ودودة.",
    address: "وسط الروصيرص، الروصيرص", cover: img(8), gallery: [img(8), img(9), img(13)], features: ["family", "outdoor", "quiet"],
    owner: "owner2", createdDaysAgo: 25, views: 210,
  },
  // ===== الشمالية =====
  {
    slug: "dongola-grill", name: "مشاوي دنقلا", kind: "restaurant", category: "grills", state: "الشمالية", locality: "دنقلا",
    price: 2, description: "شية على الفحم وكبدة مشوية بخلطة دنقلا الخاصة، مع عيش بلدي وسلطة. جلسات مفتوحة على كورنيش النيل.",
    address: "شارع الكورنيش، دنقلا", cover: img(2), gallery: [img(2), img(1), img(7)], features: ["delivery", "family", "outdoor", "late_night"],
    verified: true, owner: "owner2", createdDaysAgo: 52, views: 360,
  },
  {
    slug: "nubian-cafe", name: "كافيه النوبة", kind: "cafe", category: "coffee", state: "الشمالية", locality: "مروي",
    price: 2, description: "قهوة نوبية أصيلة وشاي باللبن في جلسة هادئة. ديكور نوبي وضيافة من القلب.",
    address: "شارع السوق، مروي", cover: img(8), gallery: [img(8), img(10), img(9)], features: ["outdoor", "family", "quiet"],
    owner: "owner2", createdDaysAgo: 35, views: 240,
  },
  // ===== نهر النيل =====
  {
    slug: "atbara-pizza", name: "بيتزا عطبرة", kind: "restaurant", category: "pizza", state: "نهر النيل", locality: "عطبرة",
    price: 2, description: "بيتزا بحجم عائلي وطبقة جبنة سخية، تُحضّر عند الطلب بعجينة طازجة. خيارات نباتية ولحوم.",
    address: "شارع الدفاع، عطبرة", cover: img(5), gallery: [img(5), img(4), img(9)], features: ["delivery", "family"],
    owner: "owner2", createdDaysAgo: 46, views: 300,
  },
  {
    slug: "shendi-cafe", name: "مقهى شندي", kind: "cafe", category: "coffee", state: "نهر النيل", locality: "شندي",
    price: 1, description: "قهوة سودانية وشاي وكيك طازج بأسعار مناسبة. مكان بسيط وودود يجمع أهل شندي.",
    address: "سوق شندي، شندي", cover: img(8), gallery: [img(8), img(9), img(11)], features: ["family", "outdoor"],
    owner: "owner2", createdDaysAgo: 30, views: 190,
  },
  // ===== شمال كردفان =====
  {
    slug: "elobeid-restaurant", name: "مطعم الأبيض", kind: "restaurant", category: "sudanese", state: "شمال كردفان", locality: "الأبيض",
    price: 2, description: "طبيخ بيتي على الطريقة الكردفانية: كسرة، دمعة، وشية لحم مع سلطة عجينة. جلسات عائلية مكيفة.",
    address: "شارع السوق الكبير، الأبيض", cover: img(1), gallery: [img(1), img(2), img(3)], features: ["delivery", "family"],
    owner: "owner2", createdDaysAgo: 44, views: 280,
  },
  {
    slug: "elobeid-sweets", name: "حلويات الأبيض", kind: "cafe", category: "desserts", state: "شمال كردفان", locality: "الأبيض",
    price: 1, description: "كيك وحلويات منزلية بكميات صغيرة وطعم أصيل. تشيز كيك، بسبوسة، وكيك شوكولاتة طازج.",
    address: "سوق الأبيض، الأبيض", cover: img(11), gallery: [img(11), img(10), img(9)], features: ["family", "delivery"],
    owner: "owner2", createdDaysAgo: 27, views: 200,
  },
  // ===== جنوب كردفان =====
  {
    slug: "kadugli-kitchen", name: "مطعم كادوقلي", kind: "restaurant", category: "grills", state: "جنوب كردفان", locality: "كادوقلي",
    price: 2, description: "مشاوي وأطباق محلية بنكهة جبال النوبة. لحوم طازجة وشية على الفحم مع مقبلات بلدية.",
    address: "وسط كادوقلي، كادوقلي", cover: img(2), gallery: [img(2), img(1), img(3)], features: ["delivery", "family"],
    owner: "owner2", createdDaysAgo: 36, views: 230,
  },
  {
    slug: "kadugli-cafe", name: "كافيه الجبل", kind: "cafe", category: "drinks", state: "جنوب كردفان", locality: "الدلنج",
    price: 1, description: "عصائر طازجة ومشروبات باردة في جلسة عائلية هادئة. جرّب عصير الجوافة بالحليب.",
    address: "شارع السوق، الدلنج", cover: img(9), gallery: [img(9), img(8), img(10)], features: ["family", "outdoor"],
    owner: "owner2", createdDaysAgo: 22, views: 170,
  },
  // ===== غرب كردفان =====
  {
    slug: "fula-breakfast", name: "فطور الفولة", kind: "restaurant", category: "breakfast", state: "غرب كردفان", locality: "الفولة",
    price: 1, description: "فول وطعمية وبيض وشاي باللبن من الصباح الباكر. فطور شعبي سخن وبأسعار في المتناول.",
    address: "سوق الفولة، الفولة", cover: img(3), gallery: [img(3), img(1), img(12)], features: ["family", "breakfast", "delivery"],
    owner: "owner2", createdDaysAgo: 32, views: 190,
  },
  {
    slug: "babanusa-cafe", name: "مقهى بابنوسة", kind: "cafe", category: "coffee", state: "غرب كردفان", locality: "بابنوسة",
    price: 1, description: "شاي وقهوة سودانية وحلويات بسيطة في جلسة هادئة. مكان مثالي لاجتماعات الأصدقاء.",
    address: "وسط بابنوسة، بابنوسة", cover: img(8), gallery: [img(8), img(9), img(10)], features: ["family", "quiet", "outdoor"],
    owner: "owner2", createdDaysAgo: 20, views: 150,
  },
  // ===== شمال دارفور =====
  {
    slug: "elfashir-restaurant", name: "مطعم الفاشر", kind: "restaurant", category: "sudanese", state: "شمال دارفور", locality: "الفاشر",
    price: 2, description: "أطباق سودانية أصيلة بلمسة دارفورية: عصيدة بالويكة، شية لحم، وكسرة بالدمعة. جلسات عائلية مريحة.",
    address: "شارع السوق، الفاشر", cover: img(1), gallery: [img(1), img(2), img(3)], features: ["delivery", "family"],
    verified: true, owner: "owner2", createdDaysAgo: 54, views: 340,
  },
  {
    slug: "elfashir-cafe", name: "كافيه مليط", kind: "cafe", category: "drinks", state: "شمال دارفور", locality: "مليط",
    price: 1, description: "عصائر وحلويات طازجة في جلسة عائلية دافئة. عصير مانجو، كركديه، وكيكة اليوم.",
    address: "وسط مليط، مليط", cover: img(9), gallery: [img(9), img(10), img(11)], features: ["family", "outdoor"],
    owner: "owner2", createdDaysAgo: 18, views: 140,
  },
  // ===== جنوب دارفور =====
  {
    slug: "nyala-burger", name: "برجر نيالا", kind: "restaurant", category: "burger", state: "جنوب دارفور", locality: "نيالا",
    price: 2, description: "وجبات سريعة بنكهة محلية، من البرجر للسندويتشات، مع بطاطس مقلية سخنة وصوصات خاصة.",
    address: "شارع الجمهورية، نيالا", cover: img(7), gallery: [img(7), img(6), img(9)], features: ["delivery", "family", "late_night"],
    owner: "owner2", createdDaysAgo: 39, views: 260,
  },
  {
    slug: "nyala-cafe", name: "كافيه نيالا", kind: "cafe", category: "coffee", state: "جنوب دارفور", locality: "نيالا",
    price: 2, description: "قهوة مختصة وجلسات عائلية وواي فاي في قلب نيالا. مكان هادئ للعمل واللقاءات.",
    address: "وسط نيالا، نيالا", cover: img(8), gallery: [img(8), img(10), img(9)], features: ["wifi", "family", "outdoor", "quiet"],
    owner: "owner2", createdDaysAgo: 26, views: 210,
  },
  // ===== غرب دارفور =====
  {
    slug: "geneina-restaurant", name: "مطعم الجنينة", kind: "restaurant", category: "grills", state: "غرب دارفور", locality: "الجنينة",
    price: 2, description: "مشاوي على الفحم وأطباق بيتية بنكهة غرب دارفور. لحوم طازجة وسلطات بلدية.",
    address: "سوق الجنينة، الجنينة", cover: img(2), gallery: [img(2), img(1), img(7)], features: ["delivery", "family"],
    owner: "owner2", createdDaysAgo: 34, views: 190,
  },
  {
    slug: "geneina-cafe", name: "كافيه الجنينة", kind: "cafe", category: "drinks", state: "غرب دارفور", locality: "الجنينة",
    price: 1, description: "عصائر طبيعية ومشروبات باردة بأسعار مناسبة. جلسة عائلية بسيطة وخدمة سريعة.",
    address: "شارع السوق، الجنينة", cover: img(9), gallery: [img(9), img(8), img(11)], features: ["family", "outdoor"],
    owner: "owner2", createdDaysAgo: 16, views: 120,
  },
  // ===== وسط دارفور =====
  {
    slug: "zalingei-restaurant", name: "مطعم زالنجي", kind: "restaurant", category: "fastfood", state: "وسط دارفور", locality: "زالنجي",
    price: 1, description: "ساندويتشات ووجبات سريعة طازجة: شاورما، فلافل، وبرجر بأسعار مناسبة للجميع.",
    address: "وسط زالنجي، زالنجي", cover: img(7), gallery: [img(7), img(6), img(9)], features: ["delivery", "family", "late_night"],
    owner: "owner2", createdDaysAgo: 29, views: 160,
  },
  {
    slug: "zalingei-cafe", name: "كافيه وسط دارفور", kind: "cafe", category: "coffee", state: "وسط دارفور", locality: "زالنجي",
    price: 1, description: "قهوة وشاي باللبن مع كيك طازج. جلسة هادئة تجمع الأصدقاء والعائلة.",
    address: "شارع السوق، زالنجي", cover: img(8), gallery: [img(8), img(9), img(10)], features: ["family", "quiet"],
    owner: "owner2", createdDaysAgo: 15, views: 110,
  },
  // ===== شرق دارفور =====
  {
    slug: "eldaein-restaurant", name: "مطعم الضعين", kind: "restaurant", category: "grills", state: "شرق دارفور", locality: "الضعين",
    price: 2, description: "مشاوي وأطباق سودانية بنكهة شرق دارفور. شية لحم، كبدة، وكفتة مع عيش وسلطة.",
    address: "وسط الضعين، الضعين", cover: img(2), gallery: [img(2), img(1), img(11)], features: ["delivery", "family", "late_night"],
    owner: "owner2", createdDaysAgo: 31, views: 170,
  },
  {
    slug: "eldaein-cafe", name: "كافيه الضعين", kind: "cafe", category: "desserts", state: "شرق دارفور", locality: "الضعين",
    price: 1, description: "حلويات وعصائر طازجة في جلسة عائلية مريحة. بسبوسة، كنافة، وعصير مانجو.",
    address: "شارع السوق، الضعين", cover: img(10), gallery: [img(10), img(9), img(11)], features: ["family", "outdoor"],
    owner: "owner2", createdDaysAgo: 14, views: 100,
  },
];

export interface SeedMenuItem {
  name: string;
  description?: string;
  price: number;
  featured?: boolean;
  options?: [string, number][];
}

export interface SeedMenuSection {
  name: string;
  items: SeedMenuItem[];
}

export const MENU_TEMPLATES: Record<string, SeedMenuSection[]> = {
  sudanese: [
    {
      name: "الأطباق الرئيسية",
      items: [
        { name: "عصيدة بالويكة", description: "عصيدة سخنة بالويكة واللبن مع الدمعة.", price: 4500, featured: true, options: [["لحم إضافي", 2000], ["كسرة زيادة", 800]] },
        { name: "كسرة بالدمعة", description: "كسرة طازجة مع دمعة اللحم والويكة.", price: 4000, options: [["لحم إضافي", 2000]] },
        { name: "شية لحم ضاني", description: "لحم ضاني مشوي على الفحم مع الشطة.", price: 8500, featured: true, options: [["ربع كيلو إضافي", 3000]] },
        { name: "دجاج محمر", description: "نصف دجاج محمر بالتوابل مع البصل والفلفل.", price: 7000 },
        { name: "بامية باللحم", description: "بامية مطبوخة باللحم والصلصة البيتية.", price: 5000 },
      ],
    },
    {
      name: "المقبلات والسلطات",
      items: [
        { name: "سلطة عجينة", description: "عجينة بالطماطم والبصل والفلفل الحار.", price: 1500 },
        { name: "ودامة", description: "طماطم مشوية بالتوابل السودانية.", price: 1200 },
        { name: "عيش أبيض", price: 1000 },
      ],
    },
  ],
  grills: [
    {
      name: "المشاوي",
      items: [
        { name: "شية ضاني", description: "لحم ضاني طازج مشوي على الفحم.", price: 8500, featured: true, options: [["دبل", 3500]] },
        { name: "كبدة مشوية", description: "كبدة طازجة بالتوابل والفلفل.", price: 5500 },
        { name: "دجاج على الفحم", description: "نصف دجاج متبل ومشوي على الفحم.", price: 7500, featured: true, options: [["دبل", 3500]] },
        { name: "كفتة مشوية", description: "كفتة لحم مفروم بالبقدونس والبصل.", price: 6000 },
        { name: "عرايس", description: "لحم مفروم محشو في خبز مشوي.", price: 5000 },
      ],
    },
    {
      name: "مع المشاوي",
      items: [
        { name: "عيش", price: 1000 },
        { name: "سلطة خضراء", price: 1500 },
        { name: "شطة بيتية", price: 500 },
      ],
    },
  ],
  breakfast: [
    {
      name: "الفطور السوداني",
      items: [
        { name: "فول مدمس", description: "فول بالزيت الحار والبصل والطماطم.", price: 1800, featured: true, options: [["جبنة", 800], ["زيت سمسم", 300]] },
        { name: "طعمية", description: "أقراص طعمية مقرمشة سخنة.", price: 1500 },
        { name: "فول بالجبنا", description: "فول مدمس مع جبنة بيضاء.", price: 2800 },
        { name: "بيض مقلي", description: "بيض مقلي بزيت السمسم.", price: 2500 },
      ],
    },
    {
      name: "مخبوزات ومشروبات",
      items: [
        { name: "خبز طازج", price: 500 },
        { name: "شاي باللبن", price: 1200 },
        { name: "قهوة سودانية", price: 1500 },
      ],
    },
  ],
  seafood: [
    {
      name: "أسماك البحر الأحمر",
      items: [
        { name: "سمك مشوي", description: "سمك طازج مشوي على الفحم بالتوابل.", price: 9000, featured: true, options: [["حجم كبير", 4000]] },
        { name: "سيادية", description: "سمك مطبوخ بصلصة السيادية والبصل.", price: 6500 },
        { name: "سمك مقلي", description: "سمك مقلي مقرمش مع الليمون.", price: 8500 },
        { name: "جمبري مشوي", description: "جمبري طازج مشوي بالثوم والزبدة.", price: 12000 },
      ],
    },
    {
      name: "سلطات ومقبلات",
      items: [
        { name: "سلطة عجينة", price: 1500 },
        { name: "سلطة خضراء", price: 1200 },
        { name: "عيش", price: 1000 },
      ],
    },
  ],
  pizza: [
    {
      name: "البيتزا",
      items: [
        { name: "مارغريتا", description: "صوص طماطم، موزاريلا، وريحان.", price: 6000, featured: true, options: [["جبنة إضافية", 1200], ["حجم عائلي", 3000]] },
        { name: "بيتزا دجاج", description: "دجاج مشوي، فلفل، وموزاريلا.", price: 7500, options: [["حجم عائلي", 3000]] },
        { name: "بيتزا خضار", description: "فلفل، زيتون، مشروم، وطماطم.", price: 6500 },
        { name: "بيتزا مشكلة", description: "لحم، دجاج، وفلفل مع جبنة سخية.", price: 8500, featured: true },
        { name: "بيتزا لحم", description: "لحم مفروم متبل مع البصل والفلفل.", price: 8500 },
      ],
    },
    {
      name: "إضافات",
      items: [
        { name: "صوص ثوم", price: 800 },
        { name: "بطاطس مقلية", price: 2000 },
      ],
    },
  ],
  burger: [
    {
      name: "البرجر والساندويتشات",
      items: [
        { name: "برجر كلاسيك", description: "قطعة لحم طازجة مع خس وطماطم وصوص خاص.", price: 5000, featured: true, options: [["دبل لحم", 2500], ["جبنة شيدر", 800]] },
        { name: "برجر دبل", description: "قطعتا لحم مع جبنة شيدر وصوص.", price: 7500 },
        { name: "برجر دجاج", description: "صدر دجاج مقرمش مع مايونيز الثوم.", price: 5500 },
        { name: "ساندويتش دجاج", description: "دجاج مشوي مع خضار طازجة.", price: 5000 },
      ],
    },
    {
      name: "مع الوجبة",
      items: [
        { name: "بطاطس مقلية", price: 2000 },
        { name: "مشروب غازي", price: 1500 },
        { name: "صوص خاص", price: 500 },
      ],
    },
  ],
  fastfood: [
    {
      name: "الساندويتشات",
      items: [
        { name: "ساندويتش شاورما", description: "شاورما دجاج مع ثوم ومخلل.", price: 4500, featured: true, options: [["حجم كبير", 2000], ["جبنة", 700]] },
        { name: "ساندويتش فلافل", description: "فلافل مقرمشة مع سلطة وطحينة.", price: 2000 },
        { name: "شاورما دجاج", description: "شاورما دجاج مشوية على السيخ.", price: 5000, options: [["بطاطس داخل الساندويتش", 1000]] },
        { name: "برجر سريع", description: "برجر لحم مع جبنة وصوص.", price: 4000 },
      ],
    },
    {
      name: "إضافات",
      items: [
        { name: "بطاطس مقلية", price: 2000 },
        { name: "عصير طازج", price: 1500 },
      ],
    },
  ],
  drinks: [
    {
      name: "العصائر الطازجة",
      items: [
        { name: "عصير مانجو", description: "مانجو طبيعي بدون إضافات.", price: 2500, featured: true, options: [["حجم كبير", 1000], ["حليب", 500]] },
        { name: "عصير جوافة", description: "جوافة طازجة بالحليب.", price: 2000, options: [["حليب", 500]] },
        { name: "ليمون بالنعناع", description: "ليمون طازج مع نعناع وثلج.", price: 2000 },
        { name: "كركديه بارد", description: "كركديه طبيعي منعش.", price: 1500 },
        { name: "عصير برتقال", price: 2200 },
      ],
    },
    {
      name: "كوكتيلات",
      items: [
        { name: "كوكتيل طبقات", description: "طبقات من المانجو والجوافة والفراولة.", price: 3500, featured: true },
        { name: "أفوكادو بالمانجو", description: "أفوكادو كريمي مع المانجو.", price: 4500 },
      ],
    },
  ],
  coffee: [
    {
      name: "القهوة",
      items: [
        { name: "قهوة سودانية", description: "قهوة سودانية بالزنجبيل والهيل.", price: 1800, featured: true, options: [["ترمس زيادة", 500]] },
        { name: "إسبريسو", price: 2000, options: [["دبل شوت", 800]] },
        { name: "كابتشينو", price: 2800, options: [["حجم كبير", 700]] },
        { name: "لاتيه", price: 3000 },
        { name: "قهوة مثلجة", description: "قهوة باردة مع الحليب والثلج.", price: 3200, featured: true },
      ],
    },
    {
      name: "شاي وحلويات",
      items: [
        { name: "شاي باللبن", price: 1500 },
        { name: "شاي أخضر بالنعناع", price: 1500 },
        { name: "كيكة اليوم", description: "قطعة كيك طازجة من اختيار الشيف.", price: 2500 },
      ],
    },
  ],
  desserts: [
    {
      name: "الحلويات الشرقية",
      items: [
        { name: "بسبوسة", description: "بسبوسة طرية مع القشطة.", price: 2500, featured: true, options: [["قشطة", 1000], ["مكسرات", 1200]] },
        { name: "كنافة", description: "كنافة بالجبنة أو القشطة.", price: 3500, options: [["قشطة", 1000]] },
        { name: "معمول", price: 2200 },
        { name: "بقلاوة", price: 3200 },
      ],
    },
    {
      name: "كيك",
      items: [
        { name: "تشيز كيك", price: 4000, featured: true },
        { name: "كيك شوكولاتة", price: 3500 },
      ],
    },
  ],
  bakery: [
    {
      name: "الخبز الطازج",
      items: [
        { name: "خبز بلدي (5 أرغفة)", price: 1000, featured: true },
        { name: "خبز شامي", price: 1500 },
        { name: "خبز نخالة", price: 1800 },
      ],
    },
    {
      name: "المعجنات",
      items: [
        { name: "كرواسون", description: "كرواسون بالزبدة مخبوز طازج.", price: 2000, featured: true, options: [["شوكولاتة", 700], ["جبنة", 700]] },
        { name: "فطائر بالجبنة", price: 2500 },
        { name: "دونات", price: 1800 },
        { name: "كعك", price: 1500 },
      ],
    },
  ],
  icecream: [
    {
      name: "الآيس كريم",
      items: [
        { name: "كوب آيس كريم", description: "اختر نكهتك المفضلة.", price: 2500, featured: true, options: [["صوص شوكولاتة", 600], ["مكسرات", 800], ["ويفر", 500]] },
        { name: "آيس كريم مانجو", price: 3000 },
        { name: "ميلك شيك", price: 3500, options: [["كريمة إضافية", 700]] },
        { name: "فواكه مثلجة", price: 2800 },
      ],
    },
    {
      name: "مشروبات",
      items: [
        { name: "عصير مانجو", price: 2500 },
        { name: "مياه معدنية", price: 500 },
      ],
    },
  ],
  healthy: [
    {
      name: "الأطباق الصحية",
      items: [
        { name: "سلطة خضراء", description: "خضار طازجة مع صوص الليمون وزيت الزيتون.", price: 3500, featured: true, options: [["دجاج مشوي", 2500], ["أفوكادو", 1500], ["جبنة فيتا", 1000]] },
        { name: "بولة كينوا", description: "كينوا مع حمص وخضار مشوية.", price: 4500, featured: true },
        { name: "شوربة عدس", price: 2500 },
        { name: "ساندويتش خضار مشوي", price: 3800 },
      ],
    },
    {
      name: "عصائر",
      items: [
        { name: "عصير جزر وبرتقال", price: 2500 },
        { name: "سموذي أخضر", description: "سبانخ، تفاح، وليمون.", price: 3000 },
      ],
    },
  ],
};

export const SEED_USERS = [
  { key: "admin", name: "إدارة لمّة", email: "admin@lamma.sd", phone: "+249900000001", role: "admin" as const },
  { key: "owner", name: "عثمان محمد", email: "owner@lamma.sd", phone: "+249900000002", role: "owner" as const },
  { key: "owner2", name: "فاطمة عبد الله", email: "owner2@lamma.sd", phone: "+249900000003", role: "owner" as const },
  { key: "customer", name: "سارة أحمد", email: "customer@lamma.sd", phone: "+249900000004", role: "customer" as const },
  { key: "customer2", name: "محمد علي", email: "mohamed@lamma.sd", phone: "+249900000005", role: "customer" as const },
  { key: "customer3", name: "أسماء عثمان", email: "asma@lamma.sd", phone: "+249900000006", role: "customer" as const },
  { key: "customer4", name: "خالد إبراهيم", email: "khaled@lamma.sd", phone: "+249900000007", role: "customer" as const },
  { key: "customer5", name: "نوال حسن", email: "nawal@lamma.sd", phone: "+249900000008", role: "customer" as const },
  { key: "customer6", name: "ياسر الطيب", email: "yaser@lamma.sd", phone: "+249900000009", role: "customer" as const },
];

export const SEED_PASSWORD = "Lamma@2026";

export const REVIEW_COMMENTS: Record<number, string[]> = {
  5: [
    "الأكل طعمه ممتاز والخدمة سريعة، تجربة تستاهل التكرار.",
    "من أفضل الأماكن في الولاية، النظافة والطعم ممتازين.",
    "الوجبة كانت سخنة وطازجة، والأسعار معقولة جدًا مقابل الجودة.",
    "مكان رائع للعائلة، الطاقم ودود والخدمة محترمة.",
  ],
  4: [
    "تجربة جميلة والأكل لذيذ، لو الخدمة أسرع شوية يكون أحسن.",
    "المكان نظيف والأسعار مناسبة، أنصح بزيارته.",
    "الطلبية وصلت في وقتها والطعم كان حلو.",
    "خيارات متنوعة وطعم ممتاز، يستاهل التجربة.",
  ],
  3: [
    "الأكل عادي مقبول، لكن يحتاج شوية اهتمام بالتفاصيل.",
    "الطعم جيد لكن الانتظار كان طويل شوية.",
    "مكان مناسب للسرعة، التجربة كانت متوسطة.",
  ],
  2: [
    "الطلبية وصلت متأخرة والوجبة كانت باردة شوية.",
    "للأسف التجربة ما كانت في المستوى المتوقع.",
  ],
};

export const OWNER_REPLIES = [
  "شكرًا ليك على الزيارة والكلام الحلو، نورتنا دائمًا!",
  "سعداء إن التجربة عجبتك، في انتظارك تاني قريب.",
  "شكرًا على الملاحظة، بنشتغل عليها عشان التجربة تكون أحسن.",
];

export const SEED_FAVORITES: { user: string; place: string }[] = [
  { user: "customer", place: "lamma-home-kitchen" },
  { user: "customer", place: "nile-pizza" },
  { user: "customer", place: "lamma-cafe" },
  { user: "customer", place: "port-sudan-fish" },
  { user: "customer2", place: "burger-al-saha" },
  { user: "customer3", place: "omdurman-sweets" },
  { user: "customer4", place: "sennar-cafe" },
];
