"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db";
import {
  createSession,
  destroySession,
  homeForRole,
  requireUser,
  safeNextPath,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { findUserByEmail } from "@/lib/users";
import { fail, fieldErrorsFromZod, isEmail, okAction, str } from "@/lib/form";
import type { ActionState } from "@/lib/action-types";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "الاسم قصير جدًا").max(80, "الاسم طويل جدًا"),
    email: z.string().trim().refine(isEmail, "البريد الإلكتروني غير صالح"),
    phone: z.string().trim().max(24, "رقم الهاتف طويل جدًا"),
    password: z.string().min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل").max(100),
    confirm: z.string(),
    role: z.enum(["customer", "owner"]),
    next: z.string().optional().default(""),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "كلمتا المرور غير متطابقتين",
  });

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    phone: str(formData, "phone"),
    password: str(formData, "password"),
    confirm: str(formData, "confirm"),
    role: str(formData, "role") === "owner" ? "owner" : "customer",
    next: str(formData, "next"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return fail("راجع الحقول المطلوبة", fieldErrorsFromZod(parsed.error.issues));
  }
  const data = parsed.data;

  if (findUserByEmail(data.email)) {
    return fail("يوجد حساب مسجل بهذا البريد الإلكتروني", { email: "هذا البريد مستخدم بالفعل" });
  }

  const db = getDb();
  const result = db
    .prepare("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)")
    .run(data.name, data.email, data.phone || null, hashPassword(data.password), data.role);
  const userId = Number(result.lastInsertRowid);
  await createSession(userId);

  const fallback = data.role === "owner" ? "/owner" : "/";
  redirect(safeNextPath(data.next, fallback));
}

const loginSchema = z.object({
  email: z.string().trim().refine(isEmail, "البريد الإلكتروني غير صالح"),
  password: z.string().min(1, "اكتب كلمة المرور"),
});

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    email: str(formData, "email").toLowerCase(),
    password: str(formData, "password"),
  };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return fail("راجع بيانات الدخول", fieldErrorsFromZod(parsed.error.issues));
  }
  const user = findUserByEmail(parsed.data.email);
  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return fail("البريد الإلكتروني أو كلمة المرور غير صحيحة");
  }
  await createSession(user.id);
  const next = safeNextPath(formData.get("next"), homeForRole(user.role));
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جدًا").max(80, "الاسم طويل جدًا"),
  phone: z.string().trim().max(24, "رقم الهاتف طويل جدًا"),
});

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/account");
  const parsed = profileSchema.safeParse({ name: str(formData, "name"), phone: str(formData, "phone") });
  if (!parsed.success) return fail("راجع البيانات", fieldErrorsFromZod(parsed.error.issues));

  getDb()
    .prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?")
    .run(parsed.data.name, parsed.data.phone || null, user.id);
  revalidatePath("/account");
  revalidatePath("/");
  return okAction("تم تحديث بياناتك بنجاح");
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/account");
  const current = str(formData, "current");
  const next = str(formData, "next");
  const confirm = str(formData, "confirm");

  if (next.length < 8) return fail("كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل", { next: "8 أحرف على الأقل" });
  if (next !== confirm) return fail("كلمتا المرور الجديدتان غير متطابقتين", { confirm: "غير متطابقة" });

  const stored = findUserByEmail(user.email);
  if (!stored || !verifyPassword(current, stored.password_hash)) {
    return fail("كلمة المرور الحالية غير صحيحة", { current: "كلمة المرور غير صحيحة" });
  }
  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(next), user.id);
  return okAction("تم تغيير كلمة المرور بنجاح");
}
