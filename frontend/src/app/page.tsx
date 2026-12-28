import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock,
  GraduationCap,
  MapPin,
  Newspaper,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getAgenda, getBerita, getLayanan, getProfil } from "@/lib/api";
import { SCHOOL_FALLBACK } from "@/lib/config";
import {
  formatTanggal,
  formatWaktuJam,
  getLayananCategory,
  getShortDayMonth,
  isPlaceholderText,
} from "@/lib/format";
import type { Agenda, Berita, Layanan, Profil } from "@/types/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let profil: Profil | null = null;
  let layananList: Layanan[] = [];
  let beritaList: Berita[] = [];
  let agendaList: Agenda[] = [];
  let apiError = false;

  try {
    const [profilRes, layananRes, beritaRes, agendaRes] =
      await Promise.allSettled([
        getProfil(),
        getLayanan(),
        getBerita({ page: 1, pageSize: 3 }),
        getAgenda("akan-datang"),
      ]);

    if (profilRes.status === "fulfilled") profil = profilRes.value;
    if (layananRes.status === "fulfilled") layananList = layananRes.value;
    if (beritaRes.status === "fulfilled") beritaList = beritaRes.value.results;
    if (agendaRes.status === "fulfilled") agendaList = agendaRes.value;

    if (
      profilRes.status === "rejected" &&
      layananRes.status === "rejected" &&
      beritaRes.status === "rejected" &&
      agendaRes.status === "rejected"
    ) {
      apiError = true;
    }
  } catch {
    apiError = true;
  }

  const schoolName = profil?.nama || SCHOOL_FALLBACK.nama;
  const parentOrg =
    profil?.organisasi_induk &&
    !isPlaceholderText(profil.organisasi_induk)
      ? profil.organisasi_induk
      : SCHOOL_FALLBACK.organisasi_induk;
  const tagline = profil?.tagline || SCHOOL_FALLBACK.tagline;

  const stats = [
    {
      label: profil?.stat_1_label || "Program Unggulan",
      nilai: profil?.stat_1_nilai || `${Math.max(layananList.length, 3)}+`,
    },
    {
      label: profil?.stat_2_label || "Layanan Publik",
      nilai: profil?.stat_2_nilai || "Aktif",
    },
    {
      label: profil?.stat_3_label || "Informasi Resmi",
      nilai: profil?.stat_3_nilai || "2026",
    },
  ];

  const featuredLayanan = layananList.slice(0, 3);
  const upcomingAgenda = agendaList.slice(0, 4);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="hero-pattern relative overflow-hidden text-white">
        <div className="sunburst-grid absolute inset-0" aria-hidden="true" />
        <div
          className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-page relative py-14 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-accent-200 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Amal Usaha Muhammadiyah &middot; {parentOrg}
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                {schoolName}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-100 sm:text-lg">
                {tagline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/layanan"
                  className="inline-flex items-center gap-2 rounded-xl bg-accent-400 px-5 py-3 text-sm font-bold text-brand-950 shadow-lg shadow-brand-950/20 transition hover:bg-accent-300"
                >
                  Jelajahi Program
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/tentang"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  Profil Sekolah
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur-xs">
                <MediaImage
                  src={profil?.hero}
                  alt={`Ilustrasi portal resmi ${schoolName}`}
                  aspectClass="aspect-[16/10]"
                  fallbackType="hero"
                  className="rounded-2xl"
                  priority
                />
                <div className="flex items-center justify-between gap-3 px-3 pt-3 pb-1 text-xs text-brand-100">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <ShieldCheck className="h-4 w-4 text-accent-300" aria-hidden="true" />
                    Portal Resmi Terverifikasi API
                  </span>
                  <Link
                    href="/kontak"
                    className="font-semibold text-accent-200 transition hover:text-white"
                  >
                    Hubungi Kami &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RINGKASAN STATISTIK */}
      <section className="container-page relative z-10 -mt-8 md:-mt-10">
        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-900/5 sm:grid-cols-3 md:p-7">
          {stats.map((item, idx) => {
            const placeholder = isPlaceholderText(item.nilai);
            return (
              <div
                key={idx}
                className={`flex flex-col gap-1 ${
                  idx > 0
                    ? "border-t border-slate-100 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6"
                    : ""
                }`}
              >
                <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
                  {item.label}
                </p>
                {placeholder ? (
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-lg font-extrabold text-slate-700">
                      Menunggu Data
                    </span>
                    <UnverifiedBadge label="Wawancara" />
                  </div>
                ) : (
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {item.nilai}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* PERINGATAN API OFFLINE */}
      {apiError && (
        <section className="container-page mt-8">
          <div
            role="alert"
            className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <strong className="font-bold">Koneksi API belum tersedia:</strong>{" "}
            Pastikan server backend Django berjalan di alamat yang sesuai pada{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs">
              frontend/.env
            </code>{" "}
            untuk memuat data langsung dari database.
          </div>
        </section>
      )}

      {/* RINGKASAN PROFIL */}
      <section className="container-page py-14 md:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-brand-700 uppercase ring-1 ring-brand-200">
              Profil Singkat
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Pendidikan Berkemajuan Berlandaskan Nilai Islam
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {profil?.tentang ||
                `${schoolName} merupakan Amal Usaha Muhammadiyah bidang pendidikan menengah pertama di bawah naungan ${parentOrg}.`}
            </p>
            {isPlaceholderText(profil?.tentang) && (
              <div className="mt-3">
                <UnverifiedBadge />
              </div>
            )}
            <Link
              href="/tentang"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
            >
              Baca Profil, Visi-Misi &amp; Struktur Pengurus
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <p className="text-xs font-bold tracking-wider text-brand-700 uppercase">
                Visi
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                {profil?.visi ||
                  "Visi resmi sekolah akan ditampilkan setelah proses verifikasi data."}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <p className="text-xs font-bold tracking-wider text-accent-700 uppercase">
                Misi
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                {profil?.misi ||
                  "Misi resmi sekolah akan ditampilkan setelah proses verifikasi data."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHT LAYANAN / PROGRAM */}
      <section className="border-y border-slate-200/80 bg-white py-14 md:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-brand-700 uppercase ring-1 ring-brand-200">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                Layanan &amp; Program
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Program Unggulan Sekolah
              </h2>
            </div>
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-900"
            >
              Semua Layanan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredLayanan.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredLayanan.map((item) => (
                <Link
                  key={item.id}
                  href={`/layanan/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-xs transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:bg-white hover:shadow-lg"
                >
                  <MediaImage
                    src={item.gambar}
                    alt={item.nama}
                    aspectClass="aspect-[16/10]"
                    fallbackType="layanan"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex w-fit items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">
                      {getLayananCategory(item)}
                    </span>
                    <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900 group-hover:text-brand-800">
                      {item.nama}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {item.ringkasan}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                      Pelajari selengkapnya
                      <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">
              Data layanan dan program belum tersedia dari API.
            </div>
          )}
        </div>
      </section>

      {/* BERITA TERBARU & AGENDA TERDEKAT */}
      <section className="container-page py-14 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Berita Terbaru */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-brand-700 uppercase ring-1 ring-brand-200">
                  <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                  Berita Terbaru
                </span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                  Kabar &amp; Pengumuman
                </h2>
              </div>
              <Link
                href="/berita"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 transition hover:text-brand-900"
              >
                Lihat Semua
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {beritaList.length > 0 ? (
              <div className="mt-6 space-y-5">
                {beritaList.map((berita) => (
                  <Link
                    key={berita.id}
                    href={`/berita/${berita.slug}`}
                    className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-brand-300 hover:shadow-md sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <MediaImage
                        src={berita.gambar_sampul}
                        alt={berita.judul}
                        aspectClass="aspect-[16/10] sm:h-full sm:aspect-[4/3]"
                        fallbackType="berita"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-5 sm:col-span-7">
                      <time
                        dateTime={berita.tanggal_terbit}
                        className="text-xs font-semibold text-brand-700"
                      >
                        {formatTanggal(berita.tanggal_terbit)}
                      </time>
                      <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-900 group-hover:text-brand-800 sm:text-lg">
                        {berita.judul}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                        {berita.ringkasan}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
                Belum ada berita terbit yang tersedia.
              </div>
            )}
          </div>

          {/* Agenda Terdekat */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-bold tracking-wide text-accent-700 uppercase ring-1 ring-accent-200">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  Agenda
                </span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                  Kegiatan Terdekat
                </h2>
              </div>
              <Link
                href="/agenda"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 transition hover:text-brand-900"
              >
                Semua Agenda
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {upcomingAgenda.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {upcomingAgenda.map((agenda) => {
                  const datePart = getShortDayMonth(agenda.waktu_mulai);
                  return (
                    <li
                      key={agenda.id}
                      className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-brand-300"
                    >
                      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-700 text-white">
                        <span className="text-xl font-extrabold leading-none">
                          {datePart.day}
                        </span>
                        <span className="mt-1 text-[10px] font-bold tracking-wider text-accent-200">
                          {datePart.month}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold leading-snug text-slate-900">
                          {agenda.nama_kegiatan}
                        </h3>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                          {formatWaktuJam(agenda.waktu_mulai)}
                        </p>
                        <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                          <span className="line-clamp-2">{agenda.tempat}</span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
                Belum ada agenda mendatang yang dijadwalkan.
              </div>
            )}

            <div className="mt-6 rounded-2xl bg-brand-900 p-6 text-white">
              <h3 className="text-base font-bold">Ada Pertanyaan Seputar PPDB?</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brand-100">
                Kirim pertanyaan resmi langsung ke admin sekolah melalui
                formulir kontak kami.
              </p>
              <Link
                href="/kontak"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent-400 px-4 py-2.5 text-xs font-bold text-brand-950 transition hover:bg-accent-300"
              >
                Kirim Pesan Sekarang
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
