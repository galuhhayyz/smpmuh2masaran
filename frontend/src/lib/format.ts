import type { Layanan, Pengurus } from "@/types/api";

const DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const MONTH_KEY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  timeZone: "Asia/Jakarta",
});

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatTanggal(dateStr: string): string {
  if (!dateStr) return "-";
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T00:00:00+07:00`)
    : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return DATE_FORMATTER.format(parsed);
}

export function formatTanggalWaktu(isoStr: string): string {
  if (!isoStr) return "-";
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return isoStr;
  return `${DATE_TIME_FORMATTER.format(parsed)} WIB`;
}

export function formatWaktuJam(isoStr: string): string {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return "-";
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(parsed);
  return `${time} WIB`;
}

export function getMonthKey(isoStr: string): string {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return "";
  return MONTH_KEY_FORMATTER.format(parsed);
}

export function getMonthLabel(monthKey: string): string {
  if (!/^\d{4}-\d{2}$/.test(monthKey)) return monthKey;
  const parsed = new Date(`${monthKey}-15T12:00:00+07:00`);
  if (Number.isNaN(parsed.getTime())) return monthKey;
  return MONTH_LABEL_FORMATTER.format(parsed);
}

export function isUpcoming(isoStr: string): boolean {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() >= Date.now();
}

export function getShortDayMonth(isoStr: string): {
  day: string;
  month: string;
  year: string;
} {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) {
    return { day: "--", month: "---", year: "" };
  }
  const day = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(parsed);
  const month = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(parsed);
  const year = new Intl.DateTimeFormat("id-ID", {
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(parsed);
  return { day, month: month.toUpperCase(), year };
}

export function isPlaceholderText(text: string | null | undefined): boolean {
  if (!text) return false;
  return /\[BELUM TERVERIFIKASI/i.test(text);
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export type LayananCategory =
  | "Semua"
  | "Ekstrakurikuler Wajib"
  | "Ekstrakurikuler Minat Bakat"
  | "Keagamaan"
  | "Program Sekolah";

export const LAYANAN_CATEGORIES: LayananCategory[] = [
  "Semua",
  "Ekstrakurikuler Wajib",
  "Ekstrakurikuler Minat Bakat",
  "Keagamaan",
  "Program Sekolah",
];

/**
 * Klasifikasi kategori di sisi klien karena model Layanan backend saat ini
 * belum memiliki field `kategori`. Dapat langsung diganti bila backend
 * menambahkan field kategori di serializer.
 */
export function getLayananCategory(
  item: Pick<Layanan, "nama" | "slug" | "ringkasan">
): Exclude<LayananCategory, "Semua"> {
  const hay = `${item.nama} ${item.slug} ${item.ringkasan}`.toLowerCase();
  if (/(tapak[\s-]?suci|hizbul[\s-]?wathan|kepanduan|pramuka)/.test(hay)) {
    return "Ekstrakurikuler Wajib";
  }
  if (
    /(drum[\s-]?band|drumband|drumben|menjahit|sewing|tata[\s-]?busana|seni|musik|olahraga|bakat|minat|keterampilan)/.test(
      hay
    )
  ) {
    return "Ekstrakurikuler Minat Bakat";
  }
  if (/(tahfidz|quran|qur'an|ibadah|islam|doa|dakwah|ismuba)/.test(hay)) {
    return "Keagamaan";
  }
  return "Program Sekolah";
}

export type PengurusGroup =
  | "Semua"
  | "Pimpinan"
  | "Kurikulum"
  | "Kesiswaan"
  | "Lainnya";

export const PENGURUS_GROUPS: PengurusGroup[] = [
  "Semua",
  "Pimpinan",
  "Kurikulum",
  "Kesiswaan",
  "Lainnya",
];

export function getPengurusGroup(item: Pick<Pengurus, "jabatan">): Exclude<PengurusGroup, "Semua"> {
  const jab = item.jabatan.toLowerCase();
  if (jab.includes("kurikulum")) return "Kurikulum";
  if (jab.includes("kesiswaan")) return "Kesiswaan";
  if (jab.includes("kepala sekolah") || jab.includes("ketua") || jab.includes("pimpinan")) {
    return "Pimpinan";
  }
  return "Lainnya";
}
