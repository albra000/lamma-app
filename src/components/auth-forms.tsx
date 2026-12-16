"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, Mail, Phone, User, Store, ShoppingBag } from "lucide-react";
import { loginAction, registerAction } from "@/lib/actions/auth";
import { initialActionState } from "@/lib/action-types";

const DEMO = [
  { label: "مشرف عام", email: "admin@lamma.sd", icon: "🛡️" },
  { label: "صاحب مطعم", email: "owner@lamma.sd", icon: "🍽️" },
  { label: "زبون", email: "customer@lamma.sd", icon: "🙋" },
];

export function LoginForm({ next = "" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  return (
    <div>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="login-email" className="label">البريد الإلكتروني</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="login-email"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field ps-10 text-left"
              placeholder="you@example.com"
            />
          </div>
          {state.fieldErrors?.email ? <p className="error-text">{state.fieldErrors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="login-password" className="label">كلمة المرور</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="login-password"
              name="password"
              type={show ? "text" : "password"}
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field px-10 text-left"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute top-1/2 end-3 -translate-y-1/2 text-muted hover:text-brand"
              aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {state.fieldErrors?.password ? <p className="error-text">{state.fieldErrors.password}</p> : null}
        </div>
        {state.error ? (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
            {state.error}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full">
          {pending ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
        </button>
      </form>

      <div className="mt-6 rounded-[24px] border border-brand/15 bg-[linear-gradient(135deg,#fff4f0_0%,#fffaf1_100%)] p-4">
        <p className="text-xs font-extrabold text-ink">حسابات تجريبية للتجربة السريعة</p>
        <p className="mt-1 text-[11px] leading-5 text-muted">
          اضغط على أي حساب لتعبئة البيانات تلقائيًا — كلمة المرور للجميع: <b dir="ltr">Lamma@2026</b>
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO.map((item) => (
            <button
              key={item.email}
              type="button"
              onClick={() => {
                setEmail(item.email);
                setPassword("Lamma@2026");
              }}
              className="rounded-2xl border border-white bg-white/85 px-3 py-2.5 text-start text-[11px] font-bold text-ink shadow-[0_10px_24px_-18px_rgba(40,22,14,0.5)] transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
            >
              <span className="block text-sm">{item.icon} {item.label}</span>
              <span className="block truncate text-[10px] font-medium text-muted" dir="ltr">{item.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-muted">
        ما عندك حساب؟{" "}
        <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link-brand">
          أنشئ حساب جديد
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm({ next = "", defaultRole = "customer" }: { next?: string; defaultRole?: "customer" | "owner" }) {
  const [state, formAction, pending] = useActionState(registerAction, initialActionState);
  const [role, setRole] = useState<"customer" | "owner">(defaultRole);
  const [show, setShow] = useState(false);
  const fe = state.fieldErrors ?? {};

  return (
    <div>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="role" value={role} />

        <fieldset>
          <legend className="label">نوع الحساب</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`rounded-[20px] border p-3.5 text-start transition ${
                role === "customer" ? "border-brand bg-brand-soft shadow-[0_0_0_3px_rgba(225,53,43,0.08)]" : "border-line bg-cream/40 hover:border-brand/40 hover:bg-white"
              }`}
              aria-pressed={role === "customer"}
            >
              <ShoppingBag className={`mb-1.5 h-5 w-5 ${role === "customer" ? "text-brand" : "text-muted"}`} />
              <b className="block text-sm font-extrabold text-ink">زبون</b>
              <small className="text-[11px] text-muted">اطلب، قيّم، واحفظ مفضلاتك</small>
            </button>
            <button
              type="button"
              onClick={() => setRole("owner")}
              className={`rounded-[20px] border p-3.5 text-start transition ${
                role === "owner" ? "border-brand bg-brand-soft shadow-[0_0_0_3px_rgba(225,53,43,0.08)]" : "border-line bg-cream/40 hover:border-brand/40 hover:bg-white"
              }`}
              aria-pressed={role === "owner"}
            >
              <Store className={`mb-1.5 h-5 w-5 ${role === "owner" ? "text-brand" : "text-muted"}`} />
              <b className="block text-sm font-extrabold text-ink">صاحب مطعم/كافيه</b>
              <small className="text-[11px] text-muted">أضف مكانك وارفع قائمتك</small>
            </button>
          </div>
        </fieldset>

        <div>
          <label htmlFor="reg-name" className="label">الاسم الكامل</label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="reg-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="field ps-10" placeholder="مثال: سارة أحمد" />
          </div>
          {fe.name ? <p className="error-text">{fe.name}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-email" className="label">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="reg-email" name="email" type="email" dir="ltr" required autoComplete="email" className="field ps-10 text-left" placeholder="you@example.com" />
            </div>
            {fe.email ? <p className="error-text">{fe.email}</p> : null}
          </div>
          <div>
            <label htmlFor="reg-phone" className="label">رقم الهاتف (اختياري)</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="reg-phone" name="phone" type="tel" dir="ltr" autoComplete="tel" className="field ps-10 text-left" placeholder="0912345678" />
            </div>
            {fe.phone ? <p className="error-text">{fe.phone}</p> : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="label">كلمة المرور</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="reg-password"
                name="password"
                type={show ? "text" : "password"}
                dir="ltr"
                required
                minLength={8}
                autoComplete="new-password"
                className="field px-10 text-left"
                placeholder="8 أحرف على الأقل"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute top-1/2 end-3 -translate-y-1/2 text-muted hover:text-brand"
                aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fe.password ? <p className="error-text">{fe.password}</p> : null}
          </div>
          <div>
            <label htmlFor="reg-confirm" className="label">تأكيد كلمة المرور</label>
            <input
              id="reg-confirm"
              name="confirm"
              type={show ? "text" : "password"}
              dir="ltr"
              required
              autoComplete="new-password"
              className="field text-left"
              placeholder="أعد كتابة كلمة المرور"
            />
            {fe.confirm ? <p className="error-text">{fe.confirm}</p> : null}
          </div>
        </div>

        {role === "owner" ? (
          <p className="rounded-xl bg-gold/15 px-3.5 py-2.5 text-[11px] leading-5 text-ink/80">
            بعد إنشاء الحساب تقدر تدخل لوحة المطعم وتضيف مكانك وقائمتك، والإدارة بتراجع المكان قبل نشره للزوار.
          </p>
        ) : null}

        {state.error ? (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
            {state.error}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full">
          {pending ? "جارٍ إنشاء الحساب..." : role === "owner" ? "إنشاء حساب صاحب مطعم" : "إنشاء حساب زبون"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        عندك حساب بالفعل؟{" "}
        <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link-brand">
          سجّل دخولك
        </Link>
      </p>
    </div>
  );
}
