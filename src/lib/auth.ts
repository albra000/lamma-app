import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { getDb } from "./db";
import type { Role, SessionUser } from "./types";

const COOKIE_NAME = "lamma_session";

function sessionDays(): number {
  const n = Number(process.env.LAMMA_SESSION_DAYS);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 365) : 30;
}

function toSqlDate(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export const getSession = cache(async (): Promise<{ user: SessionUser; token: string } | null> => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
    )
    .get(token) as
    | { id: number; name: string; email: string; phone: string | null; role: Role; expires_at: string }
    | undefined;

  if (!row) return null;
  const expires = new Date(`${row.expires_at.replace(" ", "T")}Z`);
  if (Number.isNaN(expires.getTime()) || expires.getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    token,
    user: {
      id: Number(row.id),
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
    },
  };
});

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getSession();
  return session?.user ?? null;
}

export async function createSession(userId: number): Promise<void> {
  const db = getDb();
  const token = randomBytes(32).toString("hex");
  const days = sessionDays();
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(toSqlDate(new Date()));
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    toSqlDate(expires),
  );
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: days * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }
  store.delete(COOKIE_NAME);
}

export function safeNextPath(value: unknown, fallback = "/"): string {
  const next = typeof value === "string" ? value.trim() : "";
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}

export async function requireUser(nextPath: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function requireRole(role: Role, nextPath: string): Promise<SessionUser> {
  const user = await requireUser(nextPath);
  if (user.role !== role) {
    if (user.role === "admin") redirect("/admin");
    if (user.role === "owner") redirect("/owner");
    redirect(`/forbidden?need=${role}`);
  }
  return user;
}

export function homeForRole(role: Role): string {
  if (role === "admin") return "/admin";
  if (role === "owner") return "/owner";
  return "/";
}

/** Server actions must re-check roles — never trust the page guard alone. */
export async function requireRoleForAction(role: Role): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  if (user.role !== role) throw new Error("FORBIDDEN");
  return user;
}
