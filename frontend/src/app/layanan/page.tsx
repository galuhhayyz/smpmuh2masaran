import type { Metadata } from "next";
import { LayananGrid } from "@/components/LayananGrid";
import { PageHeader } from "@/components/PageHeader";
import { getLayanan } from "@/lib/api";
import type { Layanan } from "@/types/api";

export const metadata: Metadata = {
  title: "Layanan & Program",
  description:
    "Daftar program unggulan, ekstrakurikuler, dan layanan administrasi SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

export default async function LayananPage() {
  let items: Layanan[] = [];
  let loadError = false;

  try {
    items = await getLayanan();
  } catch {
    loadError = true;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Akademik, Karakter & Layanan"
        title="Layanan & Program Unggulan"
        description="Beragam program pembinaan keagamaan, kepanduan, dan layanan informasi bagi peserta didik serta calon wali murid."
        breadcrumbs={[{ label: "Layanan & Program" }]}
      />

      <section className="container-page py-12 md:py-16">
        {loadError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            Gagal memuat daftar layanan dari server API. Pastikan backend
            berjalan lalu muat ulang halaman.
          </div>
        )}

        <LayananGrid items={items} />
      </section>
    </div>
  );
}
