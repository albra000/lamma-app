"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setUserRoleAction } from "@/lib/actions/admin";
import { ROLE_LABELS } from "@/lib/format";
import type { Role } from "@/lib/types";

export function RoleSelect({
  userId,
  role,
  disabled = false,
}: {
  userId: number;
  role: Role;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function change(next: Role) {
    if (next === role) return;
    setError(null);
    startTransition(async () => {
      const result = await setUserRoleAction(userId, next);
      if (result.ok) router.refresh();
      else setError(result.error ?? "تعذر تغيير الدور");
    });
  }

  return (
    <div>
      <select
        value={role}
        disabled={disabled || pending}
        onChange={(event) => change(event.target.value as Role)}
        className="field !py-1.5 !text-xs"
        aria-label="دور المستخدم"
      >
        {(Object.keys(ROLE_LABELS) as Role[]).map((item) => (
          <option key={item} value={item}>
            {ROLE_LABELS[item]}
          </option>
        ))}
      </select>
      {disabled ? <p className="mt-1 text-[10px] text-muted">لا يمكنك تغيير دور حسابك الحالي</p> : null}
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}
