import Link from "next/link";
import type { Metadata } from "next";
import { HeartHandshake, Map, Sparkles, Store, Users } from "lucide-react";
import { getPlatformStats } from "@/lib/stats";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "عن لمّة",
  description:
    "لمّة منصة سودانية لاكتشاف المطاعم والكافيهات في الولايات الثمانية عشر: قوائم وأسعار بالجنيه السوداني، تقييمات حقيقية، وطلب مباشر.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const stats = getPlatformStats();
  const numbers = [
    { label: "مكان منشور", value: formatNumber(stats.places), icon: Store },
    { label: "ولاية مغطاة", value: formatNumber(stats.states), icon: Map },
    { label: "صنف في القوائم", value: formatNumber(stats.menuItems), icon: Sparkles },
    { label: "تقييم من الزبائن", value: formatNumber(stats.reviews), icon: Users },
  ];

  return (
    <>
      <section className="hero-pattern border-b border-line">
        <div className="wrap py-12 text-center md:py-16">
          <span className="kicker mb-3">
            <HeartHandshake className="h-4 w-4" /> قصتنا
          </span>
          <h1 className="mx-auto max-w-3xl font-heading text-3xl font-extrabold leading-[1.4] text-ink md:text-[42px]">
            لمّة: نقرّب ليك
            <span className="text-brand"> خيارات الأكل في السودان</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-muted md:text-[15px]">
            من أم درمان للخرطوم، ومن بورتسودان لنيالا، ومن القضارف لكادقلي — لمّة منصة سودانية تجمع المطاعم والكافيهات
            في مكان واحد، بقوائم واضحة وأسعار معلنة بالجنيه السوداني، وتجارب حقيقية من الزبائن.
          </p>
        </div>
      </section>

      <section className="wrap -mt-2 grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {numbers.map((item) => (
          <div key={item.label} className="card flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <item.icon className="h-5 w-5" />
            </span>
            <div>
              <b className="block font-heading text-2xl font-extrabold text-ink">{item.value}</b>
              <span className="text-xs font-bold text-muted">{item.label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="wrap grid items-start gap-8 py-8 lg:grid-cols-12">
        <div className="prose-ar card p-6 md:p-8 lg:col-span-8">
          <h2 className="!mt-0">ليش لمّة؟</h2>
          <p>
            في السودان، اختيار مكان الأكل مش دائمًا سهل: الصفحات متفرقة، القوائم قديمة أو ما موجودة أصلًا، والأسعار
            مختلفة من مكان لمكان. لمّة جات تحل المشكلة دي: كل مكان له صفحة واحدة واضحة فيها القائمة، الأسعار، الصور،
            أوقات العمل، الموقع، وتقييمات الناس.
          </p>
          <h2>ماذا نقدّم للزبائن؟</h2>
          <ul>
            <li>تصفح المطاعم والكافيهات في كل ولايات السودان الـ18 وفلترة النتائج حسب الولاية والمحلية والتصنيف.</li>
            <li>قوائم محدّثة مباشرة من أصحاب الأماكن، مع إمكانية إضافة أصناف للسلة واختيار الإضافات والملاحظات.</li>
            <li>طلب أونلاين للتوصيل أو الاستلام، وتتبع الطلب خطوة بخطوة برقم الطلب والهاتف.</li>
            <li>حفظ الأماكن المفضلة، كتابة التقييمات، وقراءة ردود أصحاب الأماكن.</li>
          </ul>
          <h2>وماذا نقدّم لأصحاب المطاعم والكافيهات؟</h2>
          <ul>
            <li>لوحة تحكم كاملة لإدارة المكان: البيانات، أوقات العمل، القائمة، الصور، العروض، والطلبات.</li>
            <li>الرد على تقييمات الزبائن بشكل رسمي، ومتابعة مشاهدات الصفحة ومتوسط التقييم.</li>
            <li>الإدارة في لمّة تراجع كل مكان جديد قبل نشره، وتضمن جودة البيانات.</li>
          </ul>
          <h2>شفافية البيانات</h2>
          <p>
            المحتوى الحالي للمنصة (الأماكن، القوائم، التقييمات، والطلبات التجريبية) هو محتوى تجريبي للعرض مصمم ليعكس
            واقع السوق السوداني. أصحاب المطاعم الحقيقيون يمكنهم التسجيل وإضافة أماكنهم وقوائمهم الفعلية، والإدارة
            تراجع كل إضافة قبل اعتمادها.
          </p>
          <h2>ابدأ الآن</h2>
          <p>
            <Link href="/places">تصفّح الأماكن</Link> أو{" "}
            <Link href="/join">انضم كمطعم</Link> أو{" "}
            <Link href="/contact">تواصل معنا</Link> لأي ملاحظة أو اقتراح.
          </p>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="card bg-brand p-6 text-cream">
            <h2 className="font-heading text-xl font-extrabold text-white">رسالتنا</h2>
            <p className="mt-2 text-sm leading-8 text-cream/90">
              «إننا نؤمن إن الأكل السوداني يستاهل منصة تليق به: واضحة، صادقة، وسهلة — من أي ولاية، ولأي زول».
            </p>
          </div>
          <div className="card p-5">
            <h3 className="font-heading text-lg font-extrabold text-ink">قيمنا</h3>
            <ul className="mt-3 space-y-3 text-sm text-ink/80">
              <li><b className="text-brand">الوضوح:</b> أسعار معلنة وقوائم محدّثة مباشرة من أصحابها.</li>
              <li><b className="text-brand">التغطية:</b> السودان كلو، مش الخرطوم بس.</li>
              <li><b className="text-brand">الثقة:</b> تقييمات حقيقية وردود رسمية من الأماكن.</li>
              <li><b className="text-brand">البساطة:</b> واجهة عربية سهلة تناسب الجوال والنت الضعيف.</li>
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
