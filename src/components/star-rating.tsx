export function StarRating({
  rating,
  size = "sm",
  showValue = true,
  count,
}: {
  rating: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  count?: number;
}) {
  const safe = Math.max(0, Math.min(5, Number(rating) || 0));
  const px = size === "lg" ? "text-2xl" : size === "md" ? "text-lg" : "text-sm";
  const width = `${(safe / 5) * 100}%`;
  return (
    <span className={`inline-flex items-center gap-1.5 align-middle ${px}`} dir="ltr" aria-label={`التقييم ${safe} من 5`}>
      <span className="relative inline-block whitespace-nowrap leading-none">
        <span className="text-line select-none" aria-hidden="true">
          ★★★★★
        </span>
        <span
          className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-gold select-none"
          style={{ width }}
          aria-hidden="true"
        >
          ★★★★★
        </span>
      </span>
      {showValue ? (
        <span className={`font-extrabold text-ink ${size === "lg" ? "text-xl" : "text-xs"}`} dir="ltr">
          {safe > 0 ? safe.toFixed(1) : "جديد"}
        </span>
      ) : null}
      {typeof count === "number" ? (
        <span className={`font-medium text-muted ${size === "lg" ? "text-sm" : "text-[11px]"}`}>({count})</span>
      ) : null}
    </span>
  );
}
