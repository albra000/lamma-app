import Link from "next/link";
import type { Metadata } from "next";
import { Search, SlidersHorizontal } from "lucide-react";
import { PlaceCard } from "@/components/place-card";
import { getCurrentUser } from "@/lib/auth";
import { listPlaces, getFavoriteIds, type PlaceFilters } from "@/lib/places";
import { getCategories, getLocalities, getCategoryBySlug, getStates } from "@/lib/taxonomy";
import { FEATURE_LABELS } from "@/lib/format";
import type { PlaceKind } from "@/lib/types";

type SearchParams = Record<string, string | string[] | undefined>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const kind = first(sp.kind);
  const categorySlug = first(sp.category);
  const state = first(sp.state);
  const category = categorySlug ? getCategoryBySlug(categorySlug) : null;
  const stateName = state ? getStates().find((s) => String(s.id) === state)?.name_ar : null;
  let title = "كل المطاعم والكافيهات في السودان";
  if (kind === "cafe") title = "كافيهات السودان";
  if (kind === "restaurant") title = "مطاعم السودان";
  if (category) title = `${category.name_ar} في السودان`;
  if (stateName) title = `${title} — ${stateName}`;
  return {
    title,
    description: `تصفّح ${title} في لمّة: القوائم، الأسعار بالجنيه السوداني، التقييمات، وأوقات العمل. فلترة حسب الولاية والمحلية والتصنيف.`,
    alternates: { canonical: "/places" },
  };
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function toInt(value: string): number | undefined {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function buildHref(current: Record<string, string>, overrides: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  const merged = { ...current, ...overrides };
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `/places?${qs}` : "/places";
}

export default async function PlacesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const current: Record<string, string> = {};
  for (const key of ["q", "state", "locality", "category", "kind", "price", "rating", "feature", "open", "delivery", "sort", "page"]) {
    const value = first(sp[key]).trim();
    if (value) current[key] = value;
  }

  const user = await getCurrentUser();
  const favoriteIds = user ? getFavoriteIds(user.id) : new Set<number>();
  const states = getStates();
  const localities = getLocalities();
  const categories = getCategories({ activeOnly: true });
  const selectedCategory = current.category ? getCategoryBySlug(current.category) : null;
  const selectedState = current.state ? states.find((s) => String(s.id) === current.state) : null;

  const kindValue = current.kind === "restaurant" || current.kind === "cafe" ? (current.kind as PlaceKind) : undefined;
  const filters: PlaceFilters = {
    q: current.q || undefined,
    stateId: toInt(current.state),
    localityId: toInt(current.locality),
    categorySlug: selectedCategory?.slug,
    kind: kindValue,
    priceLevel: toInt(current.price),
    minRating: current.rating ? Number(current.rating) || undefined : undefined,
    openNow: current.open === "1",
    delivery: current.delivery === "1",
    feature: current.feature || undefined,
    sort: current.sort === "popular" || current.sort === "newest" ? current.sort : current.sort === "rating" ? "rating" : undefined,
    page: toInt(current.page),
    perPage: 9,
  };

  const result = listPlaces(filters);
  const hasFilters = Object.keys(current).some((k) => k !== "page");

  let heading = "كل الأماكن في السودان";
  if (kindValue === "restaurant") heading = "مطاعم السودان";
  if (kindValue === "cafe") heading = "كافيهات السودان";
  if (selectedCategory) heading = `${selectedCategory.emoji} ${selectedCategory.name_ar}`;
  if (selectedState) heading = `${heading} في ${selectedState.name_ar}`;

  const activeChips: { label: string; href: string }[] = [];
  if (current.q) activeChips.push({ label: `بحث: ${current.q}`, href: buildHref(current, { q: undefined, page: undefined }) });
  if (selectedState) activeChips.push({ label: `الولاية: ${selectedState.name_ar}`, href: buildHref(current, { state: undefined, locality: undefined, page: undefined }) });
  const selectedLocality = current.locality ? localities.find((l) => String(l.id) === current.locality) : null;
  if (selectedLocality) activeChips.push({ label: `المحلية: ${selectedLocality.name_ar}`, href: buildHref(current, { locality: undefined, page: undefined }) });
  if (selectedCategory) activeChips.push({ label: `التصنيف: ${selectedCategory.name_ar}`, href: buildHref(current, { category: undefined, page: undefined }) });
  if (kindValue) activeChips.push({ label: kindValue === "cafe" ? "كافيهات" : "مطاعم", href: buildHref(current, { kind: undefined, page: undefined }) });
  if (current.price) activeChips.push({ label: `مستوى السعر: ${current.price === "1" ? "اقتصادي" : current.price === "3" ? "مرتفع" : "متوسط"}`, href: buildHref(current, { price: undefined, page: undefined }) });
  if (current.rating) activeChips.push({ label: `تقييم ${current.rating}+`, href: buildHref(current, { rating: undefined, page: undefined }) });
  if (current.feature) activeChips.push({ label: `ميزة: ${FEATURE_LABELS[current.feature] ?? current.feature}`, href: buildHref(current, { feature: undefined, page: undefined }) });
  if (current.open === "1") activeChips.push({ label: "مفتوح الآن", href: buildHref(current, { open: undefined, page: undefined }) });
  if (current.delivery === "1") activeChips.push({ label: "يوصّل", href: buildHref(current, { delivery: undefined, page: undefined }) });

  const pageHref = (page: number) => buildHref(current, { page: page > 1 ? String(page) : undefined });

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="hero-mesh absolute inset-0" />
        <div className="hero-grid-lines absolute inset-0" />
        <div className="pointer-events-none absolute -top-20 end-1/4 h-72 w-72 rounded-full bg-gold/15 blur-[100px]" />
        <div className="wrap relative py-10 md:py-14">
          <nav aria-label="مسار التنقل" className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-bold text-white/60 backdrop-blur">
            <Link href="/" className="transition hover:text-gold">الرئيسية</Link>
            <span className="text-white/25">/</span>
            <span className="text-gold">الأماكن</span>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="font-heading text-[30px] font-extrabold leading-[1.3] tracking-tight text-white md:text-5xl">{heading}</h1>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-white/65 md:text-[15px]">
                {selectedCategory?.description ||
                  "قارن بين المطاعم والكافيهات حسب الولاية، التصنيف، التقييم، مستوى الأسعار والمزايا — واطلب مباشرة من القائمة."}
              </p>
            </div>
            <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-xs font-bold text-white/70 backdrop-blur-xl lg:flex">
              <span className="pulse-dot" /> قوائم وأسعار محدّثة
            </div>
          </div>

          <form
            action="/places"
            method="get"
            className="mt-8 flex max-w-2xl gap-2 rounded-[24px] border border-white/70 bg-white p-2 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)]"
            role="search"
          >
            {current.kind ? <input type="hidden" name="kind" value={current.kind} /> : null}
            {current.state ? <input type="hidden" name="state" value={current.state} /> : null}
            {current.category ? <input type="hidden" name="category" value={current.category} /> : null}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-brand" />
              <input
                name="q"
                defaultValue={current.q ?? ""}
                className="field h-[48px] border-transparent bg-cream/70 ps-11 focus:border-brand/30 focus:bg-cream"
                placeholder="ابحث باسم المكان، التصنيف، المحلية أو الوجبة..."
                aria-label="بحث"
              />
            </div>
            <button type="submit" className="btn btn-primary h-[48px] px-6">ابحث</button>
          </form>
        </div>
      </section>

      <section className="wrap py-8 md:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Filters */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <details className="card rounded-[28px] p-5 lg:sticky lg:top-24" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-extrabold text-ink">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <SlidersHorizontal className="h-4 w-4" />
                  </span>
                  تصفية النتائج
                </span>
                <span className="text-[11px] font-bold text-muted lg:hidden">فتح/إغلاق</span>
              </summary>

              <form action="/places" method="get" className="mt-5 space-y-4">
                <input type="hidden" name="q" value={current.q ?? ""} />
                <div>
                  <label htmlFor="f-kind" className="label">النوع</label>
                  <select id="f-kind" name="kind" defaultValue={current.kind ?? ""} className="field">
                    <option value="">الكل</option>
                    <option value="restaurant">مطاعم</option>
                    <option value="cafe">كافيهات</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="f-category" className="label">التصنيف</label>
                  <select id="f-category" name="category" defaultValue={current.category ?? ""} className="field">
                    <option value="">كل التصنيفات</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.emoji} {c.name_ar} ({c.places_count})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-state" className="label">الولاية</label>
                  <select id="f-state" name="state" defaultValue={current.state ?? ""} className="field">
                    <option value="">كل الولايات</option>
                    {states.map((s) => (
                      <option key={s.id} value={s.id}>{s.name_ar}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-locality" className="label">المحلية</label>
                  <select id="f-locality" name="locality" defaultValue={current.locality ?? ""} className="field">
                    <option value="">كل المحليات</option>
                    {states.map((s) => {
                      const list = localities.filter((l) => l.state_id === s.id);
                      if (!list.length) return null;
                      return (
                        <optgroup key={s.id} label={s.name_ar}>
                          {list.map((l) => (
                            <option key={l.id} value={l.id}>{l.name_ar}</option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="f-price" className="label">مستوى السعر</label>
                    <select id="f-price" name="price" defaultValue={current.price ?? ""} className="field">
                      <option value="">الكل</option>
                      <option value="1">₤ اقتصادي</option>
                      <option value="2">₤₤ متوسط</option>
                      <option value="3">₤₤₤ مرتفع</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-rating" className="label">التقييم</label>
                    <select id="f-rating" name="rating" defaultValue={current.rating ?? ""} className="field">
                      <option value="">الكل</option>
                      <option value="4.5">4.5 فأكثر</option>
                      <option value="4">4.0 فأكثر</option>
                      <option value="3">3.0 فأكثر</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="f-feature" className="label">ميزة</label>
                  <select id="f-feature" name="feature" defaultValue={current.feature ?? ""} className="field">
                    <option value="">أي ميزة</option>
                    {Object.entries(FEATURE_LABELS)
                      .filter(([key]) => key !== "delivery")
                      .map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-ink">
                    <input type="checkbox" name="open" value="1" defaultChecked={current.open === "1"} /> مفتوح الآن
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-ink">
                    <input type="checkbox" name="delivery" value="1" defaultChecked={current.delivery === "1"} /> فيه توصيل
                  </label>
                </div>
                <div>
                  <label htmlFor="f-sort" className="label">الترتيب</label>
                  <select id="f-sort" name="sort" defaultValue={current.sort ?? ""} className="field">
                    <option value="">الأعلى تقييمًا</option>
                    <option value="popular">الأكثر مشاهدة</option>
                    <option value="newest">الأحدث إضافة</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button type="submit" className="btn btn-primary flex-1">طبّق الفلاتر</button>
                  {hasFilters ? (
                    <Link href="/places" className="btn btn-ghost btn-sm">مسح</Link>
                  ) : null}
                </div>
              </form>
            </details>
          </aside>

          {/* Results */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-ink">
                <span className="font-heading text-2xl font-extrabold text-brand">{result.total}</span> مكان
                {result.total > 0 ? (
                  <span className="font-medium text-muted"> · صفحة {result.page} من {result.totalPages}</span>
                ) : null}
              </p>
              <div className="flex flex-wrap gap-1.5 rounded-full border border-line/80 bg-paper p-1 shadow-[0_10px_28px_-22px_rgba(40,22,14,0.4)]">
                <Link href={buildHref(current, { kind: undefined, category: undefined, page: undefined })} className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold transition ${!kindValue && !selectedCategory ? "bg-ink text-white shadow" : "text-muted hover:bg-brand-soft hover:text-brand"}`}>
                  الكل
                </Link>
                <Link href={buildHref(current, { kind: "restaurant", category: undefined, page: undefined })} className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold transition ${kindValue === "restaurant" && !selectedCategory ? "bg-ink text-white shadow" : "text-muted hover:bg-brand-soft hover:text-brand"}`}>
                  🍽️ مطاعم
                </Link>
                <Link href={buildHref(current, { kind: "cafe", category: undefined, page: undefined })} className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold transition ${kindValue === "cafe" && !selectedCategory ? "bg-ink text-white shadow" : "text-muted hover:bg-brand-soft hover:text-brand"}`}>
                  ☕ كافيهات
                </Link>
              </div>
            </div>

            {activeChips.length > 0 ? (
              <div className="mb-5 flex flex-wrap items-center gap-1.5">
                {activeChips.map((chip) => (
                  <Link key={chip.label} href={chip.href} className="chip border-brand/30 bg-brand-soft text-brand hover:border-brand" title="إزالة الفلتر">
                    {chip.label} <span className="ms-0.5">×</span>
                  </Link>
                ))}
              </div>
            ) : null}

            {result.items.length === 0 ? (
              <div className="empty-box">
                <span className="text-4xl">🍽️</span>
                <h2 className="text-lg font-extrabold text-ink">ما لقينا أماكن بهذه الفلاتر</h2>
                <p className="max-w-md text-sm leading-7 text-muted">
                  جرّب توسيع البحث: اختر ولاية ثانية، أزل بعض الفلاتر، أو ابحث بكلمة أبسط مثل «بيتزا» أو «قهوة».
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Link href="/places" className="btn btn-primary">عرض كل الأماكن</Link>
                  <Link href="/places?kind=cafe" className="btn btn-outline">تصفح الكافيهات</Link>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((place) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    favorited={favoriteIds.has(place.id)}
                    isLoggedIn={Boolean(user)}
                  />
                ))}
              </div>
            )}

            {result.totalPages > 1 ? (
              <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="التنقل بين الصفحات">
                {result.page > 1 ? (
                  <Link href={pageHref(result.page - 1)} className="btn btn-outline btn-sm">السابق</Link>
                ) : null}
                {Array.from({ length: result.totalPages }, (_, index) => index + 1).map((page) => (
                  <Link
                    key={page}
                    href={pageHref(page)}
                    aria-current={page === result.page ? "page" : undefined}
                    className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-extrabold transition ${
                      page === result.page ? "bg-brand text-white" : "border border-line bg-paper text-ink hover:border-brand hover:text-brand"
                    }`}
                  >
                    {page}
                  </Link>
                ))}
                {result.page < result.totalPages ? (
                  <Link href={pageHref(result.page + 1)} className="btn btn-outline btn-sm">التالي</Link>
                ) : null}
              </nav>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
