"use client";

import { Images } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { ImagePicker } from "@/components/image-picker";
import { addPlaceMediaAction, deletePlaceMediaAction } from "@/lib/actions/owner";

export function PhotosManager({
  placeId,
  media,
}: {
  placeId: number;
  media: { id: number; url: string; caption: string | null }[];
}) {
  return (
    <div className="space-y-5">
      <div className="card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
          <Images className="h-5 w-5 text-brand" /> معرض صور المكان ({media.length})
        </h2>
        <p className="mt-1 text-xs leading-6 text-muted">
          أضف صورًا للأطباق والأجواء والمكان — الصور الحقيقية تزيد ثقة الزبائن. تظهر الصور في شبكة أسفل القائمة بصفحة المكان.
        </p>

        {media.length === 0 ? (
          <p className="mt-4 rounded-xl bg-cream/70 px-4 py-5 text-center text-xs text-muted">
            ما في صور في المعرض بعد — أضف أول صورة من النموذج تحت.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {media.map((item) => (
              <li key={item.id} className="overflow-hidden rounded-2xl border border-line bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.caption || "صورة من المكان"} className="aspect-square w-full object-cover" />
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <span className="truncate text-[11px] font-bold text-muted">{item.caption || "بدون وصف"}</span>
                  <ActionButton
                    action={() => deletePlaceMediaAction(item.id)}
                    label="حذف"
                    confirm="حذف هذه الصورة من المعرض؟"
                    className="btn btn-danger btn-sm shrink-0"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">إضافة صورة للمعرض</h2>
        <ActionForm
          action={addPlaceMediaAction}
          submitLabel="إضافة الصورة"
          pendingLabel="جارٍ الإضافة..."
          className="mt-4 space-y-4"
          buttonClassName="btn btn-primary"
          resetOnSuccess
        >
          <input type="hidden" name="place_id" value={placeId} />
          <ImagePicker
            key={media.length}
            name="url"
            label="الصورة *"
            required
            hint="JPG أو PNG أو WEBP — أقصى حجم 2 ميجابايت، أو الصق رابط صورة مباشر."
          />
          <div>
            <label htmlFor="pm-caption" className="label">وصف مختصر (اختياري)</label>
            <input
              id="pm-caption"
              name="caption"
              className="field"
              maxLength={120}
              placeholder="مثال: جلسة خارجية، طبق الكبدة، ركن القهوة..."
            />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
