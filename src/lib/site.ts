export const SITE_NAME = "لمّة";
export const SITE_NAME_LATIN = "LAMMA";
export const SITE_TAGLINE = "اكتشف مذاق السودان";
export const SITE_DESCRIPTION =
  "لمّة — منصة سودانية لاكتشاف المطاعم والكافيهات في كل ولايات السودان الـ18، تصفح القوائم والأسعار، اطلب أونلاين، وشارك تجربتك.";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://lamma-app.vercel.app").replace(/\/+$/, "");

export const CONTACT_EMAIL = "hello@lamma.sd";
export const CONTACT_PHONE = "+249 900 000 000";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
