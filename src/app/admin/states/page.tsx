import type { Metadata } from "next";
import { Map as MapIcon, MapPin, Plus } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import {
  addLocalityAction,
  addStateAction,
  deleteLocalityAction,
  deleteStateAction,
} from "@/lib/actions/admin";
import { getStatesWithCounts, getStatesWithLocalities } from "@/lib/taxonomy";

export const metadata: Metadata = { title: "الولايات والمحليات" };

export default async function AdminStatesPage() {
  const states = getStatesWithLocalities();
  const counts = getStatesWithCounts();
  const countMap = new Map(counts.map((state) => [state.id, state]));
  const localitiesTotal = states.reduce((sum, state) => sum + state.localities.length, 0);

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">التغطية الجغرافية</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">الولايات والمحليات</h1>
        <p className="mt-1 text-sm text-muted">
          {states.length} ولاية · {localitiesTotal} محلية. المحليات تظهر لصاحب المطعم عند إضافة مكانه وللزبون عند اختيار عنوان
          التوصيل.
        </p>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
          <MapIcon className="h-5 w-5 text-brand" /> إضافة ولاية جديدة
        </h2>
        <ActionForm
          action={addStateAction}
          submitLabel="إضافة الولاية"
          pendingLabel="جارٍ الإضافة..."
          className="mt-4 flex flex-wrap items-end gap-2.5"
          buttonClassName="btn btn-primary"
          resetOnSuccess
        >
          <div className="min-w-56 flex-1">
            <label htmlFor="new-state-name" className="label">اسم الولاية *</label>
            <input id="new-state-name" name="name_ar" className="field" required minLength={2} maxLength={60} placeholder="مثال: ولاية جديدة" />
          </div>
        </ActionForm>
        <p className="mt-2 text-[11px] text-muted">الولايات الحالية: 18 ولاية سودانية. أضف ولاية فقط إذا كانت ناقصة فعلًا.</p>
      </div>

      <div className="space-y-3.5">
        {states.map((state) => {
          const count = countMap.get(state.id);
          return (
            <article key={state.id} className="card p-4 md:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
                    <MapPin className="h-4 w-4 text-brand" /> {state.name_ar}
                  </h2>
                  <p className="mt-1 text-[11px] font-bold text-muted">
                    {state.localities.length} محلية · {count?.places_count ?? 0} مكان منشور ({count?.restaurants_count ?? 0}{" "}
                    مطعم، {count?.cafes_count ?? 0} كافيه)
                  </p>
                </div>
                <ActionButton
                  action={deleteStateAction.bind(null, state.id)}
                  label="حذف الولاية"
                  confirm={`حذف ولاية «${state.name_ar}» وكل محلياتها؟ (لن تُحذف إذا كان بها أماكن أو طلبات)`}
                  className="btn btn-danger btn-sm"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {state.localities.length === 0 ? (
                  <span className="text-xs text-muted">ما في محليات مسجلة لهذه الولاية بعد.</span>
                ) : (
                  state.localities.map((locality) => (
                    <span
                      key={locality.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream/70 py-1 pe-1 ps-2.5 text-[11px] font-bold text-ink/85"
                    >
                      {locality.name_ar}
                      <ActionButton
                        action={deleteLocalityAction.bind(null, locality.id)}
                        label="×"
                        pendingLabel="…"
                        confirm={`حذف محلية «${locality.name_ar}»؟`}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-extrabold text-rose-600 transition hover:bg-rose-50"
                      />
                    </span>
                  ))
                )}
              </div>

              <details className="mt-3 border-t border-line pt-3">
                <summary className="inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold text-brand">
                  <Plus className="h-3.5 w-3.5" /> إضافة محلية إلى {state.name_ar}
                </summary>
                <ActionForm
                  action={addLocalityAction}
                  submitLabel="إضافة المحلية"
                  pendingLabel="جارٍ الإضافة..."
                  className="mt-3 flex flex-wrap items-end gap-2.5"
                  buttonClassName="btn btn-primary btn-sm"
                  resetOnSuccess
                >
                  <input type="hidden" name="state_id" value={state.id} />
                  <div className="min-w-52 flex-1">
                    <label htmlFor={`new-loc-${state.id}`} className="label">اسم المحلية / المدينة *</label>
                    <input
                      id={`new-loc-${state.id}`}
                      name="name_ar"
                      className="field"
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="مثال: أم بدة"
                    />
                  </div>
                </ActionForm>
              </details>
            </article>
          );
        })}
      </div>
    </div>
  );
}
