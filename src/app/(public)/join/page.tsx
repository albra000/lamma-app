import Link from "next/link";
import type { Metadata } from "next";
import { BarChart3, CheckCircle2, Clock, ImagePlus, MessageSquareText, Store, UploadCloud, UtensilsCrossed } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformStats } from "@/lib/stats";
import { formatNumber } from "@/lib/format";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "انضم كمطعم أو كافيه",
  description:
    "أضف مطعمك أو الكافيه إلى لمّة: صفحة تعريفية، قائمة طعام بأسعارك، صور، عروض، استقبال طلبات، ورد على تقييمات زبائنك — مجانًا خلال فترة الإطلاق.",
  alternates: { canonical: "/join" },
};

const FEATURES = [
  {
    icon: UtensilsCrossed,
    title: "قائمة رقمية بأسعارك",
    text: "أضف أقسام القائمة والأصناف والأسعار والإضافات، وعدّلها في أي وقت من لوحة تحكمك.",
  },
  {
    icon: ImagePlus,
    title: "معرض صور يجذب الزبائن",
    text: "ارفع صور المكان والأطباق من جوالك، واختر صورة غلاف تبرز أحلى ما عندك.",
  },
  {
    icon: Store,
    title: "استقبل الطلبات وتابعها",
    text: "الطلبات الجديدة توصلك فورًا بحالة الطلب: جديد ← تم القبول ← قيد التحضير ← في الطريق ← مكتمل.",
  },
  {
    icon: Clock,
    title: "أوقات عمل ذكية",
    text: "حدّد أوقات الدوام لكل يوم، وبدّل «مغلق مؤقتًا» بضغطة واحدة لما تكون مشغول أو الصلاحية خلصت.",
  },
  {
    icon: MessageSquareText,
    title: "رد على تقييمات زبائنك",
    text: "شوف تقييمات زبائنك ورد عليها رسميًا — الرد بيظهر تحت التقييم ويبني ثقة الناس بيك.",
  },
  {
    icon: BarChart3,
    title: "إحصائيات تفهم منها السوق",
    text: "مشاهدات صفحتك، متوسط تقييمك، عدد الطلبات والإيرادات المكتملة — كلها في مكان واحد.",
  },
];

const STEPS = [
  { n: "1", title: "أنشئ حساب صاحب مطعم", text: "اضغط «ابدأ الآن» واختر نوع الحساب «صاحب مطعم/كافيه»، أو سجّل دخولك بحسابك الحالي." },
  { n: "2", title: "أضف بيانات مكانك وقائمتك", text: "الاسم، الولاية والمحلية، العنوان، أوقات العمل، ثم الأقسام والأصناف بالأسعار بالجنيه السوداني." },
  { n: "3", title: "الإدارة تراجع وتنشر", text: "مشرف لمّة يراجع المكان ويتأكد من دقة البيانات، وبعد الاعتماد تظهر صفحتك للزوار مباشرة." },
  { n: "4", title: "استقبل الطلبات ورد على التقييمات", text: "تابع الطلبات من «طلباتي»، حدّث حالة كل طلب، ورد على التقييمات." },
];

const FREE_FEATURES = [
  "صفحة عامة لمطعمك مع خريطة وتواصل مباشر",
  "قائمة إلكترونية غير محدودة الأصناف",
  "استقبال طلبات التوصيل والاستلام",
  "ردود رسمية على التقييمات",
  "شعار «موثّق من لمّة» بعد التحقق من البيانات",
  "ظهور في نتائج البحث حسب الولاية والتصنيف",
];

export default async function JoinPage() {
  const user = await getCurrentUser();
  const stats = getPlatformStats();
  const ctaHref = user
    ? user.role === "owner" || user.role === "admin"
      ? "/owner"
      : "/register?role=owner"
    : "/register?role=owner";

  return (
    <>
      <section className="hero-pattern border-b border-line">
        <div className="wrap grid items-center gap-10 py-12 md:py-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="kicker mb-3">
              <Store className="h-4 w-4" /> لأصحاب المطاعم والكافيهات
            </span>
            <h1 className="font-heading text-3xl font-extrabold leading-[1.4] text-ink md:text-[42px]">
              مطعمك يستاهل
              <br />
              <span className="text-brand">يكون في لمّة</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-8 text-muted md:text-[15px]">
              لمّة تجمع أذواق السودان في منصة واحدة: اعرض مطعمك أو الكافيه بقائمة رقمية محدّثة، استقبل الطلبات،
              وخلّي زبائنك يوصلوا ليك بسهولة — من أي ولاية. أنت تدير مكانك، والإدارة تحمي جودة المنصة.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={ctaHref} className="btn btn-primary btn-lg">
                {user && (user.role === "owner" || user.role === "admin") ? "افتح لوحة المطعم" : "ابدأ الآن — حساب صاحب مطعم"}
              </Link>
              {!user ? (
                <Link href="/login" className="btn btn-outline btn-lg">
                  عندك حساب؟ سجّل دخولك
                </Link>
              ) : (
                <Link href="/places" className="btn btn-outline btn-lg">
                  تصفح المنصة
                </Link>
              )}
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-muted">
              <span>✓ {formatNumber(stats.places)} مكان منشور على المنصة</span>
              <span>✓ {formatNumber(stats.states)} ولاية مغطاة</span>
              <span>✓ مجاني خلال فترة الإطلاق</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-gold/20 blur-2xl" />
              <p className="kicker mb-2">حساب تجريبي جاهز</p>
              <h2 className="font-heading text-xl font-extrabold text-ink">جرّب لوحة المطعم الآن</h2>
              <p className="mt-1.5 text-xs leading-6 text-muted">
                سجّل دخولك بالحساب التجريبي لصاحب مطعم وشوف كيف تضيف الأصناف، تغيّر حالة الطلبات، وترد على التقييمات.
              </p>
              <dl className="mt-4 space-y-2.5 rounded-2xl bg-cream/70 p-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-muted">البريد الإلكتروني</dt>
                  <dd className="font-extrabold text-ink" dir="ltr">owner@lamma.sd</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-muted">كلمة المرور</dt>
                  <dd className="font-extrabold text-ink" dir="ltr">Lamma@2026</dd>
                </div>
              </dl>
              <Link href="/login?next=%2Fowner" className="btn btn-gold mt-4 w-full">
                دخول تجريبي للوحة المطعم ←
              </Link>
              <p className="mt-3 text-[11px] leading-5 text-muted">
                أو تواصل معنا لإضافة مكانك مباشرة:{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="link-brand" dir="ltr">{CONTACT_EMAIL}</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section-pad">
        <div className="mb-8 text-center">
          <span className="kicker mb-2">كل اللي تحتاجه لإدارة مكانك</span>
          <h2 className="section-title">أدوات مبنية لأصحاب المطاعم السودانية</h2>
          <p className="section-sub mx-auto">
            بدون تعقيد وبدون أجهزة خاصة — من الجوال أو اللابتوب تضيف قائمتك، ترفع صورك، وتدير طلباتك.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="card p-5 transition hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-lift">
              <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="font-heading text-lg font-extrabold text-ink">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-7 text-muted">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper section-pad">
        <div className="wrap grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="kicker mb-2">4 خطوات فقط</span>
            <h2 className="section-title">كيف ينضم مطعمك للّمة؟</h2>
            <ol className="mt-6 space-y-4">
              {STEPS.map((step) => (
                <li key={step.n} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand font-heading text-base font-extrabold text-white">
                    {step.n}
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-extrabold text-ink">{step.title}</h3>
                    <p className="mt-0.5 text-sm leading-7 text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/50 p-4 text-xs leading-6 text-ink/80">
              <UploadCloud className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <p>
                <b>ملاحظة عن الصور:</b> ارفع صورك بصيغة JPG أو PNG أو WEBP بحجم أقصى 2 ميجابايت للصورة. لو الرفع ما اشتغل
                معاك، تقدر تلصق رابط صورة مباشر أو تختار من الصور الجاهزة مؤقتًا.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card bg-ink p-6 text-cream">
              <span className="kicker mb-2 text-gold">خطة الانطلاق</span>
              <h2 className="font-heading text-2xl font-extrabold text-white">مجاني بالكامل الآن</h2>
              <p className="mt-2 text-xs leading-6 text-cream/75">
                خلال مرحلة الإطلاق، إضافة مطعمك واستقبال الطلبات عبر لمّة بدون أي رسوم اشتراك. الإدارة تحتفظ بحق
                مراجعة الأماكن واعتمادها للحفاظ على جودة الدليل.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {FREE_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <span className="text-cream/90">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href={ctaHref} className="btn btn-gold btn-lg mt-6 w-full">
                أضف مطعمك إلى لمّة
              </Link>
              <p className="mt-3 text-center text-[11px] text-cream/60">
                عندك سؤال قبل التسجيل؟{" "}
                <Link href="/contact" className="font-bold text-gold hover:underline">تواصل معنا</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section-pad text-center">
        <h2 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">جاهز تبدأ اللمّة؟</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-muted">
          سجّل حساب صاحب مطعم، أضف مكانك وقائمتك، وخلّي الناس تلقاك.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link href={ctaHref} className="btn btn-primary btn-lg">ابدأ الآن</Link>
          <Link href="/places" className="btn btn-outline btn-lg">تصفح الأماكن الموجودة</Link>
        </div>
      </section>
    </>
  );
}
