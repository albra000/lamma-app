import { HeaderClient } from "@/components/header-client";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/taxonomy";

export async function SiteHeader() {
  const [user, categories] = await Promise.all([getCurrentUser(), Promise.resolve(getCategories({ activeOnly: true }))]);
  return (
    <HeaderClient
      user={user}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name_ar, emoji: c.emoji }))}
    />
  );
}
