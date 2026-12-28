import type { Layanan } from "@/types/api";

/**
 * Data resmi Ekstrakurikuler SMP Muhammadiyah 2 Masaran.
 * Digunakan sebagai sumber konten utama apabila API backend belum menyediakan slug terkait.
 */
export const FALLBACK_LAYANAN: Layanan[] = [
  {
    id: -1,
    nama: "Tapak Suci",
    slug: "tapak-suci",
    ringkasan:
      "Aliran, perguruan, dan organisasi pencak silat anggota historis IPSI di bawah naungan Persyarikatan Muhammadiyah sebagai organisasi otonom ke-11.",
    deskripsi:
      "Tapak Suci adalah sebuah aliran, perguruan, dan organisasi pencak silat yang merupakan anggota Ikatan Pencak Silat Indonesia (IPSI). Tapak Suci termasuk dalam 10 perguruan historis IPSI, yaitu perguruan yang menunjang tumbuh dan berkembangnya IPSI sebagai organisasi.\n\nTapak Suci berasas Islam, bersumber pada Al-Qur'an dan As-Sunnah, berjiwa persaudaraan, dan berada di bawah naungan Persyarikatan Muhammadiyah sebagai organisasi otonom yang ke-11.",
    gambar: "/images/ekskul-tapak-suci.jpg",
    urutan: 1,
  },
  {
    id: -2,
    nama: "Hizbul Wathan",
    slug: "hizbul-wathan",
    ringkasan:
      "Gerakan Kepanduan Hizbul Wathan di lingkungan Muhammadiyah yang membina karakter, kepemimpinan, dan pengamalan nilai-nilai Islam.",
    deskripsi:
      "Gerakan Kepanduan Hizbul Wathan di lingkungan Muhammadiyah (termasuk Kwartir Wilayah Jawa Tengah) berkomitmen membina generasi muda melalui pendidikan kepanduan, penguatan karakter, kepemimpinan, serta pengamalan nilai-nilai Islam.",
    gambar: "/images/ekskul-hizbul-wathan.jpg",
    urutan: 2,
  },
  {
    id: -3,
    nama: "Drumband",
    slug: "drum-band",
    ringkasan:
      "Kombinasi permainan musik tiup, perkusi, dan instrumen pit dengan aksi baris-berbaris, formasi koreografi, dan atraksi bendera.",
    deskripsi:
      "Drumben (drum band / marching band) adalah sekelompok barisan orang yang memainkan satu atau beberapa lagu dengan menggunakan sejumlah kombinasi alat musik (tiup, perkusi, dan sejumlah instrumen pit) secara bersama-sama. Penampilan drumben merupakan kombinasi dari permainan musik serta aksi baris-berbaris yang dipimpin oleh satu atau dua orang Komandan Lapangan, membentuk formasi dengan pola koreografi yang berubah-ubah, dan diiringi aksi tarian pemain bendera.\n\nDrumben umumnya dikategorikan menurut fungsi, jumlah anggota, komposisi peralatan, serta gaya penampilannya. Awalnya berfungsi sebagai pengiring parade perayaan atau festival di lapangan terbuka dengan lagu mars dan atraksi mayoret, namun kini juga tampil di ruang tertutup sebagai pengisi acara perayaan maupun kejuaraan.",
    gambar: "/images/ekskul-drumband.jpg",
    urutan: 3,
  },
  {
    id: -4,
    nama: "Menjahit",
    slug: "menjahit",
    ringkasan:
      "Keterampilan menggabungkan komponen pakaian sesuai desain, bahan, perencanaan produksi, serta analisa kerja.",
    deskripsi:
      "Menjahit (sewing) adalah proses menggabungkan komponen pakaian yang telah dipotong. Teknik jahit yang digunakan harus sesuai dengan desain dan bahan agar hasilnya berkualitas.\n\nProses penjahitan dilaksanakan dari awal sampai selesai sesuai perencanaan produksi dan analisa kerja, yang mencakup waktu mulai dan selesai, sistem penjahitan, urutan proses, serta mesin yang digunakan.",
    gambar: null,
    urutan: 4,
  },
];

const SLUG_KEYWORDS: Record<string, string[]> = {
  "tapak-suci": ["tapak-suci", "tapak suci"],
  "hizbul-wathan": ["hizbul-wathan", "hizbul wathan"],
  "drum-band": ["drum-band", "drumband", "drum band", "drumben"],
  menjahit: ["menjahit", "tata-busana", "tata busana"],
};

function matchesFallbackSlug(item: Layanan, fallbackSlug: string): boolean {
  const hay = `${item.slug} ${item.nama}`.toLowerCase();
  const keywords = SLUG_KEYWORDS[fallbackSlug] ?? [fallbackSlug];
  return keywords.some((kw) => hay.includes(kw));
}

function isPlaceholderLayanan(item: Layanan): boolean {
  return /\[BELUM TERVERIFIKASI/i.test(item.deskripsi);
}

/**
 * Menggabungkan daftar Ekstrakurikuler dari API backend dengan data resmi terbaru.
 * Jika data API masih berupa placeholder `[BELUM TERVERIFIKASI]`, konten resmi
 * akan ditampilkan agar informasi tetap akurat dan lengkap.
 */
export function mergeLayananWithFallback(apiItems: Layanan[]): Layanan[] {
  const merged: Layanan[] = apiItems.map((item) => {
    const match = FALLBACK_LAYANAN.find((fb) =>
      matchesFallbackSlug(item, fb.slug)
    );
    if (match) {
      if (isPlaceholderLayanan(item)) {
        return {
          ...item,
          nama: match.nama,
          slug: item.slug,
          ringkasan: match.ringkasan,
          deskripsi: match.deskripsi,
          gambar: item.gambar || match.gambar,
        };
      }
      if (!item.gambar && match.gambar) {
        return { ...item, gambar: match.gambar };
      }
    }
    return item;
  });

  for (const fallback of FALLBACK_LAYANAN) {
    const exists = merged.some((item) =>
      matchesFallbackSlug(item, fallback.slug)
    );
    if (!exists) {
      merged.push(fallback);
    }
  }

  return merged.sort((a, b) => a.urutan - b.urutan || a.id - b.id);
}

/**
 * Mencari detail ekstrakurikuler berdasarkan slug, termasuk alias slug
 * (mis. /layanan/hizbul-wathan -> kepanduan-hizbul-wathan) dan konten resmi.
 */
export function findFallbackLayanan(
  slug: string,
  apiItems: Layanan[] = []
): { item: Layanan; isFallback: boolean } | null {
  const normalized = slug.toLowerCase();

  const exactFallback = FALLBACK_LAYANAN.find(
    (item) => item.slug === normalized
  );

  const exactApi = apiItems.find(
    (item) => item.slug.toLowerCase() === normalized
  );
  if (exactApi) {
    if (exactFallback) {
      if (isPlaceholderLayanan(exactApi)) {
        return {
          item: {
            ...exactApi,
            nama: exactFallback.nama,
            ringkasan: exactFallback.ringkasan,
            deskripsi: exactFallback.deskripsi,
            gambar: exactApi.gambar || exactFallback.gambar,
          },
          isFallback: false,
        };
      }
      if (!exactApi.gambar && exactFallback.gambar) {
        return {
          item: { ...exactApi, gambar: exactFallback.gambar },
          isFallback: false,
        };
      }
    }
    return { item: exactApi, isFallback: false };
  }

  const aliasApi = apiItems.find((item) =>
    matchesFallbackSlug(item, normalized)
  );
  if (aliasApi) {
    if (exactFallback) {
      if (isPlaceholderLayanan(aliasApi)) {
        return {
          item: {
            ...aliasApi,
            nama: exactFallback.nama,
            ringkasan: exactFallback.ringkasan,
            deskripsi: exactFallback.deskripsi,
            gambar: aliasApi.gambar || exactFallback.gambar,
          },
          isFallback: false,
        };
      }
      if (!aliasApi.gambar && exactFallback.gambar) {
        return {
          item: { ...aliasApi, gambar: exactFallback.gambar },
          isFallback: false,
        };
      }
    }
    return { item: aliasApi, isFallback: false };
  }

  if (exactFallback) return { item: exactFallback, isFallback: true };

  return null;
}
