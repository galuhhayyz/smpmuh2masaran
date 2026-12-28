import type { Metadata } from "next";
import { AgendaExplorer } from "@/components/AgendaExplorer";
import { PageHeader } from "@/components/PageHeader";
import { ApiError, getAgenda } from "@/lib/api";
import type { Agenda } from "@/types/api";

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
  description:
    "Jadwal kegiatan dan agenda sekolah SMP Muhammadiyah 2 Masaran yang akan datang maupun telah selesai.",
};

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  let items: Agenda[] = [];
  let initialError: string | null = null;

  try {
    items = await getAgenda("semua");
  } catch (err) {
    initialError =
      err instanceof ApiError
        ? err.message
        : "Gagal memuat daftar agenda dari server API.";
  }

  return (
    <div>
      <PageHeader
        eyebrow="Kalender Kegiatan"
        title="Agenda Sekolah"
        description="Pantau jadwal kegiatan sekolah mendatang maupun arsip kegiatan yang telah terlaksana."
        breadcrumbs={[{ label: "Agenda Kegiatan" }]}
      />

      <section className="container-page py-12 md:py-16">
        <AgendaExplorer initialItems={items} initialError={initialError} />
      </section>
    </div>
  );
}
