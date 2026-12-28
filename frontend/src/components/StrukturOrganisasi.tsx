import { BookOpen, Briefcase, Crown, UserRound, Users } from "lucide-react";
import {
  STRUKTUR_GURU,
  STRUKTUR_PIMPINAN,
  STRUKTUR_TENDIK,
  type StrukturPerson,
} from "@/lib/school-data";

function PersonAvatar({
  person,
  size = "md",
}: {
  person: StrukturPerson;
  size?: "md" | "lg";
}) {
  const dim =
    size === "lg" ? "h-28 w-28 sm:h-32 sm:w-32" : "h-16 w-16 sm:h-18 sm:w-18";
  const ring =
    size === "lg"
      ? "border-4 border-[#facc15] bg-[#1f4e27]/10"
      : "border-2 border-brand-200 bg-brand-50";

  if (person.foto) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full shadow-md ${dim} ${ring}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={person.foto}
          alt={`${person.jabatan} - ${person.nama}`}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full text-[#1f4e27] ${dim} ${ring}`}
      aria-hidden="true"
    >
      <UserRound className={size === "lg" ? "h-12 w-12" : "h-7 w-7"} />
    </div>
  );
}

export function StrukturOrganisasi() {
  const [kepalaSekolah, ...wakilDanBendahara] = STRUKTUR_PIMPINAN;
  const totalGuru = STRUKTUR_GURU.reduce((acc, g) => acc + g.guru.length, 0);

  return (
    <div className="space-y-12">
      {/* 1. Pimpinan & Manajemen Sekolah (Bagan Hierarki) */}
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl">
            <Crown className="h-5 w-5 text-[#1f4e27]" aria-hidden="true" />
            1. Pimpinan &amp; Manajemen Sekolah
          </h3>
          <span className="rounded-full bg-[#1f4e27] px-3 py-1 text-xs font-bold text-[#facc15]">
            {STRUKTUR_PIMPINAN.length} Pimpinan
          </span>
        </div>

        <div className="flex flex-col items-center">
          {/* Kartu Kepala Sekolah (Puncak Hierarki) */}
          {kepalaSekolah && (
            <article className="flex w-full max-w-md flex-col items-center rounded-3xl border-2 border-[#1f4e27] bg-gradient-to-b from-[#1f4e27] to-[#2b5e2e] p-6 text-center text-white shadow-lg sm:p-7">
              <PersonAvatar person={kepalaSekolah} size="lg" />
              <span className="mt-4 inline-flex items-center rounded-full bg-[#facc15] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#1f4e27] uppercase">
                {kepalaSekolah.jabatan}
              </span>
              <h4 className="mt-3 text-xl font-extrabold tracking-tight text-white">
                {kepalaSekolah.nama}
              </h4>
              <p className="mt-1 text-xs text-white/80">
                Periode 2024 – saat ini
              </p>
            </article>
          )}

          {/* Garis penghubung bagan di desktop */}
          <div className="hidden flex-col items-center md:flex" aria-hidden="true">
            <div className="h-7 w-0.5 bg-[#1f4e27]/40" />
            <div className="h-0.5 w-72 bg-[#1f4e27]/40" />
            <div className="flex w-72 justify-between">
              <div className="h-5 w-0.5 bg-[#1f4e27]/40" />
              <div className="h-5 w-0.5 bg-[#1f4e27]/40" />
            </div>
          </div>

          {/* Waka Kurikulum & Bendahara Sekolah */}
          <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-5 md:mt-0 md:grid-cols-2">
            {wakilDanBendahara.map((person) => (
              <article
                key={person.jabatan}
                className="flex flex-col items-center rounded-2xl border border-brand-200 bg-white p-6 text-center shadow-xs transition hover:border-[#1f4e27] hover:shadow-md"
              >
                <PersonAvatar person={person} />
                <span className="mt-3.5 inline-flex items-center rounded-full bg-brand-50 px-3 py-0.5 text-[11px] font-bold text-[#1f4e27] ring-1 ring-brand-200">
                  {person.jabatan}
                </span>
                <h4 className="mt-2 text-base font-bold text-slate-900">
                  {person.nama}
                </h4>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Tenaga Kependidikan & Staf */}
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl">
            <Briefcase className="h-5 w-5 text-[#1f4e27]" aria-hidden="true" />
            2. Tenaga Kependidikan &amp; Staf
          </h3>
          <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-[#1f4e27]">
            {STRUKTUR_TENDIK.length} Staf
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STRUKTUR_TENDIK.map((person, idx) => (
            <article
              key={`${person.jabatan}-${idx}`}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-surface p-4 shadow-xs transition hover:border-brand-300 hover:bg-white hover:shadow-md"
            >
              <PersonAvatar person={person} />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1f4e27]">
                  {person.jabatan}
                </p>
                <h4 className="mt-0.5 text-sm font-bold text-slate-900 sm:text-base">
                  {person.nama}
                </h4>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 3. Dewan Guru / Tenaga Pendidik */}
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl">
            <Users className="h-5 w-5 text-[#1f4e27]" aria-hidden="true" />
            3. Dewan Guru / Tenaga Pendidik
          </h3>
          <span className="rounded-full bg-accent-100 px-3 py-1 text-xs font-bold text-accent-700">
            {totalGuru} Guru &middot; {STRUKTUR_GURU.length} Mata Pelajaran
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STRUKTUR_GURU.map((group) => (
            <article
              key={group.mapel}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2 bg-[#1f4e27] px-4 py-3 text-white">
                <h4 className="flex items-center gap-2 text-sm font-bold leading-snug">
                  <BookOpen
                    className="h-4 w-4 shrink-0 text-[#facc15]"
                    aria-hidden="true"
                  />
                  {group.mapel}
                </h4>
                <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#facc15]">
                  {group.guru.length}
                </span>
              </div>
              <ul className="divide-y divide-slate-100 px-4 py-1">
                {group.guru.map((nama) => (
                  <li
                    key={nama}
                    className="flex items-center gap-3 py-3 text-sm font-semibold text-slate-800"
                  >
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[#1f4e27] ring-1 ring-brand-100"
                      aria-hidden="true"
                    >
                      <UserRound className="h-4 w-4" />
                    </span>
                    <span className="leading-snug">{nama}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
