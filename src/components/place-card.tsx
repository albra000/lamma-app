import Link from "next/link";
import { BadgeCheck, Clock, MapPin, Sparkles } from "lucide-react";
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
    <article className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(60,44,27,0.12)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-soft">
        <Link href={`/places/${place.slug}`} className="block h-full w-full" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt={place.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-extrabold text-white backdrop-blur">
              {PLACE_KIND_LABELS[place.kind]}
            </span>
            {isFeatured ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-extrabold text-ink">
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
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-ink/70 to-transparent px-3 pb-2.5 pt-8 text-[11px] font-bold text-white">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`inline-block h-2 w-2 rounded-full ${place.open_now ? "bg-emerald-400" : "bg-rose-400"}`}
            />
            {place.open_now ? "مفتوح الآن" : place.is_temporarily_closed ? "مغلق مؤقتًا" : "مغلق حاليًا"}
          </span>
          {place.hours_today ? (
            <span className="inline-flex items-center gap-1 text-white/90" dir="ltr">
              <Clock className="h-3 w-3" /> {place.hours_today}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-[17px] font-extrabold leading-7 text-ink">
            <Link href={`/places/${place.slug}`} className="transition hover:text-brand">
              {place.name}
            </Link>
          </h3>
          <span className="shrink-0 rounded-lg bg-cream px-2 py-0.5 text-[11px] font-extrabold text-brand" title="مستوى الأسعار">
            {priceLevelSymbol(place.price_level)}
          </span>
        </div>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-muted">
          <span>
            {place.category_emoji} {place.category_name}
          </span>
          <span className="text-line">•</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-brand" />
            {place.locality_name ? `${place.locality_name}، ` : ""}
            {place.state_name}
          </span>
        </p>

        <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{place.description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {place.delivery_available ? <span className="chip">🛵 توصيل</span> : null}
          {shownFeatures.map((feature) => (
            <span key={feature} className="chip">
              {FEATURE_LABELS[feature] ?? feature}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3.5">
          <div className="flex items-center gap-2">
            <StarRating rating={place.avg_rating} count={place.reviews_count} />
          </div>
          <Link
            href={`/places/${place.slug}`}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold text-brand transition hover:bg-brand-soft"
          >
            عرض القائمة ←
          </Link>
        </div>
      </div>
    </article>
  );
}
