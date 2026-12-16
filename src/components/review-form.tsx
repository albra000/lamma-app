"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/lib/actions/reviews";
import { initialActionState } from "@/lib/action-types";

export function ReviewForm({
  placeId,
  placeSlug,
  existing,
  isLoggedIn,
  isOwnerOrAdminViewing,
}: {
  placeId: number;
  placeSlug: string;
  existing: { id: number; rating: number; comment: string } | null;
  isLoggedIn: boolean;
  isOwnerOrAdminViewing?: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(submitReviewAction, initialActionState);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);

  useEffect(() => {
    if (state.ok) router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-cream/60 p-5 text-center">
        <p className="text-sm font-bold text-ink">شاركنا تجربتك مع {""}هذا المكان</p>
        <p className="mt-1 text-xs leading-6 text-muted">سجّل دخولك أو أنشئ حسابًا لتكتب تقييمك وتتابع طلباتك.</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link href={`/login?next=${encodeURIComponent(`/places/${placeSlug}`)}`} className="btn btn-primary btn-sm">
            تسجيل الدخول
          </Link>
          <Link href={`/register?next=${encodeURIComponent(`/places/${placeSlug}`)}`} className="btn btn-outline btn-sm">
            حساب جديد
          </Link>
        </div>
      </div>
    );
  }

  if (isOwnerOrAdminViewing && !existing) {
    return (
      <div className="rounded-2xl border border-line bg-cream/60 p-4 text-xs leading-6 text-muted">
        أنت تشاهد هذه الصفحة بصلاحية إدارة/مالك المكان، لذلك لا يمكنك إضافة تقييم جديد من هنا.
      </div>
    );
  }

  return (
    <form action={formAction} className="card p-4">
      <input type="hidden" name="place_id" value={placeId} />
      <input type="hidden" name="rating" value={rating} />
      <p className="text-sm font-extrabold text-ink">{existing ? "تعديل تقييمك" : "قيّم تجربتك"}</p>

      <div className="mt-2 flex items-center gap-1" dir="ltr" role="radiogroup" aria-label="اختر التقييم من 1 إلى 5 نجوم">
        {[1, 2, 3, 4, 5].map((value) => {
          const active = value <= (hover || rating);
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} من 5 نجوم`}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(value)}
              className="rounded-lg p-0.5 transition hover:scale-110"
            >
              <Star className={`h-7 w-7 ${active ? "fill-gold text-gold" : "text-line"}`} />
            </button>
          );
        })}
        <span className="ms-2 text-xs font-bold text-muted">{rating > 0 ? `${rating} / 5` : "اختر عدد النجوم"}</span>
      </div>

      <label htmlFor="review-comment" className="label mt-3">
        تعليقك
      </label>
      <textarea
        id="review-comment"
        name="comment"
        rows={3}
        defaultValue={existing?.comment ?? ""}
        maxLength={1000}
        className="field resize-none"
        placeholder="احكي لنا عن الطعم، الخدمة، الأسعار، النظافة..."
      />

      {state.error ? (
        <p role="alert" className="error-text">
          {state.error}
        </p>
      ) : null}
      {state.fieldErrors?.rating ? <p className="error-text">{state.fieldErrors.rating}</p> : null}
      {state.fieldErrors?.comment ? <p className="error-text">{state.fieldErrors.comment}</p> : null}
      {state.success ? (
        <p role="status" className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
          ✓ {state.success}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="submit" disabled={pending || rating < 1} className="btn btn-primary">
          {pending ? "جارٍ الإرسال..." : existing ? "تحديث التقييم" : "نشر التقييم"}
        </button>
        <span className="text-[11px] text-muted">تقييم واحد لكل مستخدم لكل مكان — تقدر تعدّله في أي وقت.</span>
      </div>
    </form>
  );
}
