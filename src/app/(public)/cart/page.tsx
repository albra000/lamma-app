import Link from "next/link";
import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = {
  title: "سلة الطلبات",
  description: "راجع أصناف طلبك في لمّة قبل إتمام الطلب.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <section className="border-b border-line bg-paper">
        <div className="wrap py-8">
          <nav aria-label="مسار التنقل" className="mb-2 text-xs font-bold text-muted">
            <Link href="/" className="hover:text-brand">الرئيسية</Link>
            <span className="mx-1.5">/</span>
            <span className="text-brand">السلة</span>
          </nav>
          <h1 className="font-heading text-3xl font-extrabold text-ink">سلة الطلبات</h1>
          <p className="mt-1.5 text-sm text-muted">عدّل الكميات، أضف ملاحظاتك، وبعدها أكمل الطلب.</p>
        </div>
      </section>
      <section className="wrap py-8">
        <CartView />
      </section>
    </>
  );
}
