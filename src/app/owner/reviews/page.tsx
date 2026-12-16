import Link from "next/link";
import type { Metadata } from "next";
import { MessageSquareText } from "lucide-react";
import { ReplyForm } from "@/components/reply-form";
import { StarRating } from "@/components/star-rating";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { listAllReviews, listReviewsForOwner } from "@/lib/reviews";

export const metadata: Metadata = { title: "التقييمات" };

export default async function OwnerReviewsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const isAdmin = user.role === "admin";
  const reviews = isAdmin ? listAllReviews() : listReviewsForOwner(user.id);
  const replied = reviews.filter((review) => review.owner_reply).length;
  const avg = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">آراء الزبائن</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">تقييمات زبائنك</h1>
        <p className="mt-1 text-sm text-muted">
          {isAdmin
            ? "كل التقييمات على المنصة — رد عليها أو عدّلها من لوحة الإدارة."
            : "اقرأ آراء زبائنك ورد عليها. الرد الرسمي يظهر تحت التقييم مباشرة ويبني ثقة الناس."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-bold text-muted">عدد التقييمات</p>
          <b className="mt-1 block font-heading text-2xl font-extrabold text-ink">{reviews.length}</b>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-muted">متوسط التقييم</p>
          <b className="mt-1 block font-heading text-2xl font-extrabold text-brand" dir="ltr">
            {reviews.length > 0 ? avg.toFixed(1) : "—"}
          </b>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-muted">تم الرد عليها</p>
          <b className="mt-1 block font-heading text-2xl font-extrabold text-leaf">{replied} / {reviews.length}</b>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="empty-box">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MessageSquareText className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">ما في تقييمات بعد</h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            لما زبون يقيّم تجربته في مكانك، التقييم بيظهر هنا وتقدر ترد عليه.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="card p-4 md:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-extrabold text-brand">
                    {review.author_name.trim().slice(0, 1) || "ز"}
                  </span>
                  <div>
                    <b className="block text-sm font-extrabold text-ink">{review.author_name}</b>
                    <small className="text-[11px] text-muted">
                      {formatDateTime(review.created_at)}
                      {isAdmin && review.place_name ? ` · ${review.place_name}` : ""}
                    </small>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StarRating rating={review.rating} />
                  {review.place_slug ? (
                    <Link href={`/places/${review.place_slug}#reviews`} className="link-brand text-xs">
                      صفحة المكان ←
                    </Link>
                  ) : null}
                </div>
              </div>

              <p className="mt-3 text-sm leading-7 text-ink/85">{review.comment}</p>

              <div className="mt-3 rounded-xl border-s-[3px] border-brand bg-cream/60 px-4 py-3">
                {review.owner_reply ? (
                  <>
                    <p className="text-[11px] font-extrabold text-brand">ردّك المنشور</p>
                    <p className="mt-1 text-[13px] leading-6 text-ink/80">{review.owner_reply}</p>
                  </>
                ) : (
                  <p className="text-[11px] font-bold text-muted">لم ترد على هذا التقييم بعد — الرد يظهر للجميع تحت التقييم.</p>
                )}
                <ReplyForm reviewId={review.id} existingReply={review.owner_reply} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
