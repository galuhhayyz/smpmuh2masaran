"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  ImagePlus,
  Inbox,
  Loader2,
  LogOut,
  MailOpen,
  Newspaper,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { ListRowSkeleton } from "@/components/Skeletons";
import { Toast, type ToastVariant } from "@/components/Toast";
import {
  ApiError,
  createKelolaBerita,
  deleteKelolaBerita,
  getKelolaBerita,
  getKelolaPesan,
  markPesanAsRead,
  updateKelolaBerita,
} from "@/lib/api";
import { clearAuthSession, getAuthSession } from "@/lib/auth";
import { resolveMediaUrl } from "@/lib/config";
import { formatTanggal, formatTanggalWaktu } from "@/lib/format";
import type { Berita, BeritaStatus, PesanKelola } from "@/types/api";

type ActiveTab = "berita" | "pesan";
type PesanFilter = "semua" | "belum" | "sudah";

interface BeritaFormState {
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  tanggal_terbit: string;
  status: BeritaStatus;
}

const getTodayIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const EMPTY_FORM: BeritaFormState = {
  judul: "",
  slug: "",
  ringkasan: "",
  isi: "",
  tanggal_terbit: getTodayIso(),
  status: "draf",
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function KelolaDashboard() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [username, setUsername] = useState("Staf");
  const [activeTab, setActiveTab] = useState<ActiveTab>("berita");

  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<PesanKelola[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [pesanFilter, setPesanFilter] = useState<PesanFilter>("semua");
  const [markingId, setMarkingId] = useState<number | null>(null);

  // Modal Form Berita (Create/Edit)
  const [formOpen, setFormOpen] = useState(false);
  const [editingBerita, setEditingBerita] = useState<Berita | null>(null);
  const [formValues, setFormValues] = useState<BeritaFormState>(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [savingBerita, setSavingBerita] = useState(false);

  // Modal Konfirmasi Hapus
  const [deleteTarget, setDeleteTarget] = useState<Berita | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    variant: ToastVariant;
  } | null>(null);

  const showToast = useCallback((message: string, variant: ToastVariant = "info") => {
    setToast({ message, variant });
  }, []);

  const handleLogout = useCallback(() => {
    clearAuthSession();
    router.replace("/masuk");
  }, [router]);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [beritaRes, pesanRes] = await Promise.all([
        getKelolaBerita(),
        getKelolaPesan(),
      ]);
      setBeritaList(beritaRes);
      setPesanList(pesanRes);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        clearAuthSession();
        router.replace("/masuk");
        return;
      }
      setDataError(
        err instanceof ApiError
          ? err.message
          : "Gagal memuat data dashboard dari server API."
      );
    } finally {
      setLoadingData(false);
    }
  }, [router]);

  useEffect(() => {
    const session = getAuthSession();
    if (!session) {
      router.replace("/masuk");
      return;
    }
    setUsername(session.username);
    setCheckingAuth(false);
    loadAll();
  }, [router, loadAll]);

  // Bersihkan ObjectURL saat preview berubah atau unmount
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const closeForm = useCallback(() => {
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setFormOpen(false);
    setEditingBerita(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    setFormErrors({});
  }, [previewUrl]);

  // Tutup modal dengan ESC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deleteTarget && !deleting) {
        setDeleteTarget(null);
      } else if (formOpen && !savingBerita) {
        closeForm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget, deleting, formOpen, savingBerita, closeForm]);

  const openCreateForm = () => {
    setEditingBerita(null);
    setFormValues({ ...EMPTY_FORM, tanggal_terbit: getTodayIso() });
    setSelectedFile(null);
    setPreviewUrl(null);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditForm = (item: Berita) => {
    setEditingBerita(item);
    setFormValues({
      judul: item.judul,
      slug: item.slug,
      ringkasan: item.ringkasan,
      isi: item.isi,
      tanggal_terbit: item.tanggal_terbit,
      status: item.status,
    });
    setSelectedFile(null);
    setPreviewUrl(resolveMediaUrl(item.gambar_sampul));
    setFormErrors({});
    setFormOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormErrors((prev) => ({
        ...prev,
        gambar_sampul: "Berkas harus berupa gambar (JPG, PNG, WebP, atau GIF).",
      }));
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        gambar_sampul: "Ukuran gambar maksimal 5 MB.",
      }));
      return;
    }

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.gambar_sampul;
      return next;
    });
  };

  const handleSaveBerita = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!formValues.judul.trim()) errs.judul = "Judul berita wajib diisi.";
    if (!formValues.ringkasan.trim()) errs.ringkasan = "Ringkasan wajib diisi.";
    if (!formValues.isi.trim()) errs.isi = "Isi berita wajib diisi.";
    if (!formValues.tanggal_terbit) errs.tanggal_terbit = "Tanggal terbit wajib diisi.";

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const fd = new FormData();
    fd.append("judul", formValues.judul.trim());
    if (formValues.slug.trim()) {
      fd.append("slug", formValues.slug.trim());
    }
    fd.append("ringkasan", formValues.ringkasan.trim());
    fd.append("isi", formValues.isi.trim());
    fd.append("tanggal_terbit", formValues.tanggal_terbit);
    fd.append("status", formValues.status);
    if (selectedFile) {
      fd.append("gambar_sampul", selectedFile);
    }

    setSavingBerita(true);
    setFormErrors({});
    try {
      if (editingBerita) {
        const updated = await updateKelolaBerita(editingBerita.id, fd);
        setBeritaList((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showToast("Berita berhasil diperbarui.", "success");
      } else {
        const created = await createKelolaBerita(fd);
        setBeritaList((prev) => [created, ...prev]);
        showToast("Berita baru berhasil ditambahkan.", "success");
      }
      closeForm();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401 || err.status === 403) {
          handleLogout();
          return;
        }
        const mapped: Record<string, string> = {};
        Object.entries(err.fieldErrors).forEach(([k, v]) => {
          if (v[0]) mapped[k] = v[0];
        });
        setFormErrors(mapped);
        showToast(err.message, "error");
      } else {
        showToast("Gagal menyimpan berita.", "error");
      }
    } finally {
      setSavingBerita(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteKelolaBerita(deleteTarget.id);
      setBeritaList((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast(`Berita "${deleteTarget.judul}" berhasil dihapus.`, "success");
      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        handleLogout();
        return;
      }
      showToast(
        err instanceof ApiError ? err.message : "Gagal menghapus berita.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleMarkAsRead = async (pesan: PesanKelola) => {
    if (pesan.sudah_dibaca) return;
    setMarkingId(pesan.id);
    try {
      const updated = await markPesanAsRead(pesan.id);
      setPesanList((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast("Pesan ditandai sudah dibaca.", "success");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        handleLogout();
        return;
      }
      showToast(
        err instanceof ApiError ? err.message : "Gagal memperbarui status pesan.",
        "error"
      );
    } finally {
      setMarkingId(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="container-page py-16">
        <ListRowSkeleton count={4} />
      </div>
    );
  }

  const publishedCount = beritaList.filter((b) => b.status === "terbit").length;
  const draftCount = beritaList.filter((b) => b.status === "draf").length;
  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  const filteredPesan = pesanList.filter((p) => {
    if (pesanFilter === "belum") return !p.sudah_dibaca;
    if (pesanFilter === "sudah") return p.sudah_dibaca;
    return true;
  });

  return (
    <div>
      {/* Dashboard Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-brand-700 uppercase">
              Dashboard Pengurus
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Kelola Konten Sekolah
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Masuk sebagai <strong className="font-semibold text-slate-900">{username}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </div>
      </section>

      <div className="container-page py-8 md:py-10">
        {/* Ringkasan Angka */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Total Berita</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {beritaList.length}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <p className="text-xs font-semibold text-emerald-700">Terbit</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">
              {publishedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-accent-200 bg-accent-50/70 p-5">
            <p className="text-xs font-semibold text-accent-700">Draf</p>
            <p className="mt-1 text-2xl font-extrabold text-accent-700">
              {draftCount}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-5">
            <p className="text-xs font-semibold text-brand-700">
              Pesan Belum Dibaca
            </p>
            <p className="mt-1 text-2xl font-extrabold text-brand-900">
              {unreadCount}
            </p>
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="mt-8 flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu dashboard">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "berita"}
              onClick={() => setActiveTab("berita")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === "berita"
                  ? "bg-brand-700 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-brand-50"
              }`}
            >
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              Kelola Berita
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
                {beritaList.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pesan"}
              onClick={() => setActiveTab("pesan")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === "pesan"
                  ? "bg-brand-700 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-brand-50"
              }`}
            >
              <Inbox className="h-4 w-4" aria-hidden="true" />
              Pesan Masuk
              {unreadCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === "pesan"
                      ? "bg-accent-400 text-brand-950"
                      : "bg-rose-600 text-white"
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {activeTab === "berita" && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Berita
            </button>
          )}
        </div>

        {/* Error Global */}
        {dataError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>{dataError}</p>
          </div>
        )}

        {/* Loading */}
        {loadingData ? (
          <div className="mt-6">
            <ListRowSkeleton count={4} />
          </div>
        ) : activeTab === "berita" ? (
          /* TAB KELOLA BERITA */
          <div className="mt-6">
            {beritaList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Newspaper className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold text-slate-800">
                  Belum Ada Berita
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Klik tombol &ldquo;Tambah Berita&rdquo; untuk membuat artikel pertama.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {beritaList.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="w-full shrink-0 overflow-hidden rounded-xl sm:w-40">
                      <MediaImage
                        src={item.gambar_sampul}
                        alt={item.judul}
                        aspectClass="aspect-[16/10]"
                        fallbackType="berita"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            item.status === "terbit"
                              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                              : "bg-accent-50 text-accent-700 ring-1 ring-accent-200"
                          }`}
                        >
                          {item.status === "terbit" ? "Terbit" : "Draf"}
                        </span>
                        <time
                          dateTime={item.tanggal_terbit}
                          className="text-xs font-medium text-slate-500"
                        >
                          {formatTanggal(item.tanggal_terbit)}
                        </time>
                      </div>

                      <h2 className="mt-1.5 text-base font-bold text-slate-900">
                        {item.judul}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {item.ringkasan}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                      {item.status === "terbit" && (
                        <Link
                          href={`/berita/${item.slug}`}
                          target="_blank"
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Lihat
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800 transition hover:bg-brand-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* TAB PESAN MASUK */
          <div className="mt-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {(
                [
                  { id: "semua", label: `Semua (${pesanList.length})` },
                  { id: "belum", label: `Belum Dibaca (${unreadCount})` },
                  {
                    id: "sudah",
                    label: `Sudah Dibaca (${pesanList.length - unreadCount})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPesanFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    pesanFilter === f.id
                      ? "bg-brand-700 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-brand-50"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredPesan.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <MailOpen className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold text-slate-800">
                  Tidak Ada Pesan
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Tidak ada pesan masuk pada filter yang dipilih.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPesan.map((pesan) => (
                  <article
                    key={pesan.id}
                    className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
                      pesan.sudah_dibaca
                        ? "border-slate-200"
                        : "border-brand-300 ring-1 ring-brand-100"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              pesan.sudah_dibaca
                                ? "bg-slate-100 text-slate-600"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {pesan.sudah_dibaca ? "Sudah Dibaca" : "Belum Dibaca"}
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatTanggalWaktu(pesan.waktu_kirim)}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900">
                          {pesan.subjek}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-brand-700">
                          {pesan.nama} &middot; {pesan.email}
                        </p>
                      </div>

                      {!pesan.sudah_dibaca ? (
                        <button
                          type="button"
                          onClick={() => handleMarkAsRead(pesan)}
                          disabled={markingId === pesan.id}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
                        >
                          {markingId === pesan.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Tandai Sudah Dibaca
                        </button>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Selesai dibaca
                        </span>
                      )}
                    </div>

                    <p className="mt-3 whitespace-pre-line rounded-xl bg-surface p-3.5 text-sm leading-relaxed text-slate-700">
                      {pesan.pesan}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL FORM TAMBAH / EDIT BERITA */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-berita-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h2 id="modal-berita-title" className="text-lg font-extrabold text-slate-900">
                {editingBerita ? "Ubah Berita" : "Tambah Berita Baru"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                disabled={savingBerita}
                aria-label="Tutup form berita"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveBerita} noValidate className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="berita-judul"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Judul Berita <span className="text-rose-600">*</span>
                </label>
                <input
                  id="berita-judul"
                  type="text"
                  value={formValues.judul}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, judul: e.target.value }))
                  }
                  placeholder="Masukkan judul berita"
                  className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
                />
                {formErrors.judul && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {formErrors.judul}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="berita-tanggal"
                    className="mb-1 block text-sm font-semibold text-slate-800"
                  >
                    Tanggal Terbit <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="berita-tanggal"
                    type="date"
                    value={formValues.tanggal_terbit}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        tanggal_terbit: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
                  />
                  {formErrors.tanggal_terbit && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {formErrors.tanggal_terbit}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="berita-status"
                    className="mb-1 block text-sm font-semibold text-slate-800"
                  >
                    Status Publikasi
                  </label>
                  <select
                    id="berita-status"
                    value={formValues.status}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        status: e.target.value as BeritaStatus,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
                  >
                    <option value="draf">Draf (tidak tampil publik)</option>
                    <option value="terbit">Terbit (tampil publik)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="berita-slug"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Slug URL <span className="font-normal text-slate-500">(opsional)</span>
                </label>
                <input
                  id="berita-slug"
                  type="text"
                  value={formValues.slug}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="Otomatis dari judul jika dikosongkan"
                  className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
                />
                {formErrors.slug && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {formErrors.slug}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="berita-ringkasan"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Ringkasan <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="berita-ringkasan"
                  rows={2}
                  maxLength={300}
                  value={formValues.ringkasan}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      ringkasan: e.target.value,
                    }))
                  }
                  placeholder="Ringkasan singkat artikel (maks. 300 karakter)"
                  className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
                />
                {formErrors.ringkasan && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {formErrors.ringkasan}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="berita-isi"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Isi Berita <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="berita-isi"
                  rows={6}
                  value={formValues.isi}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, isi: e.target.value }))
                  }
                  placeholder="Tuliskan isi berita lengkap..."
                  className="w-full rounded-xl border border-slate-300 bg-surface px-3.5 py-2.5 text-sm leading-relaxed focus:border-brand-600 focus:bg-white focus:outline-none"
                />
                {formErrors.isi && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {formErrors.isi}
                  </p>
                )}
              </div>

              {/* Upload Gambar + Preview */}
              <div>
                <label
                  htmlFor="berita-gambar"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Gambar Sampul{" "}
                  <span className="font-normal text-slate-500">
                    (tanpa wajah siswa tanpa izin tertulis, maks. 5 MB)
                  </span>
                </label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-brand-50 sm:w-44">
                    {previewUrl ? (
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt="Pratinjau gambar sampul berita"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] items-center justify-center text-xs text-slate-500">
                        Belum ada gambar
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <label
                      htmlFor="berita-gambar"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-brand-400 bg-brand-50/70 px-4 py-2.5 text-xs font-bold text-brand-800 transition hover:bg-brand-100"
                    >
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      {selectedFile ? "Ganti Gambar" : "Pilih Gambar Sampul"}
                    </label>
                    <input
                      id="berita-gambar"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    <p className="mt-2 text-xs text-slate-500">
                      {selectedFile
                        ? `Terpilih: ${selectedFile.name}`
                        : "Format JPG, PNG, WebP, atau GIF."}
                    </p>
                    {formErrors.gambar_sampul && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {formErrors.gambar_sampul}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={savingBerita}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingBerita}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800 disabled:opacity-60"
                >
                  {savingBerita && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  {editingBerita ? "Simpan Perubahan" : "Terbitkan / Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {deleteTarget && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h2 id="confirm-delete-title" className="text-lg font-extrabold text-slate-900">
              Hapus Berita?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Anda yakin ingin menghapus berita{" "}
              <strong className="font-semibold text-slate-900">
                &ldquo;{deleteTarget.judul}&rdquo;
              </strong>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
