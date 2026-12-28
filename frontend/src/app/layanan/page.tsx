import type { Metadata } from "next";
import { LayananGrid } from "@/components/LayananGrid";
import { PageHeader } from "@/components/PageHeader";
import { getLayanan } from "@/lib/api";
import { mergeLayananWithFallback } from "@/lib/layanan-fallback";
import type { Layanan } from "@/types/api";

export const metadata: Metadata = {
  title: "Ekstrakurikuler",
  description:
    "Ekstrakurikuler Wajib (Tapak Suci, Hizbul Wathan) dan Ekstrakurikuler Minat Bakat (Drumband, Menjahit) SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

export default async function LayananPage() {
  let apiItems: Layanan[] = [];

  try {
    apiItems = await getLayanan();
  } catch {
    apiItems = [];
  }

  const items = mergeLayananWithFallback(apiItems);

  return (
    <div>
      <PageHeader
        eyebrow="Pembinaan Karakter & Minat Bakat"
        title="Ekstrakurikuler"
        description="Wadah pengembangan diri peserta didik SMP Muhammadiyah 2 Masaran yang terbagi dalam Ekstrakurikuler Wajib dan Ekstrakurikuler Minat Bakat."
        breadcrumbs={[{ label: "Ekstrakurikuler" }]}
      />

      <section className="container-page py-12 md:py-16">
        <LayananGrid items={items} />
      </section>
    </div>
  );
}
