"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatSDG } from "@/lib/format";

export function CartView() {
  const { cart, ready, subtotal, updateQty, removeItem, clear } = useCart();

  if (!ready) {
    return (
      <div className="card animate-pulse p-8 text-center text-sm text-muted">جارٍ تحميل السلة...</div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-box">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <ShoppingBag className="h-8 w-8" />
        </span>
        <h2 className="text-lg font-extrabold text-ink">سلّتك فارغة حاليًا</h2>
        <p className="max-w-md text-sm leading-7 text-muted">
          تصفّح المطاعم والكافيهات، اختر الوجبات اللي تعجبك، وأضفها للسلة — وبتظهر هنا على طول.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/places" className="btn btn-primary">تصفح الأماكن</Link>
          <Link href="/places?kind=restaurant" className="btn btn-outline">المطاعم</Link>
          <Link href="/places?kind=cafe" className="btn btn-outline">الكافيهات</Link>
        </div>
      </div>
    );
  }

  const itemsCount = cart.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="text-[11px] font-bold text-muted">الطلب من</p>
            <Link href={`/places/${cart.placeSlug}`} className="font-heading text-lg font-extrabold text-ink hover:text-brand">
              {cart.placeName} ←
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip bg-cream">{itemsCount} صنف</span>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("تفريغ السلة بالكامل؟")) clear();
              }}
              className="btn btn-ghost btn-sm text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" /> تفريغ السلة
            </button>
          </div>
        </div>

        {cart.items.map((item) => (
          <div key={item.key} className="card flex flex-wrap items-start gap-3.5 p-4 sm:flex-nowrap">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.imageUrl} alt={item.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl bg-cream text-2xl">🍽️</span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[15px] font-extrabold text-ink">{item.name}</h3>
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  className="rounded-lg p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-700"
                  aria-label={`حذف ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {item.options.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.options.map((option) => (
                    <span key={option.id} className="chip">
                      + {option.name} ({formatSDG(option.price_delta)})
                    </span>
                  ))}
                </div>
              ) : null}
              {item.notes ? (
                <p className="mt-1.5 text-xs leading-5 text-muted">
                  <b className="text-ink">ملاحظات:</b> {item.notes}
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-xl border border-line bg-white">
                  <button
                    type="button"
                    onClick={() => updateQty(item.key, item.qty - 1)}
                    className="flex h-9 w-9 items-center justify-center text-ink transition hover:text-brand"
                    aria-label="تقليل الكمية"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-extrabold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.key, item.qty + 1)}
                    className="flex h-9 w-9 items-center justify-center text-ink transition hover:text-brand"
                    aria-label="زيادة الكمية"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-end">
                  <p className="text-[11px] text-muted">{formatSDG(item.unitPrice)} × {item.qty}</p>
                  <p className="text-sm font-extrabold text-ink">{formatSDG(item.unitPrice * item.qty)}</p>
                </div>
              </div>
            </div>
          </div>
        ))}

        <Link href={`/places/${cart.placeSlug}#menu`} className="link-brand inline-flex text-sm">
          + أضف أصنافًا أخرى من قائمة {cart.placeName}
        </Link>
      </div>

      <aside className="lg:col-span-4">
        <div className="card p-5 lg:sticky lg:top-24">
          <h2 className="font-heading text-lg font-extrabold text-ink">ملخص الطلب</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-muted">
              <dt>عدد الأصناف</dt>
              <dd className="font-bold text-ink">{itemsCount}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>المجموع الفرعي</dt>
              <dd className="font-bold text-ink">{formatSDG(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>التوصيل</dt>
              <dd className="font-bold text-ink">
                {cart.deliveryAvailable ? `${formatSDG(cart.deliveryFee)} عند اختيار التوصيل` : "غير متاح — استلام من المكان"}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm font-extrabold text-ink">الإجمالي التقديري</span>
            <span className="font-heading text-xl font-extrabold text-brand">{formatSDG(subtotal)}</span>
          </div>
          <p className="mt-1 text-[11px] leading-5 text-muted">
            تُضاف رسوم التوصيل ({formatSDG(cart.deliveryFee)}) عند اختيار التوصيل في صفحة إتمام الطلب.
          </p>
          <Link href="/checkout" className="btn btn-primary btn-lg mt-4 w-full">
            إكمال الطلب ←
          </Link>
          <Link href="/places" className="btn btn-ghost mt-2 w-full">متابعة التصفح</Link>
          <p className="mt-3 text-center text-[11px] leading-5 text-muted">
            السلة تحفظ طلبك من مكان واحد في كل مرة — لإضافة أصناف من مكان آخر ستُطلب منك بداية سلة جديدة.
          </p>
        </div>
      </aside>
    </div>
  );
}
