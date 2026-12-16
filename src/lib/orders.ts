import { getDb } from "./db";
import type { OrderDetails, OrderItemRow, OrderRow, OrderStatus } from "./types";

const ORDER_SELECT = `
  SELECT o.*, p.name AS place_name, p.slug AS place_slug, p.owner_id AS place_owner_id,
         s.name_ar AS state_name, l.name_ar AS locality_name
  FROM orders o
  JOIN places p ON p.id = o.place_id
  LEFT JOIN states s ON s.id = o.state_id
  LEFT JOIN localities l ON l.id = o.locality_id
`;

function normalizeOrder(row: OrderRow): OrderRow {
  return {
    ...row,
    id: Number(row.id),
    user_id: row.user_id === null ? null : Number(row.user_id),
    place_id: Number(row.place_id),
    state_id: row.state_id === null ? null : Number(row.state_id),
    locality_id: row.locality_id === null ? null : Number(row.locality_id),
    subtotal: Number(row.subtotal),
    delivery_fee: Number(row.delivery_fee),
    total: Number(row.total),
    place_owner_id: row.place_owner_id === null || row.place_owner_id === undefined ? null : Number(row.place_owner_id),
  };
}

export function getOrderRowByNumber(orderNumber: string): OrderRow | null {
  const row = getDb()
    .prepare(`${ORDER_SELECT} WHERE o.order_number = ?`)
    .get(orderNumber.trim().toUpperCase()) as unknown as OrderRow | undefined;
  return row ? normalizeOrder(row) : null;
}

export function getOrderDetails(orderNumber: string): OrderDetails | null {
  const db = getDb();
  const row = getOrderRowByNumber(orderNumber);
  if (!row) return null;
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id")
    .all(row.id) as unknown as OrderItemRow[];
  const history = db
    .prepare("SELECT id, status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY created_at, id")
    .all(row.id) as unknown as { id: number; status: OrderStatus; note: string | null; created_at: string }[];
  return {
    ...row,
    items: items.map((item) => ({
      ...item,
      id: Number(item.id),
      order_id: Number(item.order_id),
      item_id: item.item_id === null ? null : Number(item.item_id),
      unit_price: Number(item.unit_price),
      qty: Number(item.qty),
      line_total: Number(item.line_total),
    })),
    history: history.map((h) => ({ ...h, id: Number(h.id) })),
  };
}

export function getOrderById(id: number): OrderDetails | null {
  const row = getDb().prepare("SELECT order_number FROM orders WHERE id = ?").get(id) as
    | { order_number: string }
    | undefined;
  return row ? getOrderDetails(row.order_number) : null;
}

export function listOrdersForUser(userId: number): OrderRow[] {
  const rows = getDb()
    .prepare(`${ORDER_SELECT} WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC`)
    .all(userId) as unknown as OrderRow[];
  return rows.map(normalizeOrder);
}

export function listOrdersForOwner(
  ownerId: number | null,
  options?: { status?: OrderStatus; placeId?: number; limit?: number },
): OrderRow[] {
  const where: string[] = ["1 = 1"];
  const params: (string | number)[] = [];
  if (ownerId !== null) {
    where.push("p.owner_id = ?");
    params.push(ownerId);
  }
  if (options?.status) {
    where.push("o.status = ?");
    params.push(options.status);
  }
  if (options?.placeId) {
    where.push("o.place_id = ?");
    params.push(options.placeId);
  }
  const limit = options?.limit ? ` LIMIT ${Math.max(1, Math.floor(options.limit))}` : "";
  const rows = getDb()
    .prepare(`${ORDER_SELECT} WHERE ${where.join(" AND ")} ORDER BY o.created_at DESC, o.id DESC${limit}`)
    .all(...params) as unknown as OrderRow[];
  return rows.map(normalizeOrder);
}

export function listAllOrders(options?: { status?: OrderStatus; limit?: number }): OrderRow[] {
  return listOrdersForOwner(null, options);
}

export function getOrderItems(orderId: number): OrderItemRow[] {
  return getDb()
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id")
    .all(orderId) as unknown as OrderItemRow[];
}

export function getOrderHistory(orderId: number): { id: number; status: OrderStatus; note: string | null; created_at: string }[] {
  return getDb()
    .prepare("SELECT id, status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY created_at, id")
    .all(orderId) as unknown as { id: number; status: OrderStatus; note: string | null; created_at: string }[];
}

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  new: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["on_the_way", "completed", "cancelled"],
  on_the_way: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}
