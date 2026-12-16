"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpLeft, LayoutDashboard, LogOut, Menu, Search, ShoppingBag, Store, User as UserIcon, X } from "lucide-react";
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
}

const NAV: NavItem[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/places?kind=restaurant", label: "المطاعم" },
  { href: "/places?kind=cafe", label: "الكافيهات" },
  { href: "/places", label: "كل الأماكن" },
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
      <div className="relative z-30 overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(225,53,43,0.35)_50%,transparent_100%)]" />
        <div className="wrap relative flex h-9 items-center justify-between gap-3 text-[11px] font-bold md:text-xs">
          <span className="inline-flex items-center gap-2">
            <span className="pulse-dot" /> لمّة — نقرّب ليك خيارات الأكل في السودان
          </span>
          <span className="hidden text-white/60 sm:inline">منصة واحدة، خيارات أكتر · 18 ولاية</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 py-3">
        <div className="wrap">
          <div className="flex h-[64px] items-center justify-between gap-3 rounded-[24px] border border-white/70 bg-white/85 px-3 shadow-[0_18px_45px_-24px_rgba(40,22,14,0.35)] backdrop-blur-xl md:px-4">
            <Logo />

            <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
              {NAV.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href.split("?")[0] && !item.href.includes("kind=");
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`rounded-full px-3.5 py-2 text-[13px] font-extrabold transition ${
                      active ? "bg-ink text-white shadow-[0_8px_18px_-8px_rgba(25,20,17,0.6)]" : "text-ink/70 hover:bg-brand-soft hover:text-brand"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1">
              <Link
                href="/places"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-ink/70 transition hover:bg-brand-soft hover:text-brand sm:inline-flex"
                aria-label="ابحث عن مطعم أو كافيه"
              >
                <Search className="h-[18px] w-[18px]" />
              </Link>

              <Link
                href="/cart"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink/75 transition hover:bg-brand-soft hover:text-brand"
                aria-label="سلة الطلبات"
              >
                <ShoppingBag className="h-[19px] w-[19px]" />
                {ready && count > 0 ? (
                  <span className="absolute -top-0.5 -start-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-white shadow-glow">
                    {count}
                  </span>
                ) : null}
              </Link>

              {user ? (
                <div className="hidden items-center gap-1 md:flex">
                  {dashboardHref ? (
                    <Link href={dashboardHref} className="btn btn-outline btn-sm h-10 px-3.5">
                      <LayoutDashboard className="h-4 w-4" />
                      {user.role === "admin" ? "الإدارة" : "لوحتي"}
                    </Link>
                  ) : null}
                  <Link href="/account" className="inline-flex h-10 items-center gap-1.5 rounded-full px-1.5 text-ink/80 transition hover:bg-brand-soft" title={user.name}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[linear-gradient(140deg,#ff6a44,#a51e22)] text-[11px] font-extrabold text-white">
                      {user.name.trim().slice(0, 1)}
                    </span>
                    <span className="hidden max-w-20 truncate text-xs font-extrabold lg:inline">{user.name.split(" ")[0]}</span>
                  </Link>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label="تسجيل الخروج"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              ) : (
                <div className="hidden items-center gap-1.5 md:flex">
                  <Link href="/login" className="btn btn-ghost btn-sm h-10 px-3.5">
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-brand-soft lg:hidden"
                aria-label="فتح القائمة"
                aria-expanded={open}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="قائمة التنقل">
          <button
            type="button"
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="إغلاق القائمة"
          />
          <aside className="absolute inset-y-0 start-0 flex w-[88%] max-w-sm flex-col overflow-y-auto rounded-e-[32px] bg-paper p-5 shadow-2xl">
            <div className="relative mb-5 overflow-hidden rounded-[24px] bg-ink p-4 text-white hero-mesh">
              <div className="relative flex items-center justify-between">
                <Logo size="sm" tone="light" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="إغلاق"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="relative mt-3 text-[11px] leading-5 text-white/65">مطاعم وكافيهات السودان في مكان واحد.</p>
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
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-extrabold text-ink transition hover:bg-brand-soft hover:text-brand"
                >
                  {item.label}
                  <ArrowUpLeft className="h-4 w-4 opacity-40" />
                </Link>
              ))}
            </nav>

            <div className="mt-5 border-t border-line pt-5">
              <p className="mb-2.5 text-[11px] font-extrabold text-muted">تصنيفات سريعة</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.slice(0, 13).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/places?category=${c.slug}`}
                    className="chip hover:border-brand/40 hover:text-brand"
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
                    <Link href={dashboardHref} className="btn btn-primary w-full">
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
