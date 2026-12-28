import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk Pengurus",
  description: "Halaman autentikasi staf dan pengurus SMP Muhammadiyah 2 Masaran.",
};

export default function MasukPage() {
  return (
    <section className="container-page py-12 md:py-20">
      <LoginForm />
    </section>
  );
}
