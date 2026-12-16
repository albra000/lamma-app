import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, formatDateTime, formatSDG } from "@/lib/format";
import { listOrdersForUser } from "@/lib/orders";

export const metadata: Metadata = {
  title: "طلباتي",
  robots: { index: false, follow: false },
};

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount%2Forders");
  const orders = listOrdersForUser(user.id);

  return (
    <div className="card p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-ink">طلباتي ({orders.length})</h2>
          <p className="mt-1 text-xs text-muted">اضغط على أي طلب لعرض تفاصيله الكاملة وحالته الحالية.</p>
        </div>
        <Link href="/places" className="btn btn-outline btn-sm">اطلب من جديد</Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-box">
          <span className="text-3xl">🧾</span>
          <p className="text-sm font-bold text-muted">ما عندك طلبات بعد. ابدأ بتصفح الأماكن واطلب وجبتك المفضلة.</p>
          <Link href="/places" className="btn btn-primary">تصفح الأماكن</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.order_number}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-brand/40 hover:shadow-soft"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="font-heading text-base font-extrabold text-ink" dir="ltr">{order.order_number}</b>
                  <span className={`badge border ${ORDER_STATUS_STYLES[order.status]}`}>{ORDER_STATUS_LABELS[order.status]}</span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-ink/85">{order.place_name}</p>
                <p className="mt-0.5 text-[11px] text-muted">{formatDateTime(order.created_at)}</p>
              </div>
              <div className="text-end">
                <b className="block font-heading text-lg font-extrabold text-brand">{formatSDG(order.total)}</b>
                <span className="text-[11px] font-bold text-muted">عرض التفاصيل ←</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
