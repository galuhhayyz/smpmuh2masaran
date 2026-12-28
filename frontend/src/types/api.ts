export interface Profil {
  id: number;
  nama: string;
  nama_singkat: string;
  jenis: string;
  organisasi_induk: string;
  tagline: string;
  tentang: string;
  sejarah: string;
  visi: string;
  misi: string;
  alamat: string;
  telepon: string;
  email: string;
  jam_layanan: string;
  hero: string | null;
  stat_1_label: string;
  stat_1_nilai: string;
  stat_2_label: string;
  stat_2_nilai: string;
  stat_3_label: string;
  stat_3_nilai: string;
}

export interface Pengurus {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
}

export interface Layanan {
  id: number;
  nama: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
}

export type BeritaStatus = "draf" | "terbit";

export interface Berita {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar_sampul: string | null;
  tanggal_terbit: string;
  status: BeritaStatus;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Agenda {
  id: number;
  nama_kegiatan: string;
  waktu_mulai: string;
  tempat: string;
  keterangan: string;
}

export type AgendaFilterWaktu = "semua" | "akan-datang" | "selesai";

export interface Tautan {
  id: number;
  nama: string;
  url: string;
  urutan: number;
}

export type UnduhanKategori = "petunjuk_teknis" | "formulir" | "umum";
export type UnduhanFilterKategori = "semua" | UnduhanKategori;

export interface Unduhan {
  id: number;
  judul: string;
  kategori: UnduhanKategori;
  kategori_label: string;
  file: string;
  tipe_file: string;
  ukuran_bytes: number;
  jumlah_unduhan: number;
  dibuat_pada: string;
}

export interface UnduhanDownloadResponse {
  id: number;
  jumlah_unduhan: number;
  download_url: string | null;
}

export interface PesanPayload {
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
}

export interface PesanCreated extends PesanPayload {
  id: number;
  waktu_kirim: string;
}

export interface PesanKelola extends PesanCreated {
  sudah_dibaca: boolean;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface AuthSession {
  access: string;
  refresh: string;
  username: string;
}

export type FieldErrors = Record<string, string[]>;
