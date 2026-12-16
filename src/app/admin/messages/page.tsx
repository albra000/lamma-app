import Link from "next/link";
import type { Metadata } from "next";
import { Mail, MailOpen, Reply } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { deleteMessageAction, setMessageReadAction } from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/format";
import { listContactMessages } from "@/lib/users";

export const metadata: Metadata = { title: "رسائل التواصل" };

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const sp = await searchParams;
  const messages = listContactMessages();
  const unreadCount = messages.filter((message) => !message.is_read).length;
  const readCount = messages.length - unreadCount;
  const filter = sp.filter === "unread" || sp.filter === "read" ? sp.filter : "";
  const visible =
    filter === "unread"
      ? messages.filter((message) => !message.is_read)
      : filter === "read"
        ? messages.filter((message) => message.is_read)
        : messages;

  return (
    <div className="space-y-5">
      <div>
        <span className="kicker mb-1.5">صندوق الوارد</span>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">رسائل التواصل ({messages.length})</h1>
        <p className="mt-1 text-sm text-muted">
          الرسائل الواردة من نموذج «تواصل معنا» في الموقع — {unreadCount} غير مقروءة.
        </p>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <Link
          href="/admin/messages"
          className={`chip shrink-0 ${!filter ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          الكل ({messages.length})
        </Link>
        <Link
          href="/admin/messages?filter=unread"
          className={`chip shrink-0 ${filter === "unread" ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          غير مقروءة ({unreadCount})
        </Link>
        <Link
          href="/admin/messages?filter=read"
          className={`chip shrink-0 ${filter === "read" ? "border-brand bg-brand-soft text-brand" : "bg-white hover:border-brand"}`}
        >
          مقروءة ({readCount})
        </Link>
      </div>

      {visible.length === 0 ? (
        <div className="empty-box">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Mail className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">
            {filter === "unread" ? "ما في رسائل غير مقروءة" : filter === "read" ? "ما في رسائل مقروءة" : "ما في رسائل بعد"}
          </h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            لما يرسل زائر رسالة من صفحة «تواصل معنا»، بتظهر هنا مباشرة.
          </p>
          {filter ? (
            <Link href="/admin/messages" className="btn btn-outline">عرض كل الرسائل</Link>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3.5">
          {visible.map((message) => {
            const unread = !message.is_read;
            return (
              <article
                key={message.id}
                className={`card p-4 md:p-5 ${unread ? "border-brand/40 bg-brand-soft/30" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {unread ? (
                        <span className="badge bg-brand text-white">جديدة</span>
                      ) : (
                        <span className="badge bg-cream text-muted">مقروءة</span>
                      )}
                      <h2 className="font-heading text-base font-extrabold text-ink">{message.subject}</h2>
                    </div>
                    <p className="mt-1 text-xs font-bold text-muted">
                      من: <span className="text-ink">{message.name}</span> ·{" "}
                      <a href={`mailto:${message.email}`} className="link-brand" dir="ltr">{message.email}</a> ·{" "}
                      {formatDateTime(message.created_at)}
                    </p>
                  </div>
                  <a
                    href={`mailto:${message.email}?subject=${encodeURIComponent(`رد: ${message.subject}`)}`}
                    className="btn btn-outline btn-sm"
                  >
                    <Reply className="h-3.5 w-3.5" /> الرد بالبريد
                  </a>
                </div>

                <p className="mt-3 whitespace-pre-line rounded-xl bg-white/80 px-4 py-3 text-sm leading-7 text-ink/85">
                  {message.message}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
                  <ActionButton
                    action={setMessageReadAction.bind(null, message.id, unread)}
                    label={unread ? "تعليم كمقروءة" : "تعليم كغير مقروءة"}
                    className="btn btn-outline btn-sm"
                  />
                  <ActionButton
                    action={deleteMessageAction.bind(null, message.id)}
                    label="حذف الرسالة"
                    confirm="حذف هذه الرسالة نهائيًا؟"
                    className="btn btn-danger btn-sm"
                  />
                  {unread ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted">
                      <MailOpen className="h-3 w-3" /> لم تتم مراجعتها بعد
                    </span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
