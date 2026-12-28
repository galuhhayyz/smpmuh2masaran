import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  GraduationCap,
  Home,
  Info,
  Mail,
  Newspaper,
} from "lucide-react";

const QUICK_LINKS = [
  { href: "/tentang", label: "Tentang & Pengurus", desc: "Profil, sejarah, visi-misi, dan pimpinan", icon: Info },
  { href: "/layanan", label: "Ekstrakurikuler", desc: "Tapak Suci, Hizbul Wathan, Drumband, Menjahit", icon: GraduationCap },
  { href: "/berita", label: "Berita Sekolah", desc: "Informasi dan artikel terbaru", icon: Newspaper },
  { href: "/agenda", label: "Agenda", desc: "Agenda belum & sudah terlaksana", icon: CalendarDays },
  { href: "/kontak", label: "Kontak & Pesan", desc: "Hubungi sekolah secara resmi", icon: Mail },
];

export default function NotFound() {
  return (
    <section className="container-page py-16 md:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto inline-flex items-center justify-center rounded-3xl border border-brand-200 bg-brand-50 px-6 py-3 shadow-xs">
          <span className="text-4xl font-extrabold tracking-tight text-brand-800 sm:text-5xl">
            404
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Alamat yang Anda tuju mungkin telah dipindahkan, dihapus, atau belum
          tersedia. Silakan kembali ke Beranda atau pilih salah satu akses cepat
          di bawah ini.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Lihat Berita Terbaru
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-sm font-bold text-slate-900">
                  {item.label}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
