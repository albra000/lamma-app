import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeleteReviewButton } from "@/components/delete-review-button";
import { StarRating } from "@/components/star-rating";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { getUserReviews } from "@/lib/reviews";

export const metadata: Metadata = {
  title: "تقييماتي",
  robots: { index: false, follow: false },
};

export default async function AccountReviewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount%2Freviews");
  const reviews = getUserReviews(user.id);

  return (
    <div className="card p-5 md:p-6">
      <div className="mb-4">
        <h2 className="font-heading text-xl font-extrabold text-ink">تقييماتي ({reviews.length})</h2>
        <p className="mt-1 text-xs text-muted">عدّل تقييمك من صفحة المكان، أو احذفه من هنا.</p>
      </div>

      {reviews.length === 0 ? (
        <div className="empty-box">
          <span className="text-3xl">⭐</span>
          <p className="text-sm font-bold text-muted">ما كتبت تقييمات بعد. جرّب مكانًا وشاركنا رأيك.</p>
          <Link href="/places" className="btn btn-primary">تصفح الأماكن</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/places/${review.place_slug}`} className="font-heading text-base font-extrabold text-ink hover:text-brand">
                    {review.place_name} ←
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <StarRating rating={review.rating} showValue={false} />
                    <small className="text-[11px] text-muted">{formatDateTime(review.updated_at)}</small>
                    {review.status === "hidden" ? (
                      <span className="badge bg-amber-50 text-amber-800">مخفي بواسطة الإدارة</span>
                    ) : null}
                  </div>
                </div>
                <DeleteReviewButton reviewId={review.id} />
              </div>
              <p className="mt-3 text-sm leading-7 text-ink/85">{review.comment}</p>
              {review.owner_reply ? (
                <div className="mt-3 rounded-xl border-s-[3px] border-brand bg-cream/70 px-4 py-3">
                  <p className="text-[11px] font-extrabold text-brand">رد إدارة المكان</p>
                  <p className="mt-1 text-[13px] leading-6 text-ink/80">{review.owner_reply}</p>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
