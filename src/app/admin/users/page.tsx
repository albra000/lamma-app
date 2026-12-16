import Link from "next/link";
import type { Metadata } from "next";
import { Search, ShieldCheck, Store, UserRound, Users } from "lucide-react";
import { CreateOwnerForm } from "@/components/admin/create-owner-form";
import { RoleSelect } from "@/components/admin/role-select";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_LABELS, formatDate, formatNumber } from "@/lib/format";
import { getAllPlacesAdmin } from "@/lib/places";
import { listUsers } from "@/lib/users";
import type { Role } from "@/lib/types";

export const metadata: Metadata = { title: "المستخدمون" };

const ROLE_STYLES: Record<Role, string> = {
  admin: "bg-brand text-white",
  owner: "bg-gold/25 text-brand",
  customer: "bg-cream text-ink/75",
};

const ROLE_ICONS: Record<Role, typeof Users> = {
  admin: ShieldCheck,
  owner: Store,
  customer: UserRound,
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const me = await getCurrentUser();
  const users = listUsers();
  const allPlaces = getAllPlacesAdmin();

  const roleFilter = (["customer", "owner", "admin"].includes(sp.role ?? "") ? sp.role : "") as "" | Role;
  const q = (sp.q ?? "").trim().toLowerCase();

  const counts: Record<string, number> = { "": users.length };
  for (const user of users) counts[user.role] = (counts[user.role] ?? 0) + 1;

  let filtered = users;
  if (roleFilter) filtered = filtered.filter((user) => user.role === roleFilter);
  if (q) {
    filtered = filtered.filter((user) =>
      [user.name, user.email, user.phone ?? ""].join(" ").toLowerCase().includes(q),
    );
  }

  const placesByOwner = new Map<number, { id: number; name: string }[]>();
  for (const place of allPlaces) {
    if (!place.owner_id) continue;
    const list = placesByOwner.get(place.owner_id) ?? [];
    list.push({ id: place.id, name: place.name });
    placesByOwner.set(place.owner_id, list);
  }

  const unassignedPlaces = allPlaces.filter((place) => !place.owner_id);

  function tabHref(role: "" | Role) {
    const params = new URLSearchParams();
    if (role) params.set("role", role);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin/users?${qs}` : "/admin/users";
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">إدارة الحسابات والصلاحيات</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">المستخدمون ({users.length})</h1>
        <p className="mt-1 text-sm text-muted">
          بدّل أدوار المستخدمين (زبون / صاحب مطعم / مشرف عام)، وأنشئ حسابات جاهزة لأصحاب المطاعم وأسند إليهم أماكنهم.
        </p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {(["", "customer", "owner", "admin"] as const).map((role) => (
              <Link
                key={role || "all"}
                href={tabHref(role)}
                className={`chip shrink-0 ${roleFilter === role ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
              >
                {role ? ROLE_LABELS[role] : "الكل"} ({counts[role] ?? 0})
              </Link>
            ))}
          </div>
          <form action="/admin/users" method="get" className="flex min-w-56 flex-1 items-center gap-2 sm:max-w-xs" role="search">
            {roleFilter ? <input type="hidden" name="role" value={roleFilter} /> : null}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
              <input name="q" defaultValue={sp.q ?? ""} className="field ps-9" placeholder="ابحث بالاسم أو البريد..." aria-label="بحث" />
            </div>
            <button type="submit" className="btn btn-outline btn-sm">بحث</button>
          </form>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-box">
          <span className="text-4xl">🔎</span>
          <p className="text-sm font-bold text-muted">ما في مستخدمين مطابقين للبحث.</p>
          <Link href="/admin/users" className="btn btn-outline">عرض الكل</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((user) => {
            const Icon = ROLE_ICONS[user.role] ?? Users;
            const owned = placesByOwner.get(user.id) ?? [];
            return (
              <article key={user.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft font-heading text-base font-extrabold text-brand">
                      {user.name.trim().slice(0, 1) || "?"}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <b className="text-sm font-extrabold text-ink">{user.name}</b>
                        <span className={`badge inline-flex items-center gap-1 ${ROLE_STYLES[user.role]}`}>
                          <Icon className="h-3 w-3" /> {ROLE_LABELS[user.role]}
                        </span>
                        {user.id === me?.id ? <span className="badge bg-cream text-muted">أنت</span> : null}
                      </div>
                      <p className="mt-1 text-xs text-muted" dir="ltr">
                        {user.email}
                        {user.phone ? ` · ${user.phone}` : ""}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold text-muted">
                        مسجّل منذ {formatDate(user.created_at)} · {formatNumber(user.orders_count)} طلب
                        {user.role !== "customer" ? ` · ${formatNumber(user.places_count)} مكان` : ""}
                      </p>
                      {owned.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {owned.map((place) => (
                            <Link
                              key={place.id}
                              href={`/owner/places/${place.id}`}
                              className="rounded-full border border-line bg-cream/70 px-2.5 py-1 text-[10px] font-bold text-ink/80 transition hover:border-brand/40 hover:text-brand"
                            >
                              {place.name} ←
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="w-full max-w-44">
                    <RoleSelect userId={user.id} role={user.role} disabled={user.id === me?.id} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CreateOwnerForm
        places={allPlaces.map((place) => ({
          id: place.id,
          name: place.name,
          state_name: place.state_name,
          owner_id: place.owner_id,
        }))}
      />
      {unassignedPlaces.length > 0 ? (
        <p className="text-xs text-muted">
          يوجد {unassignedPlaces.length} مكان بدون مالك مُسند — يمكنك إسناده مباشرة من النموذج فوق أو من{" "}
          <Link href="/admin/places" className="link-brand">صفحة الأماكن</Link>.
        </p>
      ) : null}
    </div>
  );
}
