import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { PlaceForm, type PlaceFormCategory, type PlaceFormState } from "@/components/owner/place-form";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getStatesWithLocalities } from "@/lib/taxonomy";

export const metadata: Metadata = { title: "إضافة مكان جديد" };

export default async function NewPlacePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fowner%2Fplaces%2Fnew");
  if (user.role !== "owner" && user.role !== "admin") redirect("/forbidden?need=owner");

  const categories: PlaceFormCategory[] = getCategories({ activeOnly: true }).map((category) => ({
    id: category.id,
    name: category.name_ar,
    emoji: category.emoji,
    kind: category.kind,
  }));
  const states: PlaceFormState[] = getStatesWithLocalities().map((state) => ({
    id: state.id,
    name: state.name_ar,
    localities: state.localities.map((locality) => ({ id: locality.id, name: locality.name_ar })),
  }));

  return (
    <div className="space-y-5">
      <div>
        <Link href="/owner/places" className="link-brand inline-flex items-center gap-1 text-xs">
          <ArrowRight className="h-3.5 w-3.5" /> رجوع لأماكني
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-ink md:text-3xl">إضافة مكان جديد</h1>
        <p className="mt-1 text-sm text-muted">
          املأ بيانات مطعمك أو الكافيه. بعد الإرسال تقدر تضيف القائمة والصور، والإدارة تراجع المكان قبل نشره للزوار.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/50 px-4 py-3 text-xs leading-6 text-ink/80">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <p>
          <b>ملاحظة:</b> بعد إنشاء المكان سيظهر بحالة «بانتظار المراجعة». تقدر من صفحة إدارة المكان تضيف الأقسام والأصناف
          والأسعار والصور وأوقات العمل، وأول ما تعتمده الإدارة يظهر للزوار على المنصة.
        </p>
      </div>

      <PlaceForm mode="create" categories={categories} states={states} />
    </div>
  );
}
