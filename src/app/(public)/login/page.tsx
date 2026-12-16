import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { getCurrentUser, homeForRole, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "سجّل دخولك إلى حسابك في لمّة لمتابعة طلباتك، مفضلاتك، أو إدارة مطعمك.",
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; role?: string }>;
}) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "";
  const user = await getCurrentUser();
  if (user) redirect(safeNextPath(next, homeForRole(user.role)));

  const registerHref = `/register${sp.next ? `?next=${encodeURIComponent(next)}` : ""}${sp.role === "owner" ? `${sp.next ? "&" : "?"}role=owner` : ""}`;

  return (
    <section className="hero-pattern">
      <div className="wrap grid items-center gap-8 py-10 md:py-16 lg:grid-cols-12">
        <div className="hidden lg:col-span-5 lg:block">
          <span className="kicker mb-3">أهلاً بعودتك</span>
          <h1 className="font-heading text-4xl font-extrabold leading-[1.4] text-ink">
            لمة أصحابك
            <br />
            <span className="text-brand">بتبدأ من هنا</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-8 text-muted">
            سجّل دخولك لتتابع طلباتك خطوة بخطوة، تحفظ أماكنك المفضلة، تكتب تقييماتك، أو تدير مطعمك وقائمتك وطلباتك من لوحة التحكم.
          </p>
          <div className="card mt-7 space-y-3.5 p-5">
            {[
              { icon: "🛍️", title: "للزبائن", text: "تابع الطلبات، المفضلة، والتقييمات." },
              { icon: "🍽️", title: "لأصحاب المطاعم", text: "أضف مكانك، ارفع القائمة والصور، واستقبل الطلبات." },
              { icon: "🛡️", title: "للمشرف العام", text: "اعتماد الأماكن، إدارة المستخدمين والتصنيفات والطلبات." },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-lg">{item.icon}</span>
                <span>
                  <b className="block text-sm font-extrabold text-ink">{item.title}</b>
                  <small className="text-xs leading-6 text-muted">{item.text}</small>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-lg lg:col-span-7">
          <div className="card p-6 md:p-8">
            <span className="kicker mb-2 lg:hidden">أهلاً بعودتك</span>
            <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">تسجيل الدخول</h1>
            <p className="mt-1.5 text-sm text-muted">ادخل ببيانات حسابك في لمّة.</p>
            <div className="mt-6">
              <LoginForm next={next} />
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            ليس لديك حساب؟{" "}
            <Link href={registerHref} className="link-brand">
              أنشئ حسابًا جديدًا
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
