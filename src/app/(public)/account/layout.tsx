import Link from "next/link";
import type { ReactNode } from "react";
import { AccountNav } from "@/components/account-nav";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_LABELS, formatDate } from "@/lib/format";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount");
  const row = getDb().prepare("SELECT created_at FROM users WHERE id = ?").get(user.id) as { created_at: string } | undefined;
  const dashboard = user.role === "admin" ? "/admin" : user.role === "owner" ? "/owner" : null;

  return (
    <section className="hero-pattern">
      <div className="wrap py-8 md:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="kicker mb-1.5">حسابي</span>
            <h1 className="font-heading text-3xl font-extrabold text-ink">أهلًا {user.name.split(" ")[0]} 👋</h1>
            <p className="mt-1 text-sm text-muted">أدر بياناتك، تابع طلباتك، وراجع مفضلاتك وتقييماتك.</p>
          </div>
          {dashboard ? (
            <Link href={dashboard} className="btn btn-primary">
              {user.role === "admin" ? "لوحة الإدارة" : "لوحة المطعم"} ←
            </Link>
          ) : (
            <Link href="/join" className="btn btn-gold">عندك مطعم؟ انضم للّمة</Link>
          )}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="card p-4 lg:sticky lg:top-24">
              <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand font-heading text-lg font-extrabold text-white">
                  {user.name.trim().slice(0, 1) || "ل"}
                </span>
                <div className="min-w-0">
                  <b className="block truncate text-sm font-extrabold text-ink">{user.name}</b>
                  <small className="block truncate text-[11px] text-muted" dir="ltr">{user.email}</small>
                  <span className="mt-1 inline-block rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-brand">
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>
              </div>
              <AccountNav />
              {row?.created_at ? (
                <p className="mt-4 border-t border-line pt-3 text-[11px] text-muted">
                  عضو في لمّة منذ {formatDate(row.created_at)}
                </p>
              ) : null}
            </div>
          </aside>
          <div className="min-w-0 lg:col-span-9">{children}</div>
        </div>
      </div>
    </section>
  );
}
