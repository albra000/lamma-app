import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  ExternalLink,
  Images,
  Info,
  Megaphone,
  Power,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { HoursForm } from "@/components/owner/hours-form";
import { MenuManager } from "@/components/owner/menu-manager";
import { OffersManager } from "@/components/owner/offers-manager";
import { PhotosManager } from "@/components/owner/photos-manager";
import { PlaceForm, type PlaceFormCategory, type PlaceFormState } from "@/components/owner/place-form";
import { getCurrentUser } from "@/lib/auth";
import { setTemporaryClosedAction } from "@/lib/actions/owner";
import { PLACE_KIND_LABELS, PLACE_STATUS_LABELS } from "@/lib/format";
import { getMenu, getOffers, getPlaceById } from "@/lib/places";
import { getCategories, getStatesWithLocalities } from "@/lib/taxonomy";
import type { PlaceStatus } from "@/lib/types";

export const metadata: Metadata = { title: "إدارة المكان" };

const TABS = [
  { key: "info", label: "بيانات المكان", icon: Info },
  { key: "hours", label: "أوقات العمل", icon: CalendarClock },
  { key: "menu", label: "القائمة والأصناف", icon: UtensilsCrossed },
  { key: "offers", label: "العروض", icon: Megaphone },
  { key: "photos", label: "الصور", icon: Images },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const STATUS_STYLES: Record<PlaceStatus, string> = {
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
  suspended: "bg-slate-100 text-slate-700 border-slate-200",
};

export default async function EditPlacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; created?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const placeId = Number.parseInt(id, 10);
  if (!Number.isFinite(placeId) || placeId <= 0) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/owner/places/${placeId}`)}`);
  if (user.role !== "owner" && user.role !== "admin") redirect("/forbidden?need=owner");

  const place = getPlaceById(placeId);
  if (!place) notFound();
  const isAdmin = user.role === "admin";
  if (!isAdmin && place.owner_id !== user.id) redirect("/forbidden?need=owner");

  const tab: TabKey = TABS.some((t) => t.key === sp.tab) ? (sp.tab as TabKey) : "info";
  const justCreated = sp.created === "1";

  const categories: PlaceFormCategory[] = getCategories({ activeOnly: true }).map((category) => ({
    id: category.id,
    name: category.name_ar,
    emoji: category.emoji,
    kind: category.kind,
  }));
  const states: PlaceFormState[] = getStatesWithLocalities().map((state) => ({
    id: state.id,
    name: state.name_ar,
    localities: state.localities.map((locality) => ({ id: locality.id, name: locality.name_ar })),
  }));

  const needsMenu = tab === "menu";
  const needsOffers = tab === "offers";
  const menu = needsMenu ? getMenu(place.id) : [];
  const offers = needsOffers ? getOffers(place.id, false) : [];

  return (
    <div className="space-y-5">
      <div>
        <Link href="/owner/places" className="link-brand inline-flex items-center gap-1 text-xs">
          <ArrowRight className="h-3.5 w-3.5" /> رجوع لأماكني
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">{place.name}</h1>
              <span className={`badge border ${STATUS_STYLES[place.status]}`}>{PLACE_STATUS_LABELS[place.status]}</span>
              {place.is_temporarily_closed ? (
                <span className="badge bg-rose-50 text-rose-700">مغلق مؤقتًا</span>
              ) : null}
            </div>
            <p className="mt-1 text-xs font-bold text-muted">
              {PLACE_KIND_LABELS[place.kind]} · {place.category_emoji} {place.category_name} ·{" "}
              {place.locality_name ? `${place.locality_name}، ` : ""}
              {place.state_name}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/places/${place.slug}`} className="btn btn-outline btn-sm">
              <ExternalLink className="h-3.5 w-3.5" /> معاينة الصفحة
            </Link>
            <ActionButton
              action={setTemporaryClosedAction.bind(null, place.id, !place.is_temporarily_closed)}
              label={place.is_temporarily_closed ? "إعادة فتح المكان" : "إغلاق المكان مؤقتًا"}
              pendingLabel="جارٍ التحديث..."
              confirm={
                place.is_temporarily_closed
                  ? undefined
                  : "إغلاق المكان مؤقتًا؟ الطلبات الجديدة من الزبائن بتتوقف لحد ما ترجع تفتحه."
              }
              className={place.is_temporarily_closed ? "btn btn-primary btn-sm" : "btn btn-danger btn-sm"}
            />
          </div>
        </div>
      </div>

      {justCreated ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-bold leading-7 text-emerald-800">
          ✓ تم إنشاء المكان بنجاح وهو الآن <b>بانتظار مراجعة الإدارة</b>. كمّل بياناتك من التبويبات تحت: أوقات العمل،
          الأقسام والأصناف بالأسعار، الصور، والعروض — أول ما تعتمد الإدارة المكان يظهر للزوار.
        </div>
      ) : null}

      {place.status === "pending" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            المكان بانتظار موافقة الإدارة. تقدر تكمّل كل شيء الآن (القائمة، الصور، الأوقات) — المراجعة عادة تتم بسرعة.
          </p>
        </div>
      ) : null}

      {place.status === "rejected" || place.status === "suspended" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-6 text-rose-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <b className="block">
              {place.status === "rejected" ? "المكان مرفوض حاليًا" : "المكان موقوف حاليًا"}
            </b>
            <p>
              {place.rejection_reason
                ? `سبب الإدارة: ${place.rejection_reason}`
                : "تواصل مع إدارة لمّة لمعرفة سبب الإيقاف."}{" "}
              {place.status === "rejected"
                ? "عدّل البيانات المطلوبة وتواصل مع الإدارة لإعادة المراجعة."
                : ""}
            </p>
          </div>
        </div>
      ) : null}

      {isAdmin ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-brand/40 bg-brand-soft/60 px-4 py-3 text-xs font-bold text-brand">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> أنت تعدّل المكان بصلاحية المشرف العام (كل صلاحيات المالك متاحة لك).
          </span>
          <Link href="/admin/places" className="btn btn-outline btn-sm">لوحة اعتماد الأماكن</Link>
        </div>
      ) : null}

      {/* Tabs */}
      <nav className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1" aria-label="أقسام إدارة المكان">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <Link
              key={item.key}
              href={`/owner/places/${place.id}?tab=${item.key}`}
              aria-current={active ? "page" : undefined}
              className={`btn shrink-0 ${active ? "btn-primary" : "btn-outline"}`}
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </Link>
          );
        })}
      </nav>

      {tab === "info" ? <PlaceForm mode="edit" place={place} categories={categories} states={states} /> : null}
      {tab === "hours" ? <HoursForm placeId={place.id} hours={place.hours} /> : null}
      {tab === "menu" ? <MenuManager placeId={place.id} sections={menu} /> : null}
      {tab === "offers" ? <OffersManager placeId={place.id} offers={offers} /> : null}
      {tab === "photos" ? (
        <PhotosManager
          placeId={place.id}
          media={place.media.map((item) => ({ id: item.id, url: item.url, caption: item.caption ?? null }))}
        />
      ) : null}

      {tab === "hours" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-line bg-paper px-4 py-3 text-xs leading-6 text-muted">
          <Power className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <p>
            <b className="text-ink">الإغلاق المؤقت:</b> استخدم زر «إغلاق المكان مؤقتًا» أعلى الصفحة لما تكون مشغول أو
            المكونات خلصت. الزبائن يظلوا يشوفوا القائمة لكن الطلبات الجديدة تتوقف.
          </p>
        </div>
      ) : null}
    </div>
  );
}
