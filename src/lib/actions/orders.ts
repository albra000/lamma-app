"use server";

import { revalidatePath } from "next/cache";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { getDb, runInTransaction } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getPlaceById } from "@/lib/places";
import { canTransition, getOrderById, getOrderRowByNumber } from "@/lib/orders";
import { ORDER_STATUS_LABELS, ORDER_STATUS_ORDER, normalizePhone } from "@/lib/format";
import { fail } from "@/lib/form";
import type { ActionState, CheckoutPayload } from "@/lib/action-types";
import type { OrderStatus } from "@/lib/types";

const checkoutSchema = z.object({
  placeId: z.number().int().positive(),
  items: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        qty: z.number().int().min(1).max(50),
        optionIds: z.array(z.number().int().positive()).max(20),
        notes: z.string().max(300).optional(),
      }),
    )
    .min(1, "السلة فارغة")
    .max(50),
  customerName: z.string().trim().min(2, "اكتب اسمك").max(80, "الاسم طويل جدًا"),
  customerPhone: z.string().trim().min(7, "اكتب رقم هاتف صحيح").max(24, "رقم الهاتف طويل جدًا"),
  fulfillment: z.enum(["pickup", "delivery"]),
  stateId: z.number().int().positive().nullable().optional(),
  localityId: z.number().int().positive().nullable().optional(),
  address: z.string().trim().max(300).optional(),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["cash", "transfer"]),
});

function revalidateOrderPaths(orderNumber?: string) {
  revalidatePath("/owner");
  revalidatePath("/owner/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath("/track");
  if (orderNumber) revalidatePath(`/orders/${orderNumber}`);
}

export async function createOrderAction(
  payload: CheckoutPayload,
): Promise<{ ok: boolean; error?: string; orderNumber?: string; phone?: string }> {
  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "راجع بيانات الطلب" };
  }
  const data = parsed.data;
  const phoneDigits = normalizePhone(data.customerPhone);
  if (phoneDigits.length < 9) return { ok: false, error: "اكتب رقم هاتف صحيح (مثال: 0912345678)" };

  const place = getPlaceById(data.placeId);
  if (!place || place.status !== "approved") return { ok: false, error: "المكان غير متاح للطلب حاليًا" };
  if (place.is_temporarily_closed) return { ok: false, error: "المكان مغلق مؤقتًا حاليًا، جرّب لاحقًا" };

  let deliveryFee = 0;
  let address: string | null = null;
  if (data.fulfillment === "delivery") {
    if (!place.delivery_available) return { ok: false, error: "هذا المكان لا يوفر خدمة التوصيل" };
    if (!data.address || data.address.trim().length < 5) {
      return { ok: false, error: "اكتب العنوان بالتفصيل للتوصيل (الحي، المربع، أقرب علامة)" };
    }
    address = data.address.trim();
    deliveryFee = Number(place.delivery_fee) || 0;
  } else if (!place.pickup_available) {
    return { ok: false, error: "هذا المكان لا يوفر الاستلام من المكان" };
  }

  const db = getDb();
  const getItem = db.prepare("SELECT id, name, price, is_available FROM menu_items WHERE id = ? AND place_id = ?");
  const getOption = db.prepare("SELECT id, name, price_delta FROM item_options WHERE id = ? AND item_id = ?");

  const lines: {
    itemId: number;
    name: string;
    unitPrice: number;
    qty: number;
    optionsJson: string;
    notes: string | null;
    lineTotal: number;
  }[] = [];

  for (const line of data.items) {
    const item = getItem.get(line.itemId, data.placeId) as
      | { id: number; name: string; price: number; is_available: number }
      | undefined;
    if (!item) return { ok: false, error: "أحد الأصناف المختارة لم يعد متاحًا في القائمة" };
    if (!Number(item.is_available)) return { ok: false, error: `الصنف «${item.name}» غير متوفر حاليًا` };

    let unit = Number(item.price);
    const chosen: { id: number; name: string; price_delta: number }[] = [];
    for (const optionId of [...new Set(line.optionIds)]) {
      const option = getOption.get(optionId, item.id) as
        | { id: number; name: string; price_delta: number }
        | undefined;
      if (!option) return { ok: false, error: "أحد الخيارات المختارة غير صالح" };
      unit += Number(option.price_delta);
      chosen.push({ id: Number(option.id), name: option.name, price_delta: Number(option.price_delta) });
    }
    const qty = line.qty;
    lines.push({
      itemId: Number(item.id),
      name: item.name,
      unitPrice: unit,
      qty,
      optionsJson: JSON.stringify(chosen),
      notes: line.notes?.trim() ? line.notes.trim().slice(0, 300) : null,
      lineTotal: unit * qty,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const total = subtotal + deliveryFee;
  const user = await getCurrentUser();

  let orderNumber = "";
  runInTransaction((tx) => {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candidate = `LM-${randomInt(100000, 999999)}`;
      const exists = tx.prepare("SELECT 1 AS x FROM orders WHERE order_number = ?").get(candidate);
      if (!exists) {
        orderNumber = candidate;
        break;
      }
    }
    if (!orderNumber) throw new Error("ORDER_NUMBER_FAILED");

    let stateId: number | null = place.state_id;
    let localityId: number | null = place.locality_id;
    if (data.fulfillment === "delivery") {
      if (data.stateId) stateId = data.stateId;
      if (data.localityId) {
        const loc = tx.prepare("SELECT id FROM localities WHERE id = ? AND state_id = ?").get(data.localityId, stateId);
        localityId = loc ? data.localityId : null;
      } else {
        localityId = null;
      }
    }

    const result = tx
      .prepare(
        `INSERT INTO orders
          (order_number, user_id, place_id, customer_name, customer_phone, fulfillment, state_id, locality_id,
           address, notes, payment_method, subtotal, delivery_fee, total, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      )
      .run(
        orderNumber,
        user?.id ?? null,
        data.placeId,
        data.customerName,
        data.customerPhone,
        data.fulfillment,
        stateId,
        localityId,
        address,
        data.notes?.trim() ? data.notes.trim().slice(0, 500) : null,
        data.paymentMethod,
        subtotal,
        deliveryFee,
        total,
      );
    const orderId = Number(result.lastInsertRowid);
    const insertItem = tx.prepare(
      `INSERT INTO order_items (order_id, item_id, name, unit_price, options_json, notes, qty, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const line of lines) {
      insertItem.run(orderId, line.itemId, line.name, line.unitPrice, line.optionsJson, line.notes, line.qty, line.lineTotal);
    }
    tx.prepare("INSERT INTO order_status_history (order_id, status, note) VALUES (?, 'new', ?)").run(
      orderId,
      "تم استلام الطلب وبانتظار موافقة المكان",
    );
  });

  revalidateOrderPaths(orderNumber);
  return { ok: true, orderNumber, phone: data.customerPhone };
}

export async function updateOrderStatusAction(
  orderId: number,
  nextStatus: OrderStatus,
  note?: string,
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("يجب تسجيل الدخول أولًا");
  if (!ORDER_STATUS_ORDER.includes(nextStatus) && nextStatus !== "cancelled") return fail("حالة الطلب غير صالحة");
  if (user.role !== "owner" && user.role !== "admin") return fail("ليس لديك صلاحية لتحديث الطلبات");

  const order = getOrderById(orderId);
  if (!order) return fail("الطلب غير موجود");
  if (user.role === "owner" && Number(order.place_owner_id) !== user.id) return fail("هذا الطلب ليس لمكانك");
  if (order.status === nextStatus) return fail("الطلب في هذه الحالة بالفعل");
  if (!canTransition(order.status, nextStatus)) return fail("لا يمكن الانتقال إلى هذه الحالة من الحالة الحالية");

  const cleanNote = (note ?? "").trim().slice(0, 300) || ORDER_STATUS_LABELS[nextStatus];
  runInTransaction((tx) => {
    tx.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, orderId);
    tx.prepare("INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)").run(
      orderId,
      nextStatus,
      cleanNote,
    );
  });
  revalidateOrderPaths(order.order_number);
  return { ok: true, success: `تم تحديث حالة الطلب إلى «${ORDER_STATUS_LABELS[nextStatus]}»` };
}

export async function cancelOwnOrderAction(orderNumber: string): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("يجب تسجيل الدخول لإلغاء الطلب");
  const order = getOrderRowByNumber(orderNumber);
  if (!order) return fail("الطلب غير موجود");
  if (Number(order.user_id) !== user.id) return fail("يمكنك إلغاء طلباتك فقط");
  if (order.status !== "new") return fail("لا يمكن إلغاء الطلب بعد قبول المكان له. تواصل مع المكان مباشرة.");

  runInTransaction((tx) => {
    tx.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(order.id);
    tx.prepare("INSERT INTO order_status_history (order_id, status, note) VALUES (?, 'cancelled', ?)").run(
      order.id,
      "تم الإلغاء بطلب من الزبون",
    );
  });
  revalidateOrderPaths(order.order_number);
  return { ok: true, success: "تم إلغاء الطلب" };
}
