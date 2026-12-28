import { BookOpen, CalendarDays, GraduationCap, Newspaper } from "lucide-react";
import { resolveMediaUrl } from "@/lib/config";

interface MediaImageProps {
  src: string | null | undefined;
  alt: string;
  aspectClass?: string;
  fallbackType?: "berita" | "layanan" | "agenda" | "hero" | "pengurus";
  className?: string;
  priority?: boolean;
}

/**
 * Menampilkan gambar dari API dengan aspect-ratio konsisten.
 * Jika URL kosong, menampilkan ilustrasi geometris netral (tanpa foto wajah siswa).
 */
export function MediaImage({
  src,
  alt,
  aspectClass = "aspect-[16/10]",
  fallbackType = "berita",
  className = "",
  priority = false,
}: MediaImageProps) {
  const resolved = resolveMediaUrl(src);

  if (resolved) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-brand-50 ${aspectClass} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolved}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const Icon =
    fallbackType === "layanan"
      ? GraduationCap
      : fallbackType === "agenda"
        ? CalendarDays
        : fallbackType === "hero"
          ? BookOpen
          : Newspaper;

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 text-white ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <div
        className="sunburst-grid absolute inset-0 opacity-60"
        aria-hidden="true"
      />
      <div
        className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-accent-400/25 blur-xl"
        aria-hidden="true"
      />
      <div className="relative flex flex-col items-center gap-2 px-4 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
          <Icon className="h-6 w-6 text-accent-200" aria-hidden="true" />
        </span>
        <span className="text-[11px] font-semibold tracking-wider text-brand-100 uppercase">
          SMP Muhammadiyah 2 Masaran
        </span>
      </div>
    </div>
  );
}
