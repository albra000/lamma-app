import type { ActionState } from "./action-types";

export function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function rawStr(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function num(formData: FormData, key: string, fallback = 0): number {
  const value = Number(str(formData, key));
  return Number.isFinite(value) ? value : fallback;
}

export function intOrNull(formData: FormData, key: string): number | null {
  const raw = str(formData, key);
  if (!raw) return null;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : null;
}

export function checked(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "1" || value === "true";
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function isImagePathOrUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/images/") || value.startsWith("/uploads/") || value.startsWith("/icons/")) return true;
  return /^https?:\/\/[^\s]+$/i.test(value);
}

export function fieldErrorsFromZod(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function fail(error: string, fieldErrors?: Record<string, string>): ActionState {
  return { ok: false, error, fieldErrors };
}

export function okAction(success: string, extra?: Partial<ActionState>): ActionState {
  return { ok: true, success, ...extra };
}

/**
 * Parse owner-entered add-ons, one per line:
 *   "جبنة إضافية | 800"  or  "جبنة إضافية +800"  or  "جبنة إضافية: 800"
 */
export function parseOptionsText(text: string): { ok: true; options: { name: string; price_delta: number }[] } | { ok: false; error: string } {
  const options: { name: string; price_delta: number }[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    const match = line.match(/^(.+?)\s*(?:\||\+|:)\s*(\d+)\s*$/);
    if (!match) {
      return { ok: false, error: `صيغة الخيار غير صحيحة: «${line}». اكتبه بهذا الشكل: اسم الخيار | السعر` };
    }
    const name = match[1].trim();
    const delta = Number.parseInt(match[2], 10);
    if (!name || !Number.isFinite(delta) || delta < 0 || delta > 1_000_000) {
      return { ok: false, error: `قيمة الخيار غير صحيحة: «${line}»` };
    }
    options.push({ name, price_delta: delta });
  }
  return { ok: true, options };
}

export const IMAGE_PRESETS: { url: string; label: string }[] = [
  { url: "/images/restaurant-01.jpg", label: "طبيخ سوداني" },
  { url: "/images/restaurant-02.jpg", label: "مشاوي وأسماك" },
  { url: "/images/restaurant-03.jpg", label: "سلطة صحية" },
  { url: "/images/restaurant-04.jpg", label: "بيتزا" },
  { url: "/images/restaurant-05.jpg", label: "بيتزا عائلية" },
  { url: "/images/restaurant-06.jpg", label: "برجر" },
  { url: "/images/restaurant-07.jpg", label: "وجبات سريعة" },
  { url: "/images/restaurant-08.jpg", label: "قهوة وكافيه" },
  { url: "/images/restaurant-09.jpg", label: "عصائر" },
  { url: "/images/restaurant-10.jpg", label: "حلويات" },
  { url: "/images/restaurant-11.jpg", label: "كيك" },
  { url: "/images/restaurant-12.jpg", label: "مخبوزات" },
  { url: "/images/restaurant-13.jpg", label: "معجنات" },
];
