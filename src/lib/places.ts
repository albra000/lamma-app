import { getDb } from "./db";
import { isOpenAt, khartoumNow } from "./format";
import type {
  MenuItemData,
  MenuSectionData,
  OfferRow,
  PlaceCardData,
  PlaceDetails,
  PlaceHour,
  PlaceKind,
  PlaceStatus,
  ReviewRow,
} from "./types";

const PLACE_SELECT = `
  SELECT p.id, p.slug, p.name, p.kind, p.description, p.address, p.cover_url, p.logo_url, p.price_level,
         p.status, p.is_featured, p.is_verified, p.is_temporarily_closed, p.delivery_available, p.pickup_available,
         p.avg_rating, p.reviews_count, p.views_count, p.created_at,
         p.category_id, c.slug AS category_slug, c.name_ar AS category_name, c.emoji AS category_emoji,
         p.state_id, s.name_ar AS state_name, p.locality_id, l.name_ar AS locality_name
  FROM places p
  JOIN categories c ON c.id = p.category_id
  JOIN states s ON s.id = p.state_id
  LEFT JOIN localities l ON l.id = p.locality_id
`;

type RawPlaceCard = Omit<PlaceCardData, "open_now" | "hours_today" | "features">;

function placeholders(count: number): string {
  return Array.from({ length: count }, () => "?").join(",");
}

function decoratePlaces(rows: RawPlaceCard[]): PlaceCardData[] {
  if (!rows.length) return [];
  const db = getDb();
  const ids = rows.map((r) => Number(r.id));
  const marks = placeholders(ids.length);

  const hourRows = db
    .prepare(
      `SELECT place_id, day, open_time, close_time, is_closed FROM place_hours WHERE place_id IN (${marks})`,
    )
    .all(...ids) as unknown as (PlaceHour & { place_id: number })[];
  const featureRows = db
    .prepare(`SELECT place_id, feature FROM place_features WHERE place_id IN (${marks})`)
    .all(...ids) as unknown as { place_id: number; feature: string }[];

  const hoursMap = new Map<number, PlaceHour[]>();
  for (const h of hourRows) {
    const list = hoursMap.get(Number(h.place_id)) ?? [];
    list.push(h);
    hoursMap.set(Number(h.place_id), list);
  }
  const featuresMap = new Map<number, string[]>();
  for (const f of featureRows) {
    const list = featuresMap.get(Number(f.place_id)) ?? [];
    list.push(f.feature);
    featuresMap.set(Number(f.place_id), list);
  }

  const now = khartoumNow();
  return rows.map((row) => {
    const hours = hoursMap.get(Number(row.id)) ?? [];
    const status = isOpenAt(hours, now, Boolean(row.is_temporarily_closed));
    return {
      ...row,
      id: Number(row.id),
      avg_rating: Number(row.avg_rating),
      reviews_count: Number(row.reviews_count),
      views_count: Number(row.views_count),
      price_level: Number(row.price_level),
      state_id: Number(row.state_id),
      category_id: Number(row.category_id),
      locality_id: row.locality_id === null ? null : Number(row.locality_id),
      open_now: status.open,
      hours_today: status.today,
      features: featuresMap.get(Number(row.id)) ?? [],
    };
  });
}

export interface PlaceFilters {
  q?: string;
  stateId?: number;
  localityId?: number;
  categorySlug?: string;
  kind?: PlaceKind;
  minRating?: number;
  openNow?: boolean;
  delivery?: boolean;
  priceLevel?: number;
  feature?: string;
  sort?: "rating" | "popular" | "newest";
  page?: number;
  perPage?: number;
}

export interface PlaceListResult {
  items: PlaceCardData[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export function listPlaces(filters: PlaceFilters): PlaceListResult {
  const db = getDb();
  const where: string[] = ["p.status = 'approved'"];
  const params: (string | number)[] = [];

  if (filters.stateId) {
    where.push("p.state_id = ?");
    params.push(filters.stateId);
  }
  if (filters.localityId) {
    where.push("p.locality_id = ?");
    params.push(filters.localityId);
  }
  if (filters.categorySlug) {
    where.push("c.slug = ?");
    params.push(filters.categorySlug);
  }
  if (filters.kind) {
    where.push("p.kind = ?");
    params.push(filters.kind);
  }
  if (filters.minRating) {
    where.push("p.avg_rating >= ?");
    params.push(filters.minRating);
  }
  if (filters.delivery) {
    where.push("p.delivery_available = 1");
  }
  if (filters.priceLevel) {
    where.push("p.price_level = ?");
    params.push(filters.priceLevel);
  }
  if (filters.feature) {
    where.push(
      "EXISTS (SELECT 1 FROM place_features pf WHERE pf.place_id = p.id AND pf.feature = ?)",
    );
    params.push(filters.feature);
  }
  if (filters.q && filters.q.trim()) {
    const like = `%${filters.q.trim()}%`;
    where.push(
      "(p.name LIKE ? OR p.description LIKE ? OR p.address LIKE ? OR c.name_ar LIKE ? OR s.name_ar LIKE ? OR l.name_ar LIKE ?)",
    );
    params.push(like, like, like, like, like, like);
  }

  let orderBy = "p.avg_rating DESC, p.reviews_count DESC, p.id DESC";
  if (filters.sort === "popular") orderBy = "p.views_count DESC, p.reviews_count DESC, p.avg_rating DESC";
  if (filters.sort === "newest") orderBy = "p.created_at DESC, p.id DESC";

  const rows = db
    .prepare(`${PLACE_SELECT} WHERE ${where.join(" AND ")} ORDER BY ${orderBy}`)
    .all(...params) as unknown as RawPlaceCard[];

  let decorated = decoratePlaces(rows);
  if (filters.openNow) decorated = decorated.filter((p) => p.open_now);

  const total = decorated.length;
  const perPage = Math.min(24, Math.max(3, filters.perPage ?? 9));
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(totalPages, Math.max(1, Math.floor(filters.page ?? 1)));
  const start = (page - 1) * perPage;

  return { items: decorated.slice(start, start + perPage), total, page, perPage, totalPages };
}

const DETAIL_SELECT = `
  SELECT p.*, c.slug AS category_slug, c.name_ar AS category_name, c.emoji AS category_emoji,
         s.name_ar AS state_name, l.name_ar AS locality_name,
         u.name AS owner_name, u.email AS owner_email
  FROM places p
  JOIN categories c ON c.id = p.category_id
  JOIN states s ON s.id = p.state_id
  LEFT JOIN localities l ON l.id = p.locality_id
  LEFT JOIN users u ON u.id = p.owner_id
`;

type RawPlaceDetails = Omit<PlaceCardData, "open_now" | "hours_today" | "features"> &
  Omit<PlaceDetails, keyof PlaceCardData> & { features?: string[] };

function hydrateDetails(raw: RawPlaceDetails): PlaceDetails {
  const db = getDb();
  const id = Number(raw.id);
  const [card] = decoratePlaces([raw as unknown as RawPlaceCard]);
  const hourRows = db
    .prepare("SELECT day, open_time, close_time, is_closed FROM place_hours WHERE place_id = ? ORDER BY day")
    .all(id) as unknown as PlaceHour[];
  const hours: PlaceHour[] = hourRows.map((row) => ({
    day: Number(row.day),
    open_time: row.open_time ?? null,
    close_time: row.close_time ?? null,
    is_closed: Number(row.is_closed),
  }));
  const mediaRows = db
    .prepare("SELECT id, url, caption FROM place_media WHERE place_id = ? ORDER BY sort_order, id")
    .all(id) as unknown as { id: number; url: string; caption: string | null }[];
  const media = mediaRows.map((row) => ({
    id: Number(row.id),
    url: row.url,
    caption: row.caption ?? null,
  }));
  const { features: _ignored, ...rest } = raw;
  void _ignored;
  return {
    ...(rest as unknown as PlaceDetails),
    ...card,
    hours,
    media,
  };
}

export function getPlaceBySlug(slug: string): PlaceDetails | null {
  const raw = getDb().prepare(`${DETAIL_SELECT} WHERE p.slug = ?`).get(slug) as
    | RawPlaceDetails
    | undefined;
  return raw ? hydrateDetails(raw) : null;
}

export function getPlaceById(id: number): PlaceDetails | null {
  const raw = getDb().prepare(`${DETAIL_SELECT} WHERE p.id = ?`).get(id) as
    | RawPlaceDetails
    | undefined;
  return raw ? hydrateDetails(raw) : null;
}

function simpleList(
  whereSql: string,
  params: (string | number)[],
  orderBy: string,
  limit?: number,
): PlaceCardData[] {
  const db = getDb();
  const limitSql = limit ? ` LIMIT ${Math.max(1, Math.floor(limit))}` : "";
  const rows = db
    .prepare(`${PLACE_SELECT} ${whereSql} ORDER BY ${orderBy}${limitSql}`)
    .all(...params) as unknown as RawPlaceCard[];
  return decoratePlaces(rows);
}

export function getFeaturedPlaces(limit = 4): PlaceCardData[] {
  return simpleList(
    "WHERE p.status = 'approved' AND p.is_featured = 1",
    [],
    "p.avg_rating DESC, p.reviews_count DESC",
    limit,
  );
}

export function getTopRatedPlaces(limit = 4): PlaceCardData[] {
  return simpleList(
    "WHERE p.status = 'approved' AND p.reviews_count > 0",
    [],
    "p.avg_rating DESC, p.reviews_count DESC",
    limit,
  );
}

export function getNewestPlaces(limit = 4): PlaceCardData[] {
  return simpleList("WHERE p.status = 'approved'", [], "p.created_at DESC, p.id DESC", limit);
}

export function getCafes(limit = 4): PlaceCardData[] {
  return simpleList(
    "WHERE p.status = 'approved' AND p.kind = 'cafe'",
    [],
    "p.is_featured DESC, p.avg_rating DESC, p.reviews_count DESC",
    limit,
  );
}

export function getPopularPlaces(limit = 4): PlaceCardData[] {
  return simpleList(
    "WHERE p.status = 'approved'",
    [],
    "p.views_count DESC, p.reviews_count DESC",
    limit,
  );
}

export function getRelatedPlaces(place: PlaceDetails, limit = 3): PlaceCardData[] {
  return simpleList(
    "WHERE p.status = 'approved' AND p.id <> ? AND (p.state_id = ? OR p.category_id = ?)",
    [place.id, place.state_id, place.category_id, place.state_id],
    "CASE WHEN p.state_id = ? THEN 0 ELSE 1 END, p.avg_rating DESC",
    limit,
  );
}

export function getOwnedPlaces(ownerId: number): PlaceCardData[] {
  return simpleList("WHERE p.owner_id = ?", [ownerId], "p.created_at DESC, p.id DESC");
}

export interface AdminPlaceCard extends PlaceCardData {
  owner_id: number | null;
  owner_name: string | null;
}

export function getAllPlacesAdmin(options?: { status?: PlaceStatus; q?: string }): AdminPlaceCard[] {
  const where: string[] = ["1 = 1"];
  const params: (string | number)[] = [];
  if (options?.status) {
    where.push("p.status = ?");
    params.push(options.status);
  }
  if (options?.q?.trim()) {
    const like = `%${options.q.trim()}%`;
    where.push("(p.name LIKE ? OR p.slug LIKE ? OR s.name_ar LIKE ?)");
    params.push(like, like, like);
  }
  const rows = simpleList(`WHERE ${where.join(" AND ")}`, params, "p.created_at DESC, p.id DESC");
  const ownerRows = getDb()
    .prepare(
      `SELECT p.id AS place_id, p.owner_id, u.name AS owner_name
       FROM places p LEFT JOIN users u ON u.id = p.owner_id`,
    )
    .all() as unknown as { place_id: number; owner_id: number | null; owner_name: string | null }[];
  const owners = new Map<number, { owner_id: number | null; owner_name: string | null }>();
  for (const row of ownerRows) {
    owners.set(Number(row.place_id), {
      owner_id: row.owner_id === null ? null : Number(row.owner_id),
      owner_name: row.owner_name ?? null,
    });
  }
  return rows.map((place) => ({
    ...place,
    owner_id: owners.get(place.id)?.owner_id ?? null,
    owner_name: owners.get(place.id)?.owner_name ?? null,
  }));
}

export function getFavoriteIds(userId: number): Set<number> {
  const rows = getDb()
    .prepare("SELECT place_id FROM favorites WHERE user_id = ?")
    .all(userId) as unknown as { place_id: number }[];
  return new Set(rows.map((r) => Number(r.place_id)));
}

export function getFavoritePlaces(userId: number): PlaceCardData[] {
  return simpleList(
    "JOIN favorites f ON f.place_id = p.id WHERE f.user_id = ? AND p.status = 'approved'",
    [userId],
    "f.created_at DESC",
  );
}

export function incrementPlaceViews(placeId: number): void {
  try {
    getDb().prepare("UPDATE places SET views_count = views_count + 1 WHERE id = ?").run(placeId);
  } catch {
    // view counting must never break the page
  }
}

export function getSitemapPlaces(): { slug: string; updated_at: string }[] {
  return getDb()
    .prepare("SELECT slug, updated_at FROM places WHERE status = 'approved' ORDER BY updated_at DESC")
    .all() as unknown as { slug: string; updated_at: string }[];
}

// ---------- Menu ----------

export function getMenu(placeId: number): MenuSectionData[] {
  const db = getDb();
  const sections = db
    .prepare("SELECT id, name, sort_order FROM menu_sections WHERE place_id = ? ORDER BY sort_order, id")
    .all(placeId) as unknown as { id: number; name: string; sort_order: number }[];
  const items = db
    .prepare(
      "SELECT * FROM menu_items WHERE place_id = ? ORDER BY sort_order, id",
    )
    .all(placeId) as unknown as Omit<MenuItemData, "options">[];
  const itemIds = items.map((i) => Number(i.id));
  const options = itemIds.length
    ? (db
        .prepare(
          `SELECT id, item_id, name, price_delta, sort_order FROM item_options WHERE item_id IN (${placeholders(itemIds.length)}) ORDER BY sort_order, id`,
        )
        .all(...itemIds) as unknown as { id: number; item_id: number; name: string; price_delta: number; sort_order: number }[])
    : [];
  const optionsMap = new Map<number, MenuItemData["options"]>();
  for (const opt of options) {
    const list = optionsMap.get(Number(opt.item_id)) ?? [];
    list.push({ id: Number(opt.id), name: opt.name, price_delta: Number(opt.price_delta) });
    optionsMap.set(Number(opt.item_id), list);
  }
  return sections.map((section) => ({
    id: Number(section.id),
    name: section.name,
    sort_order: Number(section.sort_order),
    items: items
      .filter((item) => Number(item.section_id) === Number(section.id))
      .map((item) => ({
        ...item,
        id: Number(item.id),
        place_id: Number(item.place_id),
        section_id: Number(item.section_id),
        price: Number(item.price),
        is_available: Number(item.is_available),
        is_featured: Number(item.is_featured),
        sort_order: Number(item.sort_order),
        options: optionsMap.get(Number(item.id)) ?? [],
      })),
  }));
}

export function getOffers(placeId: number, activeOnly = true): OfferRow[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM offers WHERE place_id = ? ${activeOnly ? "AND is_active = 1" : ""} ORDER BY id DESC`,
    )
    .all(placeId) as unknown as OfferRow[];
  // Map to plain objects so rows can be passed to Client Components safely.
  return rows.map((row) => ({
    id: Number(row.id),
    place_id: Number(row.place_id),
    title: row.title,
    description: row.description ?? null,
    discount_percent: Number(row.discount_percent),
    code: row.code ?? null,
    is_active: Number(row.is_active),
    created_at: row.created_at,
  }));
}

// ---------- Reviews ----------

export function getPlaceReviews(placeId: number, includeHidden = false): ReviewRow[] {
  return getDb()
    .prepare(
      `SELECT r.*, u.name AS author_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.place_id = ? ${includeHidden ? "" : "AND r.status = 'published'"}
       ORDER BY r.created_at DESC, r.id DESC`,
    )
    .all(placeId) as unknown as ReviewRow[];
}

export function getUserReview(placeId: number, userId: number): ReviewRow | null {
  const row = getDb()
    .prepare(
      `SELECT r.*, u.name AS author_name FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.place_id = ? AND r.user_id = ?`,
    )
    .get(placeId, userId) as unknown as ReviewRow | undefined;
  return row ?? null;
}

export function getRatingBreakdown(placeId: number): Record<number, number> {
  const rows = getDb()
    .prepare(
      "SELECT rating, COUNT(*) AS c FROM reviews WHERE place_id = ? AND status = 'published' GROUP BY rating",
    )
    .all(placeId) as unknown as { rating: number; c: number }[];
  const result: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const row of rows) result[Number(row.rating)] = Number(row.c);
  return result;
}

export function slugify(value: string): string {
  const base = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return base || `place-${Date.now().toString(36)}`;
}

export function ensureUniqueSlug(base: string, excludePlaceId?: number): string {
  const db = getDb();
  let candidate = base;
  let counter = 2;
  while (true) {
    const row = excludePlaceId
      ? (db.prepare("SELECT id FROM places WHERE slug = ? AND id <> ?").get(candidate, excludePlaceId) as
          | { id: number }
          | undefined)
      : (db.prepare("SELECT id FROM places WHERE slug = ?").get(candidate) as { id: number } | undefined);
    if (!row) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}
