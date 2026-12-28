"use client";

import { useMemo, useState } from "react";
import { Download, FileText, FolderDown, Loader2, Search } from "lucide-react";
import { Toast, type ToastVariant } from "@/components/Toast";
import { ApiError, recordUnduhanDownload } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/config";
import type {
  Unduhan,
  UnduhanFilterKategori,
  UnduhanKategori,
} from "@/types/api";

interface UnduhanExplorerProps {
  initialItems: Unduhan[];
  initialError?: boolean;
}

const KATEGORI_TABS: { value: UnduhanFilterKategori; label: string }[] = [
  { value: "semua", label: "Semua Dokumen" },
  { value: "petunjuk_teknis", label: "Petunjuk Teknis" },
  { value: "formulir", label: "Formulir" },
  { value: "umum", label: "Umum" },
];

const KATEGORI_ORDER: UnduhanKategori[] = [
  "petunjuk_teknis",
  "formulir",
  "umum",
];

const KATEGORI_TITLES: Record<UnduhanKategori, string> = {
  petunjuk_teknis: "PETUNJUK TEKNIS",
  formulir: "FORMULIR",
  umum: "UMUM",
};

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "-";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

function isSafeDownloadUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return /^(https?:\/\/|\/)/i.test(url.trim());
}

export function UnduhanExplorer({
  initialItems,
  initialError = false,
}: UnduhanExplorerProps) {
  const [items, setItems] = useState<Unduhan[]>(initialItems);
  const [kategoriFilter, setKategoriFilter] =
    useState<UnduhanFilterKategori>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    variant: ToastVariant;
  } | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (kategoriFilter !== "semua" && item.kategori !== kategoriFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.judul.toLowerCase().includes(q) ||
        item.tipe_file.toLowerCase().includes(q) ||
        item.kategori_label.toLowerCase().includes(q)
      );
    });
  }, [items, kategoriFilter, searchQuery]);

  const groupedItems = useMemo(() => {
    const groups = new Map<UnduhanKategori, Unduhan[]>();
    for (const key of KATEGORI_ORDER) {
      groups.set(key, []);
    }
    for (const item of filteredItems) {
      const bucket = groups.get(item.kategori);
      if (bucket) {
        bucket.push(item);
      } else {
        groups.set(item.kategori, [item]);
      }
    }
    return Array.from(groups.entries()).filter(([, list]) => list.length > 0);
  }, [filteredItems]);

  const handleDownload = async (item: Unduhan) => {
    setDownloadingId(item.id);
    try {
      const res = await recordUnduhanDownload(item.id);
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? { ...row, jumlah_unduhan: res.jumlah_unduhan }
            : row
        )
      );

      const targetUrl =
        resolveMediaUrl(res.download_url) || resolveMediaUrl(item.file);
      if (isSafeDownloadUrl(targetUrl)) {
        const anchor = document.createElement("a");
        anchor.href = targetUrl;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.download = item.judul;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      } else {
        setToast({
          message: "URL file tidak tersedia untuk diunduh.",
          variant: "error",
        });
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Gagal memproses unduhan. Silakan coba lagi.";
      setToast({ message, variant: "error" });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div>
      {/* Controls: Filter Kategori & Pencarian */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter kategori unduhan"
          className="flex flex-wrap gap-2"
        >
          {KATEGORI_TABS.map((tab) => {
            const active = kategoriFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setKategoriFilter(tab.value)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#1f4e27] text-white shadow-sm"
                    : "border border-slate-200 bg-surface text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-[#1f4e27]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama file atau tipe..."
            aria-label="Cari dokumen unduhan"
            className="w-full rounded-xl border border-slate-200 bg-surface py-2 pr-3.5 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#1f4e27] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Fallback notice when API unreachable */}
      {initialError && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900"
        >
          Layanan daftar unduhan sedang tidak dapat dijangkau. Silakan muat ulang
          halaman beberapa saat lagi.
        </div>
      )}

      {/* Empty state */}
      {groupedItems.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FolderDown className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-800">
            Belum Ada Dokumen Tersedia
          </p>
          <p className="max-w-md text-xs leading-relaxed text-slate-500">
            {searchQuery.trim() || kategoriFilter !== "semua"
              ? "Tidak ditemukan dokumen yang sesuai dengan kata kunci atau kategori yang dipilih."
              : "Dokumen resmi sekolah (Petunjuk Teknis, Formulir, dan Umum) akan tampil di sini setelah diunggah oleh admin."}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {groupedItems.map(([kategori, list]) => (
            <section
              key={kategori}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex items-center justify-between gap-3 bg-[#1f4e27] px-5 py-3.5 text-white">
                <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wider uppercase">
                  <FileText
                    className="h-4 w-4 text-[#facc15]"
                    aria-hidden="true"
                  />
                  {KATEGORI_TITLES[kategori] ?? kategori.toUpperCase()}
                </h2>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-[#facc15]">
                  {list.length} File
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-600 uppercase">
                      <th scope="col" className="w-14 px-5 py-3.5 text-center">
                        NO
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        NAMA FILE
                      </th>
                      <th scope="col" className="w-32 px-5 py-3.5">
                        UKURAN
                      </th>
                      <th scope="col" className="w-28 px-5 py-3.5">
                        TIPE
                      </th>
                      <th scope="col" className="w-32 px-5 py-3.5">
                        DIUNDUH
                      </th>
                      <th scope="col" className="w-28 px-5 py-3.5 text-center">
                        UNDUH
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {list.map((item, idx) => {
                      const isDownloading = downloadingId === item.id;
                      return (
                        <tr
                          key={item.id}
                          className="transition hover:bg-brand-50/40"
                        >
                          <td className="px-5 py-3.5 text-center font-semibold text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {item.judul}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-slate-600">
                            {formatFileSize(item.ukuran_bytes)}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                              {item.tipe_file || "-"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-slate-600">
                            {item.jumlah_unduhan} Kali
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              disabled={isDownloading}
                              aria-label={`Unduh ${item.judul}`}
                              title={`Unduh ${item.judul}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f4e27] text-white shadow-xs transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isDownloading ? (
                                <Loader2
                                  className="h-4 w-4 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Download
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
