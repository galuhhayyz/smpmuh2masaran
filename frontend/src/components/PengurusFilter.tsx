"use client";

import { useMemo, useState } from "react";
import { UserCheck, Users } from "lucide-react";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { resolveMediaUrl } from "@/lib/config";
import {
  PENGURUS_GROUPS,
  getPengurusGroup,
  isPlaceholderText,
  type PengurusGroup,
} from "@/lib/format";
import type { Pengurus } from "@/types/api";

interface PengurusFilterProps {
  items: Pengurus[];
}

export function PengurusFilter({ items }: PengurusFilterProps) {
  const [activeGroup, setActiveGroup] = useState<PengurusGroup>("Semua");

  const availableGroups = useMemo(() => {
    const present = new Set(items.map((item) => getPengurusGroup(item)));
    return PENGURUS_GROUPS.filter(
      (group) => group === "Semua" || present.has(group)
    );
  }, [items]);

  const filtered = useMemo(() => {
    if (activeGroup === "Semua") return items;
    return items.filter((item) => getPengurusGroup(item) === activeGroup);
  }, [activeGroup, items]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
        Daftar pengurus sekolah belum tersedia dari API.
      </div>
    );
  }

  return (
    <div>
      {/* Tabs Filter Pengurus */}
      <div
        role="tablist"
        aria-label="Filter daftar pengurus berdasarkan bidang"
        className="flex flex-wrap gap-2"
      >
        {availableGroups.map((group) => {
          const active = activeGroup === group;
          const count =
            group === "Semua"
              ? items.length
              : items.filter((item) => getPengurusGroup(item) === group).length;

          return (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveGroup(group)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-brand-700 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
              }`}
            >
              {group}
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

      {/* Grid Kartu Pengurus */}
      {filtered.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((person) => {
            const fotoUrl = resolveMediaUrl(person.foto);
            const placeholder = isPlaceholderText(person.nama);
            return (
              <article
                key={person.id}
                className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs transition hover:border-brand-300 hover:shadow-md"
              >
                <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-brand-50 bg-brand-100 text-brand-700">
                  {fotoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={fotoUrl}
                      alt={person.nama}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserCheck className="h-10 w-10" aria-hidden="true" />
                  )}
                </div>

                <span className="mt-4 inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                  {getPengurusGroup(person)}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {person.nama}
                </h3>
                <p className="mt-1 text-sm font-medium text-brand-700">
                  {person.jabatan}
                </p>
                {person.periode && (
                  <p className="mt-2 text-xs text-slate-500">
                    Periode {person.periode}
                  </p>
                )}
                {placeholder && (
                  <div className="mt-3">
                    <UnverifiedBadge label="Menunggu verifikasi" />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          <Users className="h-8 w-8 text-slate-400" aria-hidden="true" />
          Tidak ada pengurus pada kategori ini.
        </div>
      )}
    </div>
  );
}
