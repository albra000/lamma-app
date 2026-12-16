"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/lib/actions/orders";
import { ORDER_STATUS_LABELS } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export function OrderStatusControls({
  orderId,
  nextStatuses,
  compact = false,
}: {
  orderId: number;
  nextStatuses: OrderStatus[];
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (nextStatuses.length === 0) {
    return <span className="text-[11px] text-muted">—</span>;
  }

  function apply(status: OrderStatus) {
    if (status === "cancelled" && !window.confirm("متأكد من إلغاء هذا الطلب؟ لا يمكن التراجع بعدها.")) return;
    setMessage(null);
    setPendingStatus(status);
    startTransition(async () => {
      const result = await updateOrderStatusAction(orderId, status);
      if (result.ok) {
        setMessage({ ok: true, text: result.success ?? "تم التحديث" });
        setPendingStatus(null);
        router.refresh();
      } else {
        setMessage({ ok: false, text: result.error ?? "تعذر تحديث الطلب" });
        setPendingStatus(null);
      }
    });
  }

  return (
    <div className={`flex flex-wrap items-start gap-1.5 ${compact ? "" : "mt-3"}`}>
      {nextStatuses.map((status) => (
        <button
          key={status}
          type="button"
          disabled={pending}
          onClick={() => apply(status)}
          className={`btn btn-sm ${
            status === "cancelled"
              ? "btn-danger"
              : status === "completed"
                ? "btn-gold"
                : "btn-primary"
          }`}
        >
          {pendingStatus === status && pending ? "جارٍ التحديث..." : `${status === "cancelled" ? "إلغاء" : `→ ${ORDER_STATUS_LABELS[status]}`}`}
        </button>
      ))}
      {message ? (
        <span role="status" className={`w-full text-[10px] font-bold ${message.ok ? "text-emerald-700" : "text-rose-700"}`}>
          {message.ok ? "✓ " : ""}
          {message.text}
        </span>
      ) : null}
    </div>
  );
}
