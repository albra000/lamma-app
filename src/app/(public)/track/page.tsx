import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { getOrderRowByNumber } from "@/lib/orders";
import { normalizePhone, phonesMatch } from "@/lib/format";

export const metadata: Metadata = {
  title: "تتبع طلبك",
  description: "تتبع حالة طلبك في لمّة بإدخال رقم الطلب ورقم الهاتف المستخدم عند الطلب.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ number?: string; phone?: string }>;
}) {
  const sp = await searchParams;
  const orderNumber = typeof sp.number === "string" ? sp.number.trim() : "";
  const phone = typeof sp.phone === "string" ? sp.phone.trim() : "";
  let error: string | null = null;

  if (orderNumber || phone) {
    if (!orderNumber || !phone) {
      error = "اكتب رقم الطلب ورقم الهاتف المستخدم عند الطلب مع بعض.";
    } else {
      const order = getOrderRowByNumber(orderNumber);
      if (!order || !phonesMatch(phone, order.customer_phone)) {
        error = "ما لقينا طلب مطابق لرقم الطلب والهاتف المُدخلين. تأكد من البيانات وجرّب مرة أخرى.";
      } else {
        redirect(`/orders/${order.order_number}?phone=${encodeURIComponent(normalizePhone(phone))}`);
      }
    }
  }

  return (
    <section className="hero-pattern">
      <div className="wrap grid items-center gap-8 py-12 md:py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="kicker mb-3">تتبع الطلب</span>
          <h1 className="font-heading text-3xl font-extrabold leading-snug text-ink md:text-4xl">
            وين وصل طلبك؟
            <br />
            <span className="text-brand">اعرف خطوة بخطوة</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-8 text-muted">
            أدخل رقم الطلب (مثل LM-123456) ورقم الهاتف اللي طلبت بيه، ونعرض ليك حالة الطلب الحالية وسجل التحديثات كامل.
          </p>
          <div className="card mt-6 space-y-2.5 p-4 text-xs leading-6 text-muted">
            <p>✓ 1. الطلب جديد — بانتظار موافقة المكان</p>
            <p>✓ 2. تم القبول — المكان بدأ يراجع طلبك</p>
            <p>✓ 3. قيد التحضير — المطبخ يجهّز طلبك</p>
            <p>✓ 4. في الطريق / جاهز للاستلام</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="card mx-auto max-w-xl p-6 md:p-8">
            <h2 className="font-heading text-xl font-extrabold text-ink">ابحث عن طلبك</h2>
            <form action="/track" method="get" className="mt-5 space-y-4">
              <div>
                <label htmlFor="track-number" className="label">رقم الطلب</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="track-number"
                    name="number"
                    defaultValue={orderNumber}
                    className="field ps-10"
                    dir="ltr"
                    placeholder="LM-100001"
                    required
                  />
                </div>
                <p className="hint">موجود في صفحة تأكيد الطلب، وفي رسالة التأكيد.</p>
              </div>
              <div>
                <label htmlFor="track-phone" className="label">رقم الهاتف المستخدم عند الطلب</label>
                <input
                  id="track-phone"
                  name="phone"
                  defaultValue={phone}
                  className="field"
                  dir="ltr"
                  type="tel"
                  placeholder="0912345678"
                  required
                />
              </div>
              {error ? (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                  {error}
                </p>
              ) : null}
              <button type="submit" className="btn btn-primary btn-lg w-full">تتبع الطلب</button>
            </form>
            <p className="mt-4 text-center text-xs text-muted">
              عندك حساب في لمّة؟{" "}
              <Link href="/account/orders" className="link-brand">شوف كل طلباتك من حسابك</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
