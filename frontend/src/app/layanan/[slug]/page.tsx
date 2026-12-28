import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { PageHeader } from "@/components/PageHeader";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { ApiError, getLayanan, getLayananBySlug } from "@/lib/api";
import { getLayananCategory, isPlaceholderText } from "@/lib/format";
import type { Layanan } from "@/types/api";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await getLayananBySlug(slug);
    return {
      title: item.nama,
      description: item.ringkasan,
    };
  } catch {
    return { title: "Detail Layanan" };
  }
}

export default async function LayananDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let item: Layanan | null = null;
  let otherItems: Layanan[] = [];

  try {
    item = await getLayananBySlug(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    notFound();
  }

  try {
    const all = await getLayanan();
    otherItems = all.filter((entry) => entry.slug !== item.slug).slice(0, 3);
  } catch {
    otherItems = [];
  }

  const category = getLayananCategory(item);

  return (
    <div>
      <PageHeader
        eyebrow={category}
        title={item.nama}
        description={item.ringkasan}
        breadcrumbs={[
          { label: "Layanan & Program", href: "/layanan" },
          { label: item.nama },
        ]}
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <MediaImage
                src={item.gambar}
                alt={item.nama}
                aspectClass="aspect-[16/9]"
                fallbackType="layanan"
                priority
              />
              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                    {category}
                  </span>
                  {isPlaceholderText(item.deskripsi) && <UnverifiedBadge />}
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                  Deskripsi Program / Layanan
                </h2>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {item.deskripsi}
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6">
                  <Link
                    href="/layanan"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Kembali ke Daftar Layanan
                  </Link>
                </div>
              </div>
            </div>
          </article>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl bg-brand-900 p-6 text-white shadow-sm">
              <h3 className="text-lg font-bold">Butuh Informasi Lebih Lanjut?</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-100">
                Sampaikan pertanyaan seputar {item.nama} langsung kepada pihak
                sekolah melalui formulir kontak resmi.
              </p>
              <Link
                href="/kontak"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-400 px-4 py-3 text-sm font-bold text-brand-950 transition hover:bg-accent-300"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Hubungi Sekolah
              </Link>
            </div>

            {otherItems.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                  Layanan Lainnya
                </h3>
                <ul className="mt-4 space-y-3">
                  {otherItems.map((other) => (
                    <li key={other.id}>
                      <Link
                        href={`/layanan/${other.slug}`}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-surface p-3.5 transition hover:border-brand-300 hover:bg-brand-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 group-hover:text-brand-800">
                            {other.nama}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {getLayananCategory(other)}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-brand-600 transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
