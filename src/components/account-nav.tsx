"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, MessageSquareText, Package, UserRound } from "lucide-react";

const LINKS = [
  { href: "/account", label: "بياناتي", icon: UserRound },
  { href: "/account/orders", label: "طلباتي", icon: Package },
  { href: "/account/favorites", label: "المفضلة", icon: Heart },
  { href: "/account/reviews", label: "تقييماتي", icon: MessageSquareText },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav className="no-scrollbar flex gap-2 overflow-x-auto pb-1 md:flex-col" aria-label="أقسام الحساب">
      {LINKS.map((link) => {
        const active = link.href === "/account" ? pathname === "/account" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
              active ? "bg-brand text-white shadow-[0_8px_18px_rgba(150,38,50,0.2)]" : "text-ink/80 hover:bg-cream hover:text-brand"
            }`}
          >
            <link.icon className="h-4 w-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
