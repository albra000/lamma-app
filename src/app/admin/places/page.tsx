import Link from "next/link";
import type { Metadata } from "next";
import { use } from "react";
import { ExternalLink, MapPin, Pencil, Search, Star, UserPlus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { AdminPlaceActions } from "@/components/admin/place-actions";
import { CreateOwnerForm } from "@/components/admin/create-owner-form";
import { assignOwnerAction } from "@/lib/actions/admin";
import { PLACE_KIND_LABELS, PLACE_STATUS_LABELS, formatNumber } from "@/lib/format";
import { getAllPlacesAdmin } from "@/lib/places";
import { listUsers } from "@/lib/users";
import type { PlaceStatus } from "@/lib/types";

export const metadata: Metadata = { title: "إدارة الأماكن" };

const STATUS_TABS: { key: "" | PlaceStatus; label: string }[] = [
  { key: "", label: "الكل" },
  { key: "pending", label: "بانتظار المراجعة" },
  { key: "approved", label: "منشورة" },
  { key: "rejected", label: "مرفوضة" },
  { key: "suspended", label: "موقوفة" },
];

const STATUS_STYLES: Record<PlaceStatus, string> = {
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
  suspended: "bg-slate-100 text-slate-700 border-slate-200",
};

export default async function AdminPlacesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = (["pending", "approved", "rejected", "suspended"].includes(sp.status ?? "") ? sp.status : "") as
    | ""
    | PlaceStatus;
  const q = (sp.q ?? "").trim();

  const allPlaces = getAllPlacesAdmin();
  const counts: Record<string, number> = { "": allPlaces.length };
  for (const place of allPlaces) counts[place.status] = (counts[place.status] ?? 0) + 1;

  let places = allPlaces;
  if (statusFilter) places = places.filter((place) => place.status === statusFilter);
  if (q) {
    const needle = q.toLowerCase();
    places = places.filter((place) =>
      [place.name, place.category_name, place.state_name, place.locality_name ?? "", place.owner_name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }

  const owners = listUsers().filter((user) => user.role === "owner" || user.role === "admin");
  const unassigned = allPlaces.filter((place) => !place.owner_id);

  function tabHref(status: "" | PlaceStatus) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin/places?${qs}` : "/admin/places";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="kicker mb-1.5">تحكم كامل</span>
          <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">إدارة الأماكن ({allPlaces.length})</h1>
          <p className="mt-1 text-sm text-muted">
            اعتمد الأماكن الجديدة أو ارفضها مع ذكر السبب، أوقف أي مكان، ميّز ووثّق الأفضل، وأسند الأماكن لأصحابها.
          </p>
        </div>
        <Link href="#create-owner" className="btn btn-primary">
          <UserPlus className="h-4 w-4" /> إنشاء حساب صاحب مطعم
        </Link>
      </div>

      {unassigned.length > 0 ? (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">
          <b>{unassigned.length} مكان بدون مالك مُسند</b> — يمكنك إسنادها لحساب صاحب مطعم من قائمة «إسناد المالك» تحت، أو
          إنشاء حساب جديد وإسناد المكان له مباشرة.
        </div>
      ) : null}

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {STATUS_TABS.map((tab) => (
              <Link
                key={tab.key || "all"}
                href={tabHref(tab.key)}
                className={`chip shrink-0 ${statusFilter === tab.key ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
              >
                {tab.label} ({counts[tab.key] ?? 0})
              </Link>
            ))}
          </div>
          <form action="/admin/places" method="get" className="flex min-w-56 flex-1 items-center gap-2 sm:max-w-xs" role="search">
            {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
              <input name="q" defaultValue={q} className="field ps-9" placeholder="ابحث باسم المكان أو المالك..." aria-label="بحث" />
            </div>
            <button type="submit" className="btn btn-outline btn-sm">بحث</button>
          </form>
        </div>
      </div>

      {places.length === 0 ? (
        <div className="empty-box">
          <span className="text-4xl">🔎</span>
          <p className="text-sm font-bold text-muted">ما في أماكن مطابقة للفلتر الحالي.</p>
          <Link href="/admin/places" className="btn btn-outline">عرض كل الأماكن</Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {places.map((place) => (
            <article key={place.id} className="card p-4">
              <div className="flex flex-wrap items-start gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={place.cover_url || "/images/restaurant-01.jpg"}
                  alt={place.name}
                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="font-heading text-base font-extrabold text-ink">{place.name}</h2>
                    <span className={`badge border ${STATUS_STYLES[place.status]}`}>{PLACE_STATUS_LABELS[place.status]}</span>
                    {place.is_featured ? <span className="badge bg-gold/25 text-brand">★ مميز</span> : null}
                    {place.is_verified ? <span className="badge bg-leaf/10 text-leaf-dark">✓ موثّق</span> : null}
                    {place.is_temporarily_closed ? <span className="badge bg-rose-50 text-rose-700">مغلق مؤقتًا</span> : null}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-muted">
                    <span>
                      {PLACE_KIND_LABELS[place.kind]} · {place.category_emoji} {place.category_name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-brand" />
                      {place.locality_name ? `${place.locality_name}، ` : ""}
                      {place.state_name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-gold" />
                      {place.reviews_count > 0 ? `${place.avg_rating.toFixed(1)} (${place.reviews_count})` : "بدون تقييمات"}
                    </span>
                    <span>{formatNumber(place.views_count)} مشاهدة</span>
                  </p>
                  <p className="mt-1.5 text-xs">
                    <span className="text-muted">المالك: </span>
                    {place.owner_id ? (
                      <b className="text-ink">{place.owner_name ?? `#${place.owner_id}`}</b>
                    ) : (
                      <span className="font-bold text-amber-700">بدون مالك مُسند (تديرها الإدارة)</span>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link href={`/places/${place.slug}`} className="btn btn-outline btn-sm">
                    <ExternalLink className="h-3.5 w-3.5" /> معاينة
                  </Link>
                  <Link href={`/owner/places/${place.id}`} className="btn btn-primary btn-sm">
                    <Pencil className="h-3.5 w-3.5" /> تعديل كامل
                  </Link>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-start justify-between gap-3 border-t border-line pt-3.5">
                <AdminPlaceActions place={place} compact />
                <ActionForm
                  action={assignOwnerAction}
                  submitLabel="إسناد المالك"
                  pendingLabel="جارٍ الإسناد..."
                  className="flex flex-wrap items-end gap-2"
                  buttonClassName="btn btn-outline btn-sm"
                >
                  <input type="hidden" name="place_id" value={place.id} />
                  <div>
                    <label htmlFor={`owner-${place.id}`} className="label">إسناد المكان إلى</label>
                    <select id={`owner-${place.id}`} name="owner_id" defaultValue={place.owner_id ? String(place.owner_id) : ""} className="field !py-1.5 !text-xs sm:w-60">
                      <option value="">بدون مالك (تديرها الإدارة)</option>
                      {owners.map((owner) => (
                        <option key={owner.id} value={owner.id}>
                          {owner.name} ({owner.email}){owner.role === "admin" ? " — مشرف" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </ActionForm>
              </div>
            </article>
          ))}
        </div>
      )}

      <div id="create-owner" className="scroll-mt-24">
        <CreateOwnerForm
          places={allPlaces.map((place) => ({
            id: place.id,
            name: place.name,
            state_name: place.state_name,
            owner_id: place.owner_id,
          }))}
        />
      </div>
    </div>
  );
}
