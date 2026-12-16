"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Map,
  Menu,
  MessageSquareText,
  Plus,
  ShieldCheck,
  Store,
  Tags,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { logoutAction } from "@/lib/actions/auth";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  exact?: boolean;
}

export function DashboardShell({
  area,
  user,
  pendingCount = 0,
  unreadCount = 0,
  children,
}: {
  area: "owner" | "admin";
  user: { name: string; email: string; role: string };
  pendingCount?: number;
  unreadCount?: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const items: NavItem[] =
    area === "admin"
      ? [
          { href: "/admin", label: "نظرة عامة", icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
          { href: "/admin/places", label: "الأماكن", icon: <Store className="h-4 w-4" />, badge: pendingCount },
          { href: "/admin/users", label: "المستخدمون", icon: <Users className="h-4 w-4" /> },
          { href: "/admin/categories", label: "التصنيفات", icon: <Tags className="h-4 w-4" /> },
          { href: "/admin/states", label: "الولايات والمحليات", icon: <Map className="h-4 w-4" /> },
          { href: "/admin/orders", label: "الطلبات", icon: <ClipboardList className="h-4 w-4" /> },
          { href: "/admin/reviews", label: "التقييمات", icon: <MessageSquareText className="h-4 w-4" /> },
          { href: "/admin/messages", label: "الرسائل", icon: <Mail className="h-4 w-4" />, badge: unreadCount },
        ]
      : [
          { href: "/owner", label: "نظرة عامة", icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
          { href: "/owner/places", label: "أماكني", icon: <Store className="h-4 w-4" /> },
          { href: "/owner/orders", label: "الطلبات", icon: <ClipboardList className="h-4 w-4" />, badge: pendingCount },
          { href: "/owner/reviews", label: "التقييمات", icon: <MessageSquareText className="h-4 w-4" /> },
        ];

  const title = area === "admin" ? "لوحة الإدارة" : "لوحة المطعم";
  const homeHref = area === "admin" ? "/admin" : "/owner";

  function isActive(item: NavItem): boolean {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const nav = (
    <nav className="space-y-1" aria-label={`قائمة ${title}`}>
      {items.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
              active
                ? "bg-brand text-white shadow-[0_8px_18px_rgba(150,38,50,0.2)]"
                : "text-ink/80 hover:bg-cream hover:text-brand"
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              {item.icon}
              {item.label}
            </span>
            {item.badge && item.badge > 0 ? (
              <span
                className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-extrabold ${
                  active ? "bg-white/20 text-white" : "bg-gold/25 text-brand"
                }`}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}

      {area === "owner" ? (
        <Link
          href="/owner/places/new"
          onClick={() => setOpen(false)}
          className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 px-3.5 py-2.5 text-sm font-extrabold text-brand transition hover:bg-brand-soft"
        >
          <Plus className="h-4 w-4" /> أضف مكانًا جديدًا
        </Link>
      ) : (
        <Link
          href="/owner"
          onClick={() => setOpen(false)}
          className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 px-3.5 py-2.5 text-sm font-extrabold text-brand transition hover:bg-brand-soft"
        >
          <Store className="h-4 w-4" /> إدارة الأماكن كمالك
        </Link>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink transition hover:bg-cream lg:hidden"
              aria-label="فتح قائمة اللوحة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo size="sm" href={homeHref} />
            <span className="hidden items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-extrabold text-brand sm:inline-flex">
              {area === "admin" ? <ShieldCheck className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
              {title}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link href="/" className="btn btn-ghost btn-sm h-9 px-2.5" title="العودة للموقع">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">الموقع</span>
            </Link>
            <Link href="/account" className="btn btn-ghost btn-sm h-9 px-2.5" title={user.email}>
              <UserRound className="h-4 w-4" />
              <span className="hidden max-w-28 truncate sm:inline">{user.name.split(" ")[0]}</span>
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="btn btn-outline btn-sm h-9 px-2.5" title="تسجيل الخروج">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="wrap grid items-start gap-6 py-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="card p-4 lg:sticky lg:top-24">
            <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand font-heading text-base font-extrabold text-white">
                {user.name.trim().slice(0, 1) || "ل"}
              </span>
              <div className="min-w-0">
                <b className="block truncate text-sm font-extrabold text-ink">{user.name}</b>
                <small className="block truncate text-[11px] text-muted" dir="ltr">{user.email}</small>
              </div>
            </div>
            {nav}
          </div>
        </aside>

        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={title}>
          <button
            type="button"
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="إغلاق القائمة"
          />
          <aside className="absolute inset-y-0 start-0 flex w-[84%] max-w-xs flex-col overflow-y-auto bg-cream p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-heading text-lg font-extrabold text-ink">{title}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            <div className="mt-auto border-t border-line pt-4">
              <p className="text-[11px] text-muted">
                مسجّل الدخول: <b className="text-ink">{user.name}</b>
              </p>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
