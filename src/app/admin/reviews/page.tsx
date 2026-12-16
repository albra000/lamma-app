import Link from "next/link";
import type { Metadata } from "next";
import { MessageSquareText, Star } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { StarRating } from "@/components/star-rating";
import { deleteReviewAction, setReviewStatusAction } from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/format";
import { listAllReviews } from "@/lib/reviews";
import type { ReviewStatus } from "@/lib/types";

export const metadata: Metadata = { title: "إدارة التقييمات" };

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = (["published", "hidden"].includes(sp.status ?? "") ? sp.status : "") as "" | ReviewStatus;
  const all = listAllReviews();
  const reviews = statusFilter ? all.filter((review) => review.status === statusFilter) : all;

  const publishedCount = all.filter((review) => review.status === "published").length;
  const hiddenCount = all.length - publishedCount;
  const avg = all.length > 0 ? all.reduce((sum, review) => sum + review.rating, 0) / all.length : 0;

  function tabHref(status: "" | ReviewStatus) {
    return status ? `/admin/reviews?status=${status}` : "/admin/reviews";
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">الإشراف على المحتوى</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">التقييمات ({all.length})</h1>
        <p className="mt-1 text-sm text-muted">
          راجع تقييمات الزبائن على كل الأماكن. التقييم المخفي لا يظهر على صفحة المكان ولا يدخل في متوسط التقييم.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-bold text-muted">منشورة</p>
          <b className="mt-1 block font-heading text-2xl font-extrabold text-leaf">{publishedCount}</b>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-muted">مخفية</p>
          <b className="mt-1 block font-heading text-2xl font-extrabold text-muted">{hiddenCount}</b>
        </div>
        <div className="card p-4">
          <p className="flex items-center gap-1 text-xs font-bold text-muted">
            <Star className="h-3.5 w-3.5 text-gold" /> متوسط كل التقييمات
          </p>
          <b className="mt-1 block font-heading text-2xl font-extrabold text-brand" dir="ltr">
            {all.length > 0 ? avg.toFixed(1) : "—"}
          </b>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <Link
          href={tabHref("")}
          className={`chip shrink-0 ${!statusFilter ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          الكل ({all.length})
        </Link>
        <Link
          href={tabHref("published")}
          className={`chip shrink-0 ${statusFilter === "published" ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          منشورة ({publishedCount})
        </Link>
        <Link
          href={tabHref("hidden")}
          className={`chip shrink-0 ${statusFilter === "hidden" ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          مخفية ({hiddenCount})
        </Link>
      </div>

      {reviews.length === 0 ? (
        <div className="empty-box">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MessageSquareText className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">
            {statusFilter === "hidden" ? "ما في تقييمات مخفية" : "ما في تقييمات بعد"}
          </h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            تقييمات الزبائن على الأماكن المنشورة تظهر هنا للمراجعة والإشراف.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const hidden = review.status === "hidden";
            return (
              <article key={review.id} className={`card p-4 md:p-5 ${hidden ? "border-dashed opacity-80" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-extrabold text-brand">
                      {review.author_name.trim().slice(0, 1) || "ز"}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <b className="text-sm font-extrabold text-ink">{review.author_name}</b>
                        {hidden ? (
                          <span className="badge bg-slate-100 text-slate-600">مخفي</span>
                        ) : (
                          <span className="badge bg-emerald-50 text-emerald-800">منشور</span>
                        )}
                      </div>
                      <small className="text-[11px] text-muted">
                        {formatDateTime(review.created_at)} · على{" "}
                        {review.place_slug ? (
                          <Link href={`/places/${review.place_slug}#reviews`} className="link-brand">
                            {review.place_name}
                          </Link>
                        ) : (
                          review.place_name
                        )}
                      </small>
                    </div>
                  </div>
                  <StarRating rating={review.rating} />
                </div>

                <p className="mt-3 text-sm leading-7 text-ink/85">{review.comment}</p>

                {review.owner_reply ? (
                  <div className="mt-3 rounded-xl border-s-[3px] border-brand bg-cream/60 px-4 py-3">
                    <p className="text-[11px] font-extrabold text-brand">رد صاحب المكان</p>
                    <p className="mt-1 text-[13px] leading-6 text-ink/80">{review.owner_reply}</p>
                  </div>
                ) : null}

                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
                  <ActionButton
                    action={setReviewStatusAction.bind(null, review.id, hidden ? "published" : "hidden")}
                    label={hidden ? "إعادة النشر" : "إخفاء التقييم"}
                    className="btn btn-outline btn-sm"
                  />
                  <ActionButton
                    action={deleteReviewAction.bind(null, review.id)}
                    label="حذف نهائي"
                    confirm={`حذف تقييم «${review.author_name}» نهائيًا؟ لا يمكن التراجع.`}
                    className="btn btn-danger btn-sm"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
