"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { SiteLogo } from "@/components/SiteLogo";
import { ApiError, getKelolaBerita, loginStaff } from "@/lib/api";
import {
  clearAuthSession,
  getAuthSession,
  isTokenExpired,
  setAuthSession,
} from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const existing = getAuthSession();
    if (existing && !isTokenExpired(existing.refresh)) {
      router.replace("/kelola");
    }
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const pair = await loginStaff(username.trim(), password);
      setAuthSession({
        access: pair.access,
        refresh: pair.refresh,
        username: username.trim(),
      });

      // Verifikasi hak akses staf (is_staff=True) di endpoint kelola
      try {
        await getKelolaBerita();
      } catch (permErr) {
        clearAuthSession();
        if (permErr instanceof ApiError && permErr.status === 403) {
          setError(
            "Akun berhasil dikenali, tetapi tidak memiliki izin staf untuk mengakses dashboard."
          );
          return;
        }
        throw permErr;
      }

      router.replace("/kelola");
    } catch (err) {
      clearAuthSession();
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError("Username atau password salah. Silakan periksa kembali.");
        } else {
          setError(err.message);
        }
      } else {
        setError("Gagal terhubung ke server autentikasi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5">
        <div className="hero-pattern px-6 py-8 text-center text-white">
          <div className="mx-auto inline-flex">
            <SiteLogo size="lg" inverted />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
            Masuk Pengurus
          </h1>
          <p className="mt-1.5 text-sm text-brand-100">
            Dashboard Pengelolaan Berita &amp; Pesan Masuk
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 md:p-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="font-medium leading-snug">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username staf"
                className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-slate-300 bg-surface py-2.5 pr-11 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Memverifikasi...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Masuk ke Dashboard
              </>
            )}
          </button>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-800">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            <p>
              Autentikasi menggunakan <strong>JWT Bearer Token</strong>. Sesi
              disimpan sementara di <code>sessionStorage</code> tab ini dan
              akan dibersihkan otomatis saat tab ditutup atau keluar.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Kembali ke Beranda
            </Link>
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Khusus Staf
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
