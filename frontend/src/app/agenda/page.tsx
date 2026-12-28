import type { Metadata } from "next";
import { Suspense } from "react";
import { AgendaExplorer } from "@/components/AgendaExplorer";
import { PageHeader } from "@/components/PageHeader";
import { ListRowSkeleton } from "@/components/Skeletons";
import { getAgenda } from "@/lib/api";
import { OFFICIAL_AGENDA } from "@/lib/school-data";
import type { Agenda, AgendaFilterWaktu } from "@/types/api";

export const metadata: Metadata = {
  title: "Agenda",
  description:
    "Agenda belum terlaksana dan agenda sudah terlaksana SMP Muhammadiyah 2 Masaran.",
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

function parseStatus(raw: string | undefined): AgendaFilterWaktu {
  if (raw === "mendatang" || raw === "akan-datang") return "akan-datang";
  if (raw === "selesai") return "selesai";
  return "semua";
}

export default async function AgendaPage({ searchParams }: PageProps) {
  const resolved = await searchParams;
  const initialFilter = parseStatus(resolved.status);

  let items: Agenda[] = [];
  let usingFallback = false;

  try {
    const apiData = await getAgenda(initialFilter);
    if (
      apiData.length === 0 ||
      apiData.every((item) => /\[Contoh/i.test(item.nama_kegiatan))
    ) {
      usingFallback = true;
      items =
        initialFilter === "semua"
          ? OFFICIAL_AGENDA
          : OFFICIAL_AGENDA.filter((a) => a.explicitStatus === initialFilter);
    } else {
      items = apiData;
    }
  } catch {
    usingFallback = true;
    items =
      initialFilter === "semua"
        ? OFFICIAL_AGENDA
        : OFFICIAL_AGENDA.filter((a) => a.explicitStatus === initialFilter);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Kalender Sekolah"
        title="Agenda"
        description="Pantau Agenda Belum Terlaksana maupun arsip Agenda Sudah Terlaksana di SMP Muhammadiyah 2 Masaran."
        breadcrumbs={[{ label: "Agenda" }]}
      />

      <section className="container-page py-12 md:py-16">
        <Suspense fallback={<ListRowSkeleton count={3} />}>
          <AgendaExplorer
            initialItems={items}
            initialFilter={initialFilter}
            initialUsingFallback={usingFallback}
          />
        </Suspense>
      </section>
    </div>
  );
}
