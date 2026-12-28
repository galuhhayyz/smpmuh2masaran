import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { SiteLogo } from "@/components/SiteLogo";
import { isSafeExternalUrl } from "@/lib/format";
import { SCHOOL_CONTACT, verifiedText } from "@/lib/school-data";
import type { Profil, Tautan } from "@/types/api";

interface FooterProps {
  profil: Profil | null;
  tautan: Tautan[];
  schoolName: string;
  parentOrg: string;
}

const PUBLIC_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang & Pengurus" },
  { href: "/layanan", label: "Ekstrakurikuler" },
  { href: "/berita", label: "Berita Sekolah" },
  { href: "/agenda", label: "Agenda" },
  { href: "/unduhan", label: "Unduhan" },
  { href: "/kontak", label: "Kontak & Pesan" },
];

export function Footer({ profil, tautan, schoolName, parentOrg }: FooterProps) {
  const safeTautan = tautan.filter((item) => isSafeExternalUrl(item.url));
  const currentYear = new Date().getFullYear();

  const tagline = verifiedText(profil?.tagline, SCHOOL_CONTACT.tagline);
  const alamat = verifiedText(profil?.alamat, SCHOOL_CONTACT.alamat);
  const telepon = verifiedText(profil?.telepon, SCHOOL_CONTACT.telepon);
  const email = verifiedText(profil?.email, SCHOOL_CONTACT.email);
  const jamLayanan = verifiedText(
    profil?.jam_layanan,
    SCHOOL_CONTACT.waktuBelajar
  );

  return (
    <footer className="mt-auto border-t border-brand-900/10 bg-brand-950 text-brand-100">
      <div className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Kolom 1: Identitas */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3">
              <SiteLogo size="md" inverted />
              <div className="leading-tight">
                <p className="text-base font-bold text-white">{schoolName}</p>
                <p className="text-xs text-accent-300">{parentOrg}</p>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-brand-200">
              {tagline}
            </p>
          </div>

          {/* Kolom 2: Navigasi */}
          <div>
            <h2 className="text-sm font-bold tracking-wide text-white uppercase">
              Navigasi
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PUBLIC_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-brand-200 transition hover:text-accent-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Kontak Resmi */}
          <div>
            <h2 className="text-sm font-bold tracking-wide text-white uppercase">
              Hubungi Kami
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-brand-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                <a
                  href={SCHOOL_CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-accent-300 hover:underline"
                >
                  {alamat}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                <a
                  href={`tel:${telepon.replace(/\s+/g, "")}`}
                  className="transition hover:text-accent-300"
                >
                  {telepon}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                <a
                  href={`mailto:${email}`}
                  className="break-all transition hover:text-accent-300"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                <span>{jamLayanan}</span>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Tautan Terkait & Pengurus */}
          <div>
            <h2 className="text-sm font-bold tracking-wide text-white uppercase">
              Tautan Terkait
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {safeTautan.length > 0 ? (
                safeTautan.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-brand-200 transition hover:text-accent-300"
                    >
                      {item.nama}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))
              ) : (
                <li>
                  <a
                    href="https://muhammadiyah.or.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-brand-200 transition hover:text-accent-300"
                  >
                    Persyarikatan Muhammadiyah
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              )}
              <li className="pt-2">
                <Link
                  href="/masuk"
                  className="inline-flex items-center rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-accent-300 hover:bg-white/10"
                >
                  Portal Pengurus / Staf
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Keterangan Tugas & Atribusi Wajib */}
        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-brand-200/90">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p>
              &copy; {currentYear} {schoolName}. Dibuat untuk memenuhi{" "}
              <strong className="font-semibold text-white">
                Tugas 2 Mata Kuliah Pemrograman Web berbasis Framework (TIF1336)
              </strong>{" "}
              &mdash; Program Studi Teknik Informatika.
            </p>
          </div>
          <p className="mt-2.5 text-brand-300">
            <strong className="font-semibold text-brand-100">Atribusi:</strong>{" "}
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via
            Wikimedia Commons, lisensi{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-brand-400 underline-offset-2 transition hover:text-accent-300"
            >
              CC BY-SA 4.0
            </a>
            . Portal ini menjaga etika privasi tanpa menampilkan wajah siswa
            tanpa izin tertulis.
          </p>
        </div>
      </div>
    </footer>
  );
}
