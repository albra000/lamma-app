"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, runInTransaction } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ensureUniqueSlug, getPlaceById, slugify } from "@/lib/places";
import { getReviewForOwner } from "@/lib/reviews";
import { FEATURE_LABELS } from "@/lib/format";
import {
  checked,
  fail,
  fieldErrorsFromZod,
  intOrNull,
  isImagePathOrUrl,
  isTime,
  num,
  okAction,
  parseOptionsText,
  str,
} from "@/lib/form";
import type { ActionState } from "@/lib/action-types";
import type { SessionUser } from "@/lib/types";

function revalidatePlace(slug: string, placeId?: number) {
  revalidatePath("/");
  revalidatePath("/places");
  revalidatePath(`/places/${slug}`);
  revalidatePath("/owner");
  revalidatePath("/owner/places");
  revalidatePath("/admin");
  revalidatePath("/admin/places");
  if (placeId) {
    revalidatePath(`/owner/places/${placeId}`);
    revalidatePath(`/admin/places/${placeId}`);
  }
}

async function ownerPlaceGuard(placeId: number): Promise<{ user: SessionUser; slug: string } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "يجب تسجيل الدخول أولًا" };
  if (user.role !== "owner" && user.role !== "admin") return { error: "ليس لديك صلاحية لهذا الإجراء" };
  const place = getPlaceById(placeId);
  if (!place) return { error: "المكان غير موجود" };
  if (user.role !== "admin" && place.owner_id !== user.id) return { error: "هذا المكان ليس ضمن حسابك" };
  return { user, slug: place.slug };
}

const placeSchema = z.object({
  name: z.string().trim().min(2, "اسم المكان قصير جدًا").max(100, "اسم المكان طويل جدًا"),
  kind: z.enum(["restaurant", "cafe"]),
  category_id: z.coerce.number().int().positive("اختر التصنيف"),
  state_id: z.coerce.number().int().positive("اختر الولاية"),
  locality_id: z.coerce.number().int().positive().nullable(),
  description: z.string().trim().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل").max(1500, "الوصف طويل جدًا"),
  address: z.string().trim().min(3, "اكتب العنوان").max(200, "العنوان طويل جدًا"),
  phone: z.string().trim().max(30, "رقم الهاتف طويل جدًا"),
  whatsapp: z.string().trim().max(30, "رقم الواتساب طويل جدًا"),
  instagram: z.string().trim().max(200),
  facebook: z.string().trim().max(200),
  price_level: z.coerce.number().int().min(1).max(3),
  delivery_fee: z.coerce.number().int().min(0).max(50000, "رسوم التوصيل مرتفعة جدًا"),
  cover_url: z
    .string()
    .trim()
    .max(500)
    .refine(isImagePathOrUrl, "رابط الصورة غير صالح"),
  logo_url: z
    .string()
    .trim()
    .max(500)
    .refine(isImagePathOrUrl, "رابط الشعار غير صالح"),
});

function readPlaceForm(formData: FormData) {
  return {
    name: str(formData, "name"),
    kind: str(formData, "kind") === "cafe" ? "cafe" : "restaurant",
    category_id: num(formData, "category_id"),
    state_id: num(formData, "state_id"),
    locality_id: intOrNull(formData, "locality_id"),
    description: str(formData, "description"),
    address: str(formData, "address"),
    phone: str(formData, "phone"),
    whatsapp: str(formData, "whatsapp"),
    instagram: str(formData, "instagram"),
    facebook: str(formData, "facebook"),
    price_level: num(formData, "price_level", 2),
    delivery_fee: num(formData, "delivery_fee", 1500),
    cover_url: str(formData, "cover_url"),
    logo_url: str(formData, "logo_url"),
  };
}

function selectedFeatures(formData: FormData, deliveryAvailable: boolean): string[] {
  const raw = formData.getAll("features").map((v) => String(v));
  const features = new Set(raw.filter((f) => f in FEATURE_LABELS && f !== "delivery"));
  if (deliveryAvailable) features.add("delivery");
  return [...features];
}

function validatePlaceRelations(data: { category_id: number; state_id: number; locality_id: number | null }): string | null {
  const db = getDb();
  const category = db.prepare("SELECT id FROM categories WHERE id = ?").get(data.category_id);
  if (!category) return "التصنيف المختار غير موجود";
  const state = db.prepare("SELECT id FROM states WHERE id = ?").get(data.state_id);
  if (!state) return "الولاية المختارة غير موجودة";
  if (data.locality_id) {
    const locality = db
      .prepare("SELECT id FROM localities WHERE id = ? AND state_id = ?")
      .get(data.locality_id, data.state_id);
    if (!locality) return "المحلية المختارة لا تتبع الولاية";
  }
  return null;
}

export async function createPlaceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("يجب تسجيل الدخول أولًا");
  if (user.role !== "owner" && user.role !== "admin") return fail("إضافة الأماكن متاحة لحسابات أصحاب المطاعم والكافيهات فقط");

  const parsed = placeSchema.safeParse(readPlaceForm(formData));
  if (!parsed.success) return fail("راجع الحقول المطلوبة", fieldErrorsFromZod(parsed.error.issues));
  const data = parsed.data;
  const relationError = validatePlaceRelations(data);
  if (relationError) return fail(relationError);

  const deliveryAvailable = checked(formData, "delivery_available");
  const pickupAvailable = checked(formData, "pickup_available");
  if (!deliveryAvailable && !pickupAvailable) return fail("يجب اختيار التوصيل أو الاستلام من المكان على الأقل");
  const features = selectedFeatures(formData, deliveryAvailable);
  const cover = data.cover_url || (data.kind === "cafe" ? "/images/restaurant-08.jpg" : "/images/restaurant-01.jpg");
  const slug = ensureUniqueSlug(slugify(data.name));
  const defaultOpen = data.kind === "cafe" ? "09:00" : "10:00";
  const defaultClose = data.kind === "cafe" ? "23:30" : "23:00";

  let newId = 0;
  runInTransaction((db) => {
    const result = db
      .prepare(
        `INSERT INTO places
          (owner_id, slug, name, kind, category_id, state_id, locality_id, description, address, phone, whatsapp,
           instagram, facebook, price_level, logo_url, cover_url, status, delivery_available, pickup_available, delivery_fee)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
      )
      .run(
        user.id,
        slug,
        data.name,
        data.kind,
        data.category_id,
        data.state_id,
        data.locality_id,
        data.description,
        data.address,
        data.phone || null,
        data.whatsapp || null,
        data.instagram || null,
        data.facebook || null,
        data.price_level,
        data.logo_url || null,
        cover,
        deliveryAvailable ? 1 : 0,
        pickupAvailable ? 1 : 0,
        data.delivery_fee,
      );
    newId = Number(result.lastInsertRowid);
    const insertHours = db.prepare(
      "INSERT INTO place_hours (place_id, day, open_time, close_time, is_closed) VALUES (?, ?, ?, ?, 0)",
    );
    for (let day = 0; day < 7; day += 1) insertHours.run(newId, day, defaultOpen, defaultClose);
    const insertFeature = db.prepare("INSERT OR IGNORE INTO place_features (place_id, feature) VALUES (?, ?)");
    for (const feature of features) insertFeature.run(newId, feature);
    const section = db
      .prepare("INSERT INTO menu_sections (place_id, name, sort_order) VALUES (?, ?, 1)")
      .run(newId, "الأطباق الرئيسية");
    void section;
  });

  revalidatePlace(slug, newId);
  redirect(`/owner/places/${newId}?created=1`);
}

export async function updatePlaceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const placeId = num(formData, "place_id");
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);

  const parsed = placeSchema.safeParse(readPlaceForm(formData));
  if (!parsed.success) return fail("راجع الحقول المطلوبة", fieldErrorsFromZod(parsed.error.issues));
  const data = parsed.data;
  const relationError = validatePlaceRelations(data);
  if (relationError) return fail(relationError);

  const deliveryAvailable = checked(formData, "delivery_available");
  const pickupAvailable = checked(formData, "pickup_available");
  if (!deliveryAvailable && !pickupAvailable) return fail("يجب اختيار التوصيل أو الاستلام من المكان على الأقل");
  const features = selectedFeatures(formData, deliveryAvailable);
  const cover = data.cover_url || (data.kind === "cafe" ? "/images/restaurant-08.jpg" : "/images/restaurant-01.jpg");

  runInTransaction((db) => {
    db.prepare(
      `UPDATE places SET
         name = ?, kind = ?, category_id = ?, state_id = ?, locality_id = ?, description = ?, address = ?,
         phone = ?, whatsapp = ?, instagram = ?, facebook = ?, price_level = ?, logo_url = ?, cover_url = ?,
         delivery_available = ?, pickup_available = ?, delivery_fee = ?, updated_at = datetime('now')
       WHERE id = ?`,
    ).run(
      data.name,
      data.kind,
      data.category_id,
      data.state_id,
      data.locality_id,
      data.description,
      data.address,
      data.phone || null,
      data.whatsapp || null,
      data.instagram || null,
      data.facebook || null,
      data.price_level,
      data.logo_url || null,
      cover,
      deliveryAvailable ? 1 : 0,
      pickupAvailable ? 1 : 0,
      data.delivery_fee,
      placeId,
    );
    db.prepare("DELETE FROM place_features WHERE place_id = ?").run(placeId);
    const insertFeature = db.prepare("INSERT OR IGNORE INTO place_features (place_id, feature) VALUES (?, ?)");
    for (const feature of features) insertFeature.run(placeId, feature);
  });

  revalidatePlace(guard.slug, placeId);
  return okAction("تم حفظ بيانات المكان");
}

export async function updateHoursAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const placeId = num(formData, "place_id");
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);

  const rows: { day: number; open: string | null; close: string | null; closed: boolean }[] = [];
  for (let day = 0; day < 7; day += 1) {
    const closed = checked(formData, `closed_${day}`);
    const open = str(formData, `open_${day}`);
    const close = str(formData, `close_${day}`);
    if (!closed && (!isTime(open) || !isTime(close))) {
      return fail("صيغة الوقت غير صحيحة، استخدم HH:MM مثل 10:00");
    }
    rows.push({ day, open: closed ? null : open, close: closed ? null : close, closed });
  }

  runInTransaction((db) => {
    const stmt = db.prepare(
      `INSERT INTO place_hours (place_id, day, open_time, close_time, is_closed) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(place_id, day) DO UPDATE SET open_time = excluded.open_time, close_time = excluded.close_time, is_closed = excluded.is_closed`,
    );
    for (const row of rows) stmt.run(placeId, row.day, row.open, row.close, row.closed ? 1 : 0);
    db.prepare("UPDATE places SET updated_at = datetime('now') WHERE id = ?").run(placeId);
  });

  revalidatePlace(guard.slug, placeId);
  return okAction("تم حفظ أوقات العمل");
}

export async function setTemporaryClosedAction(placeId: number, closed: boolean): Promise<ActionState> {
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);
  getDb()
    .prepare("UPDATE places SET is_temporarily_closed = ?, updated_at = datetime('now') WHERE id = ?")
    .run(closed ? 1 : 0, placeId);
  revalidatePlace(guard.slug, placeId);
  return okAction(closed ? "تم إغلاق المكان مؤقتًا" : "تم إعادة فتح المكان");
}

// ---------- Menu management ----------

export async function saveSectionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const placeId = num(formData, "place_id");
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);
  const sectionId = intOrNull(formData, "section_id");
  const name = str(formData, "name");
  if (name.length < 2 || name.length > 80) return fail("اسم القسم يجب أن يكون بين حرفين و80 حرفًا");

  const db = getDb();
  if (sectionId) {
    const existing = db.prepare("SELECT id FROM menu_sections WHERE id = ? AND place_id = ?").get(sectionId, placeId);
    if (!existing) return fail("القسم غير موجود");
    db.prepare("UPDATE menu_sections SET name = ? WHERE id = ?").run(name, sectionId);
  } else {
    const max = db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM menu_sections WHERE place_id = ?")
      .get(placeId) as { m: number };
    db.prepare("INSERT INTO menu_sections (place_id, name, sort_order) VALUES (?, ?, ?)").run(name, placeId, Number(max.m) + 1);
  }
  revalidatePlace(guard.slug, placeId);
  return okAction(sectionId ? "تم تعديل القسم" : "تم إضافة القسم");
}

export async function deleteSectionAction(sectionId: number): Promise<ActionState> {
  const db = getDb();
  const section = db.prepare("SELECT id, place_id FROM menu_sections WHERE id = ?").get(sectionId) as
    | { id: number; place_id: number }
    | undefined;
  if (!section) return fail("القسم غير موجود");
  const guard = await ownerPlaceGuard(Number(section.place_id));
  if ("error" in guard) return fail(guard.error);
  db.prepare("DELETE FROM menu_sections WHERE id = ?").run(sectionId);
  revalidatePlace(guard.slug, Number(section.place_id));
  return okAction("تم حذف القسم وأصنافه");
}

export async function saveMenuItemAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const placeId = num(formData, "place_id");
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);

  const itemId = intOrNull(formData, "item_id");
  const sectionId = num(formData, "section_id");
  const name = str(formData, "name");
  const description = str(formData, "description");
  const price = num(formData, "price", -1);
  const imageUrl = str(formData, "image_url");
  const optionsText = str(formData, "options_text");
  const isAvailable = checked(formData, "is_available");
  const isFeatured = checked(formData, "is_featured");

  if (name.length < 2 || name.length > 120) return fail("اسم الصنف يجب أن يكون بين حرفين و120 حرفًا", { name: "اسم غير صالح" });
  if (description.length > 600) return fail("وصف الصنف طويل جدًا", { description: "طويل جدًا" });
  if (!Number.isFinite(price) || price < 100 || price > 50_000_000) {
    return fail("اكتب سعرًا صحيحًا للصنف (100 ج.س على الأقل)", { price: "سعر غير صالح" });
  }
  if (!isImagePathOrUrl(imageUrl)) return fail("رابط صورة الصنف غير صالح", { image_url: "رابط غير صالح" });

  const parsedOptions = parseOptionsText(optionsText);
  if (!parsedOptions.ok) return fail(parsedOptions.error, { options_text: parsedOptions.error });

  const db = getDb();
  const section = db.prepare("SELECT id FROM menu_sections WHERE id = ? AND place_id = ?").get(sectionId, placeId);
  if (!section) return fail("اختر قسمًا صحيحًا للصنف");
  if (itemId) {
    const existing = db.prepare("SELECT id FROM menu_items WHERE id = ? AND place_id = ?").get(itemId, placeId);
    if (!existing) return fail("الصنف غير موجود");
  }

  runInTransaction((tx) => {
    let targetId = itemId;
    if (itemId) {
      tx.prepare(
        `UPDATE menu_items SET section_id = ?, name = ?, description = ?, price = ?, image_url = ?,
           is_available = ?, is_featured = ? WHERE id = ? AND place_id = ?`,
      ).run(sectionId, name, description, Math.round(price), imageUrl || null, isAvailable ? 1 : 0, isFeatured ? 1 : 0, itemId, placeId);
    } else {
      const max = tx
        .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM menu_items WHERE section_id = ?")
        .get(sectionId) as { m: number };
      const result = tx
        .prepare(
          `INSERT INTO menu_items (place_id, section_id, name, description, price, image_url, is_available, is_featured, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          placeId,
          sectionId,
          name,
          description,
          Math.round(price),
          imageUrl || null,
          isAvailable ? 1 : 0,
          isFeatured ? 1 : 0,
          Number(max.m) + 1,
        );
      targetId = Number(result.lastInsertRowid);
    }
    if (targetId) {
      tx.prepare("DELETE FROM item_options WHERE item_id = ?").run(targetId);
      const insertOption = tx.prepare(
        "INSERT INTO item_options (item_id, name, price_delta, sort_order) VALUES (?, ?, ?, ?)",
      );
      parsedOptions.options.forEach((option, index) => {
        insertOption.run(targetId, option.name, option.price_delta, index);
      });
    }
    tx.prepare("UPDATE places SET updated_at = datetime('now') WHERE id = ?").run(placeId);
  });

  revalidatePlace(guard.slug, placeId);
  return okAction(itemId ? "تم تحديث الصنف" : "تمت إضافة الصنف للقائمة");
}

export async function deleteMenuItemAction(itemId: number): Promise<ActionState> {
  const db = getDb();
  const item = db.prepare("SELECT id, place_id FROM menu_items WHERE id = ?").get(itemId) as
    | { id: number; place_id: number }
    | undefined;
  if (!item) return fail("الصنف غير موجود");
  const guard = await ownerPlaceGuard(Number(item.place_id));
  if ("error" in guard) return fail(guard.error);
  db.prepare("DELETE FROM menu_items WHERE id = ?").run(itemId);
  revalidatePlace(guard.slug, Number(item.place_id));
  return okAction("تم حذف الصنف");
}

export async function toggleMenuItemAction(itemId: number, available: boolean): Promise<ActionState> {
  const db = getDb();
  const item = db.prepare("SELECT id, place_id FROM menu_items WHERE id = ?").get(itemId) as
    | { id: number; place_id: number }
    | undefined;
  if (!item) return fail("الصنف غير موجود");
  const guard = await ownerPlaceGuard(Number(item.place_id));
  if ("error" in guard) return fail(guard.error);
  db.prepare("UPDATE menu_items SET is_available = ? WHERE id = ?").run(available ? 1 : 0, itemId);
  revalidatePlace(guard.slug, Number(item.place_id));
  return okAction(available ? "الصنف متاح الآن" : "تم إيقاف الصنف مؤقتًا");
}

// ---------- Offers ----------

export async function addOfferAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const placeId = num(formData, "place_id");
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);
  const title = str(formData, "title");
  const description = str(formData, "description");
  const discount = Math.round(num(formData, "discount_percent", 0));
  const code = str(formData, "code");
  if (title.length < 2 || title.length > 140) return fail("عنوان العرض غير صالح");
  if (description.length > 500) return fail("وصف العرض طويل جدًا");
  if (discount < 0 || discount > 100) return fail("نسبة الخصم يجب أن تكون بين 0 و100");
  if (code.length > 40) return fail("كود العرض طويل جدًا");

  getDb()
    .prepare("INSERT INTO offers (place_id, title, description, discount_percent, code, is_active) VALUES (?, ?, ?, ?, ?, 1)")
    .run(placeId, title, description || null, discount, code || null);
  revalidatePlace(guard.slug, placeId);
  return okAction("تم إضافة العرض");
}

export async function toggleOfferAction(offerId: number, active: boolean): Promise<ActionState> {
  const offer = getDb().prepare("SELECT id, place_id FROM offers WHERE id = ?").get(offerId) as
    | { id: number; place_id: number }
    | undefined;
  if (!offer) return fail("العرض غير موجود");
  const guard = await ownerPlaceGuard(Number(offer.place_id));
  if ("error" in guard) return fail(guard.error);
  getDb().prepare("UPDATE offers SET is_active = ? WHERE id = ?").run(active ? 1 : 0, offerId);
  revalidatePlace(guard.slug, Number(offer.place_id));
  return okAction(active ? "تم تفعيل العرض" : "تم إيقاف العرض");
}

export async function deleteOfferAction(offerId: number): Promise<ActionState> {
  const offer = getDb().prepare("SELECT id, place_id FROM offers WHERE id = ?").get(offerId) as
    | { id: number; place_id: number }
    | undefined;
  if (!offer) return fail("العرض غير موجود");
  const guard = await ownerPlaceGuard(Number(offer.place_id));
  if ("error" in guard) return fail(guard.error);
  getDb().prepare("DELETE FROM offers WHERE id = ?").run(offerId);
  revalidatePlace(guard.slug, Number(offer.place_id));
  return okAction("تم حذف العرض");
}

// ---------- Place photos ----------

export async function addPlaceMediaAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const placeId = num(formData, "place_id");
  const guard = await ownerPlaceGuard(placeId);
  if ("error" in guard) return fail(guard.error);
  const url = str(formData, "url");
  const caption = str(formData, "caption");
  if (!url) return fail("اختر صورة أو الصق رابطها أولًا");
  if (!isImagePathOrUrl(url)) return fail("رابط الصورة غير صالح");
  if (caption.length > 120) return fail("وصف الصورة طويل جدًا (120 حرفًا كحد أقصى)");

  const db = getDb();
  const max = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM place_media WHERE place_id = ?")
    .get(placeId) as { m: number };
  db.prepare("INSERT INTO place_media (place_id, url, caption, sort_order) VALUES (?, ?, ?, ?)").run(
    placeId,
    url,
    caption || null,
    Number(max.m) + 1,
  );
  revalidatePlace(guard.slug, placeId);
  return okAction("تمت إضافة الصورة لمعرض المكان");
}

export async function deletePlaceMediaAction(mediaId: number): Promise<ActionState> {
  const db = getDb();
  const media = db.prepare("SELECT id, place_id FROM place_media WHERE id = ?").get(mediaId) as
    | { id: number; place_id: number }
    | undefined;
  if (!media) return fail("الصورة غير موجودة");
  const guard = await ownerPlaceGuard(Number(media.place_id));
  if ("error" in guard) return fail(guard.error);
  db.prepare("DELETE FROM place_media WHERE id = ?").run(mediaId);
  revalidatePlace(guard.slug, Number(media.place_id));
  return okAction("تم حذف الصورة من المعرض");
}

// ---------- Reviews ----------

export async function replyReviewAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("يجب تسجيل الدخول أولًا");
  if (user.role !== "owner" && user.role !== "admin") return fail("ليس لديك صلاحية للرد على التقييمات");
  const reviewId = num(formData, "review_id");
  const reply = str(formData, "reply");
  if (reply.length < 2 || reply.length > 1000) return fail("اكتب ردًا بين حرفين و1000 حرف");

  const review = getReviewForOwner(reviewId);
  if (!review) return fail("التقييم غير موجود");
  if (user.role !== "admin" && Number(review.place_owner_id) !== user.id) return fail("هذا التقييم ليس لمكانك");

  getDb()
    .prepare("UPDATE reviews SET owner_reply = ?, owner_reply_at = datetime('now') WHERE id = ?")
    .run(reply, reviewId);
  revalidatePath(`/places/${review.place_slug}`);
  revalidatePath("/owner/reviews");
  revalidatePath("/admin/reviews");
  return okAction("تم حفظ ردك على التقييم");
}
