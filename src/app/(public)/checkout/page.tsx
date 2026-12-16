import Link from "next/link";
import type { Metadata } from "next";
import { CheckoutForm, type CheckoutStateOption } from "@/components/checkout-form";
import { getCurrentUser } from "@/lib/auth";
import { getStatesWithLocalities } from "@/lib/taxonomy";

export const metadata: Metadata = {
  title: "إتمام الطلب",
  description: "أكمل بيانات طلبك في لمّة: بيانات المستلم، التوصيل أو الاستلام، وطريقة الدفع.",
  robots: { index: false, follow: true },
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const states: CheckoutStateOption[] = getStatesWithLocalities().map((state) => ({
    id: state.id,
    name: state.name_ar,
    localities: state.localities.map((l) => ({ id: l.id, name: l.name_ar })),
  }));

  return (
    <>
      <section className="border-b border-line bg-paper">
        <div className="wrap py-8">
          <nav aria-label="مسار التنقل" className="mb-2 text-xs font-bold text-muted">
            <Link href="/" className="hover:text-brand">الرئيسية</Link>
            <span className="mx-1.5">/</span>
            <Link href="/cart" className="hover:text-brand">السلة</Link>
            <span className="mx-1.5">/</span>
            <span className="text-brand">إتمام الطلب</span>
          </nav>
          <h1 className="font-heading text-3xl font-extrabold text-ink">إتمام الطلب</h1>
          <p className="mt-1.5 text-sm text-muted">كمّل بياناتك وراجع طلبك قبل التأكيد.</p>
        </div>
      </section>
      <section className="wrap py-8">
        <CheckoutForm user={user ? { name: user.name, phone: user.phone } : null} states={states} />
      </section>
    </>
  );
}
