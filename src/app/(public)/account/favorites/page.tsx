import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PlaceCard } from "@/components/place-card";
import { getCurrentUser } from "@/lib/auth";
import { getFavoritePlaces } from "@/lib/places";

export const metadata: Metadata = {
  title: "المفضلة",
  robots: { index: false, follow: false },
};

export default async function AccountFavoritesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount%2Ffavorites");
  const places = getFavoritePlaces(user.id);

  return (
    <div className="card p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-ink">المفضلة ({places.length})</h2>
          <p className="mt-1 text-xs text-muted">الأماكن اللي حفظتها للرجوع ليها بسرعة.</p>
        </div>
        <Link href="/places" className="btn btn-outline btn-sm">اكتشف المزيد</Link>
      </div>

      {places.length === 0 ? (
        <div className="empty-box">
          <span className="text-3xl">❤️</span>
          <p className="text-sm font-bold text-muted">ما في أماكن في مفضلتك بعد. اضغط على القلب في أي مكان عشان يظهر هنا.</p>
          <Link href="/places" className="btn btn-primary">تصفح الأماكن</Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {places.map((place) => (
            <PlaceCard key={place.id} place={place} favorited isLoggedIn />
          ))}
        </div>
      )}
    </div>
  );
}
