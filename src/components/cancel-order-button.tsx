"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelOwnOrderAction } from "@/lib/actions/orders";

export function CancelOrderButton({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function cancel() {
    if (!window.confirm("إلغاء الطلب؟ يمكنك الإلغاء قبل قبول المكان للطلب فقط.")) return;
    setError(null);
    startTransition(async () => {
      const result = await cancelOwnOrderAction(orderNumber);
      if (result.ok) router.refresh();
      else setError(result.error ?? "تعذر إلغاء الطلب");
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={cancel} disabled={pending} className="btn btn-danger btn-sm">
        {pending ? "جارٍ الإلغاء..." : "إلغاء الطلب"}
      </button>
      {error ? <span className="error-text">{error}</span> : null}
    </div>
  );
}
