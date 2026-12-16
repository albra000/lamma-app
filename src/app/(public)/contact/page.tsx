import type { Metadata } from "next";
import { Mail, MapPin, MessageSquareText, Phone } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { sendContactMessageAction } from "@/lib/actions/contact";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "عندك سؤال أو اقتراح أو مشكلة؟ تواصل مع فريق لمّة وسنرد عليك في أقرب وقت.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const cards = [
    { icon: Mail, title: "البريد الإلكتروني", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, ltr: true },
    { icon: Phone, title: "الهاتف / واتساب", value: CONTACT_PHONE, href: `tel:${CONTACT_PHONE.replace(/\s+/g, "")}`, ltr: true },
    { icon: MapPin, title: "المقر", value: "الخرطوم، السودان", href: null, ltr: false },
  ];

  return (
    <>
      <section className="hero-pattern border-b border-line">
        <div className="wrap py-10 md:py-14">
          <span className="kicker mb-2">
            <MessageSquareText className="h-4 w-4" /> تواصل معنا
          </span>
          <h1 className="font-heading text-3xl font-extrabold text-ink md:text-4xl">ودنا نسمع منك</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            عندك سؤال عن المنصة، اقتراح يطوّرها، مشكلة في طلب، أو حابي تنضم كمطعم؟ اكتب لنا رسالتك وبنرد عليك في أقرب فرصة.
          </p>
        </div>
      </section>

      <section className="wrap grid items-start gap-6 py-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          {cards.map((card) => {
            const inner = (
              <div className="card flex items-start gap-3.5 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <card.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-muted">{card.title}</p>
                  <p className="mt-0.5 truncate text-sm font-extrabold text-ink" dir={card.ltr ? "ltr" : undefined}>
                    {card.value}
                  </p>
                </div>
              </div>
            );
            return card.href ? (
              <a key={card.title} href={card.href} className="block transition hover:-translate-y-0.5">
                {inner}
              </a>
            ) : (
              <div key={card.title}>{inner}</div>
            );
          })}

          <div className="rounded-2xl border border-dashed border-line bg-paper p-4 text-xs leading-6 text-muted">
            <b className="text-ink">لأصحاب المطاعم:</b> أسرع طريقة للانضمام هي إنشاء حساب صاحب مطعم وإضافة مكانك مباشرة —
            الإدارة تراجع الطلب وتنشر صفحتك. تفاصيل أكثر في صفحة{" "}
            <a href="/join" className="link-brand">انضم كمطعم</a>.
          </div>
        </div>

        <div className="card p-5 md:p-7 lg:col-span-8">
          <h2 className="font-heading text-xl font-extrabold text-ink">أرسل رسالة</h2>
          <p className="mt-1 text-xs text-muted">كل الحقول مطلوبة. رسالتك بتوصل لفريق الإدارة مباشرة.</p>

          <ActionForm
            action={sendContactMessageAction}
            submitLabel="إرسال الرسالة"
            pendingLabel="جارٍ الإرسال..."
            className="mt-5"
            buttonClassName="btn btn-primary btn-lg mt-2 w-full sm:w-auto"
            resetOnSuccess
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ct-name" className="label">الاسم الكامل *</label>
                <input id="ct-name" name="name" className="field" required minLength={2} maxLength={80} placeholder="اسمك الكريم" />
              </div>
              <div>
                <label htmlFor="ct-email" className="label">البريد الإلكتروني *</label>
                <input id="ct-email" name="email" type="email" dir="ltr" className="field text-left" required placeholder="you@example.com" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ct-subject" className="label">الموضوع *</label>
                <select id="ct-subject" name="subject" className="field" required defaultValue="استفسار عام">
                  <option value="استفسار عام">استفسار عام</option>
                  <option value="الانضمام كمطعم أو كافيه">الانضمام كمطعم أو كافيه</option>
                  <option value="مشكلة في طلب">مشكلة في طلب</option>
                  <option value="اقتراح أو ملاحظة">اقتراح أو ملاحظة</option>
                  <option value="إبلاغ عن محتوى">إبلاغ عن محتوى</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ct-message" className="label">الرسالة *</label>
                <textarea
                  id="ct-message"
                  name="message"
                  rows={6}
                  className="field resize-y"
                  required
                  minLength={10}
                  maxLength={2000}
                  placeholder="اكتب رسالتك بالتفصيل..."
                />
              </div>
            </div>
          </ActionForm>
        </div>
      </section>
    </>
  );
}
