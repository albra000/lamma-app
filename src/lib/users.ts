import { getDb } from "./db";
import type { Role } from "./types";

export interface UserListRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  created_at: string;
  places_count: number;
  orders_count: number;
}

export interface UserWithPassword {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  password_hash: string;
  created_at: string;
}

export function listUsers(): UserListRow[] {
  const rows = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
              (SELECT COUNT(*) FROM places p WHERE p.owner_id = u.id) AS places_count,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count
       FROM users u ORDER BY u.id`,
    )
    .all() as unknown as UserListRow[];
  return rows.map((r) => ({ ...r, id: Number(r.id), places_count: Number(r.places_count), orders_count: Number(r.orders_count) }));
}

export function findUserByEmail(email: string): UserWithPassword | null {
  const row = getDb()
    .prepare("SELECT id, name, email, phone, role, password_hash, created_at FROM users WHERE email = ?")
    .get(email.trim().toLowerCase()) as unknown as UserWithPassword | undefined;
  return row ? { ...row, id: Number(row.id) } : null;
}

export function getUserBasic(id: number): { id: number; name: string; email: string; phone: string | null; role: Role } | null {
  const row = getDb()
    .prepare("SELECT id, name, email, phone, role FROM users WHERE id = ?")
    .get(id) as unknown as { id: number; name: string; email: string; phone: string | null; role: Role } | undefined;
  return row ? { ...row, id: Number(row.id) } : null;
}

export function getUserReviewCounts(userId: number): { reviews: number; favorites: number; orders: number } {
  const db = getDb();
  const reviews = db.prepare("SELECT COUNT(*) AS c FROM reviews WHERE user_id = ?").get(userId) as { c: number };
  const favorites = db.prepare("SELECT COUNT(*) AS c FROM favorites WHERE user_id = ?").get(userId) as { c: number };
  const orders = db.prepare("SELECT COUNT(*) AS c FROM orders WHERE user_id = ?").get(userId) as { c: number };
  return { reviews: Number(reviews.c), favorites: Number(favorites.c), orders: Number(orders.c) };
}

export function listContactMessages(): {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: number;
  created_at: string;
}[] {
  return getDb()
    .prepare("SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC")
    .all() as unknown as {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    is_read: number;
    created_at: string;
  }[];
}
