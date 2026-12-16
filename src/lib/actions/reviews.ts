"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getPlaceById } from "@/lib/places";
import { fail, fieldErrorsFromZod, okAction, str } from "@/lib/form";
import type { ActionState } from "@/lib/action-types";

const reviewSchema = z.object({
  place_id: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, "اختر تقييمًا من 1 إلى 5 نجوم").max(5, "التقييم من 1 إلى 5 نجوم"),
  comment: z.string().trim().min(2, "اكتب تعليقًا قصيرًا عن تجربتك").max(1000, "التعليق طويل جدًا"),
});

export async function submitReviewAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("سجّل الدخول أولًا لتتمكن من كتابة تقييم");

  const parsed = reviewSchema.safeParse({
    place_id: str(formData, "place_id"),
    rating: str(formData, "rating"),
    comment: str(formData, "comment"),
  });
  if (!parsed.success) return fail("راجع التقييم", fieldErrorsFromZod(parsed.error.issues));

  const place = getPlaceById(parsed.data.place_id);
  if (!place || place.status !== "approved") return fail("المكان غير متاح للتقييم حاليًا");

  getDb()
    .prepare(
      `INSERT INTO reviews (place_id, user_id, rating, comment, status, updated_at)
       VALUES (?, ?, ?, ?, 'published', datetime('now'))
       ON CONFLICT(place_id, user_id) DO UPDATE SET
         rating = excluded.rating,
         comment = excluded.comment,
         status = 'published',
         updated_at = datetime('now')`,
    )
    .run(parsed.data.place_id, user.id, parsed.data.rating, parsed.data.comment);

  revalidatePath(`/places/${place.slug}`);
  revalidatePath("/account");
  revalidatePath("/account/reviews");
  revalidatePath("/owner/reviews");
  revalidatePath("/admin/reviews");
  return okAction("تم نشر تقييمك، شكرًا لمشاركتنا تجربتك!");
}

export async function deleteMyReviewAction(reviewId: number): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("يجب تسجيل الدخول أولًا");
  const db = getDb();
  const review = db
    .prepare(
      `SELECT r.id, r.user_id, p.slug FROM reviews r JOIN places p ON p.id = r.place_id WHERE r.id = ?`,
    )
    .get(reviewId) as { id: number; user_id: number; slug: string } | undefined;
  if (!review) return fail("التقييم غير موجود");
  if (Number(review.user_id) !== user.id) return fail("يمكنك حذف تقييماتك فقط");

  db.prepare("DELETE FROM reviews WHERE id = ?").run(reviewId);
  revalidatePath(`/places/${review.slug}`);
  revalidatePath("/account");
  revalidatePath("/account/reviews");
  revalidatePath("/owner/reviews");
  revalidatePath("/admin/reviews");
  return okAction("تم حذف تقييمك");
}
