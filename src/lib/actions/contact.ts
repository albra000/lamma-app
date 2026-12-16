"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { fail, fieldErrorsFromZod, isEmail, okAction, str } from "@/lib/form";
import type { ActionState } from "@/lib/action-types";

const contactSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسمك").max(80, "الاسم طويل جدًا"),
  email: z.string().trim().refine(isEmail, "البريد الإلكتروني غير صالح"),
  subject: z.string().trim().min(2, "اكتب موضوع الرسالة").max(120, "الموضوع طويل جدًا"),
  message: z.string().trim().min(10, "اكتب رسالتك (10 أحرف على الأقل)").max(2000, "الرسالة طويلة جدًا"),
});

export async function sendContactMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    subject: str(formData, "subject"),
    message: str(formData, "message"),
  });
  if (!parsed.success) return fail("راجع الحقول المطلوبة", fieldErrorsFromZod(parsed.error.issues));

  getDb()
    .prepare("INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)")
    .run(parsed.data.name, parsed.data.email, parsed.data.subject, parsed.data.message);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return okAction("وصلتنا رسالتك! بنرد عليك في أقرب فرصة.");
}
