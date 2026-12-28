const DEFAULT_API_BASE = "http://localhost:8000/api";

function normalizeApiBase(raw: string | undefined): string {
  const value = (raw ?? DEFAULT_API_BASE).trim().replace(/\/+$/, "");
  if (!value) return DEFAULT_API_BASE;
  return value.endsWith("/api") ? value : `${value}/api`;
}

/** URL API yang digunakan oleh browser (client-side fetch). */
export function getPublicApiBaseUrl(): string {
  return normalizeApiBase(process.env.NEXT_PUBLIC_API_URL);
}

/** URL API yang digunakan oleh Server Components / SSR (mendukung jaringan Docker). */
export function getServerApiBaseUrl(): string {
  return normalizeApiBase(
    process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL
  );
}

/** Origin publik backend tanpa /api (untuk resolusi file media relatif & rewrite origin internal Docker). */
export function getPublicApiOrigin(): string {
  return getPublicApiBaseUrl().replace(/\/api$/, "");
}

function getInternalApiOrigin(): string | null {
  const raw = process.env.API_INTERNAL_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

const INTERNAL_DOCKER_HOSTS = new Set(["api", "backend"]);

/** Resolusi URL gambar/media dari backend agar aman dirender di browser. */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const internalOrigin = getInternalApiOrigin();
      const isInternalDockerUrl =
        INTERNAL_DOCKER_HOSTS.has(parsed.hostname.toLowerCase()) ||
        (internalOrigin !== null &&
          parsed.origin === internalOrigin &&
          internalOrigin !== getPublicApiOrigin());

      if (isInternalDockerUrl) {
        return `${getPublicApiOrigin()}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
    } catch {
      return trimmed;
    }
    return trimmed;
  }

  // Aset statis lokal di folder frontend/public/images
  if (trimmed.startsWith("/images/")) {
    return trimmed;
  }

  if (trimmed.startsWith("/")) {
    return `${getPublicApiOrigin()}${trimmed}`;
  }

  return `${getPublicApiOrigin()}/${trimmed}`;
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const SCHOOL_FALLBACK = {
  nama: "SMP Muhammadiyah 2 Masaran",
  nama_singkat: "SMP Muh 2 Masaran",
  jenis: "AUM Pendidikan (Sekolah Menengah Pertama)",
  organisasi_induk: "Majelis Dikdasmen Muhammadiyah Sragen",
  tagline: "Sekolah Islam Berkemajuan Menuju Kemandirian Pendidikan",
};
