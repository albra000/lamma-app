import { KeyRound, UserPlus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { createOwnerAccountAction } from "@/lib/actions/admin";

export function CreateOwnerForm({
  places,
  defaultPlaceId,
}: {
  places: { id: number; name: string; state_name?: string; owner_id?: number | null }[];
  defaultPlaceId?: number;
}) {
  return (
    <div className="card p-5 md:p-6">
      <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-ink">
        <UserPlus className="h-5 w-5 text-brand" /> إنشاء حساب صاحب مطعم
      </h2>
      <p className="mt-1 text-xs leading-6 text-muted">
        أنشئ حسابًا جاهزًا لصاحب مطعم/كافيه وسلّمه بيانات الدخول. يمكنك إسناد مكان موجود للحساب الجديد مباشرة، أو تركه
        ليضيف مكانه بنفسه من لوحة المطعم (وتبقى الأماكن الجديدة بانتظار اعتمادك).
      </p>

      <ActionForm
        action={createOwnerAccountAction}
        submitLabel="إنشاء الحساب"
        pendingLabel="جارٍ إنشاء الحساب..."
        className="mt-4 grid gap-4 sm:grid-cols-2"
        buttonClassName="btn btn-primary sm:col-span-2 sm:w-fit"
        resetOnSuccess
      >
        <div>
          <label htmlFor="co-owner-name" className="label">الاسم الكامل *</label>
          <input id="co-owner-name" name="name" className="field" required minLength={2} maxLength={80} placeholder="مثال: محمد عثمان" />
        </div>
        <div>
          <label htmlFor="co-owner-email" className="label">البريد الإلكتروني *</label>
          <input id="co-owner-email" name="email" type="email" dir="ltr" className="field text-left" required placeholder="owner@restaurant.sd" />
        </div>
        <div>
          <label htmlFor="co-owner-phone" className="label">رقم الهاتف</label>
          <input id="co-owner-phone" name="phone" type="tel" dir="ltr" className="field text-left" placeholder="0912345678" maxLength={24} />
        </div>
        <div>
          <label htmlFor="co-owner-password" className="label">كلمة المرور المؤقتة *</label>
          <input
            id="co-owner-password"
            name="password"
            type="text"
            dir="ltr"
            className="field text-left"
            required
            minLength={8}
            maxLength={100}
            defaultValue="Lamma@2026"
            placeholder="8 أحرف على الأقل"
          />
          <p className="hint">8 أحرف على الأقل — اطلب من المالك تغييرها من «حسابي» بعد أول دخول.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="co-owner-place" className="label">إسناد مكان للحساب (اختياري)</label>
          <select id="co-owner-place" name="place_id" defaultValue={defaultPlaceId ? String(defaultPlaceId) : ""} className="field">
            <option value="">بدون إسناد — المالك يضيف مكانه بنفسه</option>
            {places.map((place) => (
              <option key={place.id} value={place.id}>
                {place.name}
                {place.state_name ? ` — ${place.state_name}` : ""}
                {place.owner_id ? " (مُسند حاليًا لمالك آخر — سيُنقل)" : " (بدون مالك)"}
              </option>
            ))}
          </select>
          <p className="hint">لو اخترت مكانًا له مالك حالي، سيتم نقل ملكيته للحساب الجديد.</p>
        </div>
      </ActionForm>

      <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-muted">
        <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
        الحسابات الجديدة تنشأ بدور «صاحب مطعم/كافيه»، ولا تستطيع الوصول لإدارة المنصة أو اعتماد الأماكن.
      </p>
    </div>
  );
}
