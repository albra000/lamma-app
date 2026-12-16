import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentUser, homeForRole } from "@/lib/auth";

export const metadata: Metadata = {
  title: "غير مصرح بالدخول",
  robots: { index: false, follow: false },
};

export default async function ForbiddenPage({
  searchParams,
}: {
  searchParams: Promise<{ need?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const home = user ? homeForRole(user.role) : "/";

  return (
    <section className="wrap py-16">
      <div className="card mx-auto max-w-lg p-8 text-center">
        <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-3xl">🔒</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink">ما عندك صلاحية لهذه الصفحة</h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          {sp.need === "admin"
            ? "لوحة الإدارة متاحة للمشرف العام فقط. إذا كنت تعتقد أن هذا خطأ، تواصل مع إدارة لمّة."
            : sp.need === "owner"
              ? "هذه الصفحة متاحة لأصحاب المطاعم أو المشرف العام فقط."
              : "حسابك الحالي لا يملك الصلاحية للوصول إلى هذه الصفحة."}
        </p>
        {user ? (
          <p className="mt-3 text-xs text-muted">
            مسجّل حاليًا باسم <b className="text-ink">{user.name}</b>
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href={home} className="btn btn-primary">
            {user ? "الرجوع للوحتك" : "الرئيسية"}
          </Link>
          <Link href="/places" className="btn btn-outline">تصفح الأماكن</Link>
          {!user ? (
            <Link href="/login" className="btn btn-outline">تسجيل الدخول</Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
