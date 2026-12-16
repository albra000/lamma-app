"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "@/lib/actions/auth";
import { initialActionState } from "@/lib/action-types";

export function ProfileForms({
  name,
  email,
  phone,
}: {
  name: string;
  email: string;
  phone: string | null;
}) {
  const [profileState, profileAction, profilePending] = useActionState(updateProfileAction, initialActionState);
  const [passwordState, passwordAction, passwordPending] = useActionState(changePasswordAction, initialActionState);

  return (
    <div className="space-y-6">
      <form action={profileAction} className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">المعلومات الشخصية</h2>
        <p className="mt-1 text-xs text-muted">تظهر هذه البيانات مع تقييماتك وتساعدنا في تعبئة طلباتك تلقائيًا.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-name" className="label">الاسم الكامل</label>
            <input id="pf-name" name="name" defaultValue={name} className="field" required minLength={2} maxLength={80} />
            {profileState.fieldErrors?.name ? <p className="error-text">{profileState.fieldErrors.name}</p> : null}
          </div>
          <div>
            <label htmlFor="pf-phone" className="label">رقم الهاتف</label>
            <input id="pf-phone" name="phone" defaultValue={phone ?? ""} className="field" dir="ltr" type="tel" placeholder="0912345678" maxLength={24} />
            {profileState.fieldErrors?.phone ? <p className="error-text">{profileState.fieldErrors.phone}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="pf-email" className="label">البريد الإلكتروني</label>
            <input id="pf-email" value={email} readOnly disabled className="field bg-cream/60 text-muted" dir="ltr" />
            <p className="hint">البريد الإلكتروني هو معرّف الدخول ولا يمكن تغييره حاليًا.</p>
          </div>
        </div>
        {profileState.error ? <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{profileState.error}</p> : null}
        {profileState.success ? <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">✓ {profileState.success}</p> : null}
        <button type="submit" disabled={profilePending} className="btn btn-primary mt-4">
          {profilePending ? "جارٍ الحفظ..." : "حفظ التعديلات"}
        </button>
      </form>

      <form action={passwordAction} className="card p-5 md:p-6">
        <h2 className="font-heading text-lg font-extrabold text-ink">تغيير كلمة المرور</h2>
        <p className="mt-1 text-xs text-muted">استخدم كلمة مرور قوية (8 أحرف على الأقل) لا تستخدمها في مواقع أخرى.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pw-current" className="label">كلمة المرور الحالية</label>
            <input id="pw-current" name="current" type="password" dir="ltr" autoComplete="current-password" className="field text-left" required />
            {passwordState.fieldErrors?.current ? <p className="error-text">{passwordState.fieldErrors.current}</p> : null}
          </div>
          <div>
            <label htmlFor="pw-next" className="label">كلمة المرور الجديدة</label>
            <input id="pw-next" name="next" type="password" dir="ltr" autoComplete="new-password" className="field text-left" required minLength={8} />
            {passwordState.fieldErrors?.next ? <p className="error-text">{passwordState.fieldErrors.next}</p> : null}
          </div>
          <div>
            <label htmlFor="pw-confirm" className="label">تأكيد الجديدة</label>
            <input id="pw-confirm" name="confirm" type="password" dir="ltr" autoComplete="new-password" className="field text-left" required />
            {passwordState.fieldErrors?.confirm ? <p className="error-text">{passwordState.fieldErrors.confirm}</p> : null}
          </div>
        </div>
        {passwordState.error ? <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{passwordState.error}</p> : null}
        {passwordState.success ? <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">✓ {passwordState.success}</p> : null}
        <button type="submit" disabled={passwordPending} className="btn btn-outline mt-4">
          {passwordPending ? "جارٍ التغيير..." : "تغيير كلمة المرور"}
        </button>
      </form>
    </div>
  );
}
