import type { Metadata } from "next";
import {
  Award,
  BookOpen,
  Building2,
  Compass,
  History,
  School,
  Target,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StrukturOrganisasi } from "@/components/StrukturOrganisasi";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getProfil } from "@/lib/api";
import {
  DAFTAR_KEPALA_SEKOLAH,
  MISI_LIST,
  PENGGUNAAN_GEDUNG,
  PROFIL_ROWS,
  SCHOOL_CONTACT,
  SEJARAH_MILESTONES,
  SEJARAH_PARAGRAF,
  VISI_TEXT,
} from "@/lib/school-data";
import type { Profil } from "@/types/api";

export const metadata: Metadata = {
  title: "Tentang & Pengurus",
  description:
    "Profil lengkap, sejarah singkat sejak 1968/1972, visi dan misi, struktur organisasi, sarana prasarana, serta prestasi SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

const PRESTASI_ITEMS = [
  {
    bidang: "Akreditasi",
    judul: 'Terakreditasi Unggul "A"',
    ket: 'Pencapaian status akreditasi terus meningkat dari Tercatat (1983), DIAKUI (1985), DISAMAKAN (1990), BAIK (2004), grade "A" (2007), hingga Terakreditasi Unggul "A".',
  },
  {
    bidang: "Keagamaan & Karakter",
    judul: "Pembinaan Tahfidz & Budaya Islami",
    ket: "Pembiasaan membaca Al-Qur’an sebelum dan sesudah KBM, Tahfidzul Qur’an, Salat Dhuha, serta Salat Dzuhur berjamaah di sekolah.",
  },
  {
    bidang: "Ekstrakurikuler",
    judul: "Tapak Suci, Hizbul Wathan, Drumband & Menjahit",
    ket: "Wadah prestasi dan kecakapan hidup (life skill) peserta didik. Rincian daftar kejuaraan terbaru akan ditambahkan setelah verifikasi arsip resmi.",
  },
];

export default async function TentangPage() {
  let profil: Profil | null = null;

  try {
    profil = await getProfil();
  } catch {
    // Tetap gunakan data resmi fallback
  }

  const schoolName = profil?.nama || SCHOOL_CONTACT.nama;

  return (
    <div>
      <PageHeader
        eyebrow={`Profil Institusi · ${SCHOOL_CONTACT.yayasan}`}
        title="Tentang & Pengurus"
        description={`Profil lengkap, sejarah singkat, visi-misi, struktur organisasi, sarana prasarana, serta prestasi ${schoolName}.`}
        breadcrumbs={[{ label: "Tentang & Pengurus" }]}
      />

      {/* PROFIL SEKOLAH */}
      <section className="container-page py-12 md:py-16">
        <article
          id="profil-sekolah"
          className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
              <Building2 className="h-6 w-6 text-[#1f4e27]" aria-hidden="true" />
              Profil Sekolah
            </h2>
            <span className="inline-flex w-fit items-center rounded-full bg-[#1f4e27] px-3.5 py-1 text-xs font-bold text-[#facc15]">
              Terakreditasi Unggul &ldquo;A&rdquo;
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-0 overflow-hidden rounded-2xl border border-slate-200 md:grid-cols-2">
            {PROFIL_ROWS.map((row, idx) => (
              <div
                key={row.label}
                className={`grid grid-cols-1 gap-1 border-b border-slate-200 px-4 py-3 text-sm sm:grid-cols-12 sm:gap-3 ${
                  idx % 2 === 0 ? "bg-surface/70" : "bg-white"
                } md:odd:border-r`}
              >
                <span className="font-semibold text-slate-600 sm:col-span-5">
                  {row.label}
                </span>
                <span className="font-semibold text-slate-900 sm:col-span-7">
                  {row.href ? (
                    <a
                      href={row.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-[#1f4e27] hover:underline"
                    >
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* SEJARAH SINGKAT + TIMELINE + DAFTAR KEPALA SEKOLAH */}
      <section className="border-t border-slate-200/80 bg-white py-12 md:py-16">
        <div className="container-page">
          <article id="sejarah-singkat" className="scroll-mt-24">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-[#1f4e27] uppercase ring-1 ring-brand-200">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Sejarah Sekolah
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Sejarah Singkat
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Narasi Sejarah */}
              <div className="space-y-4 lg:col-span-7">
                {SEJARAH_PARAGRAF.map((paragraf, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-[1.85] text-slate-700 sm:text-base"
                  >
                    {paragraf}
                  </p>
                ))}
              </div>

              {/* Timeline Perkembangan Status */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-6">
                  <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1f4e27]">
                    <History className="h-5 w-5" aria-hidden="true" />
                    Perkembangan Status &amp; Akreditasi
                  </h3>
                  <ol className="mt-5 space-y-5 border-l-2 border-[#1f4e27]/30 pl-5">
                    {SEJARAH_MILESTONES.map((ms) => (
                      <li key={ms.tahun} className="relative">
                        <span
                          className="absolute top-1 -left-[27px] h-3.5 w-3.5 rounded-full border-2 border-white bg-[#1f4e27] ring-2 ring-[#facc15]/60"
                          aria-hidden="true"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[#1f4e27]">
                            {ms.tahun}
                          </span>
                          <span className="rounded-full bg-[#1f4e27] px-2.5 py-0.5 text-[11px] font-bold text-[#facc15]">
                            {ms.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                          {ms.deskripsi}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>

            {/* Tabel Daftar Pergantian Kepala Sekolah */}
            <div className="mt-12">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                <UserRound className="h-5 w-5 text-[#1f4e27]" aria-hidden="true" />
                Daftar Pergantian Kepala Sekolah (1968 – Sekarang)
              </h3>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#1f4e27] text-white">
                      <th className="px-4 py-3 font-bold">No</th>
                      <th className="px-4 py-3 font-bold">Periode</th>
                      <th className="px-4 py-3 font-bold">Tahun Jabatan</th>
                      <th className="px-4 py-3 font-bold">Nama Kepala Sekolah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {DAFTAR_KEPALA_SEKOLAH.map((item, idx) => {
                      const isCurrent = idx === DAFTAR_KEPALA_SEKOLAH.length - 1;
                      return (
                        <tr
                          key={item.periode}
                          className={
                            isCurrent
                              ? "bg-accent-50/70 font-semibold"
                              : idx % 2 === 0
                                ? "bg-surface/60"
                                : "bg-white"
                          }
                        >
                          <td className="px-4 py-3 text-slate-600">{idx + 1}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {item.periode}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {item.rentang}
                          </td>
                          <td className="px-4 py-3 text-slate-900">
                            {item.nama}
                            {isCurrent && (
                              <span className="ml-2 inline-flex rounded-full bg-[#1f4e27] px-2 py-0.5 text-[10px] font-bold text-[#facc15]">
                                Aktif
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* VISI & MISI */}
      <section className="border-t border-slate-200/80 bg-surface py-12 md:py-16">
        <div className="container-page">
          <div id="visi-misi" className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="flex flex-col justify-center rounded-3xl border border-[#1f4e27]/20 bg-[#1f4e27] p-7 text-white shadow-sm lg:col-span-5 md:p-9">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#facc15]">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Visi Sekolah
              </div>
              <p className="mt-5 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                &ldquo;{VISI_TEXT}&rdquo;
              </p>
              <p className="mt-4 text-sm text-white/80">
                {SCHOOL_CONTACT.tagline}
              </p>
            </article>

            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 md:p-8">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                <Target className="h-5 w-5 text-[#1f4e27]" aria-hidden="true" />
                Misi Sekolah
              </h2>
              <ol className="mt-5 space-y-3">
                {MISI_LIST.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f4e27] text-xs font-bold text-[#facc15]">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </div>
      </section>

      {/* STRUKTUR ORGANISASI */}
      <section
        id="struktur-organisasi"
        className="scroll-mt-24 border-t border-slate-200/80 bg-white py-12 md:py-16"
      >
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-[#1f4e27] uppercase ring-1 ring-brand-200">
              Struktur Organisasi
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Pimpinan, Staf &amp; Dewan Guru
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Susunan lengkap pimpinan manajemen sekolah, tenaga kependidikan,
              serta dewan guru {schoolName} berdasarkan bidang mata pelajaran.
            </p>
          </div>

          <StrukturOrganisasi />
        </div>
      </section>

      {/* SARANA PRASARANA (PENGGUNAAN GEDUNG) */}
      <section
        id="sarana-prasarana"
        className="scroll-mt-24 border-t border-slate-200/80 bg-surface py-12 md:py-16"
      >
        <div className="container-page">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-[#1f4e27] uppercase ring-1 ring-brand-200">
                <School className="h-3.5 w-3.5" aria-hidden="true" />
                Penggunaan Gedung
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Sarana Prasarana
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Status Gedung: <strong>Hak Milik Yayasan</strong> &middot; Sifat
                Gedung: <strong>Permanen</strong>
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PENGGUNAAN_GEDUNG.map((item) => (
              <article
                key={item.nama}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-brand-300 hover:shadow-md"
              >
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900">
                    {item.nama}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.keterangan}
                  </p>
                </div>
                <span className="shrink-0 rounded-xl bg-[#1f4e27] px-3 py-1.5 text-xs font-extrabold text-[#facc15]">
                  {item.jumlah}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PRESTASI SEKOLAH */}
      <section
        id="prestasi-sekolah"
        className="scroll-mt-24 border-t border-slate-200/80 bg-white py-12 md:py-16"
      >
        <div className="container-page">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-accent-50 px-3 py-1 text-xs font-bold tracking-wide text-accent-700 uppercase ring-1 ring-accent-200">
                Apresiasi &amp; Capaian
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Prestasi Sekolah
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Rekam jejak akreditasi dan bidang pembinaan unggulan sekolah.
              </p>
            </div>
            <UnverifiedBadge label="Daftar lomba terbaru menunggu arsip" />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PRESTASI_ITEMS.map((item) => (
              <article
                key={item.judul}
                className="flex flex-col rounded-2xl border border-slate-200 bg-surface p-6 transition hover:border-[#eab308] hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#facc15]/25 text-[#1f4e27]">
                    <Award className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wide text-[#1f4e27] uppercase">
                    {item.bidang}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {item.judul}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.ket}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
