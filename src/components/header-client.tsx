"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Menu, Search, ShoppingBag, Store, User as UserIcon, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { useCart } from "@/components/cart-provider";
import { logoutAction } from "@/lib/actions/auth";
import type { SessionUser } from "@/lib/types";

interface HeaderCategory {
  slug: string;
  name: string;
  emoji: string;
}

interface NavItem {
  href: string;
  label: string;
  match?: string;
  kind?: "restaurant" | "cafe" | "all";
}

const NAV: NavItem[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/places?kind=restaurant", label: "المطاعم", match: "/places", kind: "restaurant" },
  { href: "/places?kind=cafe", label: "الكافيهات", match: "/places", kind: "cafe" },
  { href: "/places", label: "كل الأماكن", match: "/places", kind: "all" },
  { href: "/join", label: "انضم كمطعم" },
];

export function HeaderClient({ user, categories }: { user: SessionUser | null; categories: HeaderCategory[] }) {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const dashboardHref = user?.role === "admin" ? "/admin" : user?.role === "owner" ? "/owner" : null;

  return (
    <>
      <div className="bg-brand text-cream">
        <div className="wrap flex items-center justify-between gap-3 py-2 text-[11px] font-bold md:text-xs">
          <span className="inline-flex items-center gap-2">
            <span className="pulse-dot" /> لمّة — نقرّب ليك خيارات الأكل في السودان
          </span>
          <span className="hidden text-cream/80 sm:inline">منصة واحدة، خيارات أكتر · 18 ولاية</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/95 backdrop-blur">
        <div className="wrap flex h-[70px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {NAV.map((item) => {
              const activeSimple =
                item.href === "/"
                  ? pathname === "/"
                  : item.kind === "all"
                    ? pathname === "/places"
                    : pathname === item.href.split("?")[0];
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`rounded-xl px-3 py-2 text-sm font-bold transition ${
                    activeSimple ? "bg-brand-soft text-brand" : "text-ink/80 hover:bg-white hover:text-brand"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              href="/places"
              className="hidden h-10 w-10 items-center justify-center rounded-xl text-ink/75 transition hover:bg-white hover:text-brand sm:inline-flex"
              aria-label="ابحث عن مطعم أو كافيه"
            >
              <Search className="h-[18px] w-[18px]" />
            </Link>

            <Link
              href="/cart"
              className="relative inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-ink/80 transition hover:bg-white hover:text-brand"
              aria-label="سلة الطلبات"
            >
              <ShoppingBag className="h-[19px] w-[19px]" />
              {ready && count > 0 ? (
                <span className="absolute -top-0.5 -start-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-white">
                  {count}
                </span>
              ) : null}
            </Link>

            {user ? (
              <div className="hidden items-center gap-1.5 md:flex">
                {dashboardHref ? (
                  <Link href={dashboardHref} className="btn btn-outline btn-sm h-10 px-3">
                    <LayoutDashboard className="h-4 w-4" />
                    {user.role === "admin" ? "لوحة الإدارة" : "لوحة المطعم"}
                  </Link>
                ) : null}
                <Link href="/account" className="btn btn-ghost btn-sm h-10 px-2.5" title={user.name}>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-[11px] font-extrabold text-white">
                    {user.name.trim().slice(0, 1)}
                  </span>
                  <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="btn btn-ghost btn-sm h-10 px-2.5 text-muted" aria-label="تسجيل الخروج">
                    <LogOut className="h-4 w-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 md:flex">
                <Link href="/login" className="btn btn-ghost btn-sm h-10 px-3">
                  <UserIcon className="h-4 w-4" /> دخول
                </Link>
                <Link href="/join" className="btn btn-primary btn-sm h-10 px-4">
                  <Store className="h-4 w-4" /> أضف مطعمك
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink transition hover:bg-white lg:hidden"
              aria-label="فتح القائمة"
              aria-expanded={open}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="قائمة التنقل">
          <button
            type="button"
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="إغلاق القائمة"
          />
          <aside className="absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-cream p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <Logo size="sm" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form action="/places" method="get" className="mb-5 flex gap-2">
              <input name="q" className="field" placeholder="ابحث عن مطعم، كافيه، وجبة..." aria-label="بحث" />
              <button type="submit" className="btn btn-primary px-4" aria-label="ابحث">
                <Search className="h-4 w-4" />
              </button>
            </form>

            <nav className="flex flex-col gap-1" aria-label="روابط الصفحات">
              {NAV.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-white hover:text-brand"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-5 border-t border-line pt-5">
              <p className="mb-2 text-xs font-extrabold text-muted">تصنيفات سريعة</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.slice(0, 13).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/places?category=${c.slug}`}
                    className="chip bg-white hover:border-brand hover:text-brand"
                  >
                    <span>{c.emoji}</span> {c.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-2 border-t border-line pt-5">
              <Link href="/cart" className="btn btn-outline w-full">
                <ShoppingBag className="h-4 w-4" /> سلّة الطلبات {ready && count > 0 ? `(${count})` : ""}
              </Link>
              {user ? (
                <>
                  {dashboardHref ? (
                    <Link href={dashboardHref} className="btn btn-gold w-full">
                      <LayoutDashboard className="h-4 w-4" />
                      {user.role === "admin" ? "لوحة الإدارة" : "لوحة المطعم"}
                    </Link>
                  ) : null}
                  <Link href="/account" className="btn btn-outline w-full">
                    <UserIcon className="h-4 w-4" /> حسابي ({user.name})
                  </Link>
                  <form action={logoutAction}>
                    <button type="submit" className="btn btn-ghost w-full text-muted">
                      <LogOut className="h-4 w-4" /> تسجيل الخروج
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-outline w-full">
                    <UserIcon className="h-4 w-4" /> تسجيل الدخول
                  </Link>
                  <Link href="/join" className="btn btn-primary w-full">
                    <Store className="h-4 w-4" /> أضف مطعمك إلى لمّة
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
