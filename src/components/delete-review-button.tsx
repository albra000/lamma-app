"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteMyReviewAction } from "@/lib/actions/reviews";

export function DeleteReviewButton({ reviewId }: { reviewId: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function remove() {
    if (!window.confirm("حذف تقييمك نهائيًا؟")) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteMyReviewAction(reviewId);
      if (result.ok) router.refresh();
      else setError(result.error ?? "تعذر حذف التقييم");
    });
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={remove} disabled={pending} className="btn btn-danger btn-sm">
        {pending ? "جارٍ الحذف..." : "حذف التقييم"}
      </button>
      {error ? <span className="error-text">{error}</span> : null}
    </span>
  );
}
