import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { getOwnerStats } from "@/lib/stats";

export const metadata = {
  title: { default: "لوحة المطعم", template: "%s | لوحة المطعم — لمّة" },
  robots: { index: false, follow: false },
};

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fowner");
  if (user.role !== "owner" && user.role !== "admin") redirect("/forbidden?need=owner");

  const stats = getOwnerStats(user.role === "admin" ? null : user.id);

  return (
    <DashboardShell
      area="owner"
      user={{ name: user.name, email: user.email, role: user.role }}
      pendingCount={stats.newOrders}
    >
      {children}
    </DashboardShell>
  );
}
