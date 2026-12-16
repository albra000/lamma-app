import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { Logo } from "@/components/logo";
import { getCurrentUser, homeForRole, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "إنشاء حساب جديد",
  description: "أنشئ حسابك في لمّة كزبون لطلب الطعام وتقييمه، أو كصاحب مطعم لإضافة مكانك وإدارة قائمتك وطلباتك.",
  robots: { index: false, follow: true },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; role?: string }>;
}) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "";
  const user = await getCurrentUser();
  if (user) redirect(safeNextPath(next, homeForRole(user.role)));
  const defaultRole = sp.role === "owner" ? "owner" : "customer";

  return (
    <section className="relative overflow-hidden py-10 md:py-16">
      <div className="pointer-events-none absolute -top-24 end-1/4 h-72 w-72 rounded-full bg-gold/15 blur-[100px]" />
      <div className="wrap relative">
        <div className="grid overflow-hidden rounded-[34px] border border-line/80 bg-paper shadow-lift lg:grid-cols-12">
          <div className="relative hidden overflow-hidden bg-ink p-10 text-white lg:col-span-5 lg:flex lg:flex-col hero-mesh">
            <div className="hero-grid-lines pointer-events-none absolute inset-0" />
            <div className="relative">
              <Logo tone="light" />
              <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1 text-[11px] font-extrabold text-gold backdrop-blur">
                <span className="pulse-dot" /> انضم للّمة
              </span>
              <h2 className="mt-4 font-heading text-[34px] font-extrabold leading-[1.35] tracking-tight text-white">
                حساب واحد،
                <br />
                <span className="text-gradient">لمّة كاملة</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-8 text-white/65">
                اختر نوع حسابك وابدأ فورًا: زبون يطلب ويقيّم، أو صاحب مطعم يضيف مكانه ويرفع قائمته — والإدارة تراجع الأماكن الجديدة قبل النشر.
              </p>
            </div>
            <div className="relative mt-8 grid gap-3 sm:grid-cols-2">
              {["اطلب من قوائم محدّثة", "تتبع طلبك خطوة بخطوة", "احفظ مفضلاتك", "قيّم تجربتك وشاركها"].map((item) => (
                <div
                  key={item}
                  className="rounded-[20px] border border-white/10 bg-white/[0.06] p-4 text-xs font-bold leading-6 text-white/85 backdrop-blur-xl"
                >
                  <span className="mb-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[11px] font-extrabold text-ink">✓</span>
                  {item}
                </div>
              ))}
            </div>
            <p className="relative mt-auto pt-8 text-[11px] text-white/35">لمّة LAMMA — مطاعم وكافيهات السودان في مكان واحد.</p>
          </div>

          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <div className="mx-auto w-full max-w-xl">
              <span className="kicker mb-3 lg:hidden">انضم للّمة</span>
              <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-ink md:text-3xl">إنشاء حساب جديد</h1>
              <p className="mt-2 text-sm text-muted">دقيقة واحدة وتبقى جاهزًا.</p>
              <div className="mt-7">
                <RegisterForm next={next} defaultRole={defaultRole} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
