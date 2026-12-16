import { ActionForm } from "@/components/action-form";
import { updateHoursAction } from "@/lib/actions/owner";
import { DAY_NAMES } from "@/lib/format";
import type { PlaceHour } from "@/lib/types";

export function HoursForm({ placeId, hours }: { placeId: number; hours: PlaceHour[] }) {
  return (
    <div className="card p-5 md:p-6">
      <h2 className="font-heading text-lg font-extrabold text-ink">أوقات العمل الأسبوعية</h2>
      <p className="mt-1 text-xs leading-6 text-muted">
        حدّد وقت الفتح والإغلاق لكل يوم بتوقيت الخرطوم. الأوقات اللي تعبر منتصف الليل مقبولة (مثل 18:00 – 02:00)،
        والمكان يظهر «مفتوح الآن» تلقائيًا حسب الوقت الحقيقي.
      </p>

      <ActionForm
        action={updateHoursAction}
        submitLabel="حفظ أوقات العمل"
        pendingLabel="جارٍ الحفظ..."
        className="mt-5 space-y-2.5"
        buttonClassName="btn btn-primary mt-4"
      >
        <input type="hidden" name="place_id" value={placeId} />
        {DAY_NAMES.map((dayName, day) => {
          const row = hours.find((h) => h.day === day);
          const closed = row ? Boolean(row.is_closed) : false;
          return (
            <div
              key={day}
              className="grid grid-cols-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 sm:grid-cols-12"
            >
              <div className="sm:col-span-3">
                <b className="text-sm font-extrabold text-ink">{dayName}</b>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor={`open_${day}`} className="label sm:sr-only">وقت الفتح — {dayName}</label>
                <input
                  id={`open_${day}`}
                  name={`open_${day}`}
                  type="time"
                  defaultValue={row?.open_time ?? "10:00"}
                  className="field"
                  dir="ltr"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor={`close_${day}`} className="label sm:sr-only">وقت الإغلاق — {dayName}</label>
                <input
                  id={`close_${day}`}
                  name={`close_${day}`}
                  type="time"
                  defaultValue={row?.close_time ?? "23:00"}
                  className="field"
                  dir="ltr"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ink sm:col-span-3">
                <input type="checkbox" name={`closed_${day}`} defaultChecked={closed} />
                مغلق طوال اليوم
              </label>
            </div>
          );
        })}
      </ActionForm>
    </div>
  );
}
