import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="hero-pattern flex min-h-screen items-center justify-center px-4 py-14">
      <div className="w-full max-w-lg text-center">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-8">
          <p className="font-heading text-6xl font-extrabold text-brand" dir="ltr">404</p>
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink">الصفحة اللي تدور عليها ما لقيناها</h1>
          <p className="mt-2 text-sm leading-7 text-muted">
            يمكن الرابط قديم أو الصفحة انتقلت. جرّب ترجع للرئيسية أو تتصفح الأماكن المتاحة.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/" className="btn btn-primary">الرئيسية</Link>
            <Link href="/places" className="btn btn-outline">تصفح الأماكن</Link>
            <Link href="/track" className="btn btn-outline">تتبع طلب</Link>
          </div>
        </div>
        <p className="mt-6 text-xs text-muted">لمّة LAMMA — اكتشف مذاق السودان</p>
      </div>
    </div>
  );
}
