"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deletePlaceAction,
  setPlaceStatusAction,
  togglePlaceFlagAction,
} from "@/lib/actions/admin";
import type { ActionState } from "@/lib/action-types";
import type { PlaceStatus } from "@/lib/types";

export function AdminPlaceActions({
  place,
  compact = false,
}: {
  place: {
    id: number;
    name: string;
    status: PlaceStatus;
    is_featured: number | boolean;
    is_verified: number | boolean;
  };
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function run(action: () => Promise<ActionState>) {
    if (pending) return;
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await action();
        setMessage({ ok: Boolean(result.ok), text: result.ok ? (result.success ?? "تم") : (result.error ?? "حدث خطأ") });
        if (result.ok) router.refresh();
      } catch {
        setMessage({ ok: false, text: "حدث خطأ غير متوقع، حاول مرة أخرى" });
      }
    });
  }

  function setStatus(status: PlaceStatus) {
    let reason: string | undefined;
    if (status === "rejected" || status === "suspended") {
      const answer = window.prompt(
        status === "rejected"
          ? `سبب رفض «${place.name}» (اختياري — يظهر لصاحب المكان):`
          : `سبب إيقاف «${place.name}» (اختياري — يظهر لصاحب المكان):`,
        "",
      );
      if (answer === null) return;
      reason = answer.trim() || undefined;
    } else if (status === "approved" && place.status !== "approved") {
      if (!window.confirm(`اعتماد ونشر «${place.name}» للزوار؟`)) return;
    }
    run(() => setPlaceStatusAction(place.id, status, reason));
  }

  function removePlace() {
    if (!window.confirm(`حذف «${place.name}» نهائيًا؟ لا يمكن التراجع. (لا يمكن حذف مكان له طلبات مسجلة)`)) return;
    run(() => deletePlaceAction(place.id));
  }

  const featured = Boolean(place.is_featured);
  const verified = Boolean(place.is_verified);
  const btn = compact ? "btn btn-sm" : "btn btn-sm";

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {place.status !== "approved" ? (
          <button type="button" disabled={pending} onClick={() => setStatus("approved")} className={`${btn} btn-primary`}>
            اعتماد ونشر
          </button>
        ) : null}
        {place.status !== "rejected" ? (
          <button type="button" disabled={pending} onClick={() => setStatus("rejected")} className={`${btn} btn-danger`}>
            رفض
          </button>
        ) : null}
        {place.status === "approved" ? (
          <button type="button" disabled={pending} onClick={() => setStatus("suspended")} className={`${btn} btn-danger`}>
            إيقاف
          </button>
        ) : null}
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => togglePlaceFlagAction(place.id, "is_featured"))}
          className={`${btn} ${featured ? "btn-gold" : "btn-outline"}`}
        >
          {featured ? "★ مميز" : "تمييز"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => togglePlaceFlagAction(place.id, "is_verified"))}
          className={`${btn} ${verified ? "btn-gold" : "btn-outline"}`}
        >
          {verified ? "✓ موثّق" : "توثيق"}
        </button>
        {place.status !== "approved" ? (
          <button type="button" disabled={pending} onClick={removePlace} className={`${btn} btn-ghost text-rose-700`}>
            حذف
          </button>
        ) : null}
      </div>
      {message ? (
        <p
          role={message.ok ? "status" : "alert"}
          className={`rounded-lg px-2 py-1 text-[10px] font-bold leading-4 ${
            message.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {message.ok ? "✓ " : ""}
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
