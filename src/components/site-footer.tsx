import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/auth";
import { getStates } from "@/lib/taxonomy";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

export async function SiteFooter() {
  const [user, states] = await Promise.all([getCurrentUser(), Promise.resolve(getStates())]);
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-auto overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_90%_0%,rgba(225,53,43,0.34),transparent_62%),radial-gradient(45%_60%_at_0%_100%,rgba(244,182,63,0.14),transparent_65%)]" />
      <div className="hero-grid-lines pointer-events-none absolute inset-0 opacity-60" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -start-10 select-none font-heading text-[300px] font-extrabold leading-none text-white/[0.03]"
      >
        ل
      </span>

      <div className="wrap relative grid gap-10 py-14 md:grid-cols-12 md:py-16">
        <div className="md:col-span-4">
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-sm leading-8 text-white/65">
            لمّة منصة سودانية تجمع المطاعم والكافيهات في ولايات السودان الثمانية عشر: اكتشف، قارن، اطلب، وشارك تجربتك مع الناس.
          </p>
          <div className="mt-5 space-y-2 text-xs text-white/60">
            <a className="inline-flex items-center gap-2 transition hover:text-gold" href={`mailto:${CONTACT_EMAIL}`}>
              <Mail className="h-4 w-4 text-gold" />
              <span dir="ltr">{CONTACT_EMAIL}</span>
            </a>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gold" /> من قلب السودان إلى كل الولايات
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-bold text-white/70">
            <span className="pulse-dot" /> 18 ولاية · مطاعم وكافيهات · تجربة واحدة
          </span>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-4 text-sm font-extrabold text-white">لمّة</h3>
          <ul className="space-y-2.5 text-sm text-white/60">
            <li><Link className="transition hover:text-gold" href="/places">كل الأماكن</Link></li>
            <li><Link className="transition hover:text-gold" href="/places?kind=restaurant">المطاعم</Link></li>
            <li><Link className="transition hover:text-gold" href="/places?kind=cafe">الكافيهات</Link></li>
            <li><Link className="transition hover:text-gold" href="/join">انضم كمطعم</Link></li>
            <li><Link className="transition hover:text-gold" href="/about">عن لمّة</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-4 text-sm font-extrabold text-white">خدماتك</h3>
          <ul className="space-y-2.5 text-sm text-white/60">
            <li><Link className="transition hover:text-gold" href="/track">تتبع طلبك</Link></li>
            <li><Link className="transition hover:text-gold" href="/cart">سلة الطلبات</Link></li>
            <li><Link className="transition hover:text-gold" href="/account">حسابي</Link></li>
            {user?.role === "owner" ? (
              <li><Link className="transition hover:text-gold" href="/owner">لوحة المطعم</Link></li>
            ) : null}
            {user?.role === "admin" ? (
              <li><Link className="transition hover:text-gold" href="/admin">لوحة الإدارة</Link></li>
            ) : null}
            {user ? null : (
              <>
                <li><Link className="transition hover:text-gold" href="/login">تسجيل الدخول</Link></li>
                <li><Link className="transition hover:text-gold" href="/register">إنشاء حساب</Link></li>
              </>
            )}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="mb-4 text-sm font-extrabold text-white">أماكن في ولايات السودان</h3>
          <div className="flex flex-wrap gap-1.5">
            {states.map((state) => (
              <Link
                key={state.id}
                href={`/places?state=${state.id}`}
                className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-bold text-white/65 transition hover:border-gold/50 hover:text-gold"
              >
                {state.name_ar}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/55">
            <Link className="transition hover:text-gold" href="/terms">الشروط والأحكام</Link>
            <Link className="transition hover:text-gold" href="/privacy">سياسة الخصوصية</Link>
            <Link className="transition hover:text-gold" href="/contact">تواصل معنا</Link>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="wrap flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-white/50 sm:flex-row">
          <span>© {year} لمّة LAMMA — كل الحقوق محفوظة.</span>
          <span>
            أسعار القوائم بالجنيه السوداني · المحتوى الحالي بيانات تجريبية للعرض ·{" "}
            <span dir="ltr">{SITE_URL.replace(/^https?:\/\//, "")}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
