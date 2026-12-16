"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getPlaceById } from "@/lib/places";

export async function toggleFavoriteAction(
  placeId: number,
): Promise<{ ok: boolean; favorited?: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "AUTH" };
  const place = getPlaceById(placeId);
  if (!place || place.status !== "approved") return { ok: false, error: "المكان غير متاح" };

  const db = getDb();
  const existing = db
    .prepare("SELECT 1 AS x FROM favorites WHERE user_id = ? AND place_id = ?")
    .get(user.id, placeId);
  let favorited: boolean;
  if (existing) {
    db.prepare("DELETE FROM favorites WHERE user_id = ? AND place_id = ?").run(user.id, placeId);
    favorited = false;
  } else {
    db.prepare("INSERT OR IGNORE INTO favorites (user_id, place_id) VALUES (?, ?)").run(user.id, placeId);
    favorited = true;
  }
  revalidatePath(`/places/${place.slug}`);
  revalidatePath("/account");
  revalidatePath("/account/favorites");
  return { ok: true, favorited };
}
