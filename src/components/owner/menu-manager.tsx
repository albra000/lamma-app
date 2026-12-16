"use client";

import { useActionState, useEffect, useState } from "react";
import { Check, Edit3, FolderPlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { ImagePicker } from "@/components/image-picker";
import {
  deleteMenuItemAction,
  deleteSectionAction,
  saveMenuItemAction,
  saveSectionAction,
  toggleMenuItemAction,
} from "@/lib/actions/owner";
import { initialActionState } from "@/lib/action-types";
import { formatSDG } from "@/lib/format";
import type { MenuItemData, MenuSectionData } from "@/lib/types";

export function MenuManager({ placeId, sections }: { placeId: number; sections: MenuSectionData[] }) {
  const [addingSectionId, setAddingSectionId] = useState<number | null>(null);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const totalItems = sections.reduce((sum, section) => sum + section.items.length, 0);

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-ink">أقسام القائمة</h2>
            <p className="mt-1 text-xs text-muted">
              {sections.length} قسم · {totalItems} صنف — رتّب قائمتك في أقسام واضحة (فطور، مشاوي، مشروبات...).
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {sections.length === 0 ? (
            <p className="rounded-xl bg-cream/70 px-4 py-3 text-xs text-muted">
              ما في أقسام بعد — أضف أول قسم من النموذج تحت (مثال: الأطباق الرئيسية، المشروبات).
            </p>
          ) : (
            sections.map((section, index) => (
              <SectionRow key={section.id} placeId={placeId} section={section} index={index} />
            ))
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-dashed border-line bg-cream/40 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-ink">
            <FolderPlus className="h-4 w-4 text-brand" /> إضافة قسم جديد
          </p>
          <ActionForm
            action={saveSectionAction}
            submitLabel="إضافة القسم"
            pendingLabel="جارٍ الإضافة..."
            className="flex flex-wrap items-end gap-2"
            buttonClassName="btn btn-primary btn-sm"
            resetOnSuccess
          >
            <input type="hidden" name="place_id" value={placeId} />
            <div className="min-w-48 flex-1">
              <label htmlFor="new-section-name" className="label">اسم القسم</label>
              <input
                id="new-section-name"
                name="name"
                className="field"
                required
                minLength={2}
                maxLength={80}
                placeholder="مثال: الفطور السوداني، المشروبات الباردة..."
              />
            </div>
          </ActionForm>
        </div>
      </div>

      {sections.map((section) => (
        <section key={section.id} className="card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-extrabold text-ink">
                {section.name} <span className="text-xs font-bold text-muted">({section.items.length} صنف)</span>
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingItemId(null);
                  setAddingSectionId(addingSectionId === section.id ? null : section.id);
                }}
                className="btn btn-primary btn-sm"
              >
                <Plus className="h-3.5 w-3.5" /> أضف صنفًا
              </button>
            </div>
          </div>

          {addingSectionId === section.id ? (
            <div className="mb-4 rounded-2xl border border-brand/30 bg-brand-soft/40 p-4">
              <p className="mb-3 text-xs font-extrabold text-brand">صنف جديد في «{section.name}»</p>
              <ItemForm
                placeId={placeId}
                sections={sections}
                defaultSectionId={section.id}
                onDone={() => setAddingSectionId(null)}
              />
            </div>
          ) : null}

          {section.items.length === 0 ? (
            <p className="rounded-xl bg-cream/70 px-4 py-4 text-center text-xs text-muted">
              هذا القسم فاضي — اضغط «أضف صنفًا» وابدأ أضف أصنافك وأسعارك.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {section.items.map((item) => (
                <li key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  {editingItemId === item.id ? (
                    <div className="rounded-2xl border border-brand/30 bg-brand-soft/40 p-4">
                      <p className="mb-3 text-xs font-extrabold text-brand">تعديل «{item.name}»</p>
                      <ItemForm
                        placeId={placeId}
                        sections={sections}
                        defaultSectionId={item.section_id}
                        item={item}
                        onDone={() => setEditingItemId(null)}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-start gap-3.5">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image_url} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl bg-cream text-xl">🍽️</span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <b className="text-sm font-extrabold text-ink">{item.name}</b>
                          {!item.is_available ? (
                            <span className="badge bg-rose-50 text-rose-700">غير متوفر</span>
                          ) : null}
                          {item.is_featured ? <span className="badge bg-gold/25 text-brand">مميز</span> : null}
                          {item.options.length > 0 ? (
                            <span className="badge bg-cream text-muted">{item.options.length} إضافة</span>
                          ) : null}
                        </div>
                        {item.description ? (
                          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted">{item.description}</p>
                        ) : null}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <b className="text-sm font-extrabold text-brand">{formatSDG(item.price)}</b>
                          <span className="text-[10px] text-muted">القسم: {section.name}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAddingSectionId(null);
                            setEditingItemId(editingItemId === item.id ? null : item.id);
                          }}
                          className="btn btn-outline btn-sm"
                        >
                          <Pencil className="h-3.5 w-3.5" /> تعديل
                        </button>
                        <ActionButton
                          action={() => toggleMenuItemAction(item.id, !item.is_available)}
                          label={item.is_available ? "إيقاف مؤقت" : "تفعيل"}
                          className="btn btn-ghost btn-sm"
                        />
                        <ActionButton
                          action={() => deleteMenuItemAction(item.id)}
                          label="حذف"
                          confirm={`حذف الصنف «${item.name}» نهائيًا؟`}
                          className="btn btn-danger btn-sm"
                        />
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function SectionRow({ placeId, section, index }: { placeId: number; section: MenuSectionData; index: number }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5">
      {editing ? (
        <div className="flex min-w-0 flex-1 flex-wrap items-end gap-2">
          <ActionForm
            action={saveSectionAction}
            submitLabel="حفظ"
            pendingLabel="..."
            className="flex flex-1 flex-wrap items-end gap-2"
            buttonClassName="btn btn-primary btn-sm"
          >
            <input type="hidden" name="place_id" value={placeId} />
            <input type="hidden" name="section_id" value={section.id} />
            <div className="min-w-40 flex-1">
              <input
                name="name"
                defaultValue={section.name}
                className="field"
                required
                minLength={2}
                maxLength={80}
                aria-label="اسم القسم"
              />
            </div>
          </ActionForm>
          <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost btn-sm" aria-label="إلغاء التعديل">
            <X className="h-3.5 w-3.5" /> إلغاء
          </button>
        </div>
      ) : (
        <>
          <span className="inline-flex min-w-0 items-center gap-2 text-sm font-extrabold text-ink">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cream text-[11px] text-muted">{index + 1}</span>
            <span className="truncate">{section.name}</span>
            <span className="shrink-0 text-[11px] font-bold text-muted">({section.items.length})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <button type="button" onClick={() => setEditing(true)} className="btn btn-ghost btn-sm" aria-label={`تعديل اسم قسم ${section.name}`}>
              <Edit3 className="h-3.5 w-3.5" /> تسمية
            </button>
            <ActionButton
              action={() => deleteSectionAction(section.id)}
              label="حذف القسم"
              confirm={`حذف قسم «${section.name}» وكل الأصناف اللي بداخله؟`}
              className="btn btn-danger btn-sm"
            />
          </span>
        </>
      )}
    </div>
  );
}

function ItemForm({
  placeId,
  sections,
  defaultSectionId,
  item,
  onDone,
}: {
  placeId: number;
  sections: MenuSectionData[];
  defaultSectionId: number;
  item?: MenuItemData;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(saveMenuItemAction, initialActionState);
  const fe = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const defaultOptions = item?.options.map((option) => `${option.name} | ${option.price_delta}`).join("\n") ?? "";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="place_id" value={placeId} />
      {item ? <input type="hidden" name="item_id" value={item.id} /> : null}

      {state.error ? (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`item-name-${item?.id ?? "new"}`}>اسم الصنف *</label>
          <input
            id={`item-name-${item?.id ?? "new"}`}
            name="name"
            defaultValue={item?.name ?? ""}
            className="field"
            required
            minLength={2}
            maxLength={120}
            placeholder="مثال: فول مدمس بالزيت"
          />
          {fe.name ? <p className="error-text">{fe.name}</p> : null}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor={`item-price-${item?.id ?? "new"}`}>السعر (ج.س) *</label>
            <input
              id={`item-price-${item?.id ?? "new"}`}
              name="price"
              type="number"
              min={100}
              step={50}
              defaultValue={item ? String(item.price) : ""}
              className="field"
              required
              placeholder="2500"
            />
            {fe.price ? <p className="error-text">{fe.price}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor={`item-section-${item?.id ?? "new"}`}>القسم *</label>
            <select
              id={`item-section-${item?.id ?? "new"}`}
              name="section_id"
              defaultValue={String(defaultSectionId)}
              className="field"
              required
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>{section.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="label" htmlFor={`item-desc-${item?.id ?? "new"}`}>الوصف</label>
        <textarea
          id={`item-desc-${item?.id ?? "new"}`}
          name="description"
          defaultValue={item?.description ?? ""}
          rows={2}
          maxLength={600}
          className="field resize-none"
          placeholder="مكونات الصنف أو وصف قصير يشهّي الزبون..."
        />
        {fe.description ? <p className="error-text">{fe.description}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ImagePicker
          name="image_url"
          label="صورة الصنف (اختياري)"
          defaultValue={item?.image_url ?? ""}
          hint="ارفع صورة أو اختر من الصور الجاهزة."
        />
        <div>
          <label className="label" htmlFor={`item-options-${item?.id ?? "new"}`}>الإضافات (اختياري)</label>
          <textarea
            id={`item-options-${item?.id ?? "new"}`}
            name="options_text"
            defaultValue={defaultOptions}
            rows={4}
            className="field resize-none text-xs leading-6"
            placeholder={"جبنة إضافية | 500\nبيض | 700\nعيش زيادة | 200"}
          />
          <p className="hint">كل إضافة في سطر بالصيغة: اسم الإضافة | السعر بالجنيه. اتركه فارغًا إذا ما في إضافات.</p>
          {fe.options_text ? <p className="error-text">{fe.options_text}</p> : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-ink">
          <input type="checkbox" name="is_available" defaultChecked={item ? Boolean(item.is_available) : true} />
          متوفر للطلب حاليًا
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-ink">
          <input type="checkbox" name="is_featured" defaultChecked={item ? Boolean(item.is_featured) : false} />
          صنف مميز (يظهر في «الأكثر طلبًا»)
        </label>
      </div>

      {fe.image_url ? <p className="error-text">{fe.image_url}</p> : null}

      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={pending} className="btn btn-primary btn-sm">
          {pending ? "جارٍ الحفظ..." : item ? (
            <>
              <Check className="h-3.5 w-3.5" /> حفظ التعديلات
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" /> إضافة الصنف
            </>
          )}
        </button>
        <button type="button" onClick={onDone} className="btn btn-ghost btn-sm">
          إلغاء
        </button>
        <span className="inline-flex items-center gap-1 text-[10px] text-muted">
          <Trash2 className="hidden h-3 w-3" /> الأسعار بالجنيه السوداني.
        </span>
      </div>
    </form>
  );
}
