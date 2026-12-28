"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, GraduationCap } from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import {
  LAYANAN_CATEGORIES,
  getLayananCategory,
  isPlaceholderText,
  type LayananCategory,
} from "@/lib/format";
import type { Layanan } from "@/types/api";

interface LayananGridProps {
  items: Layanan[];
}

export function LayananGrid({ items }: LayananGridProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<LayananCategory>("Semua");

  const filtered = useMemo(() => {
    if (selectedCategory === "Semua") return items;
    return items.filter((item) => getLayananCategory(item) === selectedCategory);
  }, [items, selectedCategory]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <GraduationCap className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-slate-700">
          Belum ada data layanan atau program.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Pastikan endpoint <code>/api/layanan/</code> dapat diakses.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter Kategori */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori layanan">
        {LAYANAN_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          const count =
            category === "Semua"
              ? items.length
              : items.filter((item) => getLayananCategory(item) === category)
                  .length;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-brand-700 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
              }`}
            >
              {category}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={`/layanan/${item.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
            >
              <MediaImage
                src={item.gambar}
                alt={item.nama}
                aspectClass="aspect-[16/10]"
                fallbackType="layanan"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">
                    {getLayananCategory(item)}
                  </span>
                  {isPlaceholderText(item.deskripsi) && (
                    <UnverifiedBadge label="Draf data" />
                  )}
                </div>
                <h2 className="mt-3 text-lg font-bold tracking-tight text-slate-900 group-hover:text-brand-800">
                  {item.nama}
                </h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.ringkasan}
                </p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                  Lihat detail program
                  <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            Tidak ada layanan pada kategori <strong>{selectedCategory}</strong>.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory("Semua")}
            className="mt-3 rounded-lg bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-800 transition hover:bg-brand-100"
          >
            Tampilkan Semua
          </button>
        </div>
      )}
    </div>
  );
}
