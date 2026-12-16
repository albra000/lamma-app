"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { IMAGE_PRESETS } from "@/lib/form";

/**
 * Image field for forms: paste a URL, upload a file (owner/admin only),
 * or pick one of the bundled preset photos. Submits its value via `name`.
 */
export function ImagePicker({
  name,
  defaultValue = "",
  label = "الصورة",
  hint,
  required = false,
  allowPresets = true,
  allowUpload = true,
}: {
  name: string;
  defaultValue?: string | null;
  label?: string;
  hint?: string;
  required?: boolean;
  allowPresets?: boolean;
  allowUpload?: boolean;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | null) {
    if (!file) return;
    setUploadError(null);
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("حجم الصورة كبير — الحد الأقصى 2 ميجابايت");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = (await response.json().catch(() => null)) as { ok?: boolean; url?: string; error?: string } | null;
      if (!response.ok || !data?.ok || !data.url) {
        setUploadError(data?.error ?? "تعذر رفع الصورة، حاول مرة أخرى");
      } else {
        setValue(data.url);
      }
    } catch {
      setUploadError("تعذر الاتصال بالخادم لرفع الصورة");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-start gap-3">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-cream text-muted">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="معاينة الصورة" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-6 w-6" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="relative">
            <Link2 className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              name={name}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              dir="ltr"
              className="field ps-9 text-left text-xs"
              placeholder="/uploads/... أو https://..."
              required={required}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {allowUpload ? (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="btn btn-outline btn-sm"
                >
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {uploading ? "جارٍ الرفع..." : "ارفع صورة"}
                </button>
              </>
            ) : null}
            {allowPresets ? (
              <button type="button" onClick={() => setShowPresets((s) => !s)} className="btn btn-ghost btn-sm">
                صور جاهزة
              </button>
            ) : null}
            {value ? (
              <button
                type="button"
                onClick={() => setValue("")}
                className="btn btn-ghost btn-sm text-rose-700"
                aria-label="مسح الصورة"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          {uploadError ? <p className="error-text">{uploadError}</p> : null}
          {hint ? <p className="hint">{hint}</p> : null}
        </div>
      </div>

      {showPresets && allowPresets ? (
        <div className="mt-2.5 grid grid-cols-4 gap-2 rounded-2xl border border-line bg-white p-2.5 sm:grid-cols-7">
          {IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.url}
              type="button"
              onClick={() => {
                setValue(preset.url);
                setShowPresets(false);
              }}
              className={`group overflow-hidden rounded-lg border-2 text-center transition ${
                value === preset.url ? "border-brand" : "border-transparent hover:border-brand/40"
              }`}
              title={preset.label}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preset.url} alt={preset.label} className="aspect-square w-full object-cover" />
              <span className="block truncate px-1 py-0.5 text-[9px] font-bold text-muted">{preset.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
