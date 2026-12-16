"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CheckCircle2, CreditCard, MapPin, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { createOrderAction } from "@/lib/actions/orders";
import { formatSDG, normalizePhone } from "@/lib/format";

export interface CheckoutStateOption {
  id: number;
  name: string;
  localities: { id: number; name: string }[];
}

export function CheckoutForm({
  user,
  states,
}: {
  user: { name: string; phone: string | null } | null;
  states: CheckoutStateOption[];
}) {
  const router = useRouter();
  const { cart, ready, subtotal, clear } = useCart();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [stateId, setStateId] = useState("");
  const [localityId, setLocalityId] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<"cash" | "transfer">("cash");

  const localities = useMemo(() => {
    const found = states.find((s) => String(s.id) === stateId);
    return found?.localities ?? [];
  }, [states, stateId]);

  if (!ready) {
    return <div className="card animate-pulse p-8 text-center text-sm text-muted">جارٍ تحميل بيانات الطلب...</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-box">
        <span className="text-4xl">🛍️</span>
        <h2 className="text-lg font-extrabold text-ink">ما في طلب لإكماله</h2>
        <p className="max-w-md text-sm leading-7 text-muted">سلّتك فارغة — اختر مكانًا وأضف أصنافك المفضلة أولًا.</p>
        <Link href="/places" className="btn btn-primary">تصفح الأماكن</Link>
      </div>
    );
  }

  const deliveryAvailable = cart.deliveryAvailable;
  const effectiveFulfillment = deliveryAvailable ? fulfillment : "pickup";
  const fee = effectiveFulfillment === "delivery" ? cart.deliveryFee : 0;
  const total = subtotal + fee;
  const itemsCount = cart.items.reduce((sum, item) => sum + item.qty, 0);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart) return;
    setError(null);

    if (name.trim().length < 2) {
      setError("اكتب اسمك الكامل (حرفين على الأقل)");
      return;
    }
    const digits = normalizePhone(phone);
    if (digits.length < 9) {
      setError("اكتب رقم هاتف سوداني صحيح، مثال: 0912345678");
      return;
    }
    if (effectiveFulfillment === "delivery") {
      if (!stateId) {
        setError("اختر الولاية للتوصيل");
        return;
      }
      if (address.trim().length < 5) {
        setError("اكتب العنوان بالتفصيل: الحي، المربع، وأقرب علامة مميزة");
        return;
      }
    }

    const payload = {
      placeId: cart.placeId,
      items: cart.items.map((item) => ({
        itemId: item.itemId,
        qty: item.qty,
        optionIds: item.options.map((o) => o.id),
        notes: item.notes || undefined,
      })),
      customerName: name.trim(),
      customerPhone: phone.trim(),
      fulfillment: effectiveFulfillment,
      stateId: effectiveFulfillment === "delivery" ? Number(stateId) : null,
      localityId: effectiveFulfillment === "delivery" && localityId ? Number(localityId) : null,
      address: effectiveFulfillment === "delivery" ? address.trim() : undefined,
      notes: notes.trim() || undefined,
      paymentMethod: payment,
    };

    startTransition(async () => {
      try {
        const result = await createOrderAction(payload);
        if (!result.ok || !result.orderNumber) {
          setError(result.error ?? "تعذر إنشاء الطلب، حاول مرة أخرى");
          return;
        }
        const orderNumber = result.orderNumber;
        clear();
        router.push(`/orders/${orderNumber}?phone=${encodeURIComponent(digits)}&new=1`);
      } catch {
        setError("حدث خطأ أثناء إرسال الطلب، تأكد من اتصالك وحاول مرة أخرى");
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-12" noValidate>
      <div className="space-y-5 lg:col-span-7">
        {!user ? (
          <div className="rounded-2xl border border-dashed border-brand/40 bg-brand-soft/60 px-4 py-3.5 text-xs leading-6 text-ink/80">
            <b>تكمل كزائر.</b> تقدر تسجّل دخولك أولًا لمتابعة كل طلباتك من حسابك، أو تكمّل مباشرة —{" "}
            <Link href="/login?next=%2Fcheckout" className="link-brand">تسجيل الدخول</Link>
          </div>
        ) : null}

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-extrabold text-white">1</span>
            بيانات المستلم
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-name" className="label">الاسم الكامل *</label>
              <input
                id="co-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="field"
                autoComplete="name"
                placeholder="مثال: سارة أحمد"
                maxLength={80}
                required
              />
            </div>
            <div>
              <label htmlFor="co-phone" className="label">رقم الهاتف / واتساب *</label>
              <input
                id="co-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="field"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="0912345678"
                maxLength={24}
                required
              />
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-extrabold text-white">2</span>
            طريقة الاستلام
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={!cart.deliveryAvailable}
              onClick={() => setFulfillment("delivery")}
              className={`rounded-2xl border p-4 text-start transition disabled:cursor-not-allowed disabled:opacity-50 ${
                effectiveFulfillment === "delivery" ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand/40"
              }`}
              aria-pressed={effectiveFulfillment === "delivery"}
            >
              <Truck className={`mb-1.5 h-5 w-5 ${effectiveFulfillment === "delivery" ? "text-brand" : "text-muted"}`} />
              <b className="block text-sm font-extrabold text-ink">توصيل للعنوان</b>
              <small className="text-[11px] text-muted">
                {cart.deliveryAvailable ? `رسوم التوصيل ${formatSDG(cart.deliveryFee)}` : "هذا المكان لا يوفر توصيلًا حاليًا"}
              </small>
            </button>
            <button
              type="button"
              onClick={() => setFulfillment("pickup")}
              className={`rounded-2xl border p-4 text-start transition ${
                effectiveFulfillment === "pickup" ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand/40"
              }`}
              aria-pressed={effectiveFulfillment === "pickup"}
            >
              <ShoppingBag className={`mb-1.5 h-5 w-5 ${effectiveFulfillment === "pickup" ? "text-brand" : "text-muted"}`} />
              <b className="block text-sm font-extrabold text-ink">استلام من المكان</b>
              <small className="text-[11px] text-muted">بدون رسوم توصيل — تستلم من {cart.placeName}</small>
            </button>
          </div>

          {effectiveFulfillment === "delivery" ? (
            <div className="mt-5 space-y-4 border-t border-line pt-5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-brand">
                <MapPin className="h-4 w-4" /> عنوان التوصيل
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-state" className="label">الولاية *</label>
                  <select
                    id="co-state"
                    value={stateId}
                    onChange={(event) => {
                      setStateId(event.target.value);
                      setLocalityId("");
                    }}
                    className="field"
                    required
                  >
                    <option value="">اختر الولاية</option>
                    {states.map((state) => (
                      <option key={state.id} value={state.id}>{state.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="co-locality" className="label">المحلية / المدينة</label>
                  <select
                    id="co-locality"
                    value={localityId}
                    onChange={(event) => setLocalityId(event.target.value)}
                    className="field"
                    disabled={!stateId}
                  >
                    <option value="">{stateId ? "اختر المحلية" : "اختر الولاية أولًا"}</option>
                    {localities.map((locality) => (
                      <option key={locality.id} value={locality.id}>{locality.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="co-address" className="label">العنوان بالتفصيل *</label>
                <textarea
                  id="co-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  rows={2}
                  maxLength={300}
                  className="field resize-none"
                  placeholder="الحي، المربع، الشارع، رقم المنزل، وأقرب علامة مميزة"
                  required
                />
              </div>
              <p className="text-[11px] leading-5 text-muted">
                التوصيل متاح داخل نطاق المكان حسب سياسة المطعم. لو العنوان بعيد، المطعم بيتواصل معاك لتأكيد التوصيل.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-cream/70 px-4 py-3 text-xs leading-6 text-muted">
              <b className="text-ink">عنوان الاستلام:</b>{" "}
              <Link href={`/places/${cart.placeSlug}`} className="link-brand">{cart.placeName}</Link> — العنوان الكامل وأوقات العمل موجودة في صفحة المكان.
            </div>
          )}
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-extrabold text-white">3</span>
            طريقة الدفع والملاحظات
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPayment("cash")}
              className={`rounded-2xl border p-4 text-start transition ${
                payment === "cash" ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand/40"
              }`}
              aria-pressed={payment === "cash"}
            >
              <b className="block text-sm font-extrabold text-ink">💵 كاش عند الاستلام</b>
              <small className="text-[11px] text-muted">ادفع نقدًا للمندوب أو عند استلام الطلب من المكان.</small>
            </button>
            <button
              type="button"
              onClick={() => setPayment("transfer")}
              className={`rounded-2xl border p-4 text-start transition ${
                payment === "transfer" ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand/40"
              }`}
              aria-pressed={payment === "transfer"}
            >
              <b className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <CreditCard className="h-4 w-4" /> تحويل بنكي / محفظة
              </b>
              <small className="text-[11px] text-muted">يتواصل معاك المكان لتأكيد بيانات التحويل بعد قبول الطلب.</small>
            </button>
          </div>
          <div className="mt-4">
            <label htmlFor="co-notes" className="label">ملاحظات على الطلب (اختياري)</label>
            <textarea
              id="co-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              maxLength={500}
              className="field resize-none"
              placeholder="أي تعليمات إضافية للمطعم أو للمندوب..."
            />
          </div>
        </section>
      </div>

      <aside className="lg:col-span-5">
        <div className="card p-5 lg:sticky lg:top-24">
          <h2 className="font-heading text-lg font-extrabold text-ink">ملخص الطلب</h2>
          <p className="mt-1 text-xs text-muted">
            من <Link href={`/places/${cart.placeSlug}`} className="link-brand">{cart.placeName}</Link> · {itemsCount} صنف
          </p>

          <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pe-1">
            {cart.items.map((item) => (
              <div key={item.key} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-bold text-ink">
                    {item.name} <span className="text-muted">× {item.qty}</span>
                  </p>
                  {item.options.length > 0 ? (
                    <p className="text-[11px] text-muted">+ {item.options.map((o) => o.name).join("، ")}</p>
                  ) : null}
                  {item.notes ? <p className="text-[11px] text-muted">📝 {item.notes}</p> : null}
                </div>
                <span className="shrink-0 text-xs font-extrabold text-ink">{formatSDG(item.unitPrice * item.qty)}</span>
              </div>
            ))}
          </div>

          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <dt>المجموع الفرعي</dt>
              <dd className="font-bold text-ink">{formatSDG(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>رسوم التوصيل</dt>
              <dd className="font-bold text-ink">{fee > 0 ? formatSDG(fee) : effectiveFulfillment === "pickup" ? "استلام — بدون رسوم" : "مجانًا"}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
            <span className="font-extrabold text-ink">الإجمالي</span>
            <span className="font-heading text-2xl font-extrabold text-brand">{formatSDG(total)}</span>
          </div>

          {error ? (
            <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={pending} className="btn btn-primary btn-lg mt-4 w-full">
            {pending ? "جارٍ تأكيد الطلب..." : `تأكيد الطلب · ${formatSDG(total)}`}
          </button>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <CheckCircle2 className="h-3.5 w-3.5 text-leaf" /> الدفع نقدًا أو تحويل — بدون أي خصم تلقائي من البطاقة
          </p>
          <Link href="/cart" className="btn btn-ghost mt-2 w-full">رجوع للسلة</Link>
        </div>
      </aside>
    </form>
  );
}
