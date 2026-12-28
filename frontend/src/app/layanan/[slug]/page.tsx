import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { PageHeader } from "@/components/PageHeader";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getLayanan, getLayananBySlug } from "@/lib/api";
import { getLayananCategory, isPlaceholderText } from "@/lib/format";
import {
  findFallbackLayanan,
  mergeLayananWithFallback,
} from "@/lib/layanan-fallback";
import type { Layanan } from "@/types/api";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function resolveLayananDetail(
  slug: string
): Promise<{ item: Layanan; all: Layanan[] } | null> {
  let apiAll: Layanan[] = [];
  try {
    apiAll = await getLayanan();
  } catch {
    apiAll = [];
  }

  // Utamakan pencocokan dengan merge fallback agar konten placeholder API terganti data resmi
  const fallbackMatch = findFallbackLayanan(slug, apiAll);
  if (fallbackMatch) {
    return {
      item: fallbackMatch.item,
      all: mergeLayananWithFallback(apiAll),
    };
  }

  try {
    const direct = await getLayananBySlug(slug);
    return {
      item: direct,
      all: mergeLayananWithFallback(apiAll),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveLayananDetail(slug);
  if (!resolved) {
    return { title: "Detail Ekstrakurikuler" };
  }
  return {
    title: resolved.item.nama,
    description: resolved.item.ringkasan,
  };
}

export default async function LayananDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const resolved = await resolveLayananDetail(slug);

  if (!resolved) {
    notFound();
  }

  const { item, all } = resolved;
  const otherItems = all
    .filter((entry) => entry.slug !== item.slug)
    .slice(0, 4);
  const category = getLayananCategory(item);

  return (
    <div>
      <PageHeader
        eyebrow={category}
        title={item.nama}
        description={item.ringkasan}
        breadcrumbs={[
          { label: "Ekstrakurikuler", href: "/layanan" },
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
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-[#1f4e27] ring-1 ring-brand-200">
                    {category}
                  </span>
                  {isPlaceholderText(item.deskripsi) && <UnverifiedBadge />}
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                  Tentang {item.nama}
                </h2>
                <div className="mt-3 whitespace-pre-line text-sm leading-[1.85] text-slate-700 sm:text-base">
                  {item.deskripsi}
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6">
                  <Link
                    href="/layanan"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4e27] transition hover:text-brand-900"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Kembali ke Daftar Ekstrakurikuler
                  </Link>
                </div>
              </div>
            </div>
          </article>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl bg-[#1f4e27] p-6 text-white shadow-sm">
              <h3 className="text-lg font-bold">Butuh Informasi Lebih Lanjut?</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                Sampaikan pertanyaan seputar {item.nama} langsung kepada pihak
                sekolah melalui formulir kontak resmi.
              </p>
              <Link
                href="/kontak"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#facc15] px-4 py-3 text-sm font-bold text-[#1f4e27] transition hover:bg-[#eab308]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Hubungi Sekolah
              </Link>
            </div>

            {otherItems.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                  Ekstrakurikuler Lainnya
                </h3>
                <ul className="mt-4 space-y-3">
                  {otherItems.map((other) => (
                    <li key={other.slug}>
                      <Link
                        href={`/layanan/${other.slug}`}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-surface p-3.5 transition hover:border-brand-300 hover:bg-brand-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 group-hover:text-[#1f4e27]">
                            {other.nama}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {getLayananCategory(other)}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#1f4e27] transition group-hover:translate-x-0.5" aria-hidden="true" />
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
