import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { UnduhanExplorer } from "@/components/UnduhanExplorer";
import { getUnduhan } from "@/lib/api";
import type { Unduhan } from "@/types/api";

export const metadata: Metadata = {
  title: "Unduhan",
  description:
    "Pusat unduhan dokumen resmi, petunjuk teknis, dan formulir SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

export default async function UnduhanPage() {
  let items: Unduhan[] = [];
  let initialError = false;

  try {
    items = await getUnduhan();
  } catch {
    initialError = true;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Dokumen Resmi"
        title="Unduhan"
        description="Unduh petunjuk teknis, formulir, dan dokumen resmi SMP Muhammadiyah 2 Masaran."
        breadcrumbs={[{ label: "Unduhan" }]}
      />

      <section className="container-page py-12 md:py-16">
        <UnduhanExplorer initialItems={items} initialError={initialError} />
      </section>
    </div>
  );
}
