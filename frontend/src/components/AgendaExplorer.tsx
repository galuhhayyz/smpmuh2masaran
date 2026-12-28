"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { ListRowSkeleton } from "@/components/Skeletons";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getAgenda } from "@/lib/api";
import {
  formatTanggalWaktu,
  getMonthKey,
  getMonthLabel,
  getShortDayMonth,
  isPlaceholderText,
  isUpcoming,
} from "@/lib/format";
import { OFFICIAL_AGENDA, type OfficialAgendaItem } from "@/lib/school-data";
import type { Agenda, AgendaFilterWaktu } from "@/types/api";

interface AgendaExplorerProps {
  initialItems: Agenda[];
  initialFilter?: AgendaFilterWaktu;
  initialUsingFallback?: boolean;
}

const STATUS_TABS: {
  value: AgendaFilterWaktu;
  urlParam: string | null;
  label: string;
}[] = [
  { value: "semua", urlParam: null, label: "Semua Agenda" },
  {
    value: "akan-datang",
    urlParam: "mendatang",
    label: "Agenda Belum Terlaksana",
  },
  {
    value: "selesai",
    urlParam: "selesai",
    label: "Agenda Sudah Terlaksana",
  },
];

function parseStatusParam(raw: string | null): AgendaFilterWaktu {
  if (raw === "mendatang" || raw === "akan-datang") return "akan-datang";
  if (raw === "selesai") return "selesai";
  return "semua";
}

function toUrlParam(filter: AgendaFilterWaktu): string | null {
  if (filter === "akan-datang") return "mendatang";
  if (filter === "selesai") return "selesai";
  return null;
}

function isOfficialAgenda(item: Agenda): item is OfficialAgendaItem {
  return "explicitStatus" in item && "tanggalLabel" in item;
}

function filterOfficialAgenda(filter: AgendaFilterWaktu): OfficialAgendaItem[] {
  if (filter === "semua") return OFFICIAL_AGENDA;
  return OFFICIAL_AGENDA.filter((item) => item.explicitStatus === filter);
}

function isPlaceholderAgendaList(list: Agenda[]): boolean {
  return (
    list.length === 0 ||
    list.every((item) => /\[Contoh/i.test(item.nama_kegiatan))
  );
}

export function AgendaExplorer({
  initialItems,
  initialFilter = "semua",
  initialUsingFallback = false,
}: AgendaExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlFilter = parseStatusParam(searchParams.get("status"));

  const [monthFilter, setMonthFilter] = useState<string>("semua");
  const [items, setItems] = useState<Agenda[]>(
    initialUsingFallback ? filterOfficialAgenda(initialFilter) : initialItems
  );
  const [loading, setLoading] = useState(false);

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    items.forEach((item) => {
      const key = getMonthKey(item.waktu_mulai);
      if (key) keys.add(key);
    });
    return Array.from(keys).sort();
  }, [items]);

  // Sinkronisasi data dengan query URL (?status=mendatang|selesai)
  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setMonthFilter("semua");
      try {
        const data = await getAgenda(urlFilter);
        if (!active) return;
        if (isPlaceholderAgendaList(data)) {
          setItems(filterOfficialAgenda(urlFilter));
        } else {
          setItems(data);
        }
      } catch {
        if (!active) return;
        setItems(filterOfficialAgenda(urlFilter));
      } finally {
        if (active) setLoading(false);
      }
    }

    if (urlFilter === initialFilter) {
      setItems(
        initialUsingFallback
          ? filterOfficialAgenda(initialFilter)
          : initialItems
      );
      setMonthFilter("semua");
      return;
    }

    load();
    return () => {
      active = false;
    };
  }, [urlFilter, initialFilter, initialItems, initialUsingFallback]);

  const handleStatusChange = useCallback(
    (nextFilter: AgendaFilterWaktu) => {
      const param = toUrlParam(nextFilter);
      router.replace(param ? `/agenda?status=${param}` : "/agenda", {
        scroll: false,
      });
    },
    [router]
  );

  const filteredItems = useMemo(() => {
    if (monthFilter === "semua") return items;
    return items.filter(
      (item) => getMonthKey(item.waktu_mulai) === monthFilter
    );
  }, [items, monthFilter]);

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter status agenda"
          className="flex flex-wrap gap-2"
        >
          {STATUS_TABS.map((tab) => {
            const active = urlFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleStatusChange(tab.value)}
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

        <div className="flex items-center gap-2">
          <label
            htmlFor="agenda-month"
            className="shrink-0 text-xs font-semibold text-slate-600"
          >
            Bulan:
          </label>
          <select
            id="agenda-month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2 text-sm font-medium text-slate-800 focus:border-[#1f4e27] focus:bg-white focus:outline-none md:w-auto"
          >
            <option value="semua">Semua Bulan</option>
            {monthOptions.map((key) => (
              <option key={key} value={key}>
                {getMonthLabel(key)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-8">
          <ListRowSkeleton count={3} />
        </div>
      )}

      {/* Empty */}
      {!loading && filteredItems.length === 0 && (
        <div className="mt-8 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <CalendarDays className="h-9 w-9 text-slate-400" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-800">
            {urlFilter === "akan-datang"
              ? "Belum Ada Agenda Belum Terlaksana"
              : urlFilter === "selesai"
                ? "Belum Ada Agenda Sudah Terlaksana"
                : "Tidak Ada Agenda Ditemukan"}
          </p>
          <p className="text-xs text-slate-500">
            Coba ubah filter status atau bulan untuk melihat agenda lain.
          </p>
        </div>
      )}

      {/* List */}
      {!loading && filteredItems.length > 0 && (
        <ul className="mt-8 space-y-4">
          {filteredItems.map((agenda) => {
            const official = isOfficialAgenda(agenda);
            const upcoming = official
              ? agenda.explicitStatus === "akan-datang"
              : isUpcoming(agenda.waktu_mulai);
            const datePart = getShortDayMonth(agenda.waktu_mulai);
            return (
              <li
                key={agenda.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-brand-300 hover:shadow-md sm:flex-row sm:items-start"
              >
                <div
                  className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl text-white ${
                    upcoming ? "bg-[#1f4e27]" : "bg-slate-500"
                  }`}
                >
                  <span className="text-xl font-extrabold leading-none">
                    {official && agenda.dayLabel ? agenda.dayLabel : datePart.day}
                  </span>
                  <span className="mt-1 text-[11px] font-bold tracking-wider text-[#facc15]">
                    {datePart.month}
                  </span>
                  <span className="text-[10px] opacity-80">{datePart.year}</span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        upcoming
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                          : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                      }`}
                    >
                      {upcoming
                        ? "Agenda Belum Terlaksana"
                        : "Agenda Sudah Terlaksana"}
                    </span>
                    {isPlaceholderText(agenda.tempat) && (
                      <UnverifiedBadge label="Lokasi verifikasi" />
                    )}
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    {agenda.nama_kegiatan}
                  </h2>

                  <div className="mt-2.5 flex flex-col gap-1.5 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-6">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#1f4e27]" aria-hidden="true" />
                      {official
                        ? agenda.tanggalLabel
                        : formatTanggalWaktu(agenda.waktu_mulai)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#1f4e27]" aria-hidden="true" />
                      {agenda.tempat}
                    </span>
                  </div>

                  {agenda.keterangan && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {agenda.keterangan}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
