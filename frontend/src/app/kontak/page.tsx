import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { KontakForm } from "@/components/KontakForm";
import { PageHeader } from "@/components/PageHeader";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getProfil } from "@/lib/api";
import { isPlaceholderText } from "@/lib/format";
import type { Profil } from "@/types/api";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Informasi kontak resmi dan formulir pengiriman pesan SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

export default async function KontakPage() {
  let profil: Profil | null = null;
  try {
    profil = await getProfil();
  } catch {
    profil = null;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Hubungi Kami"
        title="Kontak & Layanan Pesan"
        description="Sampaikan pertanyaan, saran, atau informasi administrasi kepada tim resmi SMP Muhammadiyah 2 Masaran."
        breadcrumbs={[{ label: "Kontak" }]}
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <KontakForm />
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Kontak Resmi Sekolah
                </h2>
                {isPlaceholderText(profil?.alamat) && (
                  <UnverifiedBadge label="Data verifikasi" />
                )}
              </div>

              <ul className="mt-5 space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Alamat</p>
                    <p className="mt-0.5 leading-relaxed font-medium text-slate-800">
                      {profil?.alamat || "Alamat resmi sekolah menunggu verifikasi."}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Telepon Resmi</p>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {profil?.telepon || "Belum tersedia"}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Email Resmi</p>
                    <p className="mt-0.5 font-medium break-all text-slate-800">
                      {profil?.email || "Belum tersedia"}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Jam Layanan</p>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {profil?.jam_layanan || "Senin – Sabtu"}
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5 text-sm text-brand-900">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <h3 className="font-bold">Perlindungan Anti-Spam &amp; Privasi</h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-800">
                    Formulir ini dilengkapi pembatasan laju pengiriman otomatis
                    dari server API. Kami hanya menampilkan kontak resmi
                    institusi, bukan kontak pribadi.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
