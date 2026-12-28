import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getProfil, getTautan } from "@/lib/api";
import { SCHOOL_FALLBACK, SITE_URL } from "@/lib/config";
import type { Profil, Tautan } from "@/types/api";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Portal Web SMP Muhammadiyah 2 Masaran",
    template: "%s | SMP Muhammadiyah 2 Masaran",
  },
  description:
    "Portal informasi resmi SMP Muhammadiyah 2 Masaran (Majelis Dikdasmen Muhammadiyah Sragen): profil sekolah, sejarah, visi dan misi, ekstrakurikuler, berita terkini, agenda, dan hubungi kami.",
  icons: {
    icon: "/images/logo-muhammadiyah.png",
    apple: "/images/logo-muhammadiyah.png",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let profil: Profil | null = null;
  let tautan: Tautan[] = [];

  try {
    const [profilRes, tautanRes] = await Promise.allSettled([
      getProfil(),
      getTautan(),
    ]);
    if (profilRes.status === "fulfilled") {
      profil = profilRes.value;
    }
    if (tautanRes.status === "fulfilled") {
      tautan = tautanRes.value;
    }
  } catch {
    // Fallback aman bila backend belum berjalan saat render awal
  }

  const schoolName = profil?.nama || SCHOOL_FALLBACK.nama;
  const schoolShortName = profil?.nama_singkat || SCHOOL_FALLBACK.nama_singkat;
  const parentOrg =
    profil?.organisasi_induk &&
    !profil.organisasi_induk.includes("BELUM TERVERIFIKASI")
      ? profil.organisasi_induk
      : SCHOOL_FALLBACK.organisasi_induk;

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-surface text-slate-900">
        <Header
          schoolName={schoolName}
          schoolShortName={schoolShortName}
          parentOrg={parentOrg}
        />
        <main id="konten-utama" className="flex-1">
          {children}
        </main>
        <Footer
          profil={profil}
          tautan={tautan}
          schoolName={schoolName}
          parentOrg={parentOrg}
        />
      </body>
    </html>
  );
}
