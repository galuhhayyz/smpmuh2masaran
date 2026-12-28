"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { CardGridSkeleton } from "@/components/Skeletons";
import { ApiError, getBerita } from "@/lib/api";
import { formatTanggal } from "@/lib/format";
import type { Berita, PaginatedResponse } from "@/types/api";

const PAGE_SIZE = 6;

interface BeritaExplorerProps {
  initialData: PaginatedResponse<Berita> | null;
  initialQuery: string;
  initialPage: number;
  initialError?: string | null;
}

export function BeritaExplorer({
  initialData,
  initialQuery,
  initialPage,
  initialError = null,
}: BeritaExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? initialQuery;
  const rawPage = Number(searchParams.get("page") ?? initialPage);
  const urlPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const [inputValue, setInputValue] = useState(urlQuery);
  const [data, setData] = useState<PaginatedResponse<Berita> | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [retryCount, setRetryCount] = useState(0);

  // Sync input saat tombol back/forward browser ditekan
  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  const pushParams = useCallback(
    (nextQ: string, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextPage > 1) params.set("page", String(nextPage));
      const qs = params.toString();
      router.replace(`/berita${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router]
  );

  // Debounce input pencarian -> perbarui URL query (?q=&page=)
  useEffect(() => {
    const trimmedInput = inputValue.trim();
    const trimmedUrl = urlQuery.trim();
    if (trimmedInput === trimmedUrl) return;

    const timer = window.setTimeout(() => {
      pushParams(trimmedInput, 1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [inputValue, urlQuery, pushParams]);

  // Fetch data berita dari API setiap kali URL query/page berubah
  useEffect(() => {
    let active = true;
    const isInitialMatch =
      retryCount === 0 &&
      initialData !== null &&
      urlQuery === initialQuery &&
      urlPage === initialPage;

    if (isInitialMatch) {
      setData(initialData);
      setError(initialError);
      return;
    }

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await getBerita({
          search: urlQuery,
          page: urlPage,
          pageSize: PAGE_SIZE,
        });
        if (active) {
          setData(res);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Gagal memuat daftar berita dari server API."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [urlQuery, urlPage, retryCount, initialData, initialError, initialQuery, initialPage]);

  const results = data?.results ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleReset = () => {
    setInputValue("");
    pushParams("", 1);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === urlPage) return;
    pushParams(urlQuery, page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasFilter = Boolean(urlQuery.trim()) || urlPage > 1;

  return (
    <div>
      {/* Search & Reset Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Cari judul, ringkasan, atau isi berita..."
            aria-label="Cari berita sekolah"
            className="w-full rounded-xl border border-slate-200 bg-surface py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => setInputValue("")}
              aria-label="Hapus kata kunci pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {hasFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 sm:flex-none"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          )}
          <span className="shrink-0 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs font-bold text-brand-800">
            {totalCount} berita
          </span>
        </div>
      </div>

      {/* Info filter aktif */}
      {urlQuery.trim() && (
        <p className="mt-3 text-xs text-slate-600">
          Menampilkan hasil pencarian untuk{" "}
          <strong className="font-semibold text-slate-900">
            &ldquo;{urlQuery.trim()}&rdquo;
          </strong>
          {totalPages > 1 && ` — halaman ${urlPage} dari ${totalPages}`}.
        </p>
      )}

      {/* Error State */}
      {error && !loading && (
        <div
          role="alert"
          className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"
        >
          <AlertCircle className="h-9 w-9 text-rose-600" aria-hidden="true" />
          <h2 className="text-base font-bold text-rose-900">
            Gagal Memuat Berita
          </h2>
          <p className="max-w-md text-sm text-rose-800">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-1 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="mt-8">
          <CardGridSkeleton count={6} />
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && results.length === 0 && (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Newspaper className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold text-slate-900">
            {urlQuery.trim()
              ? "Tidak Ada Berita yang Cocok"
              : "Belum Ada Berita Terbit"}
          </h2>
          <p className="max-w-md text-sm text-slate-600">
            {urlQuery.trim()
              ? `Pencarian "${urlQuery.trim()}" tidak menemukan berita yang sesuai. Coba kata kunci lain atau reset filter.`
              : "Artikel dan pengumuman resmi sekolah akan tampil di sini setelah diterbitkan."}
          </p>
          {urlQuery.trim() && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Pencarian
            </button>
          )}
        </div>
      )}

      {/* Grid Berita */}
      {!loading && !error && results.length > 0 && (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((item) => (
              <Link
                key={item.id}
                href={`/berita/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
              >
                <MediaImage
                  src={item.gambar_sampul}
                  alt={item.judul}
                  aspectClass="aspect-[16/10]"
                  fallbackType="berita"
                />
                <div className="flex flex-1 flex-col p-5">
                  <time
                    dateTime={item.tanggal_terbit}
                    className="text-xs font-semibold text-brand-700"
                  >
                    {formatTanggal(item.tanggal_terbit)}
                  </time>
                  <h2 className="mt-2 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-slate-900 group-hover:text-brand-800">
                    {item.judul}
                  </h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.ringkasan}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                    Baca selengkapnya
                    <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Paginasi */}
          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman berita"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => handlePageChange(urlPage - 1)}
                disabled={urlPage <= 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Sebelumnya
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const page = idx + 1;
                const active = page === urlPage;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    aria-current={active ? "page" : undefined}
                    className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${
                      active
                        ? "bg-brand-700 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handlePageChange(urlPage + 1)}
                disabled={urlPage >= totalPages}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
