import Link from "next/link";
import type { Metadata } from "next";
import { Heart, MessageSquareText, Package } from "lucide-react";
import { ProfileForms } from "@/components/profile-forms";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserReviewCounts } from "@/lib/users";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "حسابي",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount");
  const counts = getUserReviewCounts(user.id);

  const cards = [
    { href: "/account/orders", label: "طلباتي", value: counts.orders, icon: Package, hint: "تابع طلباتك الحالية والسابقة" },
    { href: "/account/favorites", label: "المفضلة", value: counts.favorites, icon: Heart, hint: "الأماكن اللي حفظتها" },
    { href: "/account/reviews", label: "تقييماتي", value: counts.reviews, icon: MessageSquareText, hint: "شارك تجربتك وعدّلها" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="card p-4 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <card.icon className="h-5 w-5" />
              </span>
              <b className="font-heading text-2xl font-extrabold text-ink">{formatNumber(card.value)}</b>
            </div>
            <p className="mt-3 text-sm font-extrabold text-ink">{card.label}</p>
            <p className="text-[11px] text-muted">{card.hint}</p>
          </Link>
        ))}
      </div>
      <ProfileForms name={user.name} email={user.email} phone={user.phone} />
    </div>
  );
}
