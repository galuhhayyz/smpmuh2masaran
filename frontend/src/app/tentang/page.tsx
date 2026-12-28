import type { Metadata } from "next";
import { BookOpen, Building2, Compass, Target } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PengurusFilter } from "@/components/PengurusFilter";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getPengurus, getProfil } from "@/lib/api";
import { SCHOOL_FALLBACK } from "@/lib/config";
import { isPlaceholderText } from "@/lib/format";
import type { Pengurus, Profil } from "@/types/api";

export const metadata: Metadata = {
  title: "Tentang & Pengurus",
  description:
    "Profil sekolah, sejarah, visi dan misi, serta struktur pimpinan dan pengurus SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

export default async function TentangPage() {
  let profil: Profil | null = null;
  let pengurus: Pengurus[] = [];

  try {
    const [profilRes, pengurusRes] = await Promise.allSettled([
      getProfil(),
      getPengurus(),
    ]);
    if (profilRes.status === "fulfilled") profil = profilRes.value;
    if (pengurusRes.status === "fulfilled") pengurus = pengurusRes.value;
  } catch {
    // Graceful fallback
  }

  const schoolName = profil?.nama || SCHOOL_FALLBACK.nama;
  const parentOrg =
    profil?.organisasi_induk && !isPlaceholderText(profil.organisasi_induk)
      ? profil.organisasi_induk
      : SCHOOL_FALLBACK.organisasi_induk;

  return (
    <div>
      <PageHeader
        eyebrow={`Profil Institusi · ${parentOrg}`}
        title="Tentang & Pengurus"
        description={`Mengenal lebih dekat identitas, arah pendidikan, visi-misi, serta susunan pimpinan ${schoolName}.`}
        breadcrumbs={[{ label: "Tentang & Pengurus" }]}
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                  <Building2 className="h-5 w-5 text-brand-700" aria-hidden="true" />
                  Profil Sekolah
                </h2>
                {isPlaceholderText(profil?.tentang) && <UnverifiedBadge />}
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {profil?.tentang ||
                  `${schoolName} adalah Amal Usaha Muhammadiyah di bidang pendidikan menengah pertama.`}
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                  <BookOpen className="h-5 w-5 text-brand-700" aria-hidden="true" />
                  Sejarah Singkat
                </h2>
                {isPlaceholderText(profil?.sejarah) && <UnverifiedBadge />}
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {profil?.sejarah ||
                  "Narasi sejarah singkat sekolah akan diperbarui setelah verifikasi data resmi."}
              </p>
            </article>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <article className="rounded-2xl border border-brand-200 bg-brand-50/70 p-6 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-900">
                  <Compass className="h-5 w-5 text-brand-700" aria-hidden="true" />
                  Visi
                </h2>
                {isPlaceholderText(profil?.visi) && <UnverifiedBadge />}
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {profil?.visi || "Visi resmi sekolah menunggu verifikasi."}
              </p>
            </article>

            <article className="rounded-2xl border border-accent-200 bg-accent-50/70 p-6 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-950">
                  <Target className="h-5 w-5 text-accent-700" aria-hidden="true" />
                  Misi
                </h2>
                {isPlaceholderText(profil?.misi) && <UnverifiedBadge />}
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {profil?.misi || "Misi resmi sekolah menunggu verifikasi."}
              </p>
            </article>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                Identitas AUM
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-2.5">
                  <dt className="text-xs font-medium text-slate-500">Nama Resmi</dt>
                  <dd className="font-semibold text-slate-900">{schoolName}</dd>
                </div>
                <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-2.5">
                  <dt className="text-xs font-medium text-slate-500">Jenis AUM</dt>
                  <dd className="font-semibold text-slate-900">
                    {profil?.jenis || SCHOOL_FALLBACK.jenis}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-slate-500">Organisasi Induk</dt>
                  <dd className="font-semibold text-slate-900">{parentOrg}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Pengurus */}
      <section className="border-t border-slate-200/80 bg-white py-12 md:py-16">
        <div className="container-page">
          <div className="mb-8 max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-bold tracking-wide text-brand-700 uppercase ring-1 ring-brand-200">
              Struktur Organisasi
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Pimpinan &amp; Pengurus Sekolah
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Gunakan tab filter di bawah untuk melihat jajaran pengurus
              berdasarkan bidang tugas.
            </p>
          </div>

          <PengurusFilter items={pengurus} />
        </div>
      </section>
    </div>
  );
}
