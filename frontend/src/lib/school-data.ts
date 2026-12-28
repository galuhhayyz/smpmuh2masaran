import type { Agenda } from "@/types/api";

export const SCHOOL_CONTACT = {
  nama: "SMP Muhammadiyah 2 Masaran",
  namaKapital: "SMP MUHAMMADIYAH 2 MASARAN",
  tagline: "Sekolah Islam Berkemajuan Menuju Kemandirian Pendidikan",
  alamat:
    "Jl. Raya Sragen - Solo No.Km 10, Kebayanan 2, Masaran, Kec. Masaran, Kabupaten Sragen, Jawa Tengah 57282",
  mapsUrl: "https://maps.app.goo.gl/haU7Lf3bm19vg9EA7",
  mapsQueryUrl:
    "https://www.google.com/maps/search/?api=1&query=Jl.%20Raya%20Sragen%20-%20Solo%20No.Km%2010%2C%20Kebayanan%202%2C%20Masaran%2C%20Kec.%20Masaran%2C%20Kabupaten%20Sragen%2C%20Jawa%20Tengah%2057282",
  telepon: "0271 8200212",
  email: "mail@smpmuh2masaran.sch.id",
  yayasan: "Majelis Dikdasmen Muhammadiyah Sragen",
  waktuBelajar: "Pagi, Masuk 6 Hari",
};

export interface ProfilRow {
  label: string;
  value: string;
  href?: string;
}

export const PROFIL_ROWS: ProfilRow[] = [
  { label: "Nama Sekolah", value: "SMP Muhammadiyah 2 Masaran" },
  {
    label: "Alamat",
    value:
      "Jl. Raya Sragen - Solo No.Km 10, Kebayanan 2, Masaran, Kec. Masaran, Kabupaten Sragen, Jawa Tengah 57282",
    href: SCHOOL_CONTACT.mapsUrl,
  },
  { label: "Status Sekolah", value: "Swasta" },
  { label: "Tahun Didirikan", value: "1972" },
  {
    label: "Tgl / No. Surat Keputusan",
    value: "05 Mei 1972 / 110/C.2/KPTS/72",
  },
  { label: "NSS", value: "202031403036" },
  { label: "NDS", value: "C 26032002" },
  { label: "NPSN", value: "20312887" },
  { label: "Status Akreditasi", value: 'Terakreditasi Unggul "A"' },
  {
    label: "Yayasan Penyelenggara",
    value: "Majelis Dikdasmen Muhammadiyah Sragen",
  },
  {
    label: "Tanggal & No. Akte Notaris",
    value: "3 Juni 2010, AHU-88.AH.01.07 Tahun 2010",
  },
  {
    label: "Tanggal & No. Surat Tanda Tercatat",
    value: "01 Juli 1928, No. 69/SK.PM",
  },
  { label: "Waktu Belajar", value: "Pagi, Masuk 6 Hari" },
  { label: "Jumlah Jam Pelajaran", value: "43" },
  { label: "Nama Kepala Sekolah", value: "Sukarno, S.Ag" },
  {
    label: "Alamat Kepala Sekolah",
    value: "Masaran RT 34, Masaran, Sragen",
  },
  { label: "Status Gedung", value: "Hak Milik Yayasan" },
  { label: "Sifat Gedung", value: "Permanen" },
];

export interface PenggunaanGedungItem {
  nama: string;
  jumlah: string;
  keterangan: string;
}

export const PENGGUNAAN_GEDUNG: PenggunaanGedungItem[] = [
  { nama: "Ruang Kelas", jumlah: "19 Ruang", keterangan: "Kegiatan belajar mengajar reguler" },
  { nama: "Ruang Perpustakaan", jumlah: "1 Ruang", keterangan: "Koleksi buku & literasi siswa" },
  { nama: "Ruang Lab IPA", jumlah: "1 Ruang", keterangan: "Praktikum ilmu pengetahuan alam" },
  { nama: "Lab Bahasa", jumlah: "1 Ruang", keterangan: "Pembinaan keterampilan bahasa" },
  { nama: "Lab Komputer", jumlah: "3 Ruang", keterangan: "Informatika & digitalisasi sekolah" },
  { nama: "Lab Keterampilan", jumlah: "1 Ruang", keterangan: "Praktik kecakapan hidup (life skill)" },
  { nama: "Ruang Kepala Sekolah", jumlah: "1 Ruang", keterangan: "Pimpinan & koordinasi sekolah" },
  { nama: "Ruang Guru", jumlah: "1 Ruang", keterangan: "Kerja & koordinasi dewan guru" },
  { nama: "Ruang Tata Usaha", jumlah: "1 Ruang", keterangan: "Administrasi & layanan sekolah" },
  { nama: "Ruang BK", jumlah: "1 Ruang", keterangan: "Bimbingan & konseling siswa" },
  { nama: "Ruang Ibadah / Masjid", jumlah: "1 Ruang", keterangan: "Salat berjamaah & pembinaan keagamaan" },
];

export const SEJARAH_PARAGRAF: string[] = [
  "Pada tahun 1968 di Masaran belum ada suatu sekolah menengah. Melihat keadaan yang demikian ini, organisasi Muhammadiyah khususnya bidang pendidikan bersepakat untuk mendirikan sekolah dengan dasar pemikiran bahwa pendidikan merupakan kebutuhan rohani yang sangat diperlukan manusia untuk meningkatkan pengetahuan dan menambah wawasan hidupnya. Atas dasar tersebut, pada tahun 1968 didirikan sekolah PGAP dengan lama belajar 4 tahun guna memberikan kesempatan bagi mereka yang ingin melanjutkan sekolah.",
  "Setelah berjalan tiga tahun dan diamati kurang efektif—terbukti dari kurangnya tanggapan masyarakat dan jumlah siswa yang sangat sedikit—pada tahun 1972 sebagai peralihan dari PGAP, sekolah ini diganti namanya menjadi SMP Muhammadiyah hingga sekarang. Pada awal berdirinya, SMP Muhammadiyah menghadapi banyak kesulitan karena belum memiliki sarana yang memadai. Sejak tahun 1968 sampai 1977 ruang belajar masih berpindah-pindah. Oleh karena itu, mulai tahun 1977 dirintis pembangunan gedung baru dengan modal Rp300.000, sementara kekurangannya ditanggung wiraswastawan dengan perjanjian pengembalian secara kredit.",
  "Pada tahun 1978 gedung yang dibangun sudah dapat digunakan untuk kegiatan belajar mengajar, dan jumlah murid dari tahun ke tahun selalu bertambah karena letaknya yang strategis: tidak terlalu dekat dengan keramaian, sekitar 50 meter dari jalan raya, dekat dengan kantor kecamatan, dan mudah untuk pengembangan lahan.",
];

export interface SejarahMilestone {
  tahun: string;
  status: string;
  deskripsi: string;
}

export const SEJARAH_MILESTONES: SejarahMilestone[] = [
  {
    tahun: "1983",
    status: "Tercatat",
    deskripsi:
      "Berdasarkan Keputusan Dirjen Pendidikan dan Kebudayaan Dasar dan Menengah tanggal 23 Februari 1983 Nomor 01 S/C/kep/83 dengan Nomor Data Sekolah C26032002.",
  },
  {
    tahun: "1985",
    status: "DIAKUI",
    deskripsi:
      "Berdasarkan Keputusan Kanwil Depdikbud Provinsi Jawa Tengah tanggal 31 Desember 1985 Nomor 359/10311/1985 (berlaku 5 tahun).",
  },
  {
    tahun: "1990",
    status: "DISAMAKAN",
    deskripsi:
      "Berdasarkan Keputusan Kepala Kanwil Depdikbud Provinsi Jawa Tengah tanggal 31 Desember 1990 Nomor 405/103/H/1990 (berlaku 5 tahun terhitung sejak awal tahun pelajaran 1990/1991).",
  },
  {
    tahun: "2004",
    status: "BAIK",
    deskripsi:
      "Meraih status akreditasi BAIK pada 26 April 2004 dengan Nomor 031.06.40 Dp (berlaku 4 tahun).",
  },
  {
    tahun: "2007",
    status: 'Akreditasi "A"',
    deskripsi:
      "Diakreditasi kembali pada 22 Oktober 2007 dan memperoleh grade (nilai) A (berlaku hingga tahun 2012).",
  },
];

export interface KepalaSekolahPeriode {
  periode: string;
  rentang: string;
  nama: string;
}

export const DAFTAR_KEPALA_SEKOLAH: KepalaSekolahPeriode[] = [
  { periode: "Periode 1", rentang: "1968 – 1970", nama: "Bapak Drs. Mulyadi" },
  { periode: "Periode 2", rentang: "1971 – 1973", nama: "Bapak CH. Widiarto" },
  { periode: "Periode 3", rentang: "1974 – 1976", nama: "Bapak Ahmad Sukiban, BA." },
  { periode: "Periode 4", rentang: "1977 – 1979", nama: "Bapak Giman N.W." },
  { periode: "Periode 5", rentang: "1980 – 1997", nama: "Bapak Drs. Moh Paidi" },
  { periode: "Periode 6", rentang: "1998 – 2009", nama: "Bapak H. Giman, S.Pd." },
  { periode: "Periode 7", rentang: "2009 – 2018", nama: "Bapak Widodo, S.Ag." },
  { periode: "Periode 8", rentang: "2018 – 2024", nama: "Bapak Mulyadi, S.Pd.I., M.M." },
  { periode: "Periode 9", rentang: "2024 – saat ini", nama: "Bapak Sukarno, S.Ag." },
];

export const VISI_TEXT = "Islami, Unggul, Berbudaya dan Berkemajuan.";

export const MISI_LIST: string[] = [
  "Melaksanakan pembinaan dan peningkatan kegiatan keagamaan terutama membaca Al-Qur’an sebelum dan sesudah KBM, Tahfidzul Qur’an, Sholat Dhuha serta Sholat Dzuhur berjamaah di sekolah.",
  "Melaksanakan pembinaan dan melatih siswa berkarakter, berbudi pekerti luhur serta berakhlak mulia dengan berlandaskan keimanan kepada Allah SWT.",
  "Melaksanakan kegiatan pembelajaran dan bimbingan secara kontinu, efektif, dan efisien.",
  "Menciptakan kondisi yang kondusif, aktif, inovatif, kreatif, dan menyenangkan dalam kegiatan proses belajar mengajar.",
  "Menumbuhkan semangat keunggulan secara intensif kepada seluruh warga sekolah.",
  "Mendorong dan membantu setiap peserta didik untuk mengenali potensi, bakat, dan minat dirinya sehingga dapat dikembangkan secara optimal.",
  "Melaksanakan pembinaan kecakapan hidup (life skill) sebagai keterampilan di samping ilmu pengetahuan dan teknologi.",
  "Memanfaatkan potensi yang dimiliki sekolah guna menunjang pengembangan kegiatan belajar.",
  "Digitalisasi sekolah guna pemanfaatan teknologi IT sebagai sarana penunjang aktivitas sekolah.",
];

export interface OfficialAgendaItem extends Agenda {
  tanggalLabel: string;
  dayLabel?: string;
  explicitStatus: "akan-datang" | "selesai";
}

export const OFFICIAL_AGENDA: OfficialAgendaItem[] = [
  {
    id: -101,
    nama_kegiatan: "Rapat Awal Tahun Ajaran Baru",
    waktu_mulai: "2026-01-04T08:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Agenda rapat persiapan awal tahun ajaran baru.",
    tanggalLabel: "Senin, 4 Januari 2026",
    explicitStatus: "akan-datang",
  },
  {
    id: -206,
    nama_kegiatan: "Pengambilan Rapot Siswa",
    waktu_mulai: "2026-12-19T08:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Kegiatan pengambilan rapot siswa di lingkungan sekolah.",
    tanggalLabel: "19 Desember 2026",
    explicitStatus: "selesai",
  },
  {
    id: -205,
    nama_kegiatan: "Rapat Finalisasi Rapot Siswa",
    waktu_mulai: "2026-12-18T08:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Rapat finalisasi nilai dan penyusunan rapot siswa.",
    tanggalLabel: "18 Desember 2026",
    explicitStatus: "selesai",
  },
  {
    id: -203,
    nama_kegiatan: "Upacara Hari Guru Nasional",
    waktu_mulai: "2026-11-26T07:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Peringatan dan Upacara Hari Guru Nasional di lingkungan sekolah.",
    tanggalLabel: "26 November 2026",
    explicitStatus: "selesai",
  },
  {
    id: -202,
    nama_kegiatan: "Olimpicad (Olimpiade Ahmad Dahlan 2026)",
    waktu_mulai: "2026-11-21T08:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Keikutsertaan pada ajang Olimpicad (Olimpiade Ahmad Dahlan 2026).",
    tanggalLabel: "21 November 2026",
    explicitStatus: "selesai",
  },
  {
    id: -201,
    nama_kegiatan: "Penilaian Kinerja Kepala Sekolah",
    waktu_mulai: "2026-11-15T08:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Pelaksanaan Penilaian Kinerja Kepala Sekolah.",
    tanggalLabel: "15 November 2026",
    explicitStatus: "selesai",
  },
  {
    id: -204,
    nama_kegiatan: "Diklat Dewan Hizbul Wathan Kwartir Cabang Masaran",
    waktu_mulai: "2026-09-05T08:00:00+07:00",
    tempat: "SMP Muhammadiyah 2 Masaran",
    keterangan: "Pendidikan dan pelatihan Dewan Hizbul Wathan Kwartir Cabang Masaran.",
    tanggalLabel: "5–6 September 2026",
    dayLabel: "5–6",
    explicitStatus: "selesai",
  },
];

/**
 * Mengembalikan teks resmi jika nilai dari API kosong atau masih berupa placeholder
 * `[BELUM TERVERIFIKASI]` / `[Contoh]`.
 */
export function verifiedText(
  apiValue: string | null | undefined,
  fallback: string
): string {
  if (!apiValue) return fallback;
  const trimmed = apiValue.trim();
  if (
    !trimmed ||
    /\[BELUM TERVERIFIKASI/i.test(trimmed) ||
    trimmed.toLowerCase() === "info@example.com"
  ) {
    return fallback;
  }
  return trimmed;
}

export interface StrukturPerson {
  jabatan: string;
  nama: string;
  foto?: string;
}

export interface GuruMapelGroup {
  mapel: string;
  guru: string[];
}

export const STRUKTUR_PIMPINAN: StrukturPerson[] = [
  {
    jabatan: "Kepala Sekolah",
    nama: "Sukarno, S.Ag",
    foto: "/images/kepala-sekolah.jpg",
  },
  {
    jabatan: "Waka Kurikulum",
    nama: "Widodo, S.Ag",
  },
  {
    jabatan: "Bendahara Sekolah",
    nama: "Dwi Daryanto, S.Pd.I",
  },
];

export const STRUKTUR_TENDIK: StrukturPerson[] = [
  { jabatan: "Kepala Tata Usaha", nama: "Endang Ismei" },
  { jabatan: "Staff Tata Usaha", nama: "Dewi Handayani" },
  { jabatan: "Staff Tata Usaha", nama: "Hasan Munafri" },
  { jabatan: "Kepala Perpustakaan", nama: "Suparmi" },
  { jabatan: "Karyawan Koperasi", nama: "Sunarni" },
];

export const STRUKTUR_GURU: GuruMapelGroup[] = [
  {
    mapel: "Guru Al-Qur'an dan Tahfidz",
    guru: ["Roghibul I'bad T, S.Ag"],
  },
  {
    mapel: "Guru Bahasa Arab dan Tahfidz",
    guru: ["Khoirunnisa' R, S.Pd"],
  },
  {
    mapel: "Guru Matematika",
    guru: [
      "Tri Diyah Ayu Fitasari, S.Pd",
      "Siti Komariah, S.Pd",
      "Dhony Suryo, S.Pd",
    ],
  },
  {
    mapel: "Guru Bahasa Indonesia",
    guru: ["Novita Dwi Aryani, S.Pd", "Bambang Sudarsono, S.Pd"],
  },
  {
    mapel: "Guru Bahasa Inggris",
    guru: ["Adnan Kusuma, S.Pd", "Eni Tri Yulianti, S.Pd"],
  },
  {
    mapel: "Guru IPA",
    guru: ["Lafi Rusdina, S.Pd", "Yassar Rahmah I, S.Pd"],
  },
  {
    mapel: "Guru IPS",
    guru: ["Sri Wibawaningsih, S.Pd", "Sri Kamtini, S.Pd"],
  },
  {
    mapel: "Guru PPKN",
    guru: ["Purwaningsih, S.Pd", "Hanifah Kusumaningrum, S.Pd"],
  },
  {
    mapel: "Guru Bimbingan Konseling (BK)",
    guru: ["Wiranto, S.Pd", "Sudarsi, S.Pd"],
  },
  {
    mapel: "Guru Olahraga",
    guru: ["Muh. Amin Rois, S.Si"],
  },
  {
    mapel: "Guru Bahasa Jawa",
    guru: ["Linda Susilowati, S.Pd"],
  },
  {
    mapel: "Guru Seni Budaya",
    guru: ["Puji Astusi, S.Pd"],
  },
  {
    mapel: "Guru Informatika",
    guru: ["Ardyanti Nadya Azhari, S.Sos"],
  },
];
