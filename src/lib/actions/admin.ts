"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { getPlaceById, slugify } from "@/lib/places";
import { getReviewForOwner } from "@/lib/reviews";
import { fail, fieldErrorsFromZod, isEmail, okAction, str, num } from "@/lib/form";
import type { ActionState } from "@/lib/action-types";
import type { PlaceStatus, Role } from "@/lib/types";

async function adminGuard(): Promise<{ userId: number } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "يجب تسجيل الدخول أولًا" };
  if (user.role !== "admin") return { error: "هذا الإجراء متاح للمشرف العام فقط" };
  return { userId: user.id };
}

function refreshAll() {
  revalidatePath("/", "layout");
}

// ---------- Places ----------

const PLACE_STATUSES: PlaceStatus[] = ["pending", "approved", "rejected", "suspended"];

export async function setPlaceStatusAction(placeId: number, status: PlaceStatus, reason?: string): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  if (!PLACE_STATUSES.includes(status)) return fail("حالة غير صالحة");
  const place = getPlaceById(placeId);
  if (!place) return fail("المكان غير موجود");
  const cleanReason = status === "rejected" || status === "suspended" ? (reason ?? "").trim().slice(0, 300) || null : null;
  getDb()
    .prepare("UPDATE places SET status = ?, rejection_reason = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, cleanReason, placeId);
  refreshAll();
  return okAction("تم تحديث حالة المكان");
}

export async function togglePlaceFlagAction(placeId: number, flag: "is_featured" | "is_verified"): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  if (flag !== "is_featured" && flag !== "is_verified") return fail("خيار غير صالح");
  const place = getPlaceById(placeId);
  if (!place) return fail("المكان غير موجود");
  const column = flag === "is_featured" ? "is_featured" : "is_verified";
  getDb()
    .prepare(`UPDATE places SET ${column} = CASE ${column} WHEN 1 THEN 0 ELSE 1 END, updated_at = datetime('now') WHERE id = ?`)
    .run(placeId);
  refreshAll();
  return okAction(flag === "is_featured" ? (place.is_featured ? "تم إلغاء التمييز" : "تم تمييز المكان") : "تم تحديث حالة التوثيق");
}

export async function deletePlaceAction(placeId: number): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const place = getPlaceById(placeId);
  if (!place) return fail("المكان غير موجود");
  const orders = getDb().prepare("SELECT COUNT(*) AS c FROM orders WHERE place_id = ?").get(placeId) as { c: number };
  if (Number(orders.c) > 0) {
    return fail("لا يمكن حذف مكان له طلبات مسجلة. يمكنك إيقافه (Suspended) بدلًا من ذلك.");
  }
  getDb().prepare("DELETE FROM places WHERE id = ?").run(placeId);
  refreshAll();
  return okAction("تم حذف المكان");
}

export async function assignOwnerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const placeId = num(formData, "place_id");
  const ownerId = num(formData, "owner_id", 0);
  const db = getDb();
  const place = getPlaceById(placeId);
  if (!place) return fail("المكان غير موجود");
  if (ownerId) {
    const owner = db.prepare("SELECT id, role, name FROM users WHERE id = ?").get(ownerId) as
      | { id: number; role: Role; name: string }
      | undefined;
    if (!owner || (owner.role !== "owner" && owner.role !== "admin")) {
      return fail("الحساب المختار ليس حساب صاحب مطعم");
    }
  }
  db.prepare("UPDATE places SET owner_id = ?, updated_at = datetime('now') WHERE id = ?").run(ownerId || null, placeId);
  refreshAll();
  return okAction(ownerId ? "تم إسناد المكان لصاحب الحساب" : "تم إلغاء إسناد المكان");
}

const ownerAccountSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جدًا").max(80, "الاسم طويل جدًا"),
  email: z.string().trim().refine(isEmail, "البريد الإلكتروني غير صالح"),
  phone: z.string().trim().max(24, "رقم الهاتف طويل جدًا"),
  password: z.string().min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل").max(100),
});

export async function createOwnerAccountAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);

  const parsed = ownerAccountSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    phone: str(formData, "phone"),
    password: str(formData, "password"),
  });
  if (!parsed.success) return fail("راجع بيانات الحساب", fieldErrorsFromZod(parsed.error.issues));
  const data = parsed.data;

  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(data.email);
  if (existing) return fail("يوجد حساب مسجل بهذا البريد الإلكتروني", { email: "البريد مستخدم بالفعل" });

  const result = db
    .prepare("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'owner')")
    .run(data.name, data.email, data.phone || null, hashPassword(data.password));
  const newOwnerId = Number(result.lastInsertRowid);

  const placeId = num(formData, "place_id", 0);
  if (placeId) {
    const place = getPlaceById(placeId);
    if (place) {
      db.prepare("UPDATE places SET owner_id = ?, updated_at = datetime('now') WHERE id = ?").run(newOwnerId, placeId);
    }
  }

  refreshAll();
  return okAction(
    `تم إنشاء حساب صاحب المطعم «${data.name}» بنجاح${placeId ? " وإسناد المكان إليه" : ""}. يمكنه الدخول من /login`,
  );
}

export async function setUserRoleAction(userId: number, role: Role): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  if (!["customer", "owner", "admin"].includes(role)) return fail("دور غير صالح");
  if (userId === guard.userId) return fail("لا يمكنك تغيير دور حسابك الحالي");
  const db = getDb();
  const target = db.prepare("SELECT id, role FROM users WHERE id = ?").get(userId) as
    | { id: number; role: Role }
    | undefined;
  if (!target) return fail("المستخدم غير موجود");
  if (target.role === "admin" && role !== "admin") {
    const admins = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'").get() as { c: number };
    if (Number(admins.c) <= 1) return fail("لا يمكن إزالة دور المشرف عن آخر مشرف عام");
  }
  db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, userId);
  refreshAll();
  return okAction("تم تحديث دور المستخدم");
}

// ---------- Categories ----------

const categorySchema = z.object({
  name_ar: z.string().trim().min(2, "اسم التصنيف قصير جدًا").max(60, "اسم التصنيف طويل جدًا"),
  slug: z.string().trim().max(60).optional().default(""),
  emoji: z.string().trim().max(8).optional().default("🍽️"),
  kind: z.enum(["restaurant", "cafe", "both"]),
  description: z.string().trim().max(200).optional().default(""),
  sort_order: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export async function addCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const parsed = categorySchema.safeParse({
    name_ar: str(formData, "name_ar"),
    slug: str(formData, "slug"),
    emoji: str(formData, "emoji") || "🍽️",
    kind: str(formData, "kind") || "both",
    description: str(formData, "description"),
    sort_order: str(formData, "sort_order") || "0",
  });
  if (!parsed.success) return fail("راجع بيانات التصنيف", fieldErrorsFromZod(parsed.error.issues));
  const data = parsed.data;
  const slug = (data.slug ? slugify(data.slug) : slugify(data.name_ar)).slice(0, 50);
  if (!slug) return fail("اكتب slug صحيحًا للتصنيف");
  const db = getDb();
  if (db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug)) {
    return fail("يوجد تصنيف آخر بنفس الـ slug", { slug: "مستخدم بالفعل" });
  }
  db.prepare(
    "INSERT INTO categories (slug, name_ar, emoji, kind, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)",
  ).run(slug, data.name_ar, data.emoji || "🍽️", data.kind, data.description || null, data.sort_order);
  refreshAll();
  return okAction("تم إضافة التصنيف");
}

export async function updateCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const id = num(formData, "id");
  const parsed = categorySchema.safeParse({
    name_ar: str(formData, "name_ar"),
    slug: str(formData, "slug"),
    emoji: str(formData, "emoji") || "🍽️",
    kind: str(formData, "kind") || "both",
    description: str(formData, "description"),
    sort_order: str(formData, "sort_order") || "0",
  });
  if (!parsed.success) return fail("راجع بيانات التصنيف", fieldErrorsFromZod(parsed.error.issues));
  const data = parsed.data;
  const db = getDb();
  const current = db.prepare("SELECT id, slug FROM categories WHERE id = ?").get(id) as
    | { id: number; slug: string }
    | undefined;
  if (!current) return fail("التصنيف غير موجود");
  const slug = data.slug ? slugify(data.slug).slice(0, 50) : current.slug;
  if (db.prepare("SELECT id FROM categories WHERE slug = ? AND id <> ?").get(slug, id)) {
    return fail("يوجد تصنيف آخر بنفس الـ slug", { slug: "مستخدم بالفعل" });
  }
  db.prepare(
    "UPDATE categories SET slug = ?, name_ar = ?, emoji = ?, kind = ?, description = ?, sort_order = ? WHERE id = ?",
  ).run(slug, data.name_ar, data.emoji || "🍽️", data.kind, data.description || null, data.sort_order, id);
  refreshAll();
  return okAction("تم تحديث التصنيف");
}

export async function toggleCategoryAction(id: number, active: boolean): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const result = getDb().prepare("UPDATE categories SET is_active = ? WHERE id = ?").run(active ? 1 : 0, id);
  if (Number(result.changes) === 0) return fail("التصنيف غير موجود");
  refreshAll();
  return okAction(active ? "تم إظهار التصنيف" : "تم إخفاء التصنيف");
}

export async function deleteCategoryAction(id: number): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const db = getDb();
  const used = db.prepare("SELECT COUNT(*) AS c FROM places WHERE category_id = ?").get(id) as { c: number };
  if (Number(used.c) > 0) return fail("لا يمكن حذف تصنيف مستخدم في أماكن. يمكنك إخفاؤه بدلًا من ذلك.");
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  refreshAll();
  return okAction("تم حذف التصنيف");
}

// ---------- States & localities ----------

export async function addStateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const name = str(formData, "name_ar");
  if (name.length < 2 || name.length > 60) return fail("اسم الولاية غير صالح");
  const db = getDb();
  if (db.prepare("SELECT id FROM states WHERE name_ar = ?").get(name)) return fail("الولاية موجودة بالفعل");
  const max = db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM states").get() as { m: number };
  db.prepare("INSERT INTO states (name_ar, sort_order) VALUES (?, ?)").run(name, Number(max.m) + 1);
  refreshAll();
  return okAction("تم إضافة الولاية");
}

export async function addLocalityAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const stateId = num(formData, "state_id");
  const name = str(formData, "name_ar");
  if (!stateId) return fail("اختر الولاية");
  if (name.length < 2 || name.length > 80) return fail("اسم المحلية غير صالح");
  const db = getDb();
  if (!db.prepare("SELECT id FROM states WHERE id = ?").get(stateId)) return fail("الولاية غير موجودة");
  if (db.prepare("SELECT id FROM localities WHERE state_id = ? AND name_ar = ?").get(stateId, name)) {
    return fail("المحلية موجودة بالفعل في هذه الولاية");
  }
  db.prepare("INSERT INTO localities (state_id, name_ar) VALUES (?, ?)").run(stateId, name);
  refreshAll();
  return okAction("تم إضافة المحلية");
}

export async function deleteLocalityAction(id: number): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const db = getDb();
  const used = db.prepare("SELECT COUNT(*) AS c FROM places WHERE locality_id = ?").get(id) as { c: number };
  if (Number(used.c) > 0) return fail("لا يمكن حذف محلية مرتبطة بأماكن حالية");
  db.prepare("DELETE FROM localities WHERE id = ?").run(id);
  refreshAll();
  return okAction("تم حذف المحلية");
}

export async function deleteStateAction(id: number): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const db = getDb();
  const places = db.prepare("SELECT COUNT(*) AS c FROM places WHERE state_id = ?").get(id) as { c: number };
  const orders = db.prepare("SELECT COUNT(*) AS c FROM orders WHERE state_id = ?").get(id) as { c: number };
  if (Number(places.c) > 0) return fail("لا يمكن حذف ولاية تحتوي على أماكن");
  if (Number(orders.c) > 0) return fail("لا يمكن حذف ولاية لها طلبات مسجلة");
  db.prepare("DELETE FROM states WHERE id = ?").run(id);
  refreshAll();
  return okAction("تم حذف الولاية ومحلياتها");
}

// ---------- Reviews moderation ----------

export async function setReviewStatusAction(reviewId: number, status: "published" | "hidden"): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  if (status !== "published" && status !== "hidden") return fail("حالة غير صالحة");
  const review = getReviewForOwner(reviewId);
  if (!review) return fail("التقييم غير موجود");
  const result = getDb().prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, reviewId);
  if (Number(result.changes) === 0) return fail("التقييم غير موجود");
  refreshAll();
  return okAction(status === "hidden" ? "تم إخفاء التقييم" : "تم إعادة نشر التقييم");
}

export async function deleteReviewAction(reviewId: number): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  const review = getReviewForOwner(reviewId);
  if (!review) return fail("التقييم غير موجود");
  getDb().prepare("DELETE FROM reviews WHERE id = ?").run(reviewId);
  refreshAll();
  return okAction("تم حذف التقييم");
}

// ---------- Contact messages ----------

export async function setMessageReadAction(id: number, read: boolean): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  getDb().prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?").run(read ? 1 : 0, id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return okAction(read ? "تم تعليم الرسالة كمقروءة" : "تم تعليم الرسالة كغير مقروءة");
}

export async function deleteMessageAction(id: number): Promise<ActionState> {
  const guard = await adminGuard();
  if ("error" in guard) return fail(guard.error);
  getDb().prepare("DELETE FROM contact_messages WHERE id = ?").run(id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return okAction("تم حذف الرسالة");
}
