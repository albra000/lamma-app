import { getDb } from "./db";
import { listAllOrders, listOrdersForOwner } from "./orders";
import { listAllReviews, listReviewsForOwner } from "./reviews";
import type { OrderRow, OrderStatus } from "./types";

export interface PlatformStats {
  places: number;
  restaurants: number;
  cafes: number;
  states: number;
  reviews: number;
  menuItems: number;
  users: number;
  orders: number;
}

export function getPlatformStats(): PlatformStats {
  const db = getDb();
  const one = (sql: string): number => Number((db.prepare(sql).get() as { c: number } | undefined)?.c ?? 0);
  return {
    places: one("SELECT COUNT(*) AS c FROM places WHERE status = 'approved'"),
    restaurants: one("SELECT COUNT(*) AS c FROM places WHERE status = 'approved' AND kind = 'restaurant'"),
    cafes: one("SELECT COUNT(*) AS c FROM places WHERE status = 'approved' AND kind = 'cafe'"),
    states: one("SELECT COUNT(DISTINCT state_id) AS c FROM places WHERE status = 'approved'"),
    reviews: one("SELECT COUNT(*) AS c FROM reviews WHERE status = 'published'"),
    menuItems: one("SELECT COUNT(*) AS c FROM menu_items mi JOIN places p ON p.id = mi.place_id WHERE p.status = 'approved'"),
    users: one("SELECT COUNT(*) AS c FROM users"),
    orders: one("SELECT COUNT(*) AS c FROM orders"),
  };
}

export interface AdminStats {
  platform: PlatformStats;
  pendingPlaces: number;
  totalPlaces: number;
  totalOrders: number;
  revenue: number;
  newOrders: number;
  ordersByStatus: { status: OrderStatus; count: number }[];
  topStates: { name: string; places: number; orders: number }[];
  recentOrders: OrderRow[];
  recentReviews: ReturnType<typeof listAllReviews>;
  unreadMessages: number;
}

export function getAdminStats(): AdminStats {
  const db = getDb();
  const one = (sql: string): number => Number((db.prepare(sql).get() as { c: number } | undefined)?.c ?? 0);
  const ordersByStatus = db
    .prepare("SELECT status, COUNT(*) AS count FROM orders GROUP BY status")
    .all() as unknown as { status: OrderStatus; count: number }[];
  const topStates = db
    .prepare(
      `SELECT s.name_ar AS name,
              (SELECT COUNT(*) FROM places p WHERE p.state_id = s.id AND p.status = 'approved') AS places,
              (SELECT COUNT(*) FROM orders o JOIN places p2 ON p2.id = o.place_id WHERE p2.state_id = s.id) AS orders
       FROM states s ORDER BY orders DESC, places DESC, s.sort_order LIMIT 6`,
    )
    .all() as unknown as { name: string; places: number; orders: number }[];

  return {
    platform: getPlatformStats(),
    pendingPlaces: one("SELECT COUNT(*) AS c FROM places WHERE status = 'pending'"),
    totalPlaces: one("SELECT COUNT(*) AS c FROM places"),
    totalOrders: one("SELECT COUNT(*) AS c FROM orders"),
    revenue: one("SELECT COALESCE(SUM(total), 0) AS c FROM orders WHERE status = 'completed'"),
    newOrders: one("SELECT COUNT(*) AS c FROM orders WHERE status = 'new'"),
    ordersByStatus: ordersByStatus.map((r) => ({ status: r.status, count: Number(r.count) })),
    topStates: topStates.map((r) => ({ ...r, places: Number(r.places), orders: Number(r.orders) })),
    recentOrders: listAllOrders({ limit: 6 }),
    recentReviews: listAllReviews({ limit: 5 }),
    unreadMessages: one("SELECT COUNT(*) AS c FROM contact_messages WHERE is_read = 0"),
  };
}

export interface OwnerStats {
  places: number;
  approvedPlaces: number;
  pendingPlaces: number;
  totalOrders: number;
  newOrders: number;
  revenue: number;
  avgRating: number;
  reviewsCount: number;
  views: number;
  recentOrders: OrderRow[];
  recentReviews: ReturnType<typeof listReviewsForOwner>;
  ordersByStatus: { status: OrderStatus; count: number }[];
}

/** ownerId = null means admin (all places). */
export function getOwnerStats(ownerId: number | null): OwnerStats {
  const db = getDb();
  const ownerFilter = ownerId === null ? "" : "WHERE p.owner_id = ?";
  const params = ownerId === null ? [] : [ownerId];
  const places = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN p.status = 'approved' THEN 1 ELSE 0 END) AS approved,
              SUM(CASE WHEN p.status = 'pending' THEN 1 ELSE 0 END) AS pending,
              COALESCE(SUM(p.views_count), 0) AS views,
              COALESCE(SUM(p.avg_rating * p.reviews_count), 0) AS rating_sum,
              COALESCE(SUM(p.reviews_count), 0) AS reviews_count
       FROM places p ${ownerFilter}`,
    )
    .get(...params) as unknown as {
    total: number;
    approved: number | null;
    pending: number | null;
    views: number | null;
    rating_sum: number | null;
    reviews_count: number | null;
  };
  const orderStats = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN o.status = 'new' THEN 1 ELSE 0 END) AS new_orders,
              COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.total ELSE 0 END), 0) AS revenue
       FROM orders o JOIN places p ON p.id = o.place_id ${ownerFilter}`,
    )
    .get(...params) as unknown as { total: number; new_orders: number | null; revenue: number | null };
  const ordersByStatus = db
    .prepare(
      `SELECT o.status, COUNT(*) AS count FROM orders o JOIN places p ON p.id = o.place_id ${ownerFilter} GROUP BY o.status`,
    )
    .all(...params) as unknown as { status: OrderStatus; count: number }[];

  const reviewsCount = Number(places.reviews_count ?? 0);
  return {
    places: Number(places.total ?? 0),
    approvedPlaces: Number(places.approved ?? 0),
    pendingPlaces: Number(places.pending ?? 0),
    totalOrders: Number(orderStats.total ?? 0),
    newOrders: Number(orderStats.new_orders ?? 0),
    revenue: Number(orderStats.revenue ?? 0),
    avgRating: reviewsCount > 0 ? Math.round((Number(places.rating_sum ?? 0) / reviewsCount) * 10) / 10 : 0,
    reviewsCount,
    views: Number(places.views ?? 0),
    recentOrders: ownerId === null ? listAllOrders({ limit: 6 }) : listOrdersForOwner(ownerId, { limit: 6 }),
    recentReviews: ownerId === null ? listAllReviews({ limit: 5 }) : listReviewsForOwner(ownerId).slice(0, 5),
    ordersByStatus: ordersByStatus.map((r) => ({ status: r.status, count: Number(r.count) })),
  };
}
