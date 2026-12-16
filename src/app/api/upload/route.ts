import { randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024;

type ImageKind = { ext: "jpg" | "png" | "webp" | "gif"; mime: string };

function detectImage(bytes: Uint8Array): ImageKind | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { ext: "gif", mime: "image/gif" };
  }
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "سجّل الدخول أولًا لرفع الصور" }, { status: 401 });
  }
  if (user.role !== "owner" && user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "رفع الصور متاح لأصحاب المطاعم والمشرفين فقط" }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "تعذر قراءة الملف المرسل" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "اختر صورة لرفعها" }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ ok: false, error: "الملف فارغ" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "حجم الصورة كبير — الحد الأقصى 2 ميجابايت" }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = detectImage(new Uint8Array(buffer));
  if (!kind) {
    return NextResponse.json(
      { ok: false, error: "نوع الملف غير مدعوم — ارفع صورة JPG أو PNG أو WEBP أو GIF" },
      { status: 415 },
    );
  }

  const filename = `lamma-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${kind.ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  try {
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);
  } catch {
    return NextResponse.json(
      { ok: false, error: "تعذر حفظ الصورة على الخادم. الصق رابط صورة مباشر بدلًا من الرفع." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, url: `/uploads/${filename}`, size: buffer.length, type: kind.mime });
}
