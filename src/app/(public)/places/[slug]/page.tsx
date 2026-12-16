import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  BadgeCheck,
  Camera,
  Clock,
  Globe,
  MapPin,
  Phone,
  Share2,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { FavoriteButton } from "@/components/favorite-button";
import { MenuBrowser } from "@/components/menu-browser";
import { PlaceCard } from "@/components/place-card";
import { ReplyForm } from "@/components/reply-form";
import { ReviewForm } from "@/components/review-form";
import { StarRating } from "@/components/star-rating";
import { getCurrentUser } from "@/lib/auth";
import {
  DAY_NAMES,
  FEATURE_ICONS,
  FEATURE_LABELS,
  PLACE_KIND_LABELS,
  PRICE_LEVEL_LABELS,
  formatDate,
  formatSDG,
  khartoumNow,
  normalizePhone,
} from "@/lib/format";
import {
  getFavoriteIds,
  getMenu,
  getOffers,
  getPlaceBySlug,
  getPlaceReviews,
  getRatingBreakdown,
  getRelatedPlaces,
  getUserReview,
  incrementPlaceViews,
} from "@/lib/places";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import type { PlaceDetails } from "@/lib/types";

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const place = getPlaceBySlug(slug);
  if (!place || place.status !== "approved") {
    return { title: "المكان غير موجود", robots: { index: false, follow: false } };
  }
  const locationLabel = place.locality_name ? `${place.locality_name}، ${place.state_name}` : place.state_name;
  const title = `${place.name} — ${place.category_name} في ${locationLabel}`;
  const description = `${place.description.slice(0, 155)}${place.description.length > 155 ? "…" : ""} القائمة والأسعار بالجنيه السوداني، التقييمات، وأوقات العمل على لمّة.`;
  const cover = absoluteUrl(place.cover_url || "/images/hero.jpg");
  return {
    title,
    description,
    alternates: { canonical: `/places/${place.slug}` },
    openGraph: {
      type: "website",
      locale: "ar_SD",
      siteName: SITE_NAME,
      title: `${place.name} | لمّة`,
      description,
      url: `/places/${place.slug}`,
      images: [{ url: cover, alt: place.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${place.name} | لمّة`,
      description,
      images: [cover],
    },
  };
}

const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function buildJsonLd(place: PlaceDetails, menuSectionsCount: number) {
  const url = absoluteUrl(`/places/${place.slug}`);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": place.kind === "cafe" ? "CafeOrCoffeeShop" : "Restaurant",
    name: place.name,
    description: place.description,
    url,
    image: [absoluteUrl(place.cover_url || "/images/hero.jpg"), ...place.media.slice(0, 4).map((m) => absoluteUrl(m.url))],
    telephone: place.phone || undefined,
    priceRange: "₤".repeat(Math.max(1, Math.min(3, place.price_level))),
    servesCuisine: ["سوداني", place.category_name],
    currenciesAccepted: "SDG",
    paymentAccepted: "نقدًا، تحويل بنكي",
    address: {
      "@type": "PostalAddress",
      streetAddress: place.address,
      addressLocality: place.locality_name || place.state_name,
      addressRegion: place.state_name,
      addressCountry: "SD",
    },
    areaServed: { "@type": "AdministrativeArea", name: place.state_name },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${place.address}`)}`,
    hasMenu: `${url}#menu`,
    menu: `${url}#menu`,
    makesOffer: [
      {
        "@type": "Offer",
        name: `قائمة طعام ${place.name}`,
        priceCurrency: "SDG",
        availability: place.is_temporarily_closed ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      },
    ],
    sameAs: [place.instagram, place.facebook].filter(Boolean),
    numberOfMenuSections: menuSectionsCount,
  };
  if (typeof place.lat === "number" && typeof place.lng === "number") {
    data.geo = { "@type": "GeoCoordinates", latitude: place.lat, longitude: place.lng };
  }
  if (place.reviews_count > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: place.avg_rating,
      reviewCount: place.reviews_count,
      bestRating: 5,
      worstRating: 1,
    };
  }
  const openingHours = place.hours
    .filter((h) => !h.is_closed && h.open_time && h.close_time)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${SCHEMA_DAYS[h.day] ?? "Sunday"}`,
      opens: h.open_time,
      closes: h.close_time,
    }));
  if (openingHours.length) data.openingHoursSpecification = openingHours;
  return data;
}

function normalizeSocial(value: string): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
}

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const place = getPlaceBySlug(slug);
  if (!place) notFound();

  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";
  const isOwner = Boolean(user && place.owner_id === user.id);
  const canPreview = isAdmin || isOwner;
  if (place.status !== "approved" && !canPreview) notFound();

  if (place.status === "approved") incrementPlaceViews(place.id);

  const menu = getMenu(place.id);
  const offers = getOffers(place.id, true);
  const reviews = getPlaceReviews(place.id);
  const breakdown = getRatingBreakdown(place.id);
  const related = getRelatedPlaces(place, 3);
  const favoriteIds = user ? getFavoriteIds(user.id) : new Set<number>();
  const myReview = user ? getUserReview(place.id, user.id) : null;
  const menuSectionsCount = menu.length;

  const locationLabel = place.locality_name ? `${place.locality_name}، ${place.state_name}` : place.state_name;
  const cover = place.cover_url || (place.kind === "cafe" ? "/images/restaurant-08.jpg" : "/images/restaurant-01.jpg");
  const today = khartoumNow().getUTCDay();
  const totalReviews = Object.values(breakdown).reduce((sum, n) => sum + n, 0);
  const whatsappDigits = place.whatsapp ? normalizePhone(place.whatsapp) : "";
  const mapQuery =
    typeof place.lat === "number" && typeof place.lng === "number"
      ? `${place.lat},${place.lng}`
      : `${place.name} ${place.address} ${place.state_name}`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const jsonLd = buildJsonLd(place, menuSectionsCount);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {place.status !== "approved" ? (
        <div className="bg-amber-500 px-4 py-2.5 text-center text-sm font-extrabold text-ink">
          ⚠️ هذه معاينة للمكان بحالة «{place.status === "pending" ? "بانتظار المراجعة" : place.status === "rejected" ? "مرفوض" : "موقوف"}» — غير ظاهر للزوار حاليًا.
          {place.rejection_reason ? ` سبب الرفض/الإيقاف: ${place.rejection_reason}` : ""}
        </div>
      ) : null}

      {/* ===== Cover / header ===== */}
      <section className="relative">
        <div className="relative h-60 w-full overflow-hidden bg-brand-soft sm:h-72 md:h-[400px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={`صورة ${place.name}`} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/10" />
          <div className="hero-grid-lines pointer-events-none absolute inset-0 opacity-50" />
          <div className="wrap absolute inset-x-0 bottom-16 text-white md:bottom-20">
            <nav aria-label="مسار التنقل" className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-ink/35 px-3.5 py-1.5 text-[11px] font-bold text-white/80 backdrop-blur-md md:text-xs">
              <Link href="/" className="hover:text-gold">الرئيسية</Link>
              <span className="text-white/30">/</span>
              <Link href="/places" className="hover:text-gold">الأماكن</Link>
              <span className="text-white/30">/</span>
              <Link href={`/places?kind=${place.kind}`} className="hover:text-gold">
                {place.kind === "cafe" ? "كافيهات" : "مطاعم"}
              </Link>
              <span className="text-white/30">/</span>
              <span className="text-gold">{place.name}</span>
            </nav>
          </div>
        </div>

        <div className="wrap relative -mt-14 md:-mt-16">
          <div className="card rounded-[32px] p-5 shadow-lift md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-gradient-to-br from-brand-soft to-[#ffdccf] text-3xl shadow-inner sm:flex">
                  {place.category_emoji}
                </span>
                <div className="min-w-0">
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="badge bg-ink text-white">{PLACE_KIND_LABELS[place.kind]}</span>
                    <Link href={`/places?category=${place.category_slug}`} className="badge bg-brand-soft text-brand hover:bg-brand/10">
                      {place.category_emoji} {place.category_name}
                    </Link>
                    {place.is_verified ? (
                      <span className="badge bg-leaf/10 text-leaf-dark">
                        <BadgeCheck className="h-3.5 w-3.5" /> موثّق من لمّة
                      </span>
                    ) : null}
                    {place.is_featured ? (
                      <span className="badge bg-gold/20 text-[#8a5a05]">
                        <Sparkles className="h-3.5 w-3.5" /> مكان مميز
                      </span>
                    ) : null}
                    <span
                      className={`badge ${place.open_now ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}
                    >
                      <span className={`inline-block h-1.5 w-1.5 rounded-full ${place.open_now ? "bg-emerald-500" : "bg-rose-500"}`} />
                      {place.open_now ? "مفتوح الآن" : place.is_temporarily_closed ? "مغلق مؤقتًا" : "مغلق حاليًا"}
                    </span>
                  </div>

                  <h1 className="font-heading text-[26px] font-extrabold leading-snug tracking-tight text-ink md:text-[40px]">{place.name}</h1>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold text-muted md:text-sm">
                    <Link href={`/places?state=${place.state_id}`} className="inline-flex items-center gap-1.5 hover:text-brand">
                      <MapPin className="h-4 w-4 text-brand" /> {locationLabel}
                    </Link>
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-gold" />
                      <StarRating rating={place.avg_rating} count={place.reviews_count} />
                    </span>
                    <span>
                      {PRICE_LEVEL_LABELS[place.price_level]} · {"₤".repeat(place.price_level)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <FavoriteButton
                  placeId={place.id}
                  initialFavorited={favoriteIds.has(place.id)}
                  isLoggedIn={Boolean(user)}
                  variant="pill"
                />
              </div>
            </div>

            <p className="mt-5 max-w-4xl text-sm leading-8 text-ink/75 md:text-[15px]">{place.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5">
              <a href="#menu" className="btn btn-primary">
                <UtensilsCrossed className="h-4 w-4" /> تصفّح القائمة واطلب
              </a>
              {place.phone ? (
                <a href={`tel:${place.phone.replace(/\s+/g, "")}`} className="btn btn-outline" dir="ltr">
                  <Phone className="h-4 w-4" /> {place.phone}
                </a>
              ) : null}
              {whatsappDigits ? (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  واتساب
                </a>
              ) : null}
              <a href={mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <MapPin className="h-4 w-4" /> الموقع على الخريطة
              </a>
              {place.delivery_available ? (
                <span className="chip bg-emerald-50 text-emerald-800">
                  <Truck className="h-3.5 w-3.5" /> توصيل {formatSDG(place.delivery_fee)}
                </span>
              ) : (
                <span className="chip">بدون توصيل حاليًا</span>
              )}
              {place.pickup_available ? <span className="chip">استلام من المكان</span> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-8">
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* ===== Main column ===== */}
          <div className="space-y-7 lg:col-span-8">
            {offers.length > 0 ? (
              <div className="space-y-3">
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-[26px] bg-[linear-gradient(120deg,#7d141d_0%,#c3262a_55%,#e1352b_100%)] px-5 py-5 text-white shadow-glow"
                  >
                    <div className="hero-grid-lines pointer-events-none absolute inset-0 opacity-60" />
                    <div className="pointer-events-none absolute -end-8 -top-8 h-32 w-32 rounded-full bg-gold/25 blur-2xl" />
                    <div className="relative">
                      <p className="inline-flex items-center gap-2 font-heading text-base font-extrabold text-white">
                        <Sparkles className="h-4 w-4 text-gold" /> {offer.title}
                      </p>
                      {offer.description ? <p className="mt-1 text-xs leading-6 text-cream/85">{offer.description}</p> : null}
                    </div>
                    <div className="relative flex items-center gap-2">
                      {offer.discount_percent > 0 ? (
                        <span className="rounded-xl bg-gold px-2.5 py-1 text-xs font-extrabold text-ink">
                          خصم {offer.discount_percent}%
                        </span>
                      ) : null}
                      {offer.code ? (
                        <span className="rounded-xl border border-dashed border-cream/50 px-2.5 py-1 text-xs font-extrabold" dir="ltr">
                          {offer.code}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Menu */}
            <section id="menu" className="scroll-mt-28">
              <div className="card p-5 md:p-6">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="kicker mb-1.5">القائمة</span>
                    <h2 className="font-heading text-2xl font-extrabold text-ink">قائمة الطعام والأسعار</h2>
                    <p className="mt-1 text-xs text-muted">
                      الأسعار بالجنيه السوداني وتشمل كل الأصناف المعروضة. أضف أصنافك للسلة واختر الإضافات اللي تحبها.
                    </p>
                  </div>
                  <span className="chip">🔄 تُحدَّث بواسطة صاحب المكان</span>
                </div>
                <MenuBrowser
                  place={{
                    id: place.id,
                    slug: place.slug,
                    name: place.name,
                    deliveryAvailable: Boolean(place.delivery_available),
                    deliveryFee: Number(place.delivery_fee),
                  }}
                  sections={menu}
                  isOpen={place.open_now}
                  temporarilyClosed={Boolean(place.is_temporarily_closed)}
                />
              </div>
            </section>

            {/* Gallery */}
            {place.media.length > 1 ? (
              <section>
                <h2 className="mb-3 font-heading text-xl font-extrabold text-ink">صور من المكان</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {place.media.slice(0, 8).map((media) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={media.id}
                      src={media.url}
                      alt={media.caption || `${place.name} — صورة`}
                      loading="lazy"
                      className="aspect-square w-full rounded-2xl border border-line object-cover"
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {/* Reviews */}
            <section id="reviews" className="scroll-mt-28">
              <div className="card p-5 md:p-6">
                <span className="kicker mb-1.5">آراء الزبائن</span>
                <h2 className="font-heading text-2xl font-extrabold text-ink">التقييمات ({reviews.length})</h2>

                <div className="mt-5 grid gap-6 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <div className="rounded-2xl bg-cream/70 p-4 text-center">
                      <p className="font-heading text-5xl font-extrabold text-brand" dir="ltr">
                        {place.reviews_count > 0 ? place.avg_rating.toFixed(1) : "—"}
                      </p>
                      <div className="mt-1.5 flex justify-center">
                        <StarRating rating={place.avg_rating} size="md" showValue={false} />
                      </div>
                      <p className="mt-1.5 text-xs font-bold text-muted">من {place.reviews_count} تقييم منشور</p>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = breakdown[star] ?? 0;
                        const percent = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 text-[11px] font-bold text-muted">
                            <span className="w-8 shrink-0" dir="rtl">{star} ★</span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-cream">
                              <span className="block h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
                            </span>
                            <span className="w-6 shrink-0 text-end">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="md:col-span-7">
                    <ReviewForm
                      placeId={place.id}
                      placeSlug={place.slug}
                      existing={myReview ? { id: myReview.id, rating: myReview.rating, comment: myReview.comment } : null}
                      isLoggedIn={Boolean(user)}
                      isOwnerOrAdminViewing={isOwner || isAdmin}
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {reviews.length === 0 ? (
                    <div className="empty-box">
                      <span className="text-3xl">💬</span>
                      <p className="text-sm font-bold text-muted">ما في تقييمات بعد — كن أول من يشارك تجربته!</p>
                    </div>
                  ) : (
                    reviews.map((review) => (
                      <article key={review.id} className="rounded-2xl border border-line bg-white p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-extrabold text-brand">
                              {review.author_name.trim().slice(0, 1) || "ز"}
                            </span>
                            <div>
                              <b className="block text-sm font-extrabold text-ink">
                                {review.author_name}
                                {user && review.user_id === user.id ? (
                                  <span className="ms-2 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-muted">تقييمك</span>
                                ) : null}
                              </b>
                              <small className="text-[11px] text-muted">{formatDate(review.created_at)}</small>
                            </div>
                          </div>
                          <StarRating rating={review.rating} showValue={false} />
                        </div>
                        <p className="mt-3 text-sm leading-7 text-ink/85">{review.comment}</p>

                        {review.owner_reply ? (
                          <div className="mt-3 rounded-xl border-s-[3px] border-brand bg-cream/70 px-4 py-3">
                            <p className="text-[11px] font-extrabold text-brand">رد إدارة المكان</p>
                            <p className="mt-1 text-[13px] leading-6 text-ink/80">{review.owner_reply}</p>
                            {isOwner || isAdmin ? (
                              <ReplyForm reviewId={review.id} existingReply={review.owner_reply} />
                            ) : null}
                          </div>
                        ) : isOwner || isAdmin ? (
                          <div className="mt-3 rounded-xl bg-cream/50 px-4 pb-3 pt-2">
                            <ReplyForm reviewId={review.id} existingReply={null} />
                          </div>
                        ) : null}
                      </article>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* ===== Sidebar ===== */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
                <Clock className="h-5 w-5 text-brand" /> أوقات العمل
              </h2>
              <p className="mt-1 text-[11px] text-muted">بتوقيت الخرطوم (GMT+2)</p>
              <ul className="mt-3 divide-y divide-line text-[13px]">
                {DAY_NAMES.map((dayName, day) => {
                  const row = place.hours.find((h) => h.day === day);
                  const isToday = day === today;
                  const closed = !row || row.is_closed || !row.open_time || !row.close_time;
                  return (
                    <li
                      key={day}
                      className={`flex items-center justify-between gap-2 py-2 ${isToday ? "-mx-2 rounded-lg bg-brand-soft px-2 font-extrabold text-brand" : "text-ink/80"}`}
                    >
                      <span>
                        {dayName}
                        {isToday ? <span className="ms-1.5 text-[10px]">(اليوم)</span> : null}
                      </span>
                      <span dir="ltr" className={closed ? "text-rose-600" : ""}>
                        {closed ? "مغلق" : `${row.open_time} – ${row.close_time}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {place.is_temporarily_closed ? (
                <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                  المكان مغلق مؤقتًا بقرار من الإدارة.
                </p>
              ) : null}
            </div>

            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
                <MapPin className="h-5 w-5 text-brand" /> الموقع والتواصل
              </h2>
              <p className="mt-3 text-sm leading-7 text-ink/80">{place.address}</p>
              <p className="text-xs font-bold text-muted">
                {locationLabel}
              </p>
              <div className="mt-3 space-y-2 text-sm">
                {place.phone ? (
                  <a href={`tel:${place.phone.replace(/\s+/g, "")}`} className="flex items-center gap-2 font-bold text-ink hover:text-brand" dir="ltr">
                    <Phone className="h-4 w-4 text-brand" /> {place.phone}
                  </a>
                ) : null}
                {place.instagram ? (
                  <a
                    href={place.instagram.startsWith("http") ? place.instagram : normalizeSocial(place.instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-bold text-ink hover:text-brand"
                  >
                    <Camera className="h-4 w-4 text-brand" /> إنستقرام
                  </a>
                ) : null}
                {place.facebook ? (
                  <a
                    href={place.facebook.startsWith("http") ? place.facebook : `https://facebook.com/${place.facebook}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-bold text-ink hover:text-brand"
                  >
                    <Share2 className="h-4 w-4 text-brand" /> فيسبوك
                  </a>
                ) : null}
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-bold text-brand hover:underline"
                >
                  <Globe className="h-4 w-4" /> افتح الموقع في خرائط جوجل
                </a>
              </div>
              <a href="#menu" className="btn btn-primary mt-4 w-full">
                اطلب من القائمة الآن
              </a>
            </div>

            <div className="card p-5">
              <h2 className="font-heading text-lg font-extrabold text-ink">خدمات ومزايا</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip bg-cream">{place.delivery_available ? `🛵 توصيل ${formatSDG(place.delivery_fee)}` : "🚫 بدون توصيل"}</span>
                <span className="chip bg-cream">{place.pickup_available ? "🛍️ استلام من المكان" : "🚫 بدون استلام"}</span>
                {place.features
                  .filter((f) => f !== "delivery")
                  .map((feature) => (
                    <span key={feature} className="chip bg-cream">
                      {FEATURE_ICONS[feature] ?? "✓"} {FEATURE_LABELS[feature] ?? feature}
                    </span>
                  ))}
              </div>
              <div className="mt-4 rounded-xl bg-cream/70 p-3.5 text-xs leading-6 text-muted">
                <p>
                  <b className="text-ink">العنوان:</b> {place.address}
                </p>
                <p className="mt-1">
                  <b className="text-ink">التصنيف:</b> {place.category_name} · <b className="text-ink">مستوى الأسعار:</b>{" "}
                  {PRICE_LEVEL_LABELS[place.price_level]}
                </p>
              </div>
            </div>

            {canPreview ? (
              <div className="rounded-2xl border border-dashed border-brand/40 bg-brand-soft/60 p-4 text-xs leading-6 text-brand">
                <b>أنت تشاهد هذه الصفحة كمالك/مشرف.</b>
                <div className="mt-2 flex flex-wrap gap-2">
                  {place.owner_id ? null : null}
                  <Link href={isAdmin ? `/admin/places` : `/owner/places/${place.id}`} className="btn btn-outline btn-sm">
                    {isAdmin ? "إدارة الأماكن" : "تعديل المكان"}
                  </Link>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="border-t border-line bg-paper section-pad">
          <div className="wrap">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="kicker mb-1.5">جرب كمان</span>
                <h2 className="font-heading text-2xl font-extrabold text-ink">أماكن قريبة بنفس النكهة</h2>
              </div>
              <Link href={`/places?state=${place.state_id}`} className="link-brand text-sm">
                كل أماكن {place.state_name} ←
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PlaceCard key={item.id} place={item} favorited={favoriteIds.has(item.id)} isLoggedIn={Boolean(user)} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
