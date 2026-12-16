import type { OrderStatus, PlaceKind, PlaceStatus, Role } from "./types";

export function formatSDG(value: number): string {
  const rounded = Math.round(Number(value) || 0);
  return `${rounded.toLocaleString("en-US")} ج.س`;
}

export function formatNumber(value: number): string {
  return Math.round(Number(value) || 0).toLocaleString("en-US");
}

/** Format an SQLite UTC datetime string as a Khartoum (UTC+2) Arabic display value. */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "";
  const date = parseDbDate(value);
  if (!date) return "";
  const khartoum = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      numberingSystem: "latn",
    }).format(khartoum);
  } catch {
    return value;
  }
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const date = parseDbDate(value);
  if (!date) return "";
  const khartoum = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric",
      numberingSystem: "latn",
    }).format(khartoum);
  } catch {
    return value;
  }
}

/** SQLite `datetime('now')` has no timezone marker, but is UTC. */
export function parseDbDate(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const iso = trimmed.includes("T") ? trimmed : trimmed.replace(" ", "T");
  const withZone = /[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`;
  const date = new Date(withZone);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function timeAgo(value: string): string {
  const date = parseDbDate(value);
  if (!date) return "";
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `قبل ${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `قبل ${days} يوم`;
  return formatDate(value);
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "جديد",
  accepted: "تم القبول",
  preparing: "قيد التحضير",
  on_the_way: "في الطريق",
  completed: "مكتمل",
  cancelled: "ملغي",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  new: "bg-amber-50 text-amber-800 border-amber-200",
  accepted: "bg-sky-50 text-sky-800 border-sky-200",
  preparing: "bg-violet-50 text-violet-800 border-violet-200",
  on_the_way: "bg-orange-50 text-orange-800 border-orange-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

export const ORDER_STATUS_ORDER: OrderStatus[] = [
  "new",
  "accepted",
  "preparing",
  "on_the_way",
  "completed",
];

export const PLACE_STATUS_LABELS: Record<PlaceStatus, string> = {
  pending: "بانتظار المراجعة",
  approved: "معتمد ومنشور",
  rejected: "مرفوض",
  suspended: "موقوف",
};

export const PLACE_KIND_LABELS: Record<PlaceKind, string> = {
  restaurant: "مطعم",
  cafe: "كافيه",
};

export const ROLE_LABELS: Record<Role, string> = {
  customer: "مستخدم",
  owner: "صاحب مطعم/كافيه",
  admin: "مشرف عام",
};

export const FULFILLMENT_LABELS = {
  pickup: "استلام من المكان",
  delivery: "توصيل",
} as const;

export const PAYMENT_LABELS = {
  cash: "كاش عند الاستلام",
  transfer: "تحويل بنكي",
} as const;

export const FEATURE_LABELS: Record<string, string> = {
  wifi: "واي فاي",
  outdoor: "جلسات خارجية",
  work_friendly: "مناسب للعمل والدراسة",
  family: "عائلي",
  quiet: "هادئ",
  parking: "مواقف سيارات",
  delivery: "توصيل",
  shisha: "جلسات سهرة",
  breakfast: "فطور",
  late_night: "يفتح متأخرًا",
};

export const FEATURE_ICONS: Record<string, string> = {
  wifi: "📶",
  outdoor: "🌿",
  work_friendly: "💻",
  family: "👨‍👩‍👧",
  quiet: "🤫",
  parking: "🅿️",
  delivery: "🛵",
  shisha: "🌙",
  breakfast: "🌅",
  late_night: "✨",
};

export const DAY_NAMES = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

export const PRICE_LEVEL_LABELS: Record<number, string> = {
  1: "اقتصادي",
  2: "متوسط",
  3: "مرتفع",
};

export function priceLevelSymbol(level: number): string {
  const l = Math.min(3, Math.max(1, Number(level) || 1));
  return "₤".repeat(l);
}

export function normalizePhone(value: string): string {
  let digits = String(value || "").replace(/[^\d]/g, "");
  if (digits.startsWith("00249")) digits = digits.slice(5);
  else if (digits.startsWith("249") && digits.length > 9) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function phonesMatch(a: string, b: string): boolean {
  const na = normalizePhone(a);
  const nb = normalizePhone(b);
  if (!na || !nb) return false;
  return na === nb || na.endsWith(nb) || nb.endsWith(na);
}

export function initials(name: string): string {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "ل";
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}

/** Sudan has no DST: UTC+2 all year. */
export function khartoumNow(): Date {
  return new Date(Date.now() + 2 * 60 * 60 * 1000);
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

export function isOpenAt(
  hours: { day: number; open_time: string | null; close_time: string | null; is_closed: number }[],
  now: Date = khartoumNow(),
  temporarilyClosed = false,
): { open: boolean; today: string | null } {
  if (temporarilyClosed) {
    return { open: false, today: "مغلق مؤقتًا" };
  }
  const day = now.getUTCDay();
  const todayRow = hours.find((h) => h.day === day);
  const prevRow = hours.find((h) => h.day === (day + 6) % 7);
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes();

  let open = false;
  if (todayRow && !todayRow.is_closed && todayRow.open_time && todayRow.close_time) {
    const start = toMinutes(todayRow.open_time);
    const end = toMinutes(todayRow.close_time);
    if (end > start) open = minutes >= start && minutes < end;
    else open = minutes >= start; // overnight
  }
  if (!open && prevRow && !prevRow.is_closed && prevRow.open_time && prevRow.close_time) {
    const start = toMinutes(prevRow.open_time);
    const end = toMinutes(prevRow.close_time);
    if (end <= start && minutes < end) open = true; // carry-over after midnight
  }

  let today: string | null = null;
  if (todayRow) {
    today =
      todayRow.is_closed || !todayRow.open_time || !todayRow.close_time
        ? "مغلق اليوم"
        : `${todayRow.open_time} – ${todayRow.close_time}`;
  }
  return { open, today };
}
