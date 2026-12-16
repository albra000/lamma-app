import Link from "next/link";
import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { OrderStatusControls } from "@/components/order-status-controls";
import { getCurrentUser } from "@/lib/auth";
import {
  FULFILLMENT_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  formatDateTime,
  formatSDG,
} from "@/lib/format";
import { ALLOWED_TRANSITIONS, listOrdersForOwner } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "الطلبات" };

const STATUSES: OrderStatus[] = ["new", "accepted", "preparing", "on_the_way", "completed", "cancelled"];

export default async function OwnerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) return null;
  const isAdmin = user.role === "admin";
  const statusFilter = STATUSES.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const orders = listOrdersForOwner(isAdmin ? null : user.id, { status: statusFilter });
  const counts = listOrdersForOwner(isAdmin ? null : user.id);

  const countFor = (status?: OrderStatus) =>
    status ? counts.filter((order) => order.status === status).length : counts.length;

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">إدارة الطلبات</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">الطلبات</h1>
        <p className="mt-1 text-sm text-muted">
          {isAdmin
            ? "كل طلبات المنصة بصلاحية المشرف العام — حدّث حالة أي طلب."
            : "تابع طلبات مطعمك وحدّث حالتها أول بأول: قبول ← تحضير ← في الطريق ← مكتمل."}
        </p>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <Link
          href="/owner/orders"
          className={`chip shrink-0 ${!statusFilter ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          الكل ({countFor()})
        </Link>
        {STATUSES.map((status) => (
          <Link
            key={status}
            href={`/owner/orders?status=${status}`}
            className={`chip shrink-0 ${statusFilter === status ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
          >
            {ORDER_STATUS_LABELS[status]} ({countFor(status)})
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="empty-box">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <ClipboardList className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">
            {statusFilter ? `ما في طلبات بحالة «${ORDER_STATUS_LABELS[statusFilter]}»` : "ما في طلبات بعد"}
          </h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            لما زبون يطلب من صفحة مكانك، الطلب بيظهر هنا فورًا مع بيانات التواصل والأصناف.
          </p>
          {statusFilter ? (
            <Link href="/owner/orders" className="btn btn-outline">عرض كل الطلبات</Link>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3.5">
          {orders.map((order) => {
            const next = ALLOWED_TRANSITIONS[order.status] ?? [];
            return (
              <article key={order.id} className="card p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/orders/${order.order_number}`}
                        className="font-heading text-base font-extrabold text-ink hover:text-brand"
                        dir="ltr"
                      >
                        {order.order_number}
                      </Link>
                      <span className={`badge border ${ORDER_STATUS_STYLES[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span className="badge bg-cream text-muted">{FULFILLMENT_LABELS[order.fulfillment]}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-muted">
                      {formatDateTime(order.created_at)}
                      {isAdmin ? ` · ${order.place_name}` : ""}
                    </p>
                    <dl className="mt-2.5 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
                      <div className="flex gap-1.5">
                        <dt className="text-muted">الزبون:</dt>
                        <dd className="font-bold text-ink">{order.customer_name}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt className="text-muted">الهاتف:</dt>
                        <dd className="font-bold text-ink" dir="ltr">
                          <a href={`tel:${order.customer_phone}`} className="hover:text-brand">{order.customer_phone}</a>
                        </dd>
                      </div>
                      {order.fulfillment === "delivery" && order.address ? (
                        <div className="flex gap-1.5 sm:col-span-2">
                          <dt className="shrink-0 text-muted">العنوان:</dt>
                          <dd className="font-bold leading-6 text-ink">
                            {order.address}
                            {order.locality_name || order.state_name
                              ? ` — ${[order.locality_name, order.state_name].filter(Boolean).join("، ")}`
                              : ""}
                          </dd>
                        </div>
                      ) : null}
                      {order.notes ? (
                        <div className="flex gap-1.5 sm:col-span-2">
                          <dt className="shrink-0 text-muted">ملاحظات:</dt>
                          <dd className="leading-6 text-ink/80">{order.notes}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                  <div className="text-end">
                    <b className="block font-heading text-lg font-extrabold text-brand">{formatSDG(order.total)}</b>
                    <small className="text-[11px] text-muted">
                      {order.subtotal > 0 ? `منها توصيل ${formatSDG(order.delivery_fee)}` : ""}
                    </small>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="me-1 text-[11px] font-bold text-muted">تحديث الحالة:</span>
                    <OrderStatusControls orderId={order.id} nextStatuses={next} compact />
                  </div>
                  <Link href={`/orders/${order.order_number}`} className="link-brand text-xs">
                    الأصناف والتفاصيل ←
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
