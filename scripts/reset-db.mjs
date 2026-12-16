// Delete the local SQLite database so it is recreated and reseeded on the next
// request/start of the app (`getDb()` runs the schema + seed automatically).
//
// Usage: npm run db:reset
import { existsSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const configured = process.env.LAMMA_DB_PATH?.trim();
const dbFile = configured ? resolve(process.cwd(), configured) : join(root, "data", "lamma.db");

let removed = 0;
for (const suffix of ["", "-wal", "-shm", "-journal"]) {
  const file = `${dbFile}${suffix}`;
  if (existsSync(file)) {
    rmSync(file, { force: true });
    removed += 1;
  }
}

if (removed === 0) {
  console.log(`ℹ️  لا توجد قاعدة بيانات في: ${dbFile}`);
} else {
  console.log(`🗑️  تم حذف قاعدة البيانات: ${dbFile}`);
}
console.log("✅ قاعدة البيانات ستُنشأ وتُملأ بالبيانات التجريبية تلقائيًا عند أول طلب للتطبيق.");
console.log("   ملاحظة: لو التطبيق شغّال الآن، أعد تشغيله (أو أعد تشغيل npm run dev) بعد إعادة التعيين.");
