import type { Metadata } from "next";
import { KelolaDashboard } from "@/components/KelolaDashboard";

export const metadata: Metadata = {
  title: "Dashboard Pengurus",
  description: "Pengelolaan berita bergambar dan pesan masuk SMP Muhammadiyah 2 Masaran.",
};

export default function KelolaPage() {
  return <KelolaDashboard />;
}
