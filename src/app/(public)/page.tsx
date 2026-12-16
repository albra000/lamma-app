import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { PlaceCard } from "@/components/place-card";
import { StarRating } from "@/components/star-rating";
import { getCurrentUser } from "@/lib/auth";
import {
  getCafes,
  getFavoriteIds,
  getFeaturedPlaces,
  getTopRatedPlaces,
  getNewestPlaces,
} from "@/lib/places";
import { getCategories, getStates, getStatesWithCounts } from "@/lib/taxonomy";
import { getPlatformStats } from "@/lib/stats";
import { formatNumber } from "@/lib/format";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, SITE_TAGLINE } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const STEPS = [
  {
    icon: Search,
    title: "ابحث واختار",
    text: "فلتر حسب الولاية أو التصنيف، شوف القوائم والأسعار والتقييمات، واختار الوجبة اللي تشتهيها.",
  },
  {
    icon: ShoppingBag,
    title: "اطلب بسهولة",
    text: "أضف أصنافك للسلة، اختر توصيل أو استلام، وأكّد الطلب وأنت في مكانك بدون مكالمات.",
  },
  {
    icon: MapPin,
    title: "تابع طلبك",
    text: "تابع حالة طلبك خطوة بخطوة من القبول والتحضير لحدي الاستلام أو التوصيل.",
  },
];

const CATEGORY_TONES = [
  "from-[#fff0eb] to-[#ffdcd2]",
  "from-[#fff7e2] to-[#ffe9b8]",
  "from-[#e9faf1] to-[#d2f3e3]",
  "from-[#eef2ff] to-[#dfe6ff]",
  "from-[#fdf0f8] to-[#f8dcf0]",
  "from-[#eaf8fc] to-[#d3eff7]",
];

const POPULAR_SEARCHES = [
  { label: "منسف", q: "منسف" },
  { label: "شية", q: "شية" },
  { label: "قهوة مختصة", q: "قهوة" },
  { label: "بيتزا", q: "بيتزا" },
  { label: "عصائر", q: "عصير" },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const favoriteIds = user ? getFavoriteIds(user.id) : new Set<number>();
  const featured = getFeaturedPlaces(4);
  const cafes = getCafes(4);
  const topRated = getTopRatedPlaces(5);
  const newest = getNewestPlaces(3);
  const categories = getCategories({ activeOnly: true });
  const states = getStates();
  const statesWithCounts = getStatesWithCounts();
  const stats = getPlatformStats();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: "LAMMA",
        description: SITE_DESCRIPTION,
        inLanguage: "ar",
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/places?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: "LAMMA",
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
        areaServed: { "@type": "Country", name: "السودان" },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="hero-mesh absolute inset-0" />
        <div className="hero-grid-lines absolute inset-0" />
        <div className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-gold/20 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 end-0 h-80 w-80 rounded-full bg-brand/30 blur-[120px]" />

        <div className="wrap relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-[11px] font-extrabold text-white/85 backdrop-blur-xl">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-gold/25 text-gold">✦</span>
              أهلاً بيك في لمّة — بيت النكهات السودانية
            </span>

            <h1 className="mt-6 font-heading text-[38px] font-extrabold leading-[1.32] tracking-tight sm:text-5xl lg:text-[64px] lg:leading-[1.22]">
              اللمّة أحلى
              <br />
              لما تلقى <span className="text-gradient">البتحبو</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-8 text-white/65 md:text-base">
              اكتشف مطاعم وكافيهات السودان في الـ18 ولاية، شوف القوائم والأسعار، اطلب أونلاين وتابع طلبك — كلّه في مكان واحد.
            </p>

            <form
              action="/places"
              method="get"
              className="mt-8 grid gap-2 rounded-[26px] border border-white/70 bg-white p-2.5 shadow-[0_34px_80px_-28px_rgba(0,0,0,0.7)] sm:grid-cols-[1.45fr_1fr_auto] sm:items-center"
              role="search"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-brand" />
                <input
                  id="hero-q"
                  name="q"
                  aria-label="شنو تشتهي اليوم؟"
                  className="field h-[50px] border-transparent bg-cream/70 ps-11 focus:border-brand/30 focus:bg-cream"
                  placeholder="مطعم، كافيه، عصيدة، بيتزا، قهوة..."
                />
              </div>
              <div>
                <select
                  id="hero-state"
                  name="state"
                  aria-label="ولايتك"
                  className="field h-[50px] border-transparent bg-cream/70 focus:border-brand/30 focus:bg-cream"
                  defaultValue=""
                >
                  <option value="">كل الولايات</option>
                  {states.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name_ar}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary h-[50px] px-6 text-sm">
                اكتشف الأماكن
                <ArrowLeft className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-bold text-white/55">
              <span className="text-white/40">الأكثر بحثًا:</span>
              {POPULAR_SEARCHES.map((item) => (
                <Link
                  key={item.label}
                  href={`/places?q=${encodeURIComponent(item.q)}`}
                  className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-white/70 transition hover:border-gold/50 hover:text-gold"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold text-white/70">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-400" /> تصفّح بدون إنشاء حساب
              </span>
              <span className="inline-flex items-center gap-2">
                <Store className="h-4 w-4 text-gold" /> +{formatNumber(stats.places)} مكان في {stats.states} ولاية
              </span>
              <span className="inline-flex items-center gap-2">
                <Star className="h-4 w-4 text-gold" /> تقييمات حقيقية من الزبائن
              </span>
            </div>
          </div>

          {/* Bento collage */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-5">
            <div className="relative h-[420px] sm:h-[500px]">
              <div className="absolute inset-x-5 top-0 h-[76%] overflow-hidden rounded-[36px] border border-white/15 bg-white/5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero.jpg" alt="تشكيلة طعام سوداني شهية" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <span className="absolute bottom-4 start-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink/50 px-3 py-1.5 text-[11px] font-extrabold text-white backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-gold" /> طعم اللمة الأصلي
                </span>
              </div>

              <div className="absolute bottom-2 start-0 h-36 w-36 overflow-hidden rounded-[28px] border-4 border-ink bg-brand-soft shadow-2xl sm:h-44 sm:w-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/restaurant-03.jpg" alt="طبق سوداني شهي" className="h-full w-full object-cover" loading="lazy" />
              </div>

              <div className="float-slow absolute -top-2 end-0 flex items-center gap-3 rounded-2xl border border-white/70 bg-white p-3 text-ink shadow-lift sm:-end-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/20 text-gold">
                  <Star className="h-5 w-5 fill-gold" />
                </span>
                <span className="flex flex-col leading-tight">
                  <b className="font-heading text-lg font-extrabold" dir="ltr">
                    4.8
                  </b>
                  <small className="text-[10px] font-bold text-muted">تقييمات حقيقية</small>
                </span>
              </div>

              <div className="float-slower absolute bottom-10 end-0 flex items-center gap-3 rounded-2xl border border-white/15 bg-ink/70 p-3.5 text-white shadow-lift backdrop-blur-xl sm:-end-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <Clock className="h-5 w-5" />
                </span>
                <span className="flex flex-col leading-tight">
                  <b className="text-xs font-extrabold">مفتوح الآن</b>
                  <small className="text-[10px] text-white/55">أماكن كتيرة حواليك</small>
                </span>
              </div>

              <div className="absolute top-6 start-0 hidden h-16 w-16 rotate-[-8deg] flex-col items-center justify-center rounded-full border border-gold/50 bg-ink/85 text-center text-[10px] font-extrabold leading-4 text-gold shadow-lift backdrop-blur sm:flex">
                18
                <br />
                ولاية
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Stats ===== */}
      <section className="wrap relative z-10 -mt-8 md:-mt-10">
        <div className="grid grid-cols-2 gap-3 rounded-[30px] border border-line/80 bg-paper p-4 shadow-lift md:grid-cols-4 md:gap-0 md:p-3">
          {[
            { value: formatNumber(stats.places), label: "مطعم وكافيه منشور", icon: Store, tone: "bg-brand-soft text-brand" },
            { value: String(stats.states), label: "ولاية سودانية مغطّاة", icon: MapPin, tone: "bg-[#fff6e3] text-[#b7791f]" },
            { value: formatNumber(stats.menuItems), label: "صنف في القوائم", icon: UtensilsCrossed, tone: "bg-[#e9faf1] text-leaf" },
            { value: formatNumber(stats.reviews), label: "تقييم من الزبائن", icon: Star, tone: "bg-[#fdf0f8] text-[#b83280]" },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`flex items-center gap-3.5 px-2 py-3 md:px-5 ${index > 0 ? "md:border-s md:border-line/80" : ""}`}
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.tone}`}>
                <item.icon className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <b className="font-heading text-2xl font-extrabold tracking-tight text-ink md:text-[28px]">{item.value}</b>
                <small className="text-[11px] font-bold text-muted">{item.label}</small>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Categories ===== */}
      <section className="section-pad">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker mb-3">التصنيفات</span>
              <h2 className="section-title">شنو بتشتهي؟ اختار تصنيفك</h2>
              <p className="section-sub">من الطبيخ السوداني البيتي للمشاوي والبيتزا والقهوة المختصة والحلويات.</p>
            </div>
            <Link href="/places" className="btn btn-outline">
              كل الأماكن
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/places?category=${category.slug}`}
                className="group flex items-center gap-3.5 rounded-[22px] border border-line/80 bg-paper p-4 shadow-[0_14px_36px_-28px_rgba(40,22,14,0.35)] transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-soft"
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl transition duration-300 group-hover:scale-110 ${
                    CATEGORY_TONES[index % CATEGORY_TONES.length]
                  }`}
                >
                  {category.emoji}
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <b className="truncate text-[13px] font-extrabold text-ink transition group-hover:text-brand">{category.name_ar}</b>
                  <small className="mt-0.5 text-[11px] font-medium text-muted">{formatNumber(category.places_count)} مكان</small>
                </span>
              </Link>
            ))}
            <Link
              href="/places"
              className="group flex items-center gap-3.5 rounded-[22px] border border-dashed border-brand/30 bg-brand-soft/60 p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:bg-brand-soft"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#f4633f,#a51e22)] text-white shadow-glow">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <b className="text-[13px] font-extrabold text-brand">اكتشف الكل</b>
                <small className="mt-0.5 text-[11px] font-medium text-muted">فلترة حسب الولاية والميزانية</small>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Featured ===== */}
      <section className="border-y border-line/70 bg-paper section-pad">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker mb-3">مختارة لك</span>
              <h2 className="section-title">أماكن مميزة في لمّة</h2>
              <p className="section-sub">اخترناها بعناية من مختلف الولايات: تجارب أكيدة وتقييمات عالية.</p>
            </div>
            <Link href="/places?sort=rating" className="btn btn-outline">
              الأعلى تقييمًا
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                favorited={favoriteIds.has(place.id)}
                isLoggedIn={Boolean(user)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== States ===== */}
      <section className="section-pad">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-[36px] border border-line/80 bg-paper p-6 shadow-soft md:p-10">
            <div className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 rounded-full bg-brand/10 blur-[80px]" />
            <div className="pointer-events-none absolute -bottom-24 -start-10 h-64 w-64 rounded-full bg-gold/15 blur-[80px]" />
            <div className="relative mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="kicker mb-3">18 ولاية</span>
                <h2 className="section-title">من كل أنحاء السودان</h2>
                <p className="section-sub">
                  من الخرطوم لبورتسودان، ومن دنقلا لنيالا والضعين — اختر ولايتك واكتشف أقرب مكان ليك.
                </p>
              </div>
              <span className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand md:flex">
                <MapPin className="h-6 w-6" />
              </span>
            </div>
            <div className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {statesWithCounts.map((state) => (
                <Link
                  key={state.id}
                  href={`/places?state=${state.id}`}
                  className="group flex items-center justify-between gap-2 rounded-2xl border border-line/80 bg-cream/50 px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-brand-soft"
                >
                  <span className="inline-flex items-center gap-2 text-[13px] font-extrabold text-ink transition group-hover:text-brand">
                    <MapPin className="h-4 w-4 text-brand" />
                    {state.name_ar}
                  </span>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-muted transition group-hover:bg-brand group-hover:text-white">
                    {state.places_count}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Cafes ===== */}
      <section className="border-y border-line/70 bg-[#fbf7f2] section-pad">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker mb-3">قهوة وجلسات</span>
              <h2 className="section-title">كافيهات تستاهل الجلسة</h2>
              <p className="section-sub">قهوة مختصة، شاي باللبن، حلويات وعصائر طازجة في أجواء هادئة وعائلية.</p>
            </div>
            <Link href="/places?kind=cafe" className="btn btn-outline">
              كل الكافيهات
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cafes.map((place) => (
              <PlaceCard key={place.id} place={place} favorited={favoriteIds.has(place.id)} isLoggedIn={Boolean(user)} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section className="section-pad">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-[36px] bg-ink px-6 py-12 text-white md:px-12 md:py-16 hero-mesh">
            <div className="hero-grid-lines pointer-events-none absolute inset-0" />
            <div className="relative">
              <div className="mx-auto mb-10 max-w-2xl text-center">
                <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1 text-[11px] font-extrabold text-gold">
                  كيف تعمل لمّة؟
                </span>
                <h2 className="font-heading text-[26px] font-extrabold tracking-tight text-white md:text-[38px]">
                  ثلاث خطوات ووجبتك جاهزة
                </h2>
                <p className="mt-3 text-sm leading-8 text-white/60">
                  من أول بحث لحدي وصول الطلب — تجربة بسيطة وسريعة بدون تعقيد.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {STEPS.map((step, index) => (
                  <div
                    key={step.title}
                    className="group relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-gold/30 hover:bg-white/[0.09]"
                  >
                    <span className="pointer-events-none absolute -top-3 end-4 font-heading text-[76px] font-extrabold leading-none text-white/[0.06]">
                      {index + 1}
                    </span>
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#ffdd85,#f4b63f)] text-ink shadow-[0_12px_28px_-10px_rgba(244,182,63,0.7)]">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <h3 className="relative mt-5 text-lg font-extrabold text-white">{step.title}</h3>
                    <p className="relative mt-2 text-sm leading-7 text-white/60">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Top rated + Newest ===== */}
      <section className="border-y border-line/70 bg-paper section-pad">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <span className="kicker mb-2">الأعلى تقييمًا</span>
                <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink md:text-[30px]">الناس اختارتهم</h2>
              </div>
              <Link href="/places?sort=rating" className="link-brand text-sm">
                الكل ←
              </Link>
            </div>
            <div className="overflow-hidden rounded-[28px] border border-line/80 bg-paper p-2 shadow-soft">
              {topRated.map((place, index) => (
                <Link
                  key={place.id}
                  href={`/places/${place.slug}`}
                  className="group flex items-center gap-3.5 rounded-[20px] p-3 transition hover:bg-cream/70"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-heading text-sm font-extrabold ${
                      index === 0
                        ? "bg-[linear-gradient(135deg,#ffdd85,#f4b63f)] text-ink"
                        : index === 1
                          ? "bg-[#e9eef5] text-[#4b5b70]"
                          : index === 2
                            ? "bg-[#f7e3d4] text-[#a45a2a]"
                            : "bg-brand-soft text-brand"
                    }`}
                  >
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.cover_url || "/images/restaurant-01.jpg"}
                    alt={place.name}
                    loading="lazy"
                    className="h-14 w-16 shrink-0 rounded-[16px] object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-extrabold text-ink transition group-hover:text-brand">{place.name}</b>
                    <small className="block truncate text-[11px] font-medium text-muted">
                      {place.category_emoji} {place.category_name} · {place.state_name}
                    </small>
                    <span className="mt-0.5 block">
                      <StarRating rating={place.avg_rating} count={place.reviews_count} />
                    </span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 text-[11px] font-bold text-muted sm:flex">
                    <MapPin className="h-3.5 w-3.5 text-brand" />
                    {place.locality_name || place.state_name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="mb-5">
              <span className="kicker mb-2">جديد في لمّة</span>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink md:text-[30px]">أحدث الأماكن المضافة</h2>
            </div>
            <div className="flex flex-col gap-3.5">
              {newest.map((place) => (
                <Link
                  key={place.id}
                  href={`/places/${place.slug}`}
                  className="group flex items-center gap-4 rounded-[24px] border border-line/80 bg-paper p-3 shadow-[0_14px_36px_-28px_rgba(40,22,14,0.35)] transition duration-300 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-soft"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.cover_url || "/images/restaurant-01.jpg"}
                    alt={place.name}
                    loading="lazy"
                    className="h-20 w-24 shrink-0 rounded-[18px] object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-extrabold text-ink transition group-hover:text-brand">{place.name}</b>
                    <small className="mt-0.5 block truncate text-[11px] text-muted">
                      {place.category_name} · {place.state_name}
                    </small>
                    <span className="mt-2 inline-flex items-center gap-2 text-[11px] font-extrabold text-brand">
                      <span className={`h-1.5 w-1.5 rounded-full ${place.open_now ? "bg-emerald-500" : "bg-rose-400"}`} />
                      {place.open_now ? "مفتوح الآن" : "مغلق حاليًا"} · عرض القائمة ←
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Owners CTA ===== */}
      <section className="section-pad">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-[36px] bg-[linear-gradient(125deg,#7d141d_0%,#b32328_45%,#e1352b_100%)] px-6 py-10 text-white shadow-lift md:px-12 md:py-14">
            <div className="hero-grid-lines pointer-events-none absolute inset-0 opacity-70" />
            <div className="pointer-events-none absolute -end-16 -top-16 h-60 w-60 rounded-full bg-gold/25 blur-[80px]" />
            <div className="pointer-events-none absolute -bottom-24 -start-10 h-64 w-64 rounded-full bg-wine/70 blur-[90px]" />
            <div className="relative grid items-center gap-9 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-extrabold text-gold backdrop-blur">
                  <Store className="h-4 w-4" /> لأصحاب المطاعم والكافيهات
                </span>
                <h2 className="font-heading text-[26px] font-extrabold leading-[1.4] text-white md:text-[36px]">
                  عندك مطعم أو كافيه؟ خلّي الناس تلقاك في لمّة
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-8 text-white/75">
                  أضف مكانك، ارفع قائمتك وأسعارك وصورك، واستقبل الطلبات وتابعها من لوحة تحكم خاصة بك. الإدارة تراجع كل مكان جديد قبل النشر لضمان الجودة.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/join" className="btn btn-gold btn-lg">
                    انضم كمطعم الآن <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/register?role=owner"
                    className="btn btn-lg border border-white/30 bg-white/5 text-white backdrop-blur hover:-translate-y-0.5 hover:bg-white/15"
                  >
                    أنشئ حساب صاحب مطعم
                  </Link>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
                {[
                  "قائمة إلكترونية بصورة وصناديق إضافات",
                  "استقبال الطلبات وإدارة حالاتها",
                  "الرد على تقييمات زبائنك",
                  "عروض وخصومات وعروض خاصة",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-[22px] border border-white/15 bg-white/[0.08] p-4 text-[13px] font-bold leading-6 text-white/90 backdrop-blur-xl"
                  >
                    <span className="mb-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[11px] font-extrabold text-ink">✓</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
