import Link from "next/link";
import { ArrowLeft, BadgeCheck, Clock, MapPin, Sparkles } from "lucide-react";
import { FavoriteButton } from "@/components/favorite-button";
import { StarRating } from "@/components/star-rating";
import { PLACE_KIND_LABELS, FEATURE_LABELS, priceLevelSymbol } from "@/lib/format";
import type { PlaceCardData } from "@/lib/types";

export function PlaceCard({
  place,
  favorited = false,
  isLoggedIn = false,
  featured,
}: {
  place: PlaceCardData;
  favorited?: boolean;
  isLoggedIn?: boolean;
  featured?: boolean;
}) {
  const cover = place.cover_url || (place.kind === "cafe" ? "/images/restaurant-08.jpg" : "/images/restaurant-01.jpg");
  const isFeatured = featured ?? Boolean(place.is_featured);
  const shownFeatures = place.features.filter((f) => f !== "delivery").slice(0, 2);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line/80 bg-paper p-2.5 shadow-[0_16px_44px_-28px_rgba(40,22,14,0.35)] transition duration-500 hover:-translate-y-1.5 hover:border-brand/20 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-brand-soft">
        <Link href={`/places/${place.slug}`} className="block h-full w-full" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt={place.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.07]"
          />
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-ink/10" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-white/25 bg-ink/60 px-2.5 py-1 text-[10px] font-extrabold text-white backdrop-blur-md">
              {PLACE_KIND_LABELS[place.kind]}
            </span>
            {isFeatured ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-extrabold text-ink shadow-[0_6px_16px_-6px_rgba(244,182,63,0.8)]">
                <Sparkles className="h-3 w-3" /> مميز
              </span>
            ) : null}
            {place.is_verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-leaf px-2.5 py-1 text-[10px] font-extrabold text-white">
                <BadgeCheck className="h-3 w-3" /> موثّق
              </span>
            ) : null}
          </div>
          <FavoriteButton placeId={place.id} initialFavorited={favorited} isLoggedIn={isLoggedIn} />
        </div>

        <div className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
          <span className={`inline-block h-2 w-2 rounded-full ${place.open_now ? "bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,0.25)]" : "bg-rose-400"}`} />
          {place.open_now ? "مفتوح الآن" : place.is_temporarily_closed ? "مغلق مؤقتًا" : "مغلق حاليًا"}
          {place.hours_today ? (
            <span className="ms-1 inline-flex items-center gap-1 border-s border-white/20 ps-2 text-white/80" dir="ltr">
              <Clock className="h-3 w-3" /> {place.hours_today}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-muted">
              <span className="text-brand">
                {place.category_emoji} {place.category_name}
              </span>
              <span className="text-line">•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-brand" />
                {place.locality_name ? `${place.locality_name}، ` : ""}
                {place.state_name}
              </span>
            </p>
            <h3 className="font-heading text-[17px] font-extrabold leading-7 text-ink">
              <Link href={`/places/${place.slug}`} className="transition group-hover:text-brand">
                {place.name}
              </Link>
            </h3>
          </div>
          <span
            className="shrink-0 rounded-xl bg-cream px-2.5 py-1 text-[11px] font-extrabold tracking-tight text-brand"
            title="مستوى الأسعار"
          >
            {priceLevelSymbol(place.price_level)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{place.description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {place.delivery_available ? <span className="chip bg-leaf/5 text-leaf-dark">🛵 توصيل</span> : null}
          {shownFeatures.map((feature) => (
            <span key={feature} className="chip">
              {FEATURE_LABELS[feature] ?? feature}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/80 pt-3.5">
          <StarRating rating={place.avg_rating} count={place.reviews_count} />
          <Link
            href={`/places/${place.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink transition hover:text-brand"
            aria-label={`عرض قائمة ${place.name}`}
          >
            القائمة
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white transition duration-300 group-hover:bg-brand">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
