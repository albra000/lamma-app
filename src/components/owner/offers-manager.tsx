"use client";

import { Megaphone, Percent, Tag } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { addOfferAction, deleteOfferAction, toggleOfferAction } from "@/lib/actions/owner";
import { formatDate } from "@/lib/format";
import type { OfferRow } from "@/lib/types";

export function OffersManager({ placeId, offers }: { placeId: number; offers: OfferRow[] }) {
  return (
    <div className="space-y-5">
      <div className="card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
          <Megaphone className="h-5 w-5 text-brand" /> عروض المكان ({offers.length})
        </h2>
        <p className="mt-1 text-xs leading-6 text-muted">
          أضف عروضًا وخصومات تظهر بشكل بارز أعلى صفحة المكان وقائمة الطعام.
        </p>

        {offers.length === 0 ? (
          <p className="mt-4 rounded-xl bg-cream/70 px-4 py-5 text-center text-xs text-muted">
            ما في عروض حاليًا — أضف أول عرض من النموذج تحت.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {offers.map((offer) => (
              <li key={offer.id} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="text-sm font-extrabold text-ink">{offer.title}</b>
                      {offer.is_active ? (
                        <span className="badge bg-emerald-50 text-emerald-800">مفعّل</span>
                      ) : (
                        <span className="badge bg-cream text-muted">متوقف</span>
                      )}
                      {offer.discount_percent > 0 ? (
                        <span className="badge bg-gold/25 text-brand">
                          <Percent className="h-3 w-3" /> خصم {offer.discount_percent}%
                        </span>
                      ) : null}
                      {offer.code ? (
                        <span className="badge border border-dashed border-line bg-cream/50 text-ink" dir="ltr">
                          <Tag className="h-3 w-3" /> {offer.code}
                        </span>
                      ) : null}
                    </div>
                    {offer.description ? (
                      <p className="mt-1 text-xs leading-6 text-muted">{offer.description}</p>
                    ) : null}
                    <small className="mt-1 block text-[10px] text-muted">أُضيف في {formatDate(offer.created_at)}</small>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <ActionButton
                      action={() => toggleOfferAction(offer.id, !offer.is_active)}
                      label={offer.is_active ? "إيقاف العرض" : "تفعيل العرض"}
                      className="btn btn-outline btn-sm"
                    />
                    <ActionButton
                      action={() => deleteOfferAction(offer.id)}
                      label="حذف"
                      confirm={`حذف العرض «${offer.title}»؟`}
                      className="btn btn-danger btn-sm"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">إضافة عرض جديد</h2>
        <ActionForm
          action={addOfferAction}
          submitLabel="إضافة العرض"
          pendingLabel="جارٍ الإضافة..."
          className="mt-4 space-y-4"
          buttonClassName="btn btn-primary"
          resetOnSuccess
        >
          <input type="hidden" name="place_id" value={placeId} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="of-title" className="label">عنوان العرض *</label>
              <input
                id="of-title"
                name="title"
                className="field"
                required
                minLength={2}
                maxLength={140}
                placeholder="مثال: خصم 20% على الوجبات العائلية"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="of-discount" className="label">نسبة الخصم %</label>
                <input id="of-discount" name="discount_percent" type="number" min={0} max={100} defaultValue="0" className="field" />
              </div>
              <div>
                <label htmlFor="of-code" className="label">كود العرض (اختياري)</label>
                <input id="of-code" name="code" className="field" dir="ltr" maxLength={40} placeholder="LAMMA20" />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="of-desc" className="label">تفاصيل العرض (اختياري)</label>
            <textarea
              id="of-desc"
              name="description"
              rows={2}
              maxLength={500}
              className="field resize-none"
              placeholder="مثال: العرض ساري من الأحد للخميس من 12 ظهرًا حتى 5 عصرًا..."
            />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
