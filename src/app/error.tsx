"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="hero-pattern flex min-h-screen items-center justify-center px-4 py-14">
      <div className="card w-full max-w-lg p-8 text-center">
        <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-3xl">⚠️</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink">صار خطأ غير متوقع</h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          ما قدرنا نكمّل عرض الصفحة. جرّب مرة تانية، ولو المشكلة استمرت تواصل معنا.
        </p>
        {error.digest ? <p className="mt-2 text-[11px] text-muted" dir="ltr">ref: {error.digest}</p> : null}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary">إعادة المحاولة</button>
          <Link href="/" className="btn btn-outline">الرئيسية</Link>
          <Link href="/contact" className="btn btn-ghost">تواصل معنا</Link>
        </div>
      </div>
    </div>
  );
}
