import Link from "next/link";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/auth";
import { getStates } from "@/lib/taxonomy";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

export async function SiteFooter() {
  const [user, states] = await Promise.all([getCurrentUser(), Promise.resolve(getStates())]);
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="wrap grid gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            لمّة منصة سودانية تجمع المطاعم والكافيهات في ولايات السودان الثمانية عشر: اكتشف، قارن، اطلب، وشارك تجربتك مع الناس.
          </p>
          <p className="mt-3 text-xs text-muted">
            للتواصل:{" "}
            <a className="link-brand" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-3 text-sm font-extrabold text-ink">لمّة</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-brand" href="/places">كل الأماكن</Link></li>
            <li><Link className="hover:text-brand" href="/places?kind=restaurant">المطاعم</Link></li>
            <li><Link className="hover:text-brand" href="/places?kind=cafe">الكافيهات</Link></li>
            <li><Link className="hover:text-brand" href="/join">انضم كمطعم</Link></li>
            <li><Link className="hover:text-brand" href="/about">عن لمّة</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-3 text-sm font-extrabold text-ink">خدماتك</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-brand" href="/track">تتبع طلبك</Link></li>
            <li><Link className="hover:text-brand" href="/cart">سلة الطلبات</Link></li>
            <li><Link className="hover:text-brand" href="/account">حسابي</Link></li>
            {user?.role === "owner" ? (
              <li><Link className="hover:text-brand" href="/owner">لوحة المطعم</Link></li>
            ) : null}
            {user?.role === "admin" ? (
              <li><Link className="hover:text-brand" href="/admin">لوحة الإدارة</Link></li>
            ) : null}
            {user ? null : (
              <>
                <li><Link className="hover:text-brand" href="/login">تسجيل الدخول</Link></li>
                <li><Link className="hover:text-brand" href="/register">إنشاء حساب</Link></li>
              </>
            )}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="mb-3 text-sm font-extrabold text-ink">أماكن في ولايات السودان</h3>
          <div className="flex flex-wrap gap-1.5">
            {states.map((state) => (
              <Link key={state.id} href={`/places?state=${state.id}`} className="chip bg-cream/60 hover:border-brand hover:text-brand">
                {state.name_ar}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <Link className="hover:text-brand" href="/terms">الشروط والأحكام</Link>
            <Link className="hover:text-brand" href="/privacy">سياسة الخصوصية</Link>
            <Link className="hover:text-brand" href="/contact">تواصل معنا</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="wrap flex flex-col items-center justify-between gap-2 py-4 text-xs text-muted sm:flex-row">
          <span>© {year} لمّة LAMMA — كل الحقوق محفوظة.</span>
          <span className="text-[11px]">
            أسعار القوائم بالجنيه السوداني · المحتوى الحالي بيانات تجريبية للعرض ·{" "}
            <span dir="ltr">{SITE_URL.replace(/^https?:\/\//, "")}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
