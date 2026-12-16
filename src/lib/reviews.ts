import { getDb } from "./db";
import type { ReviewRow } from "./types";

const REVIEW_SELECT = `
  SELECT r.*, u.name AS author_name, p.name AS place_name, p.slug AS place_slug, p.owner_id AS place_owner_id
  FROM reviews r
  JOIN users u ON u.id = r.user_id
  JOIN places p ON p.id = r.place_id
`;

export type ReviewWithPlace = ReviewRow & { place_owner_id?: number };

export function getUserReviews(userId: number): ReviewWithPlace[] {
  return getDb()
    .prepare(`${REVIEW_SELECT} WHERE r.user_id = ? ORDER BY r.updated_at DESC, r.id DESC`)
    .all(userId) as unknown as ReviewWithPlace[];
}

export function listReviewsForOwner(ownerId: number): ReviewWithPlace[] {
  return getDb()
    .prepare(
      `${REVIEW_SELECT} WHERE p.owner_id = ? AND r.status = 'published' ORDER BY r.created_at DESC, r.id DESC`,
    )
    .all(ownerId) as unknown as ReviewWithPlace[];
}

export function listAllReviews(options?: { status?: "published" | "hidden"; limit?: number }): ReviewWithPlace[] {
  const where: string[] = ["1 = 1"];
  const params: (string | number)[] = [];
  if (options?.status) {
    where.push("r.status = ?");
    params.push(options.status);
  }
  const limit = options?.limit ? ` LIMIT ${Math.max(1, Math.floor(options.limit))}` : "";
  return getDb()
    .prepare(`${REVIEW_SELECT} WHERE ${where.join(" AND ")} ORDER BY r.created_at DESC, r.id DESC${limit}`)
    .all(...params) as unknown as ReviewWithPlace[];
}

export function getReviewForOwner(reviewId: number): ReviewWithPlace | null {
  const row = getDb()
    .prepare(`${REVIEW_SELECT} WHERE r.id = ?`)
    .get(reviewId) as unknown as ReviewWithPlace | undefined;
  return row ?? null;
}

export function getReviewOwnerReply(reviewId: number): { owner_reply: string | null } | null {
  const row = getDb().prepare("SELECT owner_reply FROM reviews WHERE id = ?").get(reviewId) as
    | { owner_reply: string | null }
    | undefined;
  return row ?? null;
}
