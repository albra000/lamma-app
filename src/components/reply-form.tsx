"use client";

import { useActionState } from "react";
import { replyReviewAction } from "@/lib/actions/owner";
import { initialActionState } from "@/lib/action-types";

export function ReplyForm({ reviewId, existingReply }: { reviewId: number; existingReply: string | null }) {
  const [state, formAction, pending] = useActionState(replyReviewAction, initialActionState);
  return (
    <form action={formAction} className="mt-2.5">
      <input type="hidden" name="review_id" value={reviewId} />
      <label htmlFor={`reply-${reviewId}`} className="label">
        {existingReply ? "تعديل ردّك على التقييم" : "الرد على التقييم"}
      </label>
      <textarea
        id={`reply-${reviewId}`}
        name="reply"
        rows={2}
        defaultValue={existingReply ?? ""}
        maxLength={1000}
        className="field resize-none"
        placeholder="ردّك بيظهر للجميع تحت التقييم..."
      />
      {state.error ? <p className="error-text">{state.error}</p> : null}
      {state.success ? <p className="mt-1 text-[11px] font-bold text-emerald-700">✓ {state.success}</p> : null}
      <button type="submit" disabled={pending} className="btn btn-outline btn-sm mt-2">
        {pending ? "جارٍ الحفظ..." : existingReply ? "تحديث الرد" : "نشر الرد"}
      </button>
    </form>
  );
}
