import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { Logo } from "@/components/logo";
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
    <section className="relative overflow-hidden py-10 md:py-16">
      <div className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
      <div className="wrap relative">
        <div className="grid overflow-hidden rounded-[34px] border border-line/80 bg-paper shadow-lift lg:grid-cols-12">
          <div className="relative hidden overflow-hidden bg-ink p-10 text-white lg:col-span-5 lg:flex lg:flex-col hero-mesh">
            <div className="hero-grid-lines pointer-events-none absolute inset-0" />
            <div className="relative">
              <Logo tone="light" />
              <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1 text-[11px] font-extrabold text-gold backdrop-blur">
                <span className="pulse-dot" /> أهلاً بعودتك
              </span>
              <h2 className="mt-4 font-heading text-[34px] font-extrabold leading-[1.35] tracking-tight text-white">
                لمة أصحابك
                <br />
                <span className="text-gradient">بتبدأ من هنا</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-8 text-white/65">
                سجّل دخولك لتتابع طلباتك خطوة بخطوة، تحفظ أماكنك المفضلة، تكتب تقييماتك، أو تدير مطعمك وقائمتك وطلباتك من لوحة التحكم.
              </p>
            </div>
            <div className="relative mt-8 space-y-3">
              {[
                { icon: "🛍️", title: "للزبائن", text: "تابع الطلبات، المفضلة، والتقييمات." },
                { icon: "🍽️", title: "لأصحاب المطاعم", text: "أضف مكانك، ارفع القائمة والصور، واستقبل الطلبات." },
                { icon: "🛡️", title: "للمشرف العام", text: "اعتماد الأماكن، إدارة المستخدمين والتصنيفات والطلبات." },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-[20px] border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-xl">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">{item.icon}</span>
                  <span>
                    <b className="block text-sm font-extrabold text-white">{item.title}</b>
                    <small className="text-xs leading-6 text-white/55">{item.text}</small>
                  </span>
                </div>
              ))}
            </div>
            <p className="relative mt-auto pt-8 text-[11px] text-white/35">لمّة LAMMA — مطاعم وكافيهات السودان في مكان واحد.</p>
          </div>

          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <div className="mx-auto w-full max-w-md">
              <span className="kicker mb-3 lg:hidden">أهلاً بعودتك</span>
              <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-ink md:text-3xl">تسجيل الدخول</h1>
              <p className="mt-2 text-sm text-muted">ادخل ببيانات حسابك في لمّة.</p>
              <div className="mt-7">
                <LoginForm next={next} />
              </div>
            </div>
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-muted">
          ليس لديك حساب؟{" "}
          <Link href={registerHref} className="link-brand">
            أنشئ حسابًا جديدًا
          </Link>
        </p>
      </div>
    </section>
  );
}
