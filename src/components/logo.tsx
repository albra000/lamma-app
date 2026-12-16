import Link from "next/link";

export function Logo({ size = "md", href = "/" }: { size?: "sm" | "md" | "lg"; href?: string }) {
  const symbol = size === "lg" ? "h-12 w-12 text-2xl" : size === "sm" ? "h-9 w-9 text-lg" : "h-11 w-11 text-xl";
  const word = size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="لمّة — الصفحة الرئيسية">
      <span
        className={`${symbol} inline-flex items-center justify-center rounded-[14px_14px_14px_4px] bg-brand font-heading font-extrabold text-cream shadow-[0_6px_16px_rgba(150,38,50,0.28)]`}
      >
        ل
      </span>
      <span className={`flex flex-col leading-none ${word}`}>
        <span className="font-heading font-extrabold text-ink">لمّة</span>
        <span className="mt-0.5 text-[9px] font-bold tracking-[0.28em] text-brand">LAMMA</span>
      </span>
    </Link>
  );
}
