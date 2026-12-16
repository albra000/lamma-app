import Link from "next/link";
import type { Metadata } from "next";
import {
  ClipboardList,
  Mail,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Star,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { AdminPlaceActions } from "@/components/admin/place-actions";
import { OrderStatusControls } from "@/components/order-status-controls";
import { StarRating } from "@/components/star-rating";
import { getCurrentUser } from "@/lib/auth";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PLACE_STATUS_LABELS,
  formatDateTime,
  formatNumber,
  formatSDG,
} from "@/lib/format";
import { ALLOWED_TRANSITIONS } from "@/lib/orders";
import { getAllPlacesAdmin } from "@/lib/places";
import { getAdminStats } from "@/lib/stats";

export const metadata: Metadata = { title: "نظرة عامة" };

export default async function AdminHomePage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;

  const stats = getAdminStats();
  const pendingPlaces = getAllPlacesAdmin({ status: "pending" });
  const maxStateOrders = Math.max(1, ...stats.topStates.map((s) => s.orders));

  const cards = [
    {
      label: "بانتظار المراجعة",
      value: formatNumber(stats.pendingPlaces),
      hint: "أماكن جديدة تحتاج اعتماد أو رفض",
      icon: ShieldCheck,
      href: "/admin/places?status=pending",
      highlight: stats.pendingPlaces > 0,
    },
    {
      label: "أماكن منشورة",
      value: formatNumber(stats.platform.places),
      hint: `${stats.platform.restaurants} مطعم · ${stats.platform.cafes} كافيه`,
      icon: Store,
      href: "/admin/places?status=approved",
    },
    {
      label: "المستخدمون",
      value: formatNumber(stats.platform.users),
      hint: "زبائن، أصحاب مطاعم، ومشرفون",
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "الطلبات",
      value: formatNumber(stats.totalOrders),
      hint: `${stats.newOrders} طلب جديد بانتظار التأكيد`,
      icon: ClipboardList,
      href: "/admin/orders",
    },
    {
      label: "الإيرادات المكتملة",
      value: formatSDG(stats.revenue),
      hint: "مجموع الطلبات المكتملة على المنصة",
      icon: Wallet,
      href: "/admin/orders?status=completed",
    },
    {
      label: "التقييمات",
      value: formatNumber(stats.platform.reviews),
      hint: `متوسط عام على ${stats.platform.places} مكان`,
      icon: Star,
      href: "/admin/reviews",
    },
    {
      label: "الرسائل",
      value: formatNumber(stats.unreadMessages),
      hint: "رسالة تواصل غير مقروءة",
      icon: Mail,
      href: "/admin/messages",
      highlight: stats.unreadMessages > 0,
    },
    {
      label: "أصناف القوائم",
      value: formatNumber(stats.platform.menuItems),
      hint: `موزعة على ${stats.platform.states} ولاية`,
      icon: MapPin,
      href: "/admin/places",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="kicker mb-1.5">لوحة الإدارة</span>
          <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">نظرة عامة على المنصة</h1>
          <p className="mt-1 text-sm text-muted">
            أهلاً {user.name.split(" ")[0]} — تحكّم كامل في الأماكن، المستخدمين، التصنيفات، الطلبات، التقييمات والرسائل.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/places?status=pending" className="btn btn-primary">
            مراجعة الأماكن ({stats.pendingPlaces})
          </Link>
          <Link href="/admin/users" className="btn btn-outline">
            إنشاء حساب صاحب مطعم
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`card p-4 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift ${
              card.highlight ? "border-brand/40 bg-brand-soft/50" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.highlight ? "bg-brand text-white" : "bg-brand-soft text-brand"}`}>
                <card.icon className="h-5 w-5" />
              </span>
              <span className="text-[10px] font-bold text-muted">عرض ←</span>
            </div>
            <p className="mt-3 text-xs font-bold text-muted">{card.label}</p>
            <b className="mt-0.5 block font-heading text-xl font-extrabold text-ink">{card.value}</b>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">{card.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* Pending places */}
        <section className="card p-5 xl:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
              <ShieldCheck className="h-5 w-5 text-brand" /> أماكن بانتظار المراجعة ({pendingPlaces.length})
            </h2>
            <Link href="/admin/places" className="link-brand text-xs">كل الأماكن ←</Link>
          </div>
          {pendingPlaces.length === 0 ? (
            <p className="rounded-xl bg-emerald-50 px-4 py-5 text-center text-sm font-bold text-emerald-800">
              ✓ ما في أماكن بانتظار المراجعة حاليًا — كل الإضافات الجديدة تمت مراجعتها.
            </p>
          ) : (
            <ul className="space-y-3">
              {pendingPlaces.slice(0, 5).map((place) => (
                <li key={place.id} className="rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex flex-wrap items-start gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={place.cover_url || "/images/restaurant-01.jpg"}
                      alt={place.name}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <b className="text-sm font-extrabold text-ink">{place.name}</b>
                        <span className="badge bg-amber-50 text-amber-800">{PLACE_STATUS_LABELS[place.status]}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-bold text-muted">
                        {place.category_emoji} {place.category_name} · {place.locality_name ? `${place.locality_name}، ` : ""}
                        {place.state_name}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{place.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <Link href={`/places/${place.slug}`} className="link-brand">معاينة الصفحة ←</Link>
                        <Link href={`/owner/places/${place.id}`} className="link-brand">تعديل البيانات ←</Link>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 border-t border-line pt-2.5">
                    <AdminPlaceActions place={place} compact />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Top states */}
        <section className="card p-5 xl:col-span-5">
          <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
            <MapPin className="h-5 w-5 text-brand" /> أكثر الولايات نشاطًا
          </h2>
          <p className="mt-1 text-xs text-muted">حسب عدد الطلبات ثم عدد الأماكن المنشورة.</p>
          <ul className="mt-4 space-y-3.5">
            {stats.topStates.map((state) => (
              <li key={state.name}>
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-ink">{state.name}</span>
                  <span className="text-muted">
                    {state.orders} طلب · {state.places} مكان
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${Math.max(4, Math.round((state.orders / maxStateOrders) * 100))}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* Recent orders */}
        <section className="card p-5 xl:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
              <ClipboardList className="h-5 w-5 text-brand" /> أحدث الطلبات
            </h2>
            <Link href="/admin/orders" className="link-brand text-xs">كل الطلبات ←</Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="rounded-xl bg-cream/70 px-4 py-6 text-center text-sm text-muted">ما في طلبات بعد.</p>
          ) : (
            <ul className="divide-y divide-line">
              {stats.recentOrders.map((order) => (
                <li key={order.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={`/orders/${order.order_number}`} className="font-heading text-sm font-extrabold text-ink hover:text-brand" dir="ltr">
                        {order.order_number}
                      </Link>
                      <span className={`badge ms-2 border ${ORDER_STATUS_STYLES[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <p className="mt-1 truncate text-xs text-muted">
                        {order.customer_name} · {order.place_name} · {formatDateTime(order.created_at)}
                      </p>
                    </div>
                    <b className="shrink-0 text-sm font-extrabold text-brand">{formatSDG(order.total)}</b>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <OrderStatusControls orderId={order.id} nextStatuses={ALLOWED_TRANSITIONS[order.status] ?? []} compact />
                    <Link href={`/orders/${order.order_number}`} className="link-brand text-xs">التفاصيل ←</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent reviews */}
        <section className="card p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
              <MessageSquareText className="h-5 w-5 text-brand" /> أحدث التقييمات
            </h2>
            <Link href="/admin/reviews" className="link-brand text-xs">إدارة التقييمات ←</Link>
          </div>
          {stats.recentReviews.length === 0 ? (
            <p className="rounded-xl bg-cream/70 px-4 py-6 text-center text-sm text-muted">ما في تقييمات بعد.</p>
          ) : (
            <ul className="space-y-3">
              {stats.recentReviews.map((review) => (
                <li key={review.id} className="rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <b className="text-xs font-extrabold text-ink">{review.author_name}</b>
                    <StarRating rating={review.rating} showValue={false} />
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-muted">
                    {review.place_name} · {formatDateTime(review.created_at)}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-ink/80">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
