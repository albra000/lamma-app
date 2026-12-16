"use client";

import { useActionState, useMemo, useState } from "react";
import { Coffee, MapPin, Save, Store, UtensilsCrossed } from "lucide-react";
import { ImagePicker } from "@/components/image-picker";
import { createPlaceAction, updatePlaceAction } from "@/lib/actions/owner";
import { initialActionState } from "@/lib/action-types";
import { FEATURE_LABELS, FEATURE_ICONS, PRICE_LEVEL_LABELS } from "@/lib/format";
import type { PlaceDetails } from "@/lib/types";

export interface PlaceFormCategory {
  id: number;
  name: string;
  emoji: string;
  kind: "restaurant" | "cafe" | "both";
}

export interface PlaceFormState {
  id: number;
  name: string;
  localities: { id: number; name: string }[];
}

const FEATURE_KEYS = Object.keys(FEATURE_LABELS).filter((key) => key !== "delivery");

export function PlaceForm({
  mode,
  place,
  categories,
  states,
}: {
  mode: "create" | "edit";
  place?: PlaceDetails | null;
  categories: PlaceFormCategory[];
  states: PlaceFormState[];
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createPlaceAction : updatePlaceAction,
    initialActionState,
  );

  const [kind, setKind] = useState<"restaurant" | "cafe">(place?.kind ?? "restaurant");
  const [categoryId, setCategoryId] = useState<string>(place ? String(place.category_id) : "");
  const [stateId, setStateId] = useState<string>(place ? String(place.state_id) : "");
  const [localityId, setLocalityId] = useState<string>(place?.locality_id ? String(place.locality_id) : "");
  const [delivery, setDelivery] = useState<boolean>(place ? Boolean(place.delivery_available) : true);
  const [pickup, setPickup] = useState<boolean>(place ? Boolean(place.pickup_available) : true);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.kind === kind || c.kind === "both" || String(c.id) === categoryId),
    [categories, kind, categoryId],
  );
  const localities = useMemo(
    () => states.find((s) => String(s.id) === stateId)?.localities ?? [],
    [states, stateId],
  );
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      {mode === "edit" && place ? <input type="hidden" name="place_id" value={place.id} /> : null}

      {state.error ? (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
          ✓ {state.success}
        </p>
      ) : null}

      {/* Section: basic */}
      <section className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">البيانات الأساسية</h2>
        <p className="mt-1 text-xs text-muted">اسم المكان ونوعه وتصنيفه ووصفه — دي المعلومات اللي بتظهر للزوار.</p>

        <div className="mt-5 space-y-4">
          <div>
            <span className="label">نوع المكان *</span>
            <input type="hidden" name="kind" value={kind} />
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setKind("restaurant")}
                aria-pressed={kind === "restaurant"}
                className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-start transition ${
                  kind === "restaurant" ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand/40"
                }`}
              >
                <UtensilsCrossed className={`h-5 w-5 ${kind === "restaurant" ? "text-brand" : "text-muted"}`} />
                <span>
                  <b className="block text-sm font-extrabold text-ink">مطعم</b>
                  <small className="text-[11px] text-muted">أكل، وجبات، مشاوي، حلويات...</small>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setKind("cafe")}
                aria-pressed={kind === "cafe"}
                className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-start transition ${
                  kind === "cafe" ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand/40"
                }`}
              >
                <Coffee className={`h-5 w-5 ${kind === "cafe" ? "text-brand" : "text-muted"}`} />
                <span>
                  <b className="block text-sm font-extrabold text-ink">كافيه</b>
                  <small className="text-[11px] text-muted">قهوة، عصائر، جلسات، حلويات...</small>
                </span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="pl-name" className="label">اسم المكان *</label>
              <input
                id="pl-name"
                name="name"
                defaultValue={place?.name ?? ""}
                className="field"
                required
                minLength={2}
                maxLength={100}
                placeholder="مثال: مطعم بيت السودان"
              />
              {fe.name ? <p className="error-text">{fe.name}</p> : null}
            </div>
            <div>
              <label htmlFor="pl-category" className="label">التصنيف *</label>
              <select
                id="pl-category"
                name="category_id"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="field"
                required
              >
                <option value="">اختر التصنيف</option>
                {filteredCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.emoji} {category.name}
                  </option>
                ))}
              </select>
              {fe.category_id ? <p className="error-text">{fe.category_id}</p> : null}
            </div>
          </div>

          <div>
            <label htmlFor="pl-description" className="label">وصف المكان *</label>
            <textarea
              id="pl-description"
              name="description"
              defaultValue={place?.description ?? ""}
              rows={4}
              className="field resize-y"
              required
              minLength={10}
              maxLength={1500}
              placeholder="احكي للزوار عن المكان: الأطباق المشهورة، الأجواء، الخدمة، وشنو اللي يميزكم..."
            />
            <p className="hint">10 أحرف على الأقل. الوصف الجيد يظهر في نتائج البحث ويجذب الزبائن.</p>
            {fe.description ? <p className="error-text">{fe.description}</p> : null}
          </div>
        </div>
      </section>

      {/* Section: location */}
      <section className="card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
          <MapPin className="h-5 w-5 text-brand" /> الموقع والعنوان
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="pl-state" className="label">الولاية *</label>
            <select
              id="pl-state"
              name="state_id"
              value={stateId}
              onChange={(event) => {
                setStateId(event.target.value);
                setLocalityId("");
              }}
              className="field"
              required
            >
              <option value="">اختر الولاية</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {fe.state_id ? <p className="error-text">{fe.state_id}</p> : null}
          </div>
          <div>
            <label htmlFor="pl-locality" className="label">المحلية / المدينة</label>
            <select
              id="pl-locality"
              name="locality_id"
              value={localityId}
              onChange={(event) => setLocalityId(event.target.value)}
              className="field"
              disabled={!stateId || localities.length === 0}
            >
              <option value="">{stateId ? (localities.length ? "اختر المحلية" : "لا توجد محليات مسجلة") : "اختر الولاية أولًا"}</option>
              {localities.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            {fe.locality_id ? <p className="error-text">{fe.locality_id}</p> : null}
          </div>
          <div>
            <label htmlFor="pl-price" className="label">مستوى الأسعار *</label>
            <select id="pl-price" name="price_level" defaultValue={String(place?.price_level ?? 2)} className="field">
              {[1, 2, 3].map((level) => (
                <option key={level} value={level}>
                  {"₤".repeat(level)} {PRICE_LEVEL_LABELS[level]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="pl-address" className="label">العنوان بالتفصيل *</label>
          <input
            id="pl-address"
            name="address"
            defaultValue={place?.address ?? ""}
            className="field"
            required
            minLength={3}
            maxLength={200}
            placeholder="مثال: شارع الجمهورية، جوار برج الاتصالات، الخرطوم"
          />
          {fe.address ? <p className="error-text">{fe.address}</p> : null}
        </div>
      </section>

      {/* Section: contact */}
      <section className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">التواصل والسوشيال ميديا</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="pl-phone" className="label">رقم الهاتف</label>
            <input id="pl-phone" name="phone" defaultValue={place?.phone ?? ""} dir="ltr" type="tel" className="field text-left" placeholder="0912345678" maxLength={30} />
            {fe.phone ? <p className="error-text">{fe.phone}</p> : null}
          </div>
          <div>
            <label htmlFor="pl-whatsapp" className="label">رقم الواتساب</label>
            <input id="pl-whatsapp" name="whatsapp" defaultValue={place?.whatsapp ?? ""} dir="ltr" type="tel" className="field text-left" placeholder="249912345678" maxLength={30} />
            <p className="hint">أدخل الرقم بصيغة دولية بدون + أو أصفار (مثال: 249912345678).</p>
            {fe.whatsapp ? <p className="error-text">{fe.whatsapp}</p> : null}
          </div>
          <div>
            <label htmlFor="pl-instagram" className="label">إنستقرام</label>
            <input id="pl-instagram" name="instagram" defaultValue={place?.instagram ?? ""} dir="ltr" className="field text-left" placeholder="@lamma.sd أو رابط كامل" maxLength={200} />
          </div>
          <div>
            <label htmlFor="pl-facebook" className="label">فيسبوك</label>
            <input id="pl-facebook" name="facebook" defaultValue={place?.facebook ?? ""} dir="ltr" className="field text-left" placeholder="facebook.com/lamma.sd" maxLength={200} />
          </div>
        </div>
      </section>

      {/* Section: services */}
      <section className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">الخدمات والمزايا</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${delivery ? "border-brand bg-brand-soft" : "border-line bg-white"}`}>
            <input type="checkbox" name="delivery_available" checked={delivery} onChange={(event) => setDelivery(event.target.checked)} className="mt-1" />
            <span>
              <b className="block text-sm font-extrabold text-ink">🛵 توصيل للزبائن</b>
              <small className="text-[11px] text-muted">يمكن للزبائن طلب توصيل الطلب لعنوانهم.</small>
            </span>
          </label>
          <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${pickup ? "border-brand bg-brand-soft" : "border-line bg-white"}`}>
            <input type="checkbox" name="pickup_available" checked={pickup} onChange={(event) => setPickup(event.target.checked)} className="mt-1" />
            <span>
              <b className="block text-sm font-extrabold text-ink">🛍️ استلام من المكان</b>
              <small className="text-[11px] text-muted">يمكن للزبائن استلام طلباتهم من عندكم.</small>
            </span>
          </label>
        </div>

        {delivery ? (
          <div className="mt-4 max-w-xs">
            <label htmlFor="pl-delivery-fee" className="label">رسوم التوصيل (ج.س) *</label>
            <input
              id="pl-delivery-fee"
              name="delivery_fee"
              type="number"
              min={0}
              max={50000}
              step={100}
              defaultValue={place ? String(place.delivery_fee) : "1500"}
              className="field"
              required
            />
            <p className="hint">تُضاف تلقائيًا لإجمالي الطلب عند اختيار الزبون التوصيل. اكتب 0 إذا كان التوصيل مجانيًا.</p>
            {fe.delivery_fee ? <p className="error-text">{fe.delivery_fee}</p> : null}
          </div>
        ) : (
          <input type="hidden" name="delivery_fee" value="0" />
        )}

        <div className="mt-5">
          <span className="label">مزايا إضافية</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {FEATURE_KEYS.map((feature) => (
              <label
                key={feature}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-xs font-bold text-ink transition hover:border-brand/40"
              >
                <input
                  type="checkbox"
                  name="features"
                  value={feature}
                  defaultChecked={place?.features.includes(feature) ?? false}
                />
                <span>{FEATURE_ICONS[feature]}</span>
                <span>{FEATURE_LABELS[feature]}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Section: images */}
      <section className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">صور المكان</h2>
        <p className="mt-1 text-xs text-muted">الصورة الرئيسية (الغلاف) تظهر في البطاقات ونتائج البحث. الشعار اختياري.</p>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <ImagePicker
            name="cover_url"
            label="صورة الغلاف *"
            defaultValue={place?.cover_url ?? "/images/restaurant-01.jpg"}
            hint="JPG أو PNG أو WEBP — أقصى حجم 2 ميجابايت."
            required
          />
          <ImagePicker
            name="logo_url"
            label="شعار المكان (اختياري)"
            defaultValue={place?.logo_url ?? ""}
            hint="اتركه فارغًا إذا ما عندك شعار."
          />
        </div>
        {fe.cover_url ? <p className="error-text">{fe.cover_url}</p> : null}
        {fe.logo_url ? <p className="error-text">{fe.logo_url}</p> : null}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg">
          <Save className="h-4 w-4" />
          {pending ? "جارٍ الحفظ..." : mode === "create" ? "إرسال المكان للمراجعة" : "حفظ التعديلات"}
        </button>
        <p className="text-xs text-muted">
          {mode === "create" ? (
            <>
              <Store className="me-1 inline h-3.5 w-3.5" />
              بعد الإرسال يمكنك إكمال القائمة والصور، والإدارة تراجع المكان قبل نشره.
            </>
          ) : (
            "التعديلات تظهر مباشرة على صفحة المكان بعد الحفظ."
          )}
        </p>
      </div>
    </form>
  );
}
