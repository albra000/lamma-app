import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./password";
import {
  MENU_TEMPLATES,
  OWNER_REPLIES,
  REVIEW_COMMENTS,
  SEED_CATEGORIES,
  SEED_FAVORITES,
  SEED_PASSWORD,
  SEED_PLACES,
  SEED_STATES,
  SEED_USERS,
  type SeedPlace,
} from "./seed-data";
import type { PlaceKind } from "./types";

function sqlDate(msAgo: number): string {
  const d = new Date(Date.now() - msAgo);
  return d.toISOString().slice(0, 19).replace("T", " ");
}

function roundPrice(value: number): number {
  return Math.max(500, Math.round(value / 100) * 100);
}

function priceFactor(level: number): number {
  return level === 1 ? 0.85 : level === 3 ? 1.25 : 1;
}

function hoursForPlace(place: SeedPlace): { open: string; close: string } {
  if (place.kind === "restaurant") {
    switch (place.category) {
      case "breakfast":
        return { open: "06:00", close: "22:00" };
      case "grills":
        return { open: "12:00", close: "00:00" };
      case "fastfood":
        return { open: "10:00", close: "01:00" };
      case "seafood":
        return { open: "11:00", close: "23:30" };
      case "healthy":
        return { open: "08:00", close: "22:00" };
      default:
        return { open: "10:00", close: "23:00" };
    }
  }
  switch (place.category) {
    case "bakery":
      return { open: "06:00", close: "21:00" };
    case "coffee":
      return { open: "08:30", close: "23:30" };
    case "icecream":
      return { open: "11:00", close: "23:30" };
    case "desserts":
      return { open: "10:00", close: "23:00" };
    default:
      return { open: "09:00", close: "23:00" };
  }
}

interface SeedOrderItem {
  name: string;
  qty: number;
  options?: string[];
}

function seedOrder(
  db: DatabaseSync,
  input: {
    orderNumber: string;
    userId: number;
    placeSlug: string;
    placeId: number;
    stateId: number;
    localityId: number | null;
    customerName: string;
    customerPhone: string;
    fulfillment: "pickup" | "delivery";
    address?: string;
    paymentMethod: "cash" | "transfer";
    items: SeedOrderItem[];
    status: string;
    history: { status: string; note?: string; minutesAfter?: number }[];
    minutesAgo: number;
  },
) {
  const place = db
    .prepare("SELECT delivery_fee FROM places WHERE id = ?")
    .get(input.placeId) as { delivery_fee: number } | undefined;
  const fee = input.fulfillment === "delivery" ? Number(place?.delivery_fee ?? 1500) : 0;

  const lines = input.items.map((line) => {
    const item = db
      .prepare("SELECT id, price FROM menu_items WHERE place_id = ? AND name = ? LIMIT 1")
      .get(input.placeId, line.name) as { id: number; price: number } | undefined;
    if (!item) throw new Error(`Seed order item not found: ${line.name}`);
    let unit = Number(item.price);
    const chosen: { id: number; name: string; price_delta: number }[] = [];
    for (const optionName of line.options ?? []) {
      const option = db
        .prepare("SELECT id, name, price_delta FROM item_options WHERE item_id = ? AND name = ? LIMIT 1")
        .get(item.id, optionName) as { id: number; name: string; price_delta: number } | undefined;
      if (!option) throw new Error(`Seed option not found: ${optionName}`);
      unit += Number(option.price_delta);
      chosen.push({ id: Number(option.id), name: option.name, price_delta: Number(option.price_delta) });
    }
    return {
      itemId: Number(item.id),
      name: line.name,
      unitPrice: unit,
      qty: line.qty,
      optionsJson: JSON.stringify(chosen),
      lineTotal: unit * line.qty,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const total = subtotal + fee;
  const baseMs = Date.now() - input.minutesAgo * 60 * 1000;
  const lastStep = input.history[input.history.length - 1]?.minutesAfter ?? 0;

  const orderResult = db
    .prepare(
      `INSERT INTO orders
        (order_number, user_id, place_id, customer_name, customer_phone, fulfillment, state_id, locality_id,
         address, notes, payment_method, subtotal, delivery_fee, total, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.orderNumber,
      input.userId,
      input.placeId,
      input.customerName,
      input.customerPhone,
      input.fulfillment,
      input.stateId,
      input.localityId,
      input.address ?? null,
      null,
      input.paymentMethod,
      subtotal,
      fee,
      total,
      input.status,
      sqlDate(input.minutesAgo * 60 * 1000),
      sqlDate((input.minutesAgo - lastStep) * 60 * 1000),
    );
  const orderId = Number(orderResult.lastInsertRowid);

  for (const line of lines) {
    db.prepare(
      `INSERT INTO order_items (order_id, item_id, name, unit_price, options_json, qty, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(orderId, line.itemId, line.name, line.unitPrice, line.optionsJson, line.qty, line.lineTotal);
  }

  for (const step of input.history) {
    db.prepare(
      "INSERT INTO order_status_history (order_id, status, note, created_at) VALUES (?, ?, ?, ?)",
    ).run(orderId, step.status, step.note ?? null, sqlDate((input.minutesAgo - (step.minutesAfter ?? 0)) * 60 * 1000));
  }
}

export function seedIfEmpty(db: DatabaseSync): void {
  const row = db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number } | undefined;
  if (row && Number(row.c) > 0) return;

  db.exec("BEGIN IMMEDIATE");
  try {
    // ---------- Users ----------
    const userIds: Record<string, number> = {};
    const insertUser = db.prepare(
      "INSERT INTO users (name, email, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    );
    SEED_USERS.forEach((user, index) => {
      const result = insertUser.run(
        user.name,
        user.email,
        user.phone,
        hashPassword(SEED_PASSWORD),
        user.role,
        sqlDate((60 - index) * 24 * 3600 * 1000),
      );
      userIds[user.key] = Number(result.lastInsertRowid);
    });
    const customerKeys = ["customer", "customer2", "customer3", "customer4", "customer5", "customer6"];

    // ---------- States & localities ----------
    const stateIds: Record<string, number> = {};
    const localityIds: Record<string, number> = {};
    const insertState = db.prepare("INSERT INTO states (name_ar, sort_order) VALUES (?, ?)");
    const insertLocality = db.prepare("INSERT INTO localities (state_id, name_ar) VALUES (?, ?)");
    SEED_STATES.forEach((state, index) => {
      const result = insertState.run(state.name, index + 1);
      const stateId = Number(result.lastInsertRowid);
      stateIds[state.name] = stateId;
      state.localities.forEach((locality) => {
        const locResult = insertLocality.run(stateId, locality);
        localityIds[`${state.name}|${locality}`] = Number(locResult.lastInsertRowid);
      });
    });

    // ---------- Categories ----------
    const categoryIds: Record<string, number> = {};
    const insertCategory = db.prepare(
      "INSERT INTO categories (slug, name_ar, emoji, kind, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)",
    );
    SEED_CATEGORIES.forEach((category, index) => {
      const result = insertCategory.run(
        category.slug,
        category.name_ar,
        category.emoji,
        category.kind,
        category.description,
        index + 1,
      );
      categoryIds[category.slug] = Number(result.lastInsertRowid);
    });

    // ---------- Places + hours + media + features + menus + offers ----------
    const placeIds: Record<string, number> = {};
    const insertPlace = db.prepare(
      `INSERT INTO places
        (owner_id, slug, name, kind, category_id, state_id, locality_id, description, address, lat, lng,
         phone, whatsapp, instagram, facebook, price_level, logo_url, cover_url, status, is_featured, is_verified,
         is_temporarily_closed, delivery_available, pickup_available, delivery_fee, views_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`,
    );
    const insertHours = db.prepare(
      "INSERT INTO place_hours (place_id, day, open_time, close_time, is_closed) VALUES (?, ?, ?, ?, 0)",
    );
    const insertMedia = db.prepare(
      "INSERT INTO place_media (place_id, url, caption, sort_order) VALUES (?, ?, ?, ?)",
    );
    const insertFeature = db.prepare("INSERT OR IGNORE INTO place_features (place_id, feature) VALUES (?, ?)");
    const insertSection = db.prepare(
      "INSERT INTO menu_sections (place_id, name, sort_order) VALUES (?, ?, ?)",
    );
    const insertMenuItem = db.prepare(
      `INSERT INTO menu_items (place_id, section_id, name, description, price, is_available, is_featured, sort_order)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
    );
    const insertOption = db.prepare(
      "INSERT INTO item_options (item_id, name, price_delta, sort_order) VALUES (?, ?, ?, ?)",
    );
    const insertOffer = db.prepare(
      "INSERT INTO offers (place_id, title, description, discount_percent, code, is_active) VALUES (?, ?, ?, ?, ?, 1)",
    );

    SEED_PLACES.forEach((place, index) => {
      const state = SEED_STATES.find((s) => s.name === place.state);
      const stateId = stateIds[place.state];
      const localityId = localityIds[`${place.state}|${place.locality}`] ?? null;
      if (!stateId) throw new Error(`Missing state for ${place.name}`);
      if (state && !localityIds[`${place.state}|${place.locality}`]) {
        throw new Error(`Missing locality ${place.locality} in ${place.state}`);
      }
      const localityIndex = state ? state.localities.indexOf(place.locality) : 0;
      const lat = state ? state.lat + (localityIndex - 1) * 0.035 : null;
      const lng = state ? state.lng + ((index % 5) - 2) * 0.03 : null;
      const phoneMain = `9${1 + (index % 5)}${String(100 + ((index * 37) % 900)).padStart(3, "0")}`;
      const phoneTail = String(1000 + ((index * 7919) % 9000)).slice(-4);
      const phone = `+249 ${phoneMain.slice(0, 2)} ${phoneMain.slice(2)} ${phoneTail}`;
      const whatsapp = `+249${phoneMain}${phoneTail}`;
      const status = place.status ?? "approved";
      const isApproved = status === "approved";
      const ownerKey = place.owner ?? "owner2";
      const deliveryAvailable =
        place.delivery ?? (place.kind === "restaurant" || !place.features.includes("pickup_available"));
      const pickupAvailable = place.pickup ?? true;
      const createdMsAgo = (place.createdDaysAgo ?? 30) * 24 * 3600 * 1000 + (index % 7) * 3600 * 1000;
      const views = place.views ?? 80 + ((index * 53) % 420);

      const result = insertPlace.run(
        userIds[ownerKey] ?? null,
        place.slug,
        place.name,
        place.kind as PlaceKind,
        categoryIds[place.category],
        stateId,
        localityId,
        place.description,
        place.address,
        lat,
        lng,
        phone,
        whatsapp,
        null,
        null,
        place.price,
        null,
        place.cover,
        status,
        isApproved && place.featured ? 1 : 0,
        isApproved && place.verified ? 1 : 0,
        deliveryAvailable ? 1 : 0,
        pickupAvailable ? 1 : 0,
        1500,
        views,
        sqlDate(createdMsAgo),
        sqlDate(createdMsAgo),
      );
      const placeId = Number(result.lastInsertRowid);
      placeIds[place.slug] = placeId;

      const hours = hoursForPlace(place);
      for (let day = 0; day < 7; day += 1) {
        insertHours.run(placeId, day, hours.open, hours.close);
      }

      const gallery = place.gallery.length ? place.gallery : [place.cover];
      [...new Set(gallery)].forEach((url, mediaIndex) => {
        insertMedia.run(placeId, url, mediaIndex === 0 ? place.name : null, mediaIndex);
      });

      for (const feature of new Set(place.features)) {
        if (feature === "pickup_available") continue;
        insertFeature.run(placeId, feature);
      }
      if (deliveryAvailable) insertFeature.run(placeId, "delivery");

      // Menu (even pending places get a draft menu so the owner can manage it)
      const sections = MENU_TEMPLATES[place.category];
      if (!sections) throw new Error(`Missing menu template: ${place.category}`);
      const factor = priceFactor(place.price);
      sections.forEach((section, sectionIndex) => {
        const sectionResult = insertSection.run(placeId, section.name, sectionIndex);
        const sectionId = Number(sectionResult.lastInsertRowid);
        section.items.forEach((item, itemIndex) => {
          const itemResult = insertMenuItem.run(
            placeId,
            sectionId,
            item.name,
            item.description ?? "",
            roundPrice(item.price * factor),
            item.featured ? 1 : 0,
            itemIndex,
          );
          const itemId = Number(itemResult.lastInsertRowid);
          (item.options ?? []).forEach(([optionName, delta], optionIndex) => {
            insertOption.run(itemId, optionName, roundPrice(delta * factor), optionIndex);
          });
        });
      });

      if (isApproved) {
        for (const offer of place.offers ?? []) {
          insertOffer.run(placeId, offer.title, offer.description, offer.discount, offer.code ?? null);
        }
      }
    });

    // ---------- Reviews ----------
    const insertReview = db.prepare(
      `INSERT INTO reviews (place_id, user_id, rating, comment, status, owner_reply, owner_reply_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'published', ?, ?, ?, ?)`,
    );
    let approvedIndex = 0;
    for (const place of SEED_PLACES) {
      if ((place.status ?? "approved") !== "approved") continue;
      const placeId = placeIds[place.slug];
      const count = 2 + (approvedIndex % 4);
      const useLow = approvedIndex % 7 === 3;
      const pattern = useLow ? [4, 5, 3, 4, 2] : [5, 4, 5, 4, 3];
      for (let k = 0; k < count; k += 1) {
        const userKey = customerKeys[(approvedIndex + k) % customerKeys.length];
        const rating = pattern[(approvedIndex + k) % pattern.length];
        const comments = REVIEW_COMMENTS[rating] ?? REVIEW_COMMENTS[4];
        const comment = comments[(approvedIndex + k) % comments.length];
        const daysAgo = 2 + ((approvedIndex * 5 + k * 7) % 40);
        const created = sqlDate(daysAgo * 24 * 3600 * 1000 + k * 3600 * 1000);
        const withReply = k === 0 && (place.verified || approvedIndex % 3 === 0);
        const reply = withReply ? OWNER_REPLIES[approvedIndex % OWNER_REPLIES.length] : null;
        insertReview.run(
          placeId,
          userIds[userKey],
          rating,
          comment,
          reply,
          withReply ? created : null,
          created,
          created,
        );
      }
      approvedIndex += 1;
    }

    // ---------- Favorites ----------
    const insertFavorite = db.prepare("INSERT OR IGNORE INTO favorites (user_id, place_id) VALUES (?, ?)");
    for (const favorite of SEED_FAVORITES) {
      insertFavorite.run(userIds[favorite.user], placeIds[favorite.place]);
    }

    // ---------- Demo orders ----------
    const placeMeta = (slug: string) => {
      const seed = SEED_PLACES.find((p) => p.slug === slug);
      if (!seed) throw new Error(`Missing seed place ${slug}`);
      return {
        placeId: placeIds[slug],
        stateId: stateIds[seed.state],
        localityId: localityIds[`${seed.state}|${seed.locality}`] ?? null,
      };
    };

    {
      const meta = placeMeta("lamma-home-kitchen");
      seedOrder(db, {
        orderNumber: "LM-100001",
        userId: userIds.customer,
        placeSlug: "lamma-home-kitchen",
        ...meta,
        customerName: "سارة أحمد",
        customerPhone: "+249 91 234 5678",
        fulfillment: "delivery",
        address: "حي الدوحة، مربع 12، أم درمان",
        paymentMethod: "cash",
        items: [
          { name: "عصيدة بالويكة", qty: 1, options: ["لحم إضافي"] },
          { name: "شية لحم ضاني", qty: 1 },
          { name: "كسرة بالدمعة", qty: 1 },
        ],
        status: "preparing",
        history: [
          { status: "new", minutesAfter: 0 },
          { status: "accepted", minutesAfter: 3, note: "تم قبول الطلب" },
          { status: "preparing", minutesAfter: 8, note: "المطبخ بدأ تحضير الطلب" },
        ],
        minutesAgo: 35,
      });
    }
    {
      const meta = placeMeta("lamma-home-kitchen");
      seedOrder(db, {
        orderNumber: "LM-100002",
        userId: userIds.customer,
        placeSlug: "lamma-home-kitchen",
        ...meta,
        customerName: "سارة أحمد",
        customerPhone: "+249 91 234 5678",
        fulfillment: "pickup",
        paymentMethod: "cash",
        items: [
          { name: "عصيدة بالويكة", qty: 2, options: ["كسرة زيادة"] },
          { name: "سلطة عجينة", qty: 1 },
        ],
        status: "completed",
        history: [
          { status: "new", minutesAfter: 0 },
          { status: "accepted", minutesAfter: 2 },
          { status: "preparing", minutesAfter: 6 },
          { status: "completed", minutesAfter: 25, note: "جاهز للاستلام" },
        ],
        minutesAgo: 2 * 24 * 60 + 90,
      });
    }
    {
      const meta = placeMeta("nile-pizza");
      seedOrder(db, {
        orderNumber: "LM-100003",
        userId: userIds.customer2,
        placeSlug: "nile-pizza",
        ...meta,
        customerName: "محمد علي",
        customerPhone: "+249 92 555 0192",
        fulfillment: "delivery",
        address: "شارع القصر، الخرطوم",
        paymentMethod: "transfer",
        items: [
          { name: "مارغريتا", qty: 1, options: ["حجم عائلي"] },
          { name: "بطاطس مقلية", qty: 1 },
        ],
        status: "new",
        history: [{ status: "new", minutesAfter: 0 }],
        minutesAgo: 10,
      });
    }
    {
      const meta = placeMeta("lamma-cafe");
      seedOrder(db, {
        orderNumber: "LM-100004",
        userId: userIds.customer3,
        placeSlug: "lamma-cafe",
        ...meta,
        customerName: "أسماء عثمان",
        customerPhone: "+249 90 111 8842",
        fulfillment: "pickup",
        paymentMethod: "cash",
        items: [
          { name: "قهوة سودانية", qty: 2 },
          { name: "كيكة اليوم", qty: 1 },
        ],
        status: "accepted",
        history: [
          { status: "new", minutesAfter: 0 },
          { status: "accepted", minutesAfter: 4 },
        ],
        minutesAgo: 50,
      });
    }
    {
      const meta = placeMeta("port-sudan-fish");
      seedOrder(db, {
        orderNumber: "LM-100005",
        userId: userIds.customer4,
        placeSlug: "port-sudan-fish",
        ...meta,
        customerName: "خالد إبراهيم",
        customerPhone: "+249 91 777 3004",
        fulfillment: "delivery",
        address: "حي الطرفة، بورتسودان",
        paymentMethod: "cash",
        items: [
          { name: "سمك مشوي", qty: 1 },
          { name: "سلطة عجينة", qty: 1 },
        ],
        status: "on_the_way",
        history: [
          { status: "new", minutesAfter: 0 },
          { status: "accepted", minutesAfter: 2 },
          { status: "preparing", minutesAfter: 7 },
          { status: "on_the_way", minutesAfter: 20, note: "المندوب في الطريق" },
        ],
        minutesAgo: 60,
      });
    }
    {
      const meta = placeMeta("omdurman-sweets");
      seedOrder(db, {
        orderNumber: "LM-100006",
        userId: userIds.customer5,
        placeSlug: "omdurman-sweets",
        ...meta,
        customerName: "نوال حسن",
        customerPhone: "+249 99 222 4471",
        fulfillment: "pickup",
        paymentMethod: "cash",
        items: [
          { name: "بسبوسة", qty: 2, options: ["قشطة"] },
          { name: "كنافة", qty: 1 },
        ],
        status: "completed",
        history: [
          { status: "new", minutesAfter: 0 },
          { status: "accepted", minutesAfter: 2 },
          { status: "preparing", minutesAfter: 5 },
          { status: "completed", minutesAfter: 20 },
        ],
        minutesAgo: 4 * 24 * 60,
      });
    }
    {
      const meta = placeMeta("burger-al-saha");
      seedOrder(db, {
        orderNumber: "LM-100007",
        userId: userIds.customer6,
        placeSlug: "burger-al-saha",
        ...meta,
        customerName: "ياسر الطيب",
        customerPhone: "+249 96 333 1200",
        fulfillment: "delivery",
        address: "حي الزهور، المناقل",
        paymentMethod: "cash",
        items: [
          { name: "برجر كلاسيك", qty: 1 },
          { name: "بطاطس مقلية", qty: 1 },
        ],
        status: "cancelled",
        history: [
          { status: "new", minutesAfter: 0 },
          { status: "cancelled", minutesAfter: 6, note: "تم الإلغاء بطلب من الزبون" },
        ],
        minutesAgo: 26 * 60,
      });
    }

    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore
    }
    throw error;
  }
}
