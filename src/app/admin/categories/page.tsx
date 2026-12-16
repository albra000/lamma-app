import type { Metadata } from "next";
import { Plus, Tags } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import {
  addCategoryAction,
  deleteCategoryAction,
  toggleCategoryAction,
  updateCategoryAction,
} from "@/lib/actions/admin";
import { getCategories } from "@/lib/taxonomy";

export const metadata: Metadata = { title: "التصنيفات" };

const KIND_LABELS: Record<string, string> = {
  restaurant: "مطاعم",
  cafe: "كافيهات",
  both: "الاثنان",
};

export default async function AdminCategoriesPage() {
  const categories = getCategories({ activeOnly: false, withCounts: true });
  const activeCount = categories.filter((category) => category.is_active).length;

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">تنظيم الدليل</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">التصنيفات ({categories.length})</h1>
        <p className="mt-1 text-sm text-muted">
          التصنيفات تظهر في الفلاتر وصفحة الرئيسية وصفحة الأماكن. يمكنك إضافة تصنيف، تعديله، إخفاؤه، أو حذفه إذا لم يكن
          مستخدمًا في أي مكان. ({activeCount} مفعّل حاليًا)
        </p>
      </div>

      <div className="space-y-3">
        {categories.map((category) => {
          const active = Boolean(category.is_active);
          return (
            <article key={category.id} className={`card p-4 ${active ? "" : "opacity-75"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl">{category.emoji}</span>
                    <b className="font-heading text-base font-extrabold text-ink">{category.name_ar}</b>
                    <span className="badge bg-cream text-muted">{KIND_LABELS[category.kind] ?? category.kind}</span>
                    {active ? (
                      <span className="badge bg-emerald-50 text-emerald-800">مفعّل</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-600">مخفي</span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-muted" dir="ltr">
                    /{category.slug} · ترتيب {category.sort_order} · {category.places_count} مكان منشور
                  </p>
                  {category.description ? (
                    <p className="mt-1 text-xs leading-6 text-muted">{category.description}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <ActionButton
                    action={toggleCategoryAction.bind(null, category.id, !active)}
                    label={active ? "إخفاء" : "إظهار"}
                    className="btn btn-outline btn-sm"
                  />
                  <ActionButton
                    action={deleteCategoryAction.bind(null, category.id)}
                    label="حذف"
                    confirm={`حذف تصنيف «${category.name_ar}»؟ (لن يُحذف إذا كان مستخدمًا في أماكن)`}
                    className="btn btn-danger btn-sm"
                  />
                </div>
              </div>

              <details className="group mt-3 border-t border-line pt-3">
                <summary className="cursor-pointer text-xs font-extrabold text-brand">تعديل التصنيف</summary>
                <ActionForm
                  action={updateCategoryAction}
                  submitLabel="حفظ التعديلات"
                  pendingLabel="جارٍ الحفظ..."
                  className="mt-3 grid gap-3 sm:grid-cols-12"
                  buttonClassName="btn btn-primary btn-sm sm:col-span-12 sm:w-fit"
                >
                  <input type="hidden" name="id" value={category.id} />
                  <div className="sm:col-span-4">
                    <label className="label" htmlFor={`cat-name-${category.id}`}>الاسم *</label>
                    <input id={`cat-name-${category.id}`} name="name_ar" defaultValue={category.name_ar} className="field" required minLength={2} maxLength={60} />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="label" htmlFor={`cat-slug-${category.id}`}>Slug</label>
                    <input id={`cat-slug-${category.id}`} name="slug" defaultValue={category.slug} className="field text-left" dir="ltr" maxLength={60} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor={`cat-emoji-${category.id}`}>الرمز</label>
                    <input id={`cat-emoji-${category.id}`} name="emoji" defaultValue={category.emoji} className="field text-center" maxLength={8} />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="label" htmlFor={`cat-kind-${category.id}`}>النوع</label>
                    <select id={`cat-kind-${category.id}`} name="kind" defaultValue={category.kind} className="field">
                      <option value="both">الاثنان</option>
                      <option value="restaurant">مطاعم</option>
                      <option value="cafe">كافيهات</option>
                    </select>
                  </div>
                  <div className="sm:col-span-9">
                    <label className="label" htmlFor={`cat-desc-${category.id}`}>الوصف</label>
                    <input id={`cat-desc-${category.id}`} name="description" defaultValue={category.description ?? ""} className="field" maxLength={200} />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="label" htmlFor={`cat-order-${category.id}`}>الترتيب</label>
                    <input id={`cat-order-${category.id}`} name="sort_order" type="number" min={0} max={9999} defaultValue={category.sort_order} className="field" />
                  </div>
                </ActionForm>
              </details>
            </article>
          );
        })}
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
          <Tags className="h-5 w-5 text-brand" /> إضافة تصنيف جديد
        </h2>
        <ActionForm
          action={addCategoryAction}
          submitLabel="إضافة التصنيف"
          pendingLabel="جارٍ الإضافة..."
          className="mt-4 grid gap-4 sm:grid-cols-12"
          buttonClassName="btn btn-primary sm:col-span-12 sm:w-fit"
          resetOnSuccess
        >
          <div className="sm:col-span-4">
            <label htmlFor="new-cat-name" className="label">الاسم *</label>
            <input id="new-cat-name" name="name_ar" className="field" required minLength={2} maxLength={60} placeholder="مثال: مأكولات بحرية" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="new-cat-slug" className="label">Slug (اختياري)</label>
            <input id="new-cat-slug" name="slug" className="field text-left" dir="ltr" maxLength={60} placeholder="seafood" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-cat-emoji" className="label">الرمز</label>
            <input id="new-cat-emoji" name="emoji" className="field text-center" maxLength={8} defaultValue="🍽️" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="new-cat-kind" className="label">النوع *</label>
            <select id="new-cat-kind" name="kind" className="field" defaultValue="both">
              <option value="both">الاثنان</option>
              <option value="restaurant">مطاعم</option>
              <option value="cafe">كافيهات</option>
            </select>
          </div>
          <div className="sm:col-span-9">
            <label htmlFor="new-cat-desc" className="label">الوصف (اختياري)</label>
            <input id="new-cat-desc" name="description" className="field" maxLength={200} placeholder="وصف قصير يظهر في صفحة التصنيف" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="new-cat-order" className="label">الترتيب</label>
            <input id="new-cat-order" name="sort_order" type="number" min={0} max={9999} defaultValue={categories.length + 1} className="field" />
          </div>
        </ActionForm>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
          <Plus className="h-3 w-3" /> التصنيفات الجديدة تظهر مباشرة في الفلاتر إذا كان نوعها مطابقًا ومفعّلًا.
        </p>
      </div>
    </div>
  );
}
