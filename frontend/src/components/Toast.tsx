"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useEffect } from "react";

export type ToastVariant = "success" | "error" | "info";

interface ToastProps {
  message: string | null;
  variant?: ToastVariant;
  onClose: () => void;
  durationMs?: number;
}

export function Toast({
  message,
  variant = "info",
  onClose,
  durationMs = 4500,
}: ToastProps) {
  useEffect(() => {
    if (!message || durationMs <= 0) return;
    const timer = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, onClose]);

  if (!message) return null;

  const styles =
    variant === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : variant === "error"
        ? "border-rose-200 bg-rose-50 text-rose-900"
        : "border-brand-200 bg-brand-50 text-brand-900";

  const Icon =
    variant === "success"
      ? CheckCircle2
      : variant === "error"
        ? AlertCircle
        : Info;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`fixed right-4 bottom-4 z-50 flex max-w-md items-start gap-3 rounded-2xl border p-4 shadow-xl transition sm:right-6 sm:bottom-6 ${styles}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="text-sm font-medium leading-snug">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="ml-auto rounded-lg p-1 opacity-70 transition hover:opacity-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
