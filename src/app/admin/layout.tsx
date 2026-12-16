import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { getAdminStats } from "@/lib/stats";

export const metadata = {
  title: { default: "لوحة الإدارة", template: "%s | لوحة الإدارة — لمّة" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (user.role !== "admin") redirect(user.role === "owner" ? "/owner" : "/forbidden?need=admin");

  const stats = getAdminStats();

  return (
    <DashboardShell
      area="admin"
      user={{ name: user.name, email: user.email, role: user.role }}
      pendingCount={stats.pendingPlaces}
      unreadCount={stats.unreadMessages}
    >
      {children}
    </DashboardShell>
  );
}
