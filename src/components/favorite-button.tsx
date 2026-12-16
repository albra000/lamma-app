"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFavoriteAction } from "@/lib/actions/favorites";

export function FavoriteButton({
  placeId,
  initialFavorited,
  isLoggedIn,
  variant = "icon",
  className = "",
}: {
  placeId: number;
  initialFavorited: boolean;
  isLoggedIn: boolean;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    setError(null);
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    startTransition(async () => {
      const previous = favorited;
      setFavorited(!previous);
      const result = await toggleFavoriteAction(placeId);
      if (!result.ok) {
        setFavorited(previous);
        setError(result.error === "AUTH" ? "سجّل الدخول أولًا" : (result.error ?? "تعذر تنفيذ العملية"));
      } else {
        setFavorited(Boolean(result.favorited));
        router.refresh();
      }
    });
  }

  if (variant === "pill") {
    return (
      <div className={`inline-flex flex-col items-start ${className}`}>
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          className={`btn ${favorited ? "border border-rose-200 bg-rose-50 text-rose-700" : "btn-outline"} disabled:opacity-60`}
          aria-pressed={favorited}
        >
          <Heart className={`h-4 w-4 ${favorited ? "fill-rose-600 text-rose-600" : ""}`} />
          {favorited ? "في المفضلة" : "أضف للمفضلة"}
        </button>
        {error ? <span className="error-text">{error}</span> : null}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      title={favorited ? "إزالة من المفضلة" : "أضف إلى المفضلة"}
      aria-label={favorited ? "إزالة من المفضلة" : "أضف إلى المفضلة"}
      aria-pressed={favorited}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/95 text-ink shadow-sm backdrop-blur transition hover:scale-105 disabled:opacity-60 ${className}`}
    >
      <Heart className={`h-[17px] w-[17px] ${favorited ? "fill-rose-600 text-rose-600" : ""}`} />
    </button>
  );
}
