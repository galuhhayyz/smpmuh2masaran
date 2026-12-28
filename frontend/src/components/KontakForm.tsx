"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldAlert,
} from "lucide-react";
import { Toast, type ToastVariant } from "@/components/Toast";
import { ApiError, postPesan } from "@/lib/api";

interface FormValues {
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
}

type FieldErrorMap = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function KontakForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error" | "ratelimit";
    message: string;
  } | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    variant: ToastVariant;
  } | null>(null);

  const validateClient = (data: FormValues): FieldErrorMap => {
    const errors: FieldErrorMap = {};
    if (!data.nama.trim()) {
      errors.nama = "Nama lengkap wajib diisi.";
    } else if (data.nama.trim().length > 120) {
      errors.nama = "Nama maksimal 120 karakter.";
    }

    if (!data.email.trim()) {
      errors.email = "Alamat email wajib diisi.";
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      errors.email = "Masukkan format email yang valid.";
    }

    if (!data.subjek.trim()) {
      errors.subjek = "Subjek pesan wajib diisi.";
    } else if (data.subjek.trim().length > 200) {
      errors.subjek = "Subjek maksimal 200 karakter.";
    }

    const pesanClean = data.pesan.trim();
    if (!pesanClean) {
      errors.pesan = "Isi pesan wajib diisi.";
    } else if (pesanClean.length < 20) {
      errors.pesan = "Pesan harus terdiri dari minimal 20 karakter.";
    }

    return errors;
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);

    const clientErrors = validateClient(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatusBanner({
        type: "error",
        message: "Mohon periksa kembali kolom yang masih belum sesuai.",
      });
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    try {
      await postPesan({
        nama: values.nama.trim(),
        email: values.email.trim(),
        subjek: values.subjek.trim(),
        pesan: values.pesan.trim(),
      });
      setValues(INITIAL_VALUES);
      setStatusBanner({
        type: "success",
        message:
          "Terima kasih! Pesan Anda telah berhasil dikirim dan tercatat di sistem sekolah.",
      });
      setToast({
        message: "Pesan Anda berhasil terkirim.",
        variant: "success",
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.isRateLimited) {
          const msg =
            "Batas pengiriman pesan sementara tercapai (rate limit). Mohon tunggu beberapa saat sebelum mengirim pesan kembali.";
          setStatusBanner({ type: "ratelimit", message: msg });
          setToast({ message: msg, variant: "error" });
        } else {
          const mappedErrors: FieldErrorMap = {};
          (["nama", "email", "subjek", "pesan"] as const).forEach((key) => {
            if (err.fieldErrors[key]?.[0]) {
              mappedErrors[key] = err.fieldErrors[key][0];
            }
          });
          setFieldErrors(mappedErrors);
          setStatusBanner({
            type: "error",
            message:
              err.message ||
              "Gagal mengirim pesan. Silakan periksa input Anda dan coba lagi.",
          });
          setToast({ message: err.message, variant: "error" });
        }
      } else {
        const msg = "Terjadi kesalahan jaringan. Silakan coba lagi.";
        setStatusBanner({ type: "error", message: msg });
        setToast({ message: msg, variant: "error" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const pesanLength = values.pesan.trim().length;

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:p-8"
      >
        <h2 className="text-xl font-extrabold text-slate-900">
          Kirim Pesan Resmi
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Gunakan formulir ini untuk pertanyaan umum, informasi PPDB, atau
          keperluan administrasi.
        </p>

        {/* Status Banner */}
        {statusBanner && (
          <div
            role={statusBanner.type === "success" ? "status" : "alert"}
            className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              statusBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : statusBanner.type === "ratelimit"
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            ) : statusBanner.type === "ratelimit" ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <p className="leading-relaxed font-medium">{statusBanner.message}</p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Nama */}
          <div>
            <label
              htmlFor="kontak-nama"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Nama Lengkap <span className="text-rose-600">*</span>
            </label>
            <input
              id="kontak-nama"
              type="text"
              value={values.nama}
              onChange={(e) => handleChange("nama", e.target.value)}
              placeholder="Contoh: Ahmad Fauzi"
              aria-invalid={Boolean(fieldErrors.nama)}
              aria-describedby={fieldErrors.nama ? "err-nama" : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none ${
                fieldErrors.nama
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                  : "border-slate-300 bg-surface focus:border-brand-600 focus:bg-white"
              }`}
            />
            {fieldErrors.nama && (
              <p id="err-nama" className="mt-1.5 text-xs font-medium text-rose-600">
                {fieldErrors.nama}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="kontak-email"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Alamat Email <span className="text-rose-600">*</span>
            </label>
            <input
              id="kontak-email"
              type="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="nama@domain.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "err-email" : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none ${
                fieldErrors.email
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                  : "border-slate-300 bg-surface focus:border-brand-600 focus:bg-white"
              }`}
            />
            {fieldErrors.email && (
              <p id="err-email" className="mt-1.5 text-xs font-medium text-rose-600">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        {/* Subjek */}
        <div className="mt-5">
          <label
            htmlFor="kontak-subjek"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Subjek <span className="text-rose-600">*</span>
          </label>
          <input
            id="kontak-subjek"
            type="text"
            value={values.subjek}
            onChange={(e) => handleChange("subjek", e.target.value)}
            placeholder="Contoh: Informasi Pendaftaran Peserta Didik Baru"
            aria-invalid={Boolean(fieldErrors.subjek)}
            aria-describedby={fieldErrors.subjek ? "err-subjek" : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none ${
              fieldErrors.subjek
                ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                : "border-slate-300 bg-surface focus:border-brand-600 focus:bg-white"
            }`}
          />
          {fieldErrors.subjek && (
            <p id="err-subjek" className="mt-1.5 text-xs font-medium text-rose-600">
              {fieldErrors.subjek}
            </p>
          )}
        </div>

        {/* Pesan */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="kontak-pesan"
              className="text-sm font-semibold text-slate-800"
            >
              Isi Pesan <span className="text-rose-600">*</span>
            </label>
            <span
              className={`text-xs font-medium ${
                pesanLength >= 20 ? "text-emerald-700" : "text-slate-500"
              }`}
            >
              {pesanLength}/20 min. karakter
            </span>
          </div>
          <textarea
            id="kontak-pesan"
            rows={5}
            value={values.pesan}
            onChange={(e) => handleChange("pesan", e.target.value)}
            placeholder="Tuliskan pesan atau pertanyaan Anda dengan jelas (minimal 20 karakter)..."
            aria-invalid={Boolean(fieldErrors.pesan)}
            aria-describedby={fieldErrors.pesan ? "err-pesan" : undefined}
            className={`w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 transition focus:outline-none ${
              fieldErrors.pesan
                ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                : "border-slate-300 bg-surface focus:border-brand-600 focus:bg-white"
            }`}
          />
          {fieldErrors.pesan && (
            <p id="err-pesan" className="mt-1.5 text-xs font-medium text-rose-600">
              {fieldErrors.pesan}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Jangan cantumkan data pribadi sensitif di dalam pesan.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Mengirim...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                Kirim Pesan
              </>
            )}
          </button>
        </div>
      </form>

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={() => setToast(null)}
      />
    </>
  );
}
