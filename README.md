# Portal Web SMP Muhammadiyah 2 Masaran

Tugas 2 Mata Kuliah **Pemrograman Web berbasis Framework (TIF1336)**  
**Tenggat & Presentasi:** 29 Desember 2026

Proyek ini membangun portal web untuk Amal Usaha Muhammadiyah (AUM) bidang pendidikan, **SMP Muhammadiyah 2 Masaran**, menggunakan **arsitektur terpisah (*decoupled*)**:
- **Backend:** Django + Django REST Framework (DRF) sebagai penyedia REST API dan dokumentasi OpenAPI.
- **Frontend:** Next.js / Vite sebagai antarmuka web yang mengonsumsi API backend melalui HTTPS.

---

## Struktur Monorepo

```text
smpmuh2masaran/
├── backend/          # Proyek Django + DRF (API, model, migrasi, seed_data, test)
├── frontend/         # Aplikasi Frontend (Next.js / Vite)
├── compose.yaml      # Orkestrasi Docker Compose (frontend, backend, database)
└── README.md         # Dokumentasi utama proyek
```

---

## Anggota Tim & Kontribusi

| Nama | NIM (Akhir) | Branch | Aturan Commit |
| :--- | :--- | :--- | :--- |
| Galuh Ayu Kanita | `0237` | `feat-galuh` | Setiap commit wajib menggunakan akun Git masing-masing |
| Afifah | `[BELUM TERVERIFIKASI — isi NIM]` | `feat-afifah` | Setiap commit wajib menggunakan akun Git masing-masing |

### Pembagian Kontribusi

| Anggota | Fokus Kontribusi | Branch |
| :--- | :--- | :--- |
| Galuh Ayu Kanita | `[BELUM TERVERIFIKASI — isi pembagian modul/fitur]` | `feat-galuh` |
| Afifah | `[BELUM TERVERIFIKASI — isi pembagian modul/fitur]` | `feat-afifah` |

---

## Informasi Objek & Sumber Data

### Profil Objek AUM
- **Nama Objek:** SMP Muhammadiyah 2 Masaran
- **Jenis AUM:** Pendidikan (Sekolah Menengah Pertama)
- **Wilayah:** `[BELUM TERVERIFIKASI — isi setelah wawancara]`
- **Organisasi Induk:** `[BELUM TERVERIFIKASI — isi setelah wawancara]`

### Tabel Sumber Data

| Data | Sumber | Tanggal Diambil | Pemberi Izin |
| :--- | :--- | :--- | :--- |
| Profil sekolah, visi-misi, struktur | `[BELUM TERVERIFIKASI — isi setelah wawancara]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` |
| Program unggulan & ekstrakurikuler | `[BELUM TERVERIFIKASI — isi setelah wawancara]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` |
| Dokumentasi / foto kegiatan | `[BELUM TERVERIFIKASI — isi setelah wawancara]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` |

### Catatan Privasi & Etika Data
- **Tanpa wajah siswa/anak yang dapat dikenali** tanpa izin tertulis dari pihak berwenang/wali.
- **Tanpa data pasien/penerima manfaat** maupun informasi sensitif individu.
- **Tanpa kontak pribadi** (nomor telepon pribadi, alamat rumah, atau email pribadi staf/siswa); gunakan kontak resmi institusi.
- Lembar izin bertanda tangan tidak di-commit ke repository.

---

## Kode yang Dipakai Ulang dari Tugas 1

Belum ada kode yang dipakai ulang dari Tugas 1 (`[KOSONG — isi tautan repo dan bagian kode jika ada modul dari Tugas 1 yang digunakan kembali]`).

---

## Arsitektur Sistem

```mermaid
flowchart LR
    B["Browser Pengguna"] -->|HTTPS| FE["Frontend (Subdomain .my.id, HTTPS)"]
    FE -->|REST API / JSON| BE["Backend API (Django + DRF)"]
    BE --> DB[("PostgreSQL")]
    BE --> OS[("Object Storage")]
```

### Alasan Pemilihan Platform
- **Django + DRF:** Menyediakan ORM yang matang, sistem autentikasi/otorisasi bawaan, validasi serializer yang kuat, serta dukungan dokumentasi OpenAPI (`/api/docs/`).
- **Next.js / Vite:** Memisahkan layer presentasi agar pengembangan UI lebih cepat, modular, dan mudah di-deploy ke layanan hosting frontend modern dengan dukungan HTTPS otomatis.
- **PostgreSQL:** Basis data relasional yang stabil untuk data terstruktur sekolah (berita, profil, staf, program).
- **Object Storage:** Memisahkan penyimpanan berkas media/aset statis dari container aplikasi agar stateless dan mudah diskalakan.
- **Platform Hosting & Layanan:** `[BELUM TERVERIFIKASI — isi setelah deploy]`

---

## Cara Menjalankan di Lokal

### 1. Backend (`uv`)

Pastikan `uv` sudah terpasang dan berkas konfigurasi environment di `backend/.env` sudah disiapkan dari `backend/.env.example`.

```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py runserver
```

Menjalankan pengujian backend:

```bash
cd backend
uv run python manage.py test
```

### 2. Frontend (`npm` / `pnpm`)

Pastikan berkas `frontend/.env` sudah disiapkan dari `frontend/.env.example`.

```bash
cd frontend
# menggunakan npm
npm install
npm run dev

# atau menggunakan pnpm
pnpm install
pnpm dev
```

### 3. Docker Compose

Jalankan seluruh layanan dari root repository:

```bash
docker compose up --build
```

Verifikasi endpoint lokal setelah container berjalan:
- Frontend: `http://localhost:3000`
- Root API Backend: `http://localhost:8000/api/`
- Dokumentasi API (Swagger/OpenAPI): `http://localhost:8000/api/docs/`

Uji siklus hidup container (`down` lalu `up` ulang untuk memastikan data/konfigurasi tetap berjalan baik):

```bash
docker compose down
docker compose up -d
```

---

## Domain & DNS

- **Registrar:** `[BELUM TERVERIFIKASI — isi setelah deploy]`
- **Domain Pribadi:** `[BELUM TERVERIFIKASI — <domain>.my.id]`
- **Subdomain Frontend (Wajib):** `[BELUM TERVERIFIKASI — mis. smpmuh2masaran.<domain>.my.id]`
- **Subdomain API (Opsional/Bonus):** `[BELUM TERVERIFIKASI — mis. api-smpmuh2masaran.<domain>.my.id]`

### Tabel Record DNS

| Type | Name | Value | Proxy / TTL |
| :--- | :--- | :--- | :--- |
| `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` |
| `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` | `[BELUM TERVERIFIKASI]` |

---

## Environment Variables & Penyimpanan Token

### Konfigurasi Environment
Rujuk templat masing-masing layanan sebelum menjalankan aplikasi:
- Backend: `backend/.env.example` (salin menjadi `backend/.env`, jangan pernah commit `.env` atau rahasia seperti `SECRET_KEY`, password DB, dan kunci Object Storage).
- Frontend: `frontend/.env.example` (salin menjadi `frontend/.env`, berisi URL endpoint API publik seperti `NEXT_PUBLIC_API_URL` / `VITE_API_URL`).

### Penyimpanan Token Autentikasi
- **Lokasi Penyimpanan:** `[BELUM TERVERIFIKASI — tentukan saat implementasi: memori / localStorage / sessionStorage / HttpOnly cookie]`
- **Risiko XSS:** Token yang disimpan di `localStorage` atau `sessionStorage` dapat dibaca oleh skrip JavaScript jika terjadi celah *Cross-Site Scripting* (XSS). Oleh karena itu, input pengguna wajib disanitasi, *Content Security Policy* (CSP) diterapkan, dan penyimpanan di memori atau `HttpOnly` cookie lebih disarankan untuk meminimalkan paparan XSS.
- **Perilaku Saat Kedaluwarsa (*Expired*):** Ketika access token kedaluwarsa dan API mengembalikan status `401 Unauthorized`, frontend akan mencoba memperbarui token menggunakan mekanisme refresh (jika tersedia) atau menghapus state sesi lokal lalu mengarahkan pengguna kembali ke halaman login.

---

## Akun Demo Staf (Untuk Penilaian)

`[DIKIRIM TERPISAH, JANGAN DI-COMMIT]`

Kredensial akun demo staf untuk keperluan evaluasi dan penilaian dikirim secara terpisah melalui **Google Classroom** dan tidak disimpan di dalam repository ini.

---

## Footer & Atribusi

Dibuat untuk memenuhi Tugas 2 Mata Kuliah **Pemrograman Web berbasis Framework (TIF1336)** — Program Studi Teknik Informatika.

- **Atribusi Wajib:** Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.
