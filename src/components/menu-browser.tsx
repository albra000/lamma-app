"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart, type CartPlaceInfo } from "@/components/cart-provider";
import { formatSDG } from "@/lib/format";
import type { MenuItemData, MenuSectionData } from "@/lib/types";

interface MenuBrowserProps {
  place: CartPlaceInfo;
  sections: MenuSectionData[];
  isOpen: boolean;
  temporarilyClosed: boolean;
}

export function MenuBrowser({ place, sections, isOpen, temporarilyClosed }: MenuBrowserProps) {
  const { cart, addItem, count, subtotal } = useCart();
  const nonEmptySections = useMemo(() => sections.filter((s) => s.items.length > 0), [sections]);
  const [activeSection, setActiveSection] = useState<number | "featured">(() => {
    const first = nonEmptySections[0]?.id ?? 0;
    return nonEmptySections.some((s) => s.items.some((i) => i.is_featured)) ? "featured" : first;
  });
  const [selected, setSelected] = useState<MenuItemData | null>(null);
  const [qty, setQty] = useState(1);
  const [optionIds, setOptionIds] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [conflict, setConflict] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const cartForThisPlace = Boolean(cart && cart.placeId === place.id);
  const featuredItems = useMemo(
    () => nonEmptySections.flatMap((s) => s.items.filter((i) => i.is_featured && i.is_available)).slice(0, 6),
    [nonEmptySections],
  );
  const currentItems = useMemo(() => {
    if (activeSection === "featured") return featuredItems;
    return nonEmptySections.find((s) => s.id === activeSection)?.items ?? [];
  }, [activeSection, featuredItems, nonEmptySections]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  function openModal(item: MenuItemData) {
    setSelected(item);
    setQty(1);
    setOptionIds([]);
    setNotes("");
    setConflict(false);
  }

  function closeModal() {
    setSelected(null);
    setConflict(false);
  }

  const selectedOptions = useMemo(() => {
    if (!selected) return [];
    return selected.options.filter((o) => optionIds.includes(o.id));
  }, [selected, optionIds]);

  const unitPrice = selected ? selected.price + selectedOptions.reduce((sum, o) => sum + o.price_delta, 0) : 0;

  function buildItem() {
    if (!selected) return null;
    return {
      itemId: selected.id,
      name: selected.name,
      basePrice: selected.price,
      unitPrice,
      qty,
      options: selectedOptions.map((o) => ({ id: o.id, name: o.name, price_delta: o.price_delta })),
      notes: notes.trim(),
      imageUrl: selected.image_url ?? null,
    };
  }

  function confirmAdd(replace = false) {
    const item = buildItem();
    if (!item) return;
    const result = addItem(item, place, replace);
    if (result === "conflict" && !replace) {
      setConflict(true);
      return;
    }
    closeModal();
    setToast(`تمت إضافة «${item.name}» إلى السلة`);
  }

  if (!nonEmptySections.length) {
    return (
      <div className="empty-box">
        <span className="text-3xl">📋</span>
        <p className="text-sm font-bold text-muted">القائمة قيد التحديث، جرّب لاحقًا.</p>
      </div>
    );
  }

  return (
    <div>
      {temporarilyClosed ? (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800">
          المكان مغلق مؤقتًا حاليًا، الطلبات الجديدة متوقفة. يمكنك تصفح القائمة والعودة لاحقًا.
        </div>
      ) : !isOpen ? (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
          المكان مغلق حاليًا خارج أوقات العمل. يمكنك إضافة أصناف للسلة وإكمال الطلب، والمكان يراجعه أول ما يفتح.
        </div>
      ) : null}

      {/* Section tabs */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {featuredItems.length > 0 ? (
          <button
            type="button"
            onClick={() => setActiveSection("featured")}
            className={`btn shrink-0 ${activeSection === "featured" ? "btn-primary" : "btn-outline"}`}
          >
            ⭐ الأكثر طلبًا
          </button>
        ) : null}
        {nonEmptySections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => setActiveSection(section.id)}
            className={`btn shrink-0 ${activeSection === section.id ? "btn-primary" : "btn-outline"}`}
          >
            {section.name}
            <span className={`rounded-full px-1.5 text-[10px] ${activeSection === section.id ? "bg-white/20" : "bg-cream"}`}>
              {section.items.length}
            </span>
          </button>
        ))}
      </div>

      {/* Items */}
      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        {currentItems.map((item) => {
          const disabled = !item.is_available || temporarilyClosed;
          return (
            <article
              key={`${activeSection}-${item.id}`}
              className={`card flex gap-3.5 p-3.5 transition ${disabled ? "opacity-60" : "hover:border-brand/35 hover:shadow-lift"}`}
            >
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image_url}
                  alt={item.name}
                  loading="lazy"
                  className="h-24 w-24 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <span className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-cream text-3xl" aria-hidden="true">
                  🍽️
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-[15px] font-extrabold leading-6 text-ink">
                    {item.name}
                    {item.is_featured ? (
                      <span className="ms-1.5 inline-block rounded-full bg-gold/25 px-2 py-0.5 align-middle text-[10px] font-extrabold text-brand">
                        مميز
                      </span>
                    ) : null}
                  </h4>
                </div>
                {item.description ? (
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{item.description}</p>
                ) : null}
                {item.options.length > 0 ? (
                  <p className="mt-1 text-[11px] font-bold text-brand">
                    + {item.options.length} {item.options.length === 1 ? "إضافة متاحة" : "إضافات متاحة"}
                  </p>
                ) : null}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <b className="text-sm font-extrabold text-ink">{formatSDG(item.price)}</b>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => openModal(item)}
                    className={`btn btn-sm ${disabled ? "btn-outline" : "btn-primary"}`}
                  >
                    {!item.is_available ? (
                      "غير متوفر حاليًا"
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" /> أضف
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {currentItems.length === 0 ? (
          <div className="empty-box sm:col-span-2">
            <p className="text-sm font-bold text-muted">ما في أصناف في هذا القسم حاليًا.</p>
          </div>
        ) : null}
      </div>

      {/* Sticky cart bar for this place */}
      {cartForThisPlace && count > 0 ? (
        <div className="sticky bottom-3 z-30 mt-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand/20 bg-ink px-4 py-3 text-white shadow-lift">
            <span className="inline-flex items-center gap-2 text-sm font-extrabold">
              <ShoppingBag className="h-4 w-4 text-gold" />
              {count} صنف في السلة
              <span className="text-gold">· {formatSDG(subtotal)}</span>
            </span>
            <Link href="/cart" className="btn btn-gold btn-sm">
              عرض السلة وإكمال الطلب ←
            </Link>
          </div>
        </div>
      ) : null}

      {/* Item options modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={selected.name}>
          <button type="button" className="absolute inset-0 bg-ink/55 backdrop-blur-sm" onClick={closeModal} aria-label="إغلاق" />
          <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-paper p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-xl font-extrabold text-ink">{selected.name}</h3>
                {selected.description ? (
                  <p className="mt-1 text-xs leading-6 text-muted">{selected.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-ink hover:bg-brand-soft"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.options.length > 0 ? (
              <fieldset className="mt-4">
                <legend className="label">أضافات (اختياري)</legend>
                <div className="space-y-2">
                  {selected.options.map((option) => {
                    const checked = optionIds.includes(option.id);
                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition ${
                          checked ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-ink hover:border-brand/40"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setOptionIds((current) =>
                                checked ? current.filter((id) => id !== option.id) : [...current, option.id],
                              )
                            }
                          />
                          {option.name}
                        </span>
                        <span className="text-xs font-extrabold" dir="ltr">
                          +{formatSDG(option.price_delta)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            <div className="mt-4">
              <label htmlFor="item-notes" className="label">ملاحظات للمطبخ (اختياري)</label>
              <textarea
                id="item-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={200}
                rows={2}
                className="field resize-none"
                placeholder="مثال: شطة زيادة، بدون بصل، سخن زيادة..."
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="inline-flex items-center rounded-xl border border-line bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center text-ink hover:text-brand"
                  aria-label="تقليل الكمية"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-extrabold" aria-live="polite">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(50, q + 1))}
                  className="flex h-10 w-10 items-center justify-center text-ink hover:text-brand"
                  aria-label="زيادة الكمية"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button type="button" onClick={() => confirmAdd(false)} className="btn btn-primary btn-lg flex-1">
                إضافة للسلة · {formatSDG(unitPrice * qty)}
              </button>
            </div>

            {conflict ? (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-6 text-amber-900">
                <p className="font-extrabold">
                  سلّتك فيها أصناف من «{cart?.placeName}». نقدر نبدأ سلة جديدة من «{place.name}»؟
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button type="button" onClick={() => confirmAdd(true)} className="btn btn-primary btn-sm">
                    نعم، ابدأ سلة جديدة
                  </button>
                  <button type="button" onClick={() => setConflict(false)} className="btn btn-outline btn-sm">
                    احتفظ بالسلة الحالية
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Toast */}
      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 text-sm font-bold text-white shadow-lift rise"
        >
          ✓ {toast}
        </div>
      ) : null}
    </div>
  );
}
