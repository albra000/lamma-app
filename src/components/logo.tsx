import Link from "next/link";

export function Logo({
  size = "md",
  href = "/",
  tone = "dark",
}: {
  size?: "sm" | "md" | "lg";
  href?: string;
  tone?: "dark" | "light";
}) {
  const symbol = size === "lg" ? "h-13 w-13 rounded-[20px] text-2xl" : size === "sm" ? "h-9 w-9 rounded-[13px] text-lg" : "h-11 w-11 rounded-[16px] text-xl";
  const word = size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="لمّة — الصفحة الرئيسية">
      <span
        className={`${symbol} relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-[linear-gradient(140deg,#ff6a44_0%,#e1352b_45%,#7d141d_100%)] font-heading font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(225,53,43,0.65)] transition duration-300 group-hover:scale-105`}
      >
        <span className="absolute inset-x-1 top-1 h-1/3 rounded-full bg-white/20 blur-[6px]" aria-hidden="true" />
        <span className="relative">ل</span>
        <span className="absolute bottom-1 end-1 h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
      </span>
      <span className={`flex flex-col leading-none ${word}`}>
        <span className={`font-heading font-extrabold tracking-tight ${tone === "light" ? "text-white" : "text-ink"}`}>لمّة</span>
        <span className={`mt-1 text-[8px] font-bold tracking-[0.34em] ${tone === "light" ? "text-gold" : "text-brand"}`}>LAMMA</span>
      </span>
    </Link>
  );
}
