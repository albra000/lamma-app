import Link from "next/link";
import type { Metadata } from "next";
import {
  AlertTriangle,
  ClipboardList,
  Eye,
  MessageSquareText,
  Plus,
  Star,
  Store,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { OrderStatusControls } from "@/components/order-status-controls";
import { ReplyForm } from "@/components/reply-form";
import { StarRating } from "@/components/star-rating";
import { getCurrentUser } from "@/lib/auth";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  formatDateTime,
  formatNumber,
  formatSDG,
} from "@/lib/format";
import { ALLOWED_TRANSITIONS } from "@/lib/orders";
import { getOwnedPlaces } from "@/lib/places";
import { getOwnerStats } from "@/lib/stats";

export const metadata: Metadata = { title: "نظرة عامة" };

export default async function OwnerHomePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const isAdmin = user.role === "admin";
  const stats = getOwnerStats(isAdmin ? null : user.id);
  const places = isAdmin ? [] : getOwnedPlaces(user.id);

  const cards = [
    {
      label: isAdmin ? "كل الأماكن" : "أماكني",
      value: formatNumber(stats.places),
      hint: `${formatNumber(stats.approvedPlaces)} منشور · ${formatNumber(stats.pendingPlaces)} بانتظار المراجعة`,
      icon: Store,
      href: isAdmin ? "/admin/places" : "/owner/places",
    },
    {
      label: "الطلبات",
      value: formatNumber(stats.totalOrders),
      hint: `${formatNumber(stats.newOrders)} طلب جديد يحتاج تأكيد`,
      icon: ClipboardList,
      href: "/owner/orders",
    },
    {
      label: "الإيرادات المكتملة",
      value: formatSDG(stats.revenue),
      hint: "مجموع الطلبات المكتملة",
      icon: Wallet,
      href: "/owner/orders?status=completed",
    },
    {
      label: "متوسط التقييم",
      value: stats.reviewsCount > 0 ? stats.avgRating.toFixed(1) : "—",
      hint: `${formatNumber(stats.reviewsCount)} تقييم · ${formatNumber(stats.views)} مشاهدة`,
      icon: Star,
      href: "/owner/reviews",
    },
  ];

  const alertPlaces = places.filter((p) => p.status !== "approved");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="kicker mb-1.5">لوحة المطعم</span>
          <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">أهلًا {user.name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-muted">
            {isAdmin
              ? "أنت تشاهد لوحة المطعم بصلاحية المشرف العام — تعرض كل الأماكن والطلبات."
              : "تابع طلباتك، حدّث قائمتك، ورد على تقييمات زبائنك من مكان واحد."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/owner/places/new" className="btn btn-primary">
            <Plus className="h-4 w-4" /> أضف مكانًا
          </Link>
          <Link href="/owner/orders" className="btn btn-outline">
            الطلبات الجديدة ({stats.newOrders})
          </Link>
        </div>
      </div>

      {alertPlaces.length > 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
            <AlertTriangle className="h-4 w-4" /> أماكن تحتاج انتباهك
          </p>
          <ul className="mt-2 space-y-1.5">
            {alertPlaces.map((place) => (
              <li key={place.id} className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
                <span>
                  {place.name} —{" "}
                  {place.status === "pending"
                    ? "بانتظار موافقة الإدارة (تقدر تكمّل القائمة والصور الآن)"
                    : place.status === "rejected"
                      ? "مرفوض — راجع ملاحظات الإدارة وعدّل البيانات"
                      : "موقوف — تواصل مع الإدارة"}
                </span>
                <Link href={`/owner/places/${place.id}`} className="link-brand">
                  إدارة المكان ←
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="card p-4 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <card.icon className="h-5 w-5" />
              </span>
              <TrendingUp className="h-4 w-4 text-muted/50" />
            </div>
            <p className="mt-3 text-xs font-bold text-muted">{card.label}</p>
            <b className="mt-0.5 block font-heading text-xl font-extrabold text-ink">{card.value}</b>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">{card.hint}</p>
          </Link>
        ))}
      </div>

      {!isAdmin && places.length === 0 ? (
        <div className="empty-box">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Store className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">ما أضفت مكانك بعد</h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            أضف بيانات مطعمك أو الكافيه، وبعد اعتماد الإدارة تظهر صفحتك للزوار مع قائمتك وأسعارك.
          </p>
          <Link href="/owner/places/new" className="btn btn-primary">
            <Plus className="h-4 w-4" /> أضف مكانك الأول
          </Link>
        </div>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <section className="card p-5 xl:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
              <ClipboardList className="h-5 w-5 text-brand" /> أحدث الطلبات
            </h2>
            <Link href="/owner/orders" className="link-brand text-xs">كل الطلبات ←</Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="rounded-xl bg-cream/70 px-4 py-6 text-center text-sm text-muted">ما في طلبات بعد.</p>
          ) : (
            <ul className="divide-y divide-line">
              {stats.recentOrders.map((order) => {
                const next = ALLOWED_TRANSITIONS[order.status] ?? [];
                return (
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
                      <OrderStatusControls orderId={order.id} nextStatuses={next} compact />
                      <Link href={`/orders/${order.order_number}`} className="link-brand text-xs">التفاصيل ←</Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
              <MessageSquareText className="h-5 w-5 text-brand" /> أحدث التقييمات
            </h2>
            <Link href="/owner/reviews" className="link-brand text-xs">كل التقييمات ←</Link>
          </div>
          {stats.recentReviews.length === 0 ? (
            <p className="rounded-xl bg-cream/70 px-4 py-6 text-center text-sm text-muted">ما في تقييمات بعد.</p>
          ) : (
            <ul className="space-y-4">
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
                  <ReplyForm reviewId={review.id} existingReply={review.owner_reply} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {!isAdmin && places.length > 0 ? (
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
              <Eye className="h-5 w-5 text-brand" /> أماكني
            </h2>
            <Link href="/owner/places" className="link-brand text-xs">إدارة الأماكن ←</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {places.slice(0, 4).map((place) => (
              <Link
                key={place.id}
                href={`/owner/places/${place.id}`}
                className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition hover:border-brand/40"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={place.cover_url || "/images/restaurant-01.jpg"}
                  alt={place.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <b className="block truncate text-sm font-extrabold text-ink">{place.name}</b>
                  <small className="block truncate text-[11px] text-muted">
                    {place.state_name} · {place.category_name}
                  </small>
                  <span className="mt-0.5 inline-block text-[11px] font-bold text-brand">
                    ⭐ {place.reviews_count > 0 ? place.avg_rating.toFixed(1) : "جديد"} · {place.views_count} مشاهدة
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
