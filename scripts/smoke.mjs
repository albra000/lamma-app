// Smoke test: checks that the main public routes respond correctly.
// Start the server first (`npm run dev` or `npm run build && npm run start`),
// then run `npm run smoke` (optionally with BASE_URL=https://your-host).
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");

const checks = [
  { path: "/", status: 200, contains: ["لمّة", "LAMMA"] },
  { path: "/places", status: 200, contains: ["الأماكن", "الخرطوم"] },
  { path: "/places?kind=cafe", status: 200, contains: ["كافيه"] },
  { path: "/places?kind=restaurant", status: 200, contains: ["مطعم"] },
  { path: "/places?state=1", status: 200, contains: ["الخرطوم"] },
  { path: "/places/lamma-home-kitchen", status: 200, contains: ["مطعم لمّة البيتي", "القائمة"] },
  { path: "/places/lamma-cafe", status: 200, contains: ["مقهى لمّة"] },
  { path: "/places/lamma-cafe-bahri", status: 404, contains: [] },
  { path: "/places/does-not-exist-xyz", status: 404, contains: [] },
  { path: "/restaurants", status: 200, follow: true, contains: ["مطعم"] },
  { path: "/cafes", status: 200, follow: true, contains: ["كافيه"] },
  { path: "/join", status: 200, contains: ["صاحب مطعم"] },
  { path: "/about", status: 200, contains: ["لمّة"] },
  { path: "/contact", status: 200, contains: ["تواصل معنا"] },
  { path: "/terms", status: 200, contains: ["الشروط والأحكام"] },
  { path: "/privacy", status: 200, contains: ["سياسة الخصوصية"] },
  { path: "/track", status: 200, contains: ["تتبع"] },
  { path: "/login", status: 200, contains: ["تسجيل الدخول"] },
  { path: "/register", status: 200, contains: ["إنشاء حساب"] },
  { path: "/cart", status: 200, contains: [] },
  { path: "/checkout", status: 200, contains: [] },
  { path: "/orders/LM-DOES-NOT-EXIST?phone=0000000000", status: 404, contains: [] },
  { path: "/sitemap.xml", status: 200, contains: ["/places/lamma-home-kitchen"] },
  { path: "/robots.txt", status: 200, contains: ["Sitemap:"] },
  { path: "/manifest.webmanifest", status: 200, contains: ["لمّة", "standalone"] },
  { path: "/owner", status: [302, 307], contains: [] },
  { path: "/admin", status: [302, 307], contains: [] },
  { path: "/account", status: [302, 307], contains: [] },
  { path: "/api/upload", method: "POST", status: [401, 415], contains: [] },
];

let failed = 0;
let passed = 0;

for (const check of checks) {
  const url = `${BASE}${check.path}`;
  try {
    const response = await fetch(url, {
      method: check.method || "GET",
      redirect: check.follow ? "follow" : "manual",
    });
    const expected = Array.isArray(check.status) ? check.status : [check.status];
    const problems = [];
    if (!expected.includes(response.status)) problems.push(`status ${response.status} (expected ${expected.join("/")})`);
    if (check.contains?.length) {
      const body = await response.text();
      for (const needle of check.contains) {
        if (!body.includes(needle)) problems.push(`missing text "${needle}"`);
      }
    }
    if (problems.length === 0) {
      passed += 1;
      console.log(`✅ ${check.method || "GET"} ${check.path} → ${response.status}`);
    } else {
      failed += 1;
      console.log(`❌ ${check.method || "GET"} ${check.path} → ${problems.join("; ")}`);
    }
  } catch (error) {
    failed += 1;
    console.log(`❌ ${check.method || "GET"} ${check.path} → ${error?.message || error}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed — ${BASE}`);
if (failed > 0) process.exitCode = 1;
