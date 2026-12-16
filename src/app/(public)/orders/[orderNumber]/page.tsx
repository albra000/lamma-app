import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Clock, MapPin, Phone, XCircle } from "lucide-react";
import { CancelOrderButton } from "@/components/cancel-order-button";
import { OrderStatusControls } from "@/components/order-status-controls";
import { getCurrentUser } from "@/lib/auth";
import {
  FULFILLMENT_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_LABELS,
  formatDateTime,
  formatSDG,
  phonesMatch,
} from "@/lib/format";
import { ALLOWED_TRANSITIONS, getOrderDetails } from "@/lib/orders";

export const metadata: Metadata = {
  title: "تفاصيل الطلب",
  robots: { index: false, follow: false },
};

function parseOptions(json: string): { name: string; price_delta?: number }[] {
  try {
    const parsed = JSON.parse(json || "[]");
    return Array.isArray(parsed) ? (parsed as { name: string; price_delta?: number }[]) : [];
  } catch {
    return [];
  }
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ phone?: string; new?: string }>;
}) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const order = getOrderDetails(decodeURIComponent(orderNumber));
  if (!order) notFound();

  const user = await getCurrentUser();
  const isOrderOwner = Boolean(user && order.user_id === user.id);
  const isPlaceOwner = Boolean(user && user.role === "owner" && order.place_owner_id === user.id);
  const isAdmin = user?.role === "admin";
  const isManager = isPlaceOwner || isAdmin;
  const phoneParam = typeof sp.phone === "string" ? sp.phone : "";
  const canView = isOrderOwner || isManager || (phoneParam !== "" && phonesMatch(phoneParam, order.customer_phone));
  const justPlaced = sp.new === "1";

  if (!canView) {
    return (
      <section className="wrap py-16">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-2xl">🔒</span>
          <h1 className="font-heading text-2xl font-extrabold text-ink">هذا الطلب محمي</h1>
          <p className="mt-2 text-sm leading-7 text-muted">
            لتتبع الطلب أدخل رقم الهاتف المستخدم عند الطلب، أو سجّل الدخول بحسابك إذا كنت صاحب الطلب.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/track" className="btn btn-primary">تتبع طلبك</Link>
            <Link href={`/login?next=${encodeURIComponent(`/orders/${order.order_number}`)}`} className="btn btn-outline">
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const nextStatuses = isManager ? (ALLOWED_TRANSITIONS[order.status] ?? []) : [];
  const steps: { status: (typeof order.history)[number]["status"]; label: string }[] =
    order.fulfillment === "pickup"
      ? [
          { status: "new", label: "تم استلام الطلب" },
          { status: "accepted", label: "قبول المكان للطلب" },
          { status: "preparing", label: "قيد التحضير" },
          { status: "completed", label: "جاهز / تم الاستلام" },
        ]
      : [
          { status: "new", label: "تم استلام الطلب" },
          { status: "accepted", label: "قبول المكان للطلب" },
          { status: "preparing", label: "قيد التحضير" },
          { status: "on_the_way", label: "في الطريق إليك" },
          { status: "completed", label: "تم التوصيل" },
        ];
  const reached = new Set(order.history.map((h) => h.status));
  reached.add(order.status);

  return (
    <>
      {justPlaced ? (
        <div className="border-b border-emerald-200 bg-emerald-50">
          <div className="wrap flex items-center gap-2.5 py-4 text-sm font-extrabold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" /> تم استلام طلبك بنجاح! احفظ رقم الطلب لمتابعته في أي وقت:{" "}
            <span dir="ltr" className="rounded-lg bg-white px-2 py-0.5 text-ink">{order.order_number}</span>
          </div>
        </div>
      ) : null}

      <section className="border-b border-line bg-paper">
        <div className="wrap py-8">
          <nav aria-label="مسار التنقل" className="mb-2 text-xs font-bold text-muted">
            <Link href="/" className="hover:text-brand">الرئيسية</Link>
            <span className="mx-1.5">/</span>
            {isOrderOwner ? (
              <>
                <Link href="/account/orders" className="hover:text-brand">طلباتي</Link>
                <span className="mx-1.5">/</span>
              </>
            ) : null}
            <span className="text-brand">الطلب {order.order_number}</span>
          </nav>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">
                الطلب <span dir="ltr">{order.order_number}</span>
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> {formatDateTime(order.created_at)}
                </span>
                <span>·</span>
                <Link href={`/places/${order.place_slug}`} className="link-brand">{order.place_name}</Link>
              </p>
            </div>
            <span className={`badge border px-3 py-1.5 text-xs ${ORDER_STATUS_STYLES[order.status]}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>
        </div>
      </section>

      <section className="wrap grid items-start gap-6 py-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Tracker */}
          <div className="card p-5 md:p-6">
            <h2 className="font-heading text-lg font-extrabold text-ink">حالة الطلب</h2>
            {order.status === "cancelled" ? (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <b className="block font-extrabold">تم إلغاء هذا الطلب</b>
                  <p className="mt-1 text-xs leading-6">
                    {order.history.find((h) => h.status === "cancelled")?.note || "لا يمكن متابعة الطلب بعد الإلغاء."}
                  </p>
                </div>
              </div>
            ) : (
              <ol className="mt-5 grid gap-3 sm:grid-cols-5">
                {steps.map((step, index) => {
                  const done = reached.has(step.status);
                  const current = order.status === step.status;
                  return (
                    <li
                      key={step.status}
                      className={`relative rounded-2xl border p-3.5 text-center ${
                        current
                          ? "border-brand bg-brand-soft text-brand"
                          : done
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-line bg-white text-muted"
                      }`}
                    >
                      <span
                        className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${
                          current ? "bg-brand text-white" : done ? "bg-emerald-600 text-white" : "bg-cream text-muted"
                        }`}
                      >
                        {done && !current ? "✓" : index + 1}
                      </span>
                      <b className="block text-[12px] font-extrabold leading-5">{step.label}</b>
                      {current ? <small className="mt-0.5 block text-[10px] font-bold">الحالة الحالية</small> : null}
                    </li>
                  );
                })}
              </ol>
            )}

            {order.status === "new" && isOrderOwner ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream/70 px-4 py-3">
                <p className="text-xs leading-6 text-muted">لم يقبل المكان الطلب بعد — تقدر تلغيه الآن إذا غيّرت رأيك.</p>
                <CancelOrderButton orderNumber={order.order_number} />
              </div>
            ) : null}

            {isManager ? (
              <div className="mt-5 border-t border-line pt-4">
                <p className="mb-2 text-xs font-extrabold text-ink">إدارة حالة الطلب (للمكان / الإدارة)</p>
                <OrderStatusControls orderId={order.id} nextStatuses={nextStatuses} compact />
                {nextStatuses.length === 0 ? (
                  <p className="text-[11px] text-muted">هذا الطلب في حالة نهائية ولا يمكن تغييرها.</p>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Items */}
          <div className="card p-5 md:p-6">
            <h2 className="mb-4 font-heading text-lg font-extrabold text-ink">أصناف الطلب</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-line text-start text-[11px] font-extrabold text-muted">
                    <th className="pb-2.5 text-start">الصنف</th>
                    <th className="pb-2.5 text-center">الكمية</th>
                    <th className="pb-2.5 text-center">سعر الوحدة</th>
                    <th className="pb-2.5 text-end">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {order.items.map((item) => {
                    const options = parseOptions(item.options_json);
                    return (
                      <tr key={item.id}>
                        <td className="py-3 pe-3">
                          <b className="block font-extrabold text-ink">{item.name}</b>
                          {options.length > 0 ? (
                            <span className="mt-1 flex flex-wrap gap-1.5">
                              {options.map((option, index) => (
                                <span key={`${option.name}-${index}`} className="chip">
                                  + {option.name}
                                </span>
                              ))}
                            </span>
                          ) : null}
                          {item.notes ? <small className="mt-1 block text-[11px] text-muted">📝 {item.notes}</small> : null}
                        </td>
                        <td className="py-3 text-center font-bold">{item.qty}</td>
                        <td className="py-3 text-center text-xs font-bold text-muted">{formatSDG(item.unit_price)}</td>
                        <td className="py-3 text-end font-extrabold text-ink">{formatSDG(item.line_total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <dl className="ms-auto mt-4 max-w-xs space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <dt>المجموع الفرعي</dt>
                <dd className="font-bold text-ink">{formatSDG(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>رسوم التوصيل</dt>
                <dd className="font-bold text-ink">{order.delivery_fee > 0 ? formatSDG(order.delivery_fee) : "بدون"}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base">
                <dt className="font-extrabold text-ink">الإجمالي</dt>
                <dd className="font-heading font-extrabold text-brand">{formatSDG(order.total)}</dd>
              </div>
            </dl>
          </div>

          {/* History */}
          <div className="card p-5 md:p-6">
            <h2 className="mb-4 font-heading text-lg font-extrabold text-ink">سجل الطلب</h2>
            <ol className="relative space-y-4 border-s-2 border-line ps-5">
              {order.history.map((entry) => (
                <li key={entry.id} className="relative">
                  <span className="absolute -start-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-paper bg-brand" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <b className={`text-sm font-extrabold ${entry.status === "cancelled" ? "text-rose-700" : "text-ink"}`}>
                      {ORDER_STATUS_LABELS[entry.status]}
                    </b>
                    <small className="text-[11px] text-muted">{formatDateTime(entry.created_at)}</small>
                  </div>
                  {entry.note ? <p className="mt-0.5 text-xs leading-6 text-muted">{entry.note}</p> : null}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="card p-5">
            <h2 className="font-heading text-lg font-extrabold text-ink">تفاصيل التسليم</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-[11px] font-bold text-muted">طريقة الاستلام</dt>
                <dd className="font-extrabold text-ink">{FULFILLMENT_LABELS[order.fulfillment]}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-muted">الدفع</dt>
                <dd className="font-extrabold text-ink">{PAYMENT_LABELS[order.payment_method]}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-muted">المستلم</dt>
                <dd className="font-extrabold text-ink">{order.customer_name}</dd>
                <dd className="mt-0.5 flex items-center gap-1.5 text-xs text-muted" dir="ltr">
                  <Phone className="h-3.5 w-3.5" /> {order.customer_phone}
                </dd>
              </div>
              {order.fulfillment === "delivery" ? (
                <div>
                  <dt className="text-[11px] font-bold text-muted">عنوان التوصيل</dt>
                  <dd className="flex items-start gap-1.5 text-xs leading-6 text-ink">
                    <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-brand" />
                    <span>
                      {order.address}
                      {(order.locality_name || order.state_name) ? (
                        <span className="block text-muted">
                          {[order.locality_name, order.state_name].filter(Boolean).join("، ")}
                        </span>
                      ) : null}
                    </span>
                  </dd>
                </div>
              ) : null}
              {order.notes ? (
                <div>
                  <dt className="text-[11px] font-bold text-muted">ملاحظات</dt>
                  <dd className="text-xs leading-6 text-ink">{order.notes}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="card p-5">
            <h2 className="font-heading text-lg font-extrabold text-ink">المكان</h2>
            <Link href={`/places/${order.place_slug}`} className="mt-2 block font-heading text-lg font-extrabold text-brand hover:underline">
              {order.place_name} ←
            </Link>
            <p className="mt-1 text-xs text-muted">تصفّح القائمة أو اطلب مرة أخرى من صفحة المكان.</p>
            <div className="mt-4 flex flex-col gap-2">
              <Link href={`/places/${order.place_slug}`} className="btn btn-outline w-full">صفحة المكان</Link>
              <Link href="/track" className="btn btn-ghost w-full">تتبع طلب آخر</Link>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
