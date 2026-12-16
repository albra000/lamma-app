import Link from "next/link";
import type { Metadata } from "next";
import { Eye, MapPin, Pencil, Plus, Star, Store } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { PLACE_KIND_LABELS, PLACE_STATUS_LABELS, formatNumber } from "@/lib/format";
import { getAllPlacesAdmin, getOwnedPlaces } from "@/lib/places";
import type { PlaceStatus } from "@/lib/types";

export const metadata: Metadata = { title: "أماكني" };

const STATUS_STYLES: Record<PlaceStatus, string> = {
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
  suspended: "bg-slate-100 text-slate-700 border-slate-200",
};

export default async function OwnerPlacesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const isAdmin = user.role === "admin";
  const places = isAdmin ? getAllPlacesAdmin() : getOwnedPlaces(user.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="kicker mb-1.5">{isAdmin ? "إدارة الأماكن" : "أماكني"}</span>
          <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">
            {isAdmin ? "كل الأماكن على المنصة" : "مطاعمي وكافيهاتي"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {isAdmin
              ? `تعرض ${places.length} مكان بصلاحية المشرف العام. الاعتماد والإسناد من لوحة الإدارة.`
              : "أدر بيانات كل مكان، قائمته، صوره، عروضه، وطلباته."}
          </p>
        </div>
        <Link href="/owner/places/new" className="btn btn-primary">
          <Plus className="h-4 w-4" /> أضف مكانًا جديدًا
        </Link>
      </div>

      {places.length === 0 ? (
        <div className="empty-box">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Store className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">ما عندك أماكن مسجلة بعد</h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            أضف مطعمك أو الكافيه ببياناته وقائمته، وبعد مراجعة الإدارة تظهر صفحتك للزوار مباشرة.
          </p>
          <Link href="/owner/places/new" className="btn btn-primary">
            <Plus className="h-4 w-4" /> أضف مكانك الأول
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {places.map((place) => (
            <article key={place.id} className="card overflow-hidden">
              <div className="relative h-36 w-full overflow-hidden bg-brand-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={place.cover_url || "/images/restaurant-01.jpg"}
                  alt={place.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <span className={`badge absolute top-3 start-3 border ${STATUS_STYLES[place.status]}`}>
                  {PLACE_STATUS_LABELS[place.status]}
                </span>
                <div className="absolute inset-x-3 bottom-2.5 text-white">
                  <h2 className="font-heading text-lg font-extrabold leading-6">{place.name}</h2>
                </div>
              </div>

              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-brand" />
                    {place.locality_name ? `${place.locality_name}، ` : ""}
                    {place.state_name}
                  </span>
                  <span>
                    {PLACE_KIND_LABELS[place.kind]} · {place.category_emoji} {place.category_name}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-cream/70 p-2.5 text-center">
                  <div>
                    <b className="flex items-center justify-center gap-1 text-sm font-extrabold text-ink">
                      <Star className="h-3.5 w-3.5 text-gold" />
                      {place.reviews_count > 0 ? place.avg_rating.toFixed(1) : "—"}
                    </b>
                    <small className="text-[10px] text-muted">{place.reviews_count} تقييم</small>
                  </div>
                  <div>
                    <b className="flex items-center justify-center gap-1 text-sm font-extrabold text-ink">
                      <Eye className="h-3.5 w-3.5 text-brand" />
                      {formatNumber(place.views_count)}
                    </b>
                    <small className="text-[10px] text-muted">مشاهدة</small>
                  </div>
                  <div>
                    <b className="text-sm font-extrabold text-ink">{place.open_now ? "مفتوح" : "مغلق"}</b>
                    <small className="text-[10px] text-muted">{place.hours_today || "بدون أوقات"}</small>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link href={`/owner/places/${place.id}`} className="btn btn-primary btn-sm">
                    <Pencil className="h-3.5 w-3.5" /> إدارة المكان
                  </Link>
                  <Link href={`/places/${place.slug}`} className="btn btn-outline btn-sm">
                    <Eye className="h-3.5 w-3.5" /> عرض الصفحة
                  </Link>
                  {isAdmin ? (
                    <Link href="/admin/places" className="btn btn-ghost btn-sm">
                      الاعتماد والإسناد
                    </Link>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
