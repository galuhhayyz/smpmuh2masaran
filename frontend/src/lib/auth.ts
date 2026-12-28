import type { AuthSession } from "@/types/api";

const SESSION_KEY = "smpmuh2_staff_session_v1";

/**
 * Penyimpanan sesi token staf di sessionStorage:
 * - Tidak bertahan setelah tab/browser ditutup (lebih aman dari localStorage).
 * - Tetap bertahan saat refresh halaman di tab yang sama.
 * - Catatan keamanan: tetap berisiko jika ada celah XSS, sehingga input wajib
 *   disanitasi dan HttpOnly cookie disarankan untuk hardening produksi lanjut.
 */
export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed.access || !parsed.refresh) return null;
    return {
      access: parsed.access,
      refresh: parsed.refresh,
      username: parsed.username || "Staf",
    };
  } catch {
    return null;
  }
}

export function setAuthSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Abaikan error quota / private browsing restriction
  }
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // noop
  }
}

/** Cek apakah JWT sudah kedaluwarsa (dengan buffer 30 detik). */
export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join("")
    );
    const payload = JSON.parse(jsonPayload) as { exp?: number };
    if (typeof payload.exp !== "number") return false;
    return Date.now() >= (payload.exp - skewSeconds) * 1000;
  } catch {
    return true;
  }
}
