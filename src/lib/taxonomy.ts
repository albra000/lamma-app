import { getDb } from "./db";
import type { CategoryRow, LocalityRow, StateRow } from "./types";

export interface StateWithLocalities extends StateRow {
  localities: LocalityRow[];
}

export interface CategoryWithCount extends CategoryRow {
  places_count: number;
}

export function getStates(): StateRow[] {
  return getDb()
    .prepare("SELECT id, name_ar, sort_order FROM states ORDER BY sort_order, id")
    .all() as unknown as StateRow[];
}

export function getStatesWithCounts(): (StateRow & { places_count: number; restaurants_count: number; cafes_count: number })[] {
  const rows = getDb()
    .prepare(
      `SELECT s.id, s.name_ar, s.sort_order,
              (SELECT COUNT(*) FROM places p WHERE p.state_id = s.id AND p.status = 'approved') AS places_count,
              (SELECT COUNT(*) FROM places p WHERE p.state_id = s.id AND p.status = 'approved' AND p.kind = 'restaurant') AS restaurants_count,
              (SELECT COUNT(*) FROM places p WHERE p.state_id = s.id AND p.status = 'approved' AND p.kind = 'cafe') AS cafes_count
       FROM states s ORDER BY s.sort_order, s.id`,
    )
    .all() as unknown as (StateRow & { places_count: number; restaurants_count: number; cafes_count: number })[];
  return rows.map((r) => ({
    ...r,
    id: Number(r.id),
    sort_order: Number(r.sort_order),
    places_count: Number(r.places_count),
    restaurants_count: Number(r.restaurants_count),
    cafes_count: Number(r.cafes_count),
  }));
}

export function getLocalities(stateId?: number): LocalityRow[] {
  const db = getDb();
  if (stateId) {
    return db
      .prepare("SELECT id, state_id, name_ar FROM localities WHERE state_id = ? ORDER BY id")
      .all(stateId) as unknown as LocalityRow[];
  }
  return db
    .prepare("SELECT id, state_id, name_ar FROM localities ORDER BY state_id, id")
    .all() as unknown as LocalityRow[];
}

export function getStatesWithLocalities(): StateWithLocalities[] {
  const states = getStates();
  const localities = getLocalities();
  const map = new Map<number, LocalityRow[]>();
  for (const locality of localities) {
    const list = map.get(locality.state_id) ?? [];
    list.push(locality);
    map.set(locality.state_id, list);
  }
  return states.map((state) => ({ ...state, localities: map.get(state.id) ?? [] }));
}

export function getCategories(options?: { activeOnly?: boolean; withCounts?: boolean }): CategoryWithCount[] {
  const activeOnly = options?.activeOnly ?? true;
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.id, c.slug, c.name_ar, c.emoji, c.kind, c.description, c.sort_order, c.is_active,
              (SELECT COUNT(*) FROM places p WHERE p.category_id = c.id AND p.status = 'approved') AS places_count
       FROM categories c
       ${activeOnly ? "WHERE c.is_active = 1" : ""}
       ORDER BY c.sort_order, c.id`,
    )
    .all() as unknown as CategoryWithCount[];
  return rows;
}

export function getCategoryBySlug(slug: string): CategoryRow | null {
  const row = getDb()
    .prepare("SELECT * FROM categories WHERE slug = ?")
    .get(slug) as unknown as CategoryRow | undefined;
  return row ?? null;
}

export function getCategoryById(id: number): CategoryRow | null {
  const row = getDb()
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as unknown as CategoryRow | undefined;
  return row ?? null;
}

export function getStateById(id: number): StateRow | null {
  const row = getDb()
    .prepare("SELECT id, name_ar, sort_order FROM states WHERE id = ?")
    .get(id) as unknown as StateRow | undefined;
  return row ?? null;
}

export function getLocalityById(id: number): LocalityRow | null {
  const row = getDb()
    .prepare("SELECT id, state_id, name_ar FROM localities WHERE id = ?")
    .get(id) as unknown as LocalityRow | undefined;
  return row ?? null;
}
