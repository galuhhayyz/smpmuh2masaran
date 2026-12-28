import { clearAuthSession, getAuthSession, isTokenExpired, setAuthSession } from "@/lib/auth";
import { getPublicApiBaseUrl, getServerApiBaseUrl } from "@/lib/config";
import type {
  Agenda,
  AgendaFilterWaktu,
  Berita,
  FieldErrors,
  Layanan,
  PaginatedResponse,
  Pengurus,
  PesanCreated,
  PesanKelola,
  PesanPayload,
  Profil,
  Tautan,
  TokenPair,
  Unduhan,
  UnduhanDownloadResponse,
  UnduhanFilterKategori,
} from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly detail?: string;
  readonly fieldErrors: FieldErrors;
  readonly isRateLimited: boolean;

  constructor(
    message: string,
    status: number,
    options?: { detail?: string; fieldErrors?: FieldErrors }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = options?.detail;
    this.fieldErrors = options?.fieldErrors ?? {};
    this.isRateLimited = status === 429;
  }
}

function getBaseUrl(): string {
  return typeof window === "undefined"
    ? getServerApiBaseUrl()
    : getPublicApiBaseUrl();
}

function parseDrfError(data: unknown, status: number): ApiError {
  if (status === 429) {
    const detail =
      data && typeof data === "object" && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : "Batas pengiriman pesan tercapai. Silakan coba lagi beberapa saat.";
    return new ApiError(detail, status, { detail });
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const record = data as Record<string, unknown>;
    const detail =
      typeof record.detail === "string" ? record.detail : undefined;
    const fieldErrors: FieldErrors = {};

    for (const [key, value] of Object.entries(record)) {
      if (key === "detail" || key === "code" || key === "messages") continue;
      if (Array.isArray(value)) {
        fieldErrors[key] = value.map((item) => String(item));
      } else if (typeof value === "string") {
        fieldErrors[key] = [value];
      }
    }

    const firstFieldError = Object.values(fieldErrors)[0]?.[0];
    const message =
      detail ||
      firstFieldError ||
      (status === 401
        ? "Sesi autentikasi tidak valid atau telah berakhir."
        : status === 403
          ? "Akses ditolak. Hanya akun staf yang diizinkan."
          : status === 404
            ? "Data yang diminta tidak ditemukan."
            : "Terjadi kesalahan saat memproses permintaan.");

    return new ApiError(message, status, { detail, fieldErrors });
  }

  return new ApiError(
    status >= 500
      ? "Server sedang mengalami gangguan. Silakan coba beberapa saat lagi."
      : "Permintaan tidak dapat diproses.",
    status
  );
}

interface FetchOptions extends RequestInit {
  revalidate?: number | false;
}

async function requestJson<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { revalidate, headers, ...init } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getBaseUrl()}${normalizedPath}`;

  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has("Accept")) {
    mergedHeaders.set("Accept", "application/json");
  }

  const fetchInit: RequestInit = {
    ...init,
    headers: mergedHeaders,
  };

  if (typeof window === "undefined") {
    fetchInit.cache = revalidate === false || typeof revalidate === "number" ? "no-store" : "force-cache";
  }

  let res: Response;
  try {
    res = await fetch(url, fetchInit);
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server API. Pastikan backend berjalan dan CORS dikonfigurasi dengan benar.",
      0
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    throw parseDrfError(data, res.status);
  }

  return data as T;
}

/* ==================== PUBLIC ENDPOINTS ==================== */

export async function getProfil(): Promise<Profil> {
  return requestJson<Profil>("/profil/", { revalidate: false });
}

export async function getPengurus(): Promise<Pengurus[]> {
  return requestJson<Pengurus[]>("/pengurus/", { revalidate: false });
}

export async function getLayanan(): Promise<Layanan[]> {
  return requestJson<Layanan[]>("/layanan/", { revalidate: false });
}

export async function getLayananBySlug(slug: string): Promise<Layanan> {
  return requestJson<Layanan>(`/layanan/${encodeURIComponent(slug)}/`, {
    revalidate: false,
  });
}

export async function getBerita(params?: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResponse<Berita>> {
  const qs = new URLSearchParams();
  if (params?.search?.trim()) {
    // Catatan kontrak: backend DRF SearchFilter memakai ?search=
    qs.set("search", params.search.trim());
  }
  if (params?.page && params.page > 1) {
    qs.set("page", String(params.page));
  }
  if (params?.pageSize) {
    qs.set("page_size", String(params.pageSize));
  }
  const query = qs.toString();
  return requestJson<PaginatedResponse<Berita>>(
    `/berita/${query ? `?${query}` : ""}`,
    { revalidate: false }
  );
}

export async function getBeritaBySlug(slug: string): Promise<Berita> {
  return requestJson<Berita>(`/berita/${encodeURIComponent(slug)}/`, {
    revalidate: false,
  });
}

export async function getAgenda(waktu?: AgendaFilterWaktu): Promise<Agenda[]> {
  const query =
    waktu && waktu !== "semua" ? `?waktu=${encodeURIComponent(waktu)}` : "";
  return requestJson<Agenda[]>(`/agenda/${query}`, { revalidate: false });
}

export async function getTautan(): Promise<Tautan[]> {
  return requestJson<Tautan[]>("/tautan/", { revalidate: false });
}

export async function getUnduhan(params?: {
  kategori?: UnduhanFilterKategori;
  search?: string;
}): Promise<Unduhan[]> {
  const qs = new URLSearchParams();
  if (params?.kategori && params.kategori !== "semua") {
    qs.set("kategori", params.kategori);
  }
  if (params?.search?.trim()) {
    qs.set("search", params.search.trim());
  }
  const query = qs.toString();
  return requestJson<Unduhan[]>(`/unduhan/${query ? `?${query}` : ""}`, {
    revalidate: false,
  });
}

export async function recordUnduhanDownload(
  id: number
): Promise<UnduhanDownloadResponse> {
  return requestJson<UnduhanDownloadResponse>(`/unduhan/${id}/unduh/`, {
    method: "POST",
  });
}

export async function postPesan(payload: PesanPayload): Promise<PesanCreated> {
  return requestJson<PesanCreated>("/pesan/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* ==================== AUTH ENDPOINTS ==================== */

export async function loginStaff(
  username: string,
  password: string
): Promise<TokenPair> {
  return requestJson<TokenPair>("/auth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

export async function refreshAccessToken(
  refresh: string
): Promise<{ access: string }> {
  return requestJson<{ access: string }>("/auth/token/refresh/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
}

async function getValidAccessToken(): Promise<string> {
  const session = getAuthSession();
  if (!session) {
    throw new ApiError("Silakan masuk terlebih dahulu.", 401);
  }

  if (!isTokenExpired(session.access)) {
    return session.access;
  }

  try {
    const refreshed = await refreshAccessToken(session.refresh);
    setAuthSession({
      ...session,
      access: refreshed.access,
    });
    return refreshed.access;
  } catch {
    clearAuthSession();
    throw new ApiError("Sesi Anda telah berakhir. Silakan masuk kembali.", 401);
  }
}

async function requestAuthJson<T>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<T> {
  const token = await getValidAccessToken();
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  try {
    return await requestJson<T>(path, {
      ...options,
      headers,
      revalidate: false,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && retryOn401) {
      const session = getAuthSession();
      if (session?.refresh) {
        try {
          const refreshed = await refreshAccessToken(session.refresh);
          setAuthSession({ ...session, access: refreshed.access });
          return await requestAuthJson<T>(path, options, false);
        } catch {
          clearAuthSession();
        }
      } else {
        clearAuthSession();
      }
    }
    throw err;
  }
}

/* ==================== STAFF ENDPOINTS ==================== */

export async function getKelolaBerita(): Promise<Berita[]> {
  return requestAuthJson<Berita[]>("/kelola/berita/");
}

export async function createKelolaBerita(formData: FormData): Promise<Berita> {
  return requestAuthJson<Berita>("/kelola/berita/", {
    method: "POST",
    body: formData,
  });
}

export async function updateKelolaBerita(
  id: number,
  formData: FormData
): Promise<Berita> {
  return requestAuthJson<Berita>(`/kelola/berita/${id}/`, {
    method: "PATCH",
    body: formData,
  });
}

export async function deleteKelolaBerita(id: number): Promise<void> {
  return requestAuthJson<void>(`/kelola/berita/${id}/`, {
    method: "DELETE",
  });
}

export async function getKelolaPesan(): Promise<PesanKelola[]> {
  return requestAuthJson<PesanKelola[]>("/kelola/pesan/");
}

export async function markPesanAsRead(id: number): Promise<PesanKelola> {
  return requestAuthJson<PesanKelola>(`/kelola/pesan/${id}/tandai-dibaca/`, {
    method: "POST",
  });
}
