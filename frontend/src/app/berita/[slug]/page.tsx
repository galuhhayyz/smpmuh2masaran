import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ChevronRight } from "lucide-react";
import { MediaImage } from "@/components/MediaImage";
import { PageHeader } from "@/components/PageHeader";
import { ShareButton } from "@/components/ShareButton";
import { UnverifiedBadge } from "@/components/UnverifiedBadge";
import { getBerita, getBeritaBySlug } from "@/lib/api";
import { formatTanggal, isPlaceholderText } from "@/lib/format";
import type { Berita } from "@/types/api";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await getBeritaBySlug(slug);
    return {
      title: item.judul,
      description: item.ringkasan,
    };
  } catch {
    return { title: "Detail Berita" };
  }
}

export default async function BeritaDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let article: Berita | null = null;
  let related: Berita[] = [];

  try {
    article = await getBeritaBySlug(slug);
  } catch {
    notFound();
  }

  try {
    const latest = await getBerita({ page: 1, pageSize: 4 });
    related = latest.results
      .filter((entry) => entry.slug !== article.slug)
      .slice(0, 3);
  } catch {
    related = [];
  }

  return (
    <div>
      <PageHeader
        eyebrow="Berita Sekolah"
        title={article.judul}
        description={article.ringkasan}
        breadcrumbs={[
          { label: "Berita Sekolah", href: "/berita" },
          { label: "Detail Artikel" },
        ]}
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <MediaImage
                src={article.gambar_sampul}
                alt={article.judul}
                aspectClass="aspect-[16/9]"
                fallbackType="berita"
                priority
              />

              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <time
                      dateTime={article.tanggal_terbit}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700"
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatTanggal(article.tanggal_terbit)}
                    </time>
                    {isPlaceholderText(article.isi) && <UnverifiedBadge />}
                  </div>

                  <ShareButton title={article.judul} />
                </div>

                <div className="mt-6 space-y-4 whitespace-pre-line text-sm leading-[1.85] text-slate-700 sm:text-base">
                  {article.isi}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                  <Link
                    href="/berita"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Kembali ke Semua Berita
                  </Link>
                  <ShareButton title={article.judul} />
                </div>
              </div>
            </div>
          </article>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                Berita Terkait
              </h2>

              {related.length > 0 ? (
                <ul className="mt-4 space-y-4">
                  {related.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/berita/${item.slug}`}
                        className="group block overflow-hidden rounded-xl border border-slate-100 bg-surface transition hover:border-brand-300 hover:bg-brand-50/40"
                      >
                        <MediaImage
                          src={item.gambar_sampul}
                          alt={item.judul}
                          aspectClass="aspect-[16/9]"
                          fallbackType="berita"
                        />
                        <div className="p-3.5">
                          <time
                            dateTime={item.tanggal_terbit}
                            className="text-[11px] font-semibold text-brand-700"
                          >
                            {formatTanggal(item.tanggal_terbit)}
                          </time>
                          <p className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-brand-800">
                            {item.judul}
                          </p>
                          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                            Baca
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  Belum ada berita terkait lainnya.
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
