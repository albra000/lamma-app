import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BadgeCheck,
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
      <section className="hero-pattern relative overflow-hidden border-b border-line">
        <div className="wrap grid items-center gap-10 py-12 md:py-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <span className="kicker mb-4">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
              أهلاً بيك في لمّة
            </span>
            <h1 className="font-heading text-[34px] font-extrabold leading-[1.35] text-ink sm:text-5xl sm:leading-[1.3]">
              اللمة أحلى
              <br />
              لما تلقى <span className="relative inline-block text-brand">البتحبو</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-8 text-muted md:text-base">
              اكتشف مطاعم وكافيهات السودان في الـ18 ولاية، شوف القوائم والأسعار، اطلب أونلاين وتابع طلبك — كلّه في مكان واحد.
            </p>

            <form
              action="/places"
              method="get"
              className="card mt-7 grid gap-3 p-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-end sm:p-5"
              role="search"
            >
              <div>
                <label htmlFor="hero-q" className="label">
                  شنو تشتهي اليوم؟
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="hero-q"
                    name="q"
                    className="field ps-9"
                    placeholder="مطعم، كافيه، عصيدة، بيتزا، قهوة..."
                  />
                </div>
              </div>
              <div>
                <label htmlFor="hero-state" className="label">
                  ولايتك
                </label>
                <select id="hero-state" name="state" className="field" defaultValue="">
                  <option value="">كل الولايات</option>
                  {states.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name_ar}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-lg h-[46px] sm:w-auto">
                اكتشف الأماكن
                <ArrowLeft className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-leaf" /> تصفّح بدون إنشاء حساب
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-4 w-4 text-brand" /> أكثر من {formatNumber(stats.places)} مكان في {stats.states} ولاية
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 text-gold" /> تقييمات حقيقية من الزبائن
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:col-span-5">
            <div className="photo-arch aspect-[4/5] w-[86%] mx-auto bg-brand-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/hero.jpg" alt="تشكيلة طعام سوداني شهية" className="h-full w-full object-cover" />
            </div>
            <div className="card absolute -start-1 top-8 hidden items-center gap-2.5 px-3.5 py-2.5 shadow-lift sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/25 text-lg">✦</span>
              <span className="flex flex-col leading-tight">
                <b className="text-xs font-extrabold text-ink">كل الخيارات في مكان واحد</b>
                <small className="text-[10px] text-muted">اكتشف وجبتك الجاية</small>
              </span>
            </div>
            <div className="card absolute -end-1 bottom-8 hidden items-center gap-2.5 px-3.5 py-2.5 shadow-lift sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand font-heading text-base font-extrabold text-cream">
                ل
              </span>
              <span className="flex flex-col leading-tight">
                <b className="text-xs font-extrabold text-ink">لمّة تجمعنا</b>
                <small className="text-[10px] text-muted">من كل أنحاء السودان</small>
              </span>
            </div>
            <span className="absolute -bottom-2 start-6 hidden h-16 w-16 rotate-[-8deg] flex-col items-center justify-center rounded-full border border-gold/60 bg-paper text-center text-[10px] font-extrabold leading-4 text-brand shadow-lift md:flex">
              طعم
              <br />
              اللمة
            </span>
          </div>
        </div>
      </section>

      {/* ===== Stats ===== */}
      <section className="border-b border-line bg-paper">
        <div className="wrap grid grid-cols-2 gap-4 py-7 md:grid-cols-4">
          {[
            { value: formatNumber(stats.places), label: "مطعم وكافيه منشور", icon: Store },
            { value: String(stats.states), label: "ولاية سودانية مغطّاة", icon: MapPin },
            { value: formatNumber(stats.menuItems), label: "صنف في القوائم", icon: UtensilsCrossed },
            { value: formatNumber(stats.reviews), label: "تقييم من الزبائن", icon: Star },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <item.icon className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <b className="font-heading text-2xl font-extrabold text-ink">{item.value}</b>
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
              <span className="kicker mb-2">التصنيفات</span>
              <h2 className="section-title">شنو بتشتهي؟ اختار تصنيفك</h2>
              <p className="section-sub">من الطبيخ السوداني البيتي للمشاوي والبيتزا والقهوة المختصة والحلويات.</p>
            </div>
            <Link href="/places" className="btn btn-outline">
              كل الأماكن
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/places?category=${category.slug}`}
                className="card group flex items-center gap-3 p-3.5 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream text-xl transition group-hover:bg-brand-soft">
                  {category.emoji}
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <b className="truncate text-[13px] font-extrabold text-ink group-hover:text-brand">{category.name_ar}</b>
                  <small className="text-[11px] font-medium text-muted">{formatNumber(category.places_count)} مكان</small>
                </span>
              </Link>
            ))}
            <Link
              href="/places"
              className="flex items-center gap-3 rounded-2xl border border-dashed border-brand/40 bg-brand-soft/50 p-3.5 transition hover:bg-brand-soft"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-white">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <b className="text-[13px] font-extrabold text-brand">اكتشف الكل</b>
                <small className="text-[11px] text-muted">فلترة حسب الولاية والميزانية</small>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Featured ===== */}
      <section className="border-y border-line bg-paper section-pad">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker mb-2">مختارة لك</span>
              <h2 className="section-title">أماكن مميزة في لمّة</h2>
              <p className="section-sub">اخترناها بعناية من مختلف الولايات: تجارب أكيدة وتقييمات عالية.</p>
            </div>
            <Link href="/places?sort=rating" className="btn btn-outline">
              الأعلى تقييمًا
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
          <div className="mb-7 text-center">
            <span className="kicker mb-2 justify-center">18 ولاية</span>
            <h2 className="section-title">من كل أنحاء السودان</h2>
            <p className="section-sub mx-auto">
              من الخرطوم لبورتسودان، ومن دنقلا لنيالا والضعين — اختر ولايتك واكتشف أقرب مكان ليك.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {statesWithCounts.map((state) => (
              <Link
                key={state.id}
                href={`/places?state=${state.id}`}
                className="card group flex items-center justify-between gap-2 px-3.5 py-3 transition hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand-soft/40"
              >
                <span className="inline-flex items-center gap-2 text-[13px] font-extrabold text-ink group-hover:text-brand">
                  <MapPin className="h-4 w-4 text-brand" />
                  {state.name_ar}
                </span>
                <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[10px] font-extrabold text-muted">
                  {state.places_count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Cafes ===== */}
      <section className="border-y border-line bg-paper section-pad">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker mb-2">قهوة وجلسات</span>
              <h2 className="section-title">كافيهات تستاهل الجلسة</h2>
              <p className="section-sub">قهوة مختصة، شاي باللبن، حلويات وعصائر طازجة في أجواء هادئة وعائلية.</p>
            </div>
            <Link href="/places?kind=cafe" className="btn btn-outline">
              كل الكافيهات
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cafes.map((place) => (
              <PlaceCard key={place.id} place={place} favorited={favoriteIds.has(place.id)} isLoggedIn={Boolean(user)} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section className="section-pad">
        <div className="wrap">
          <div className="mb-8 text-center">
            <span className="kicker mb-2 justify-center">كيف تعمل لمّة؟</span>
            <h2 className="section-title">ثلاث خطوات ووجبتك جاهزة</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="card relative p-6">
                <span className="absolute -top-3 start-6 flex h-8 w-8 items-center justify-center rounded-xl bg-brand font-heading text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(150,38,50,0.25)]">
                  {index + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/20 text-brand">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Top rated + Newest ===== */}
      <section className="border-y border-line bg-paper section-pad">
        <div className="wrap grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <span className="kicker mb-1.5">الأعلى تقييمًا</span>
                <h2 className="font-heading text-2xl font-extrabold text-ink">الناس اختارتهم</h2>
              </div>
              <Link href="/places?sort=rating" className="link-brand text-sm">
                الكل ←
              </Link>
            </div>
            <div className="card divide-y divide-line">
              {topRated.map((place, index) => (
                <Link
                  key={place.id}
                  href={`/places/${place.slug}`}
                  className="flex items-center gap-3.5 p-3.5 transition hover:bg-cream/60"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-heading text-sm font-extrabold text-brand">
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.cover_url || "/images/restaurant-01.jpg"}
                    alt={place.name}
                    loading="lazy"
                    className="h-14 w-16 shrink-0 rounded-xl object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-extrabold text-ink">{place.name}</b>
                    <small className="block truncate text-[11px] font-medium text-muted">
                      {place.category_emoji} {place.category_name} · {place.state_name}
                    </small>
                    <span className="mt-0.5 block">
                      <StarRating rating={place.avg_rating} count={place.reviews_count} />
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-[11px] font-bold text-muted sm:block">
                    {place.locality_name || place.state_name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="mb-5">
              <span className="kicker mb-1.5">جديد في لمّة</span>
              <h2 className="font-heading text-2xl font-extrabold text-ink">أحدث الأماكن المضافة</h2>
            </div>
            <div className="flex flex-col gap-4">
              {newest.map((place) => (
                <Link
                  key={place.id}
                  href={`/places/${place.slug}`}
                  className="card flex items-center gap-3.5 p-3.5 transition hover:-translate-y-0.5 hover:border-brand/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.cover_url || "/images/restaurant-01.jpg"}
                    alt={place.name}
                    loading="lazy"
                    className="h-16 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-extrabold text-ink">{place.name}</b>
                    <small className="block truncate text-[11px] text-muted">
                      {place.category_name} · {place.state_name}
                    </small>
                    <span className="mt-1 block text-[11px] font-bold text-brand">{place.open_now ? "مفتوح الآن" : "مغلق حاليًا"} · عرض القائمة ←</span>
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
          <div className="relative overflow-hidden rounded-[28px] bg-brand px-6 py-10 text-cream md:px-12 md:py-12">
            <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-gold/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -start-10 h-56 w-56 rounded-full bg-brand-dark blur-2xl" />
            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-gold">
                  <Store className="h-4 w-4" /> لأصحاب المطاعم والكافيهات
                </span>
                <h2 className="font-heading text-2xl font-extrabold leading-relaxed text-white md:text-3xl">
                  عندك مطعم أو كافيه؟ خلّي الناس تلقاك في لمّة
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-8 text-cream/85">
                  أضف مكانك، ارفع قائمتك وأسعارك وصورك، واستقبل الطلبات وتابعها من لوحة تحكم خاصة بك. الإدارة تراجع كل مكان جديد قبل النشر لضمان الجودة.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/join" className="btn btn-gold btn-lg">
                    انضم كمطعم الآن <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <Link href="/register?role=owner" className="btn btn-lg border border-white/30 text-white hover:bg-white/10">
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
                  <div key={item} className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 text-[13px] font-bold leading-6">
                    ✓ {item}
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
