import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { KontakForm } from "@/components/KontakForm";
import { PageHeader } from "@/components/PageHeader";
import { getProfil } from "@/lib/api";
import { SCHOOL_CONTACT, verifiedText } from "@/lib/school-data";
import type { Profil } from "@/types/api";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Informasi kontak resmi SMP Muhammadiyah 2 Masaran: Jl. Raya Sragen - Solo No.Km 10, Kebayanan 2, Masaran, Kec. Masaran, Kabupaten Sragen, Jawa Tengah 57282, telepon 0271 8200212, email mail@smpmuh2masaran.sch.id.",
};

export const dynamic = "force-dynamic";

export default async function KontakPage() {
  let profil: Profil | null = null;
  try {
    profil = await getProfil();
  } catch {
    profil = null;
  }

  const alamat = verifiedText(profil?.alamat, SCHOOL_CONTACT.alamat);
  const telepon = verifiedText(profil?.telepon, SCHOOL_CONTACT.telepon);
  const email = verifiedText(profil?.email, SCHOOL_CONTACT.email);
  const jamLayanan = verifiedText(
    profil?.jam_layanan,
    SCHOOL_CONTACT.waktuBelajar
  );

  return (
    <div>
      <PageHeader
        eyebrow="Hubungi Kami"
        title={SCHOOL_CONTACT.namaKapital}
        description={SCHOOL_CONTACT.tagline}
        breadcrumbs={[{ label: "Hubungi Kami" }]}
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <KontakForm />
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:p-7">
              <h2 className="text-lg font-extrabold text-slate-900">
                Hubungi Kami
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#1f4e27]">
                {SCHOOL_CONTACT.namaKapital} &middot; {SCHOOL_CONTACT.tagline}
              </p>

              <ul className="mt-5 space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-[#1f4e27]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Alamat</p>
                    <a
                      href={SCHOOL_CONTACT.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block leading-relaxed font-medium text-slate-800 transition hover:text-[#1f4e27] hover:underline"
                    >
                      {alamat}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-[#1f4e27]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Telepon</p>
                    <a
                      href={`tel:${telepon.replace(/\s+/g, "")}`}
                      className="mt-0.5 inline-block font-medium text-slate-800 transition hover:text-[#1f4e27]"
                    >
                      {telepon}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-[#1f4e27]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Email</p>
                    <a
                      href={`mailto:${email}`}
                      className="mt-0.5 inline-block font-medium break-all text-slate-800 transition hover:text-[#1f4e27]"
                    >
                      {email}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-[#1f4e27]">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Waktu Belajar</p>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {jamLayanan}
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5 text-sm text-brand-900">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1f4e27]" aria-hidden="true" />
                <div>
                  <h3 className="font-bold">Perlindungan Anti-Spam &amp; Privasi</h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-800">
                    Formulir ini dilengkapi pembatasan laju pengiriman otomatis
                    dari server API. Gunakan formulir untuk keperluan resmi
                    informasi sekolah.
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
