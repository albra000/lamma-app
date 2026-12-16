"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "@/lib/action-types";

export function ActionButton({
  action,
  label,
  pendingLabel = "جارٍ التنفيذ...",
  className = "btn btn-outline btn-sm",
  confirm,
  compact = true,
}: {
  action: () => Promise<ActionState>;
  label: string;
  pendingLabel?: string;
  className?: string;
  confirm?: string;
  compact?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function run() {
    if (pending) return;
    if (confirm && !window.confirm(confirm)) return;
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await action();
        setMessage({ ok: Boolean(result.ok), text: result.ok ? (result.success ?? "تم") : (result.error ?? "حدث خطأ") });
      } catch {
        setMessage({ ok: false, text: "حدث خطأ غير متوقع، حاول مرة أخرى" });
      }
    });
  }

  return (
    <span className={compact ? "inline-flex flex-col items-start gap-0.5" : "flex flex-col items-stretch gap-1"}>
      <button type="button" onClick={run} disabled={pending} className={className}>
        {pending ? pendingLabel : label}
      </button>
      {message ? (
        <span
          role={message.ok ? "status" : "alert"}
          className={`text-[10px] font-bold leading-4 ${message.ok ? "text-emerald-700" : "text-rose-700"}`}
        >
          {message.text}
        </span>
      ) : null}
    </span>
  );
}
