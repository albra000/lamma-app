import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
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
    <section className="hero-pattern">
      <div className="wrap grid items-center gap-8 py-10 md:py-16 lg:grid-cols-12">
        <div className="hidden lg:col-span-5 lg:block">
          <span className="kicker mb-3">انضم للّمة</span>
          <h1 className="font-heading text-4xl font-extrabold leading-[1.4] text-ink">
            حساب واحد،
            <br />
            <span className="text-brand">لمّة كاملة</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-8 text-muted">
            اختر نوع حسابك وابدأ فورًا: زبون يطلب ويقيّم، أو صاحب مطعم يضيف مكانه ويرفع قائمته — والإدارة تراجع الأماكن الجديدة قبل النشر.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {["اطلب من قوائم محدّثة", "تتبع طلبك خطوة بخطوة", "احفظ مفضلاتك", "قيّم تجربتك وشاركها"].map((item) => (
              <div key={item} className="card p-3.5 text-xs font-bold leading-6 text-ink">✓ {item}</div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-xl lg:col-span-7">
          <div className="card p-6 md:p-8">
            <span className="kicker mb-2 lg:hidden">انضم للّمة</span>
            <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">إنشاء حساب جديد</h1>
            <p className="mt-1.5 text-sm text-muted">دقيقة واحدة وتبقى جاهزًا.</p>
            <div className="mt-6">
              <RegisterForm next={next} defaultRole={defaultRole} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
