import type { Metadata } from "next";
import { Suspense } from "react";
import { BeritaExplorer } from "@/components/BeritaExplorer";
import { PageHeader } from "@/components/PageHeader";
import { CardGridSkeleton } from "@/components/Skeletons";
import { ApiError, getBerita } from "@/lib/api";
import type { Berita, PaginatedResponse } from "@/types/api";

export const metadata: Metadata = {
  title: "Berita Sekolah",
  description:
    "Kabar terbaru, artikel kegiatan, dan pengumuman resmi SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function BeritaPage({ searchParams }: PageProps) {
  const resolved = await searchParams;
  const query = typeof resolved.q === "string" ? resolved.q.trim() : "";
  const rawPage = Number(resolved.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  let initialData: PaginatedResponse<Berita> | null = null;
  let initialError: string | null = null;

  try {
    initialData = await getBerita({ search: query, page, pageSize: 6 });
  } catch (err) {
    initialError =
      err instanceof ApiError
        ? err.message
        : "Tidak dapat memuat daftar berita dari server API.";
  }

  return (
    <div>
      <PageHeader
        eyebrow="Informasi & Publikasi"
        title="Berita Sekolah"
        description="Ikuti informasi terbaru, liputan kegiatan, dan pengumuman resmi dari SMP Muhammadiyah 2 Masaran."
        breadcrumbs={[{ label: "Berita Sekolah" }]}
      />

      <section className="container-page py-12 md:py-16">
        <Suspense fallback={<CardGridSkeleton count={6} />}>
          <BeritaExplorer
            initialData={initialData}
            initialQuery={query}
            initialPage={page}
            initialError={initialError}
          />
        </Suspense>
      </section>
    </div>
  );
}
