# Portal Web SMP Muhammadiyah 2 Masaran

Tugas 2 Mata Kuliah **Pemrograman Web berbasis Framework (TIF1336)**  
**Domain Disetujui:** `https://smpmuh2masaran.my.id`  
**Tenggat & Presentasi:** 29 Desember 2026

Proyek ini membangun portal web resmi untuk Amal Usaha Muhammadiyah (AUM) bidang pendidikan, **SMP Muhammadiyah 2 Masaran**, dengan **arsitektur terpisah (*decoupled*)**:
- **Backend (`backend/`):** Django 6.x + Django REST Framework (DRF) sebagai penyedia REST API (Profil, Pengurus, Layanan/Ekstrakurikuler, Berita, Agenda, Unduhan, Pesan, Tautan, dan Dashboard Kelola Staf), autentikasi JWT, WhiteNoise, serta dokumentasi OpenAPI (`/api/schema/` & `/api/docs/`).
- **Frontend (`frontend/`):** Next.js 15 (App Router, `output: "standalone"`) sebagai antarmuka web publik dan portal staf `/kelola` yang mengonsumsi API backend.

---

## Struktur Monorepo

```text
smpmuh2masaran/
├── backend/                  # Proyek Django + DRF (uv, pyproject.toml, uv.lock, Dockerfile)
│   ├── config/               # Settings, URLs, WSGI/ASGI
│   ├── sekolah/              # Model, Admin, Serializer, ViewSet, Migrasi, seed_data, Tests
│   ├── .env.example          # Templat environment backend (tanpa rahasia)
│   ├── .dockerignore
│   └── Dockerfile
├── frontend/                 # Aplikasi Next.js 15 (standalone)
│   ├── public/               # Aset statis publik
│   ├── src/                  # App Router pages, komponen UI, API client, auth JWT
│   ├── .env.example          # Templat environment frontend (tanpa rahasia)
│   ├── .dockerignore
│   └── Dockerfile
├── compose.yaml              # Orkestrasi Docker Compose (db, api, web)
└── README.md                 # Dokumentasi utama proyek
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
| Galuh Ayu Kanita | Backend Django + DRF, integrasi PostgreSQL (Neon & Docker), Docker Compose, dokumentasi | `feat-galuh` |
| Afifah | Antarmuka Frontend Next.js, konten profil/halaman publik, pengujian UI & integrasi | `feat-afifah` |

---

## Informasi Objek & Sumber Data

### Profil Objek AUM
- **Nama Objek:** SMP Muhammadiyah 2 Masaran
- **Jenis AUM:** Pendidikan (Sekolah Menengah Pertama Swasta — Terakreditasi Unggul "A")
- **Organisasi Induk:** Majelis Dikdasmen Muhammadiyah Sragen
- **Alamat:** [Jl. Raya Sragen - Solo No.Km 10, Kebayanan 2, Masaran, Kec. Masaran, Kabupaten Sragen, Jawa Tengah 57282](https://maps.app.goo.gl/haU7Lf3bm19vg9EA7)
- **Kontak Resmi:** Telepon `0271 8200212` · Email `mail@smpmuh2masaran.sch.id`

### Tabel Sumber Data & Izin Pengurus

| Data | Sumber | Tanggal Diambil | Pemberi Izin |
| :--- | :--- | :--- | :--- |
| Profil sekolah, sejarah, visi-misi, sarana prasarana | Arsip profil & wawancara pengurus SMP Muhammadiyah 2 Masaran | `[BELUM TERVERIFIKASI — isi tanggal]` | Pengurus / Kepala Sekolah SMP Muhammadiyah 2 Masaran |
| Struktur organisasi, pimpinan, guru, dan tendik | Data resmi tata usaha SMP Muhammadiyah 2 Masaran | `[BELUM TERVERIFIKASI — isi tanggal]` | Pengurus / Tata Usaha SMP Muhammadiyah 2 Masaran |
| Ekstrakurikuler, agenda kegiatan, dan dokumen unduhan | Pengurus & dokumentasi kegiatan sekolah | `[BELUM TERVERIFIKASI — isi tanggal]` | Pengurus SMP Muhammadiyah 2 Masaran |

### Catatan Privasi & Etika Data
- **Tanpa wajah siswa/anak yang dapat dikenali** tanpa izin tertulis dari pihak berwenang/wali.
- **Tanpa data pasien/penerima manfaat** maupun informasi sensitif individu.
- **Tanpa kontak pribadi** (nomor telepon pribadi atau email pribadi); hanya menggunakan kontak resmi institusi.
- Lembar izin bertanda tangan tidak di-commit ke repository.

---

## Kode yang Dipakai Ulang dari Tugas 1

Belum ada kode yang dipakai ulang dari Tugas 1 (`[KOSONG — proyek dibangun dari awal pada monorepo ini]`).

---

## Arsitektur Sistem

```mermaid
flowchart LR
    B["Browser Pengguna"] -->|HTTPS| FE["Frontend Next.js (smpmuh2masaran.my.id)"]
    FE -->|REST API / JSON + JWT| BE["Backend API Django + DRF"]
    BE --> DB[("PostgreSQL (Neon / Docker postgres:17)")]
    BE --> MS[("Media / Object Storage")]
```

### Alasan Pemilihan Platform
- **Django 6.x + DRF:** Menyediakan ORM relasional yang matang, panel Django Admin untuk pengelolaan konten (Agenda, Unduhan, Profil, Pengurus, Layanan, Pesan), autentikasi JWT (`djangorestframework-simplejwt`), WhiteNoise untuk aset statis saat `DEBUG=False`, serta dokumentasi OpenAPI otomatis (`drf-spectacular`).
- **Next.js 15 (`output: "standalone"`):** Mendukung SSR (*Server Components*) dan interaksi *Client Components* secara fleksibel dengan ukuran image Docker produksi yang ringan.
- **PostgreSQL (Neon Cloud / Docker `postgres:17`):** Basis data relasional yang andal, mendukung koneksi SSL (`sslmode=require`) dan transaksi atomic (`F()` untuk pencatat unduhan).
- **WhiteNoise & Media Volume/Storage:** Memastikan Django Admin tetap bergaya pada mode produksi dan berkas unggahan (gambar berita & dokumen unduhan) tersimpan persisten.

---

## Cara Menjalankan di Lokal

### 1. Backend (`uv`)

Salin `backend/.env.example` menjadi `backend/.env`, isi `SECRET_KEY` dan `DATABASE_URL` (PostgreSQL lokal atau Neon):

```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py runserver 8000
```

Menjalankan pengujian backend:

```bash
cd backend
uv run python manage.py test
```

### 2. Frontend (`npm` / `pnpm`)

Salin `frontend/.env.example` menjadi `frontend/.env`:

```bash
cd frontend
# menggunakan npm
npm install
npm run dev

# atau menggunakan pnpm
pnpm install
pnpm dev
```

### 3. Docker Compose (`db`, `api`, `web`)

Jalankan seluruh layanan (`db` PostgreSQL 17, `api` Django + Gunicorn dengan auto-`migrate`, dan `web` Next.js standalone) dari root repository:

```bash
docker compose up --build
```

Verifikasi endpoint lokal setelah seluruh container berjalan:
- **Frontend:** `http://localhost:3000`
- **Root API Backend:** `http://localhost:8000/api/`
- **Dokumentasi API (Swagger/OpenAPI):** `http://localhost:8000/api/docs/`
- **Django Admin:** `http://localhost:8000/admin/`

Uji persistensi volume dan siklus hidup container (`down` lalu `up` ulang):

```bash
docker compose down
docker compose up -d
```

---

## Domain & DNS (`smpmuh2masaran.my.id`)

- **Domain Disetujui:** `smpmuh2masaran.my.id`
- **Registrar:** `[BELUM TERVERIFIKASI — isi registrar domain]`
- **URL Frontend (HTTPS):** `https://smpmuh2masaran.my.id`
- **URL Backend API (Opsional/Subdomain):** `https://api.smpmuh2masaran.my.id` *(atau URL layanan backend yang digunakan)*

### Tabel Record DNS

| Type | Name | Value | Proxy / TTL |
| :--- | :--- | :--- | :--- |
| `A` / `CNAME` | `@` (`smpmuh2masaran.my.id`) | `[BELUM TERVERIFIKASI — isi target hosting frontend setelah deploy]` | `Auto / Proxied` |
| `CNAME` | `www` (`www.smpmuh2masaran.my.id`) | `smpmuh2masaran.my.id` | `Auto / Proxied` |
| `CNAME` *(opsional)* | `api` (`api.smpmuh2masaran.my.id`) | `[BELUM TERVERIFIKASI — isi target hosting backend setelah deploy]` | `Auto / DNS Only` |

---

## Environment Variables & Penyimpanan Token JWT

### Daftar Environment Variables

#### Backend (`backend/.env.example`)
| Variabel | Fungsi |
| :--- | :--- |
| `DEBUG` | Mode debug Django (`True` untuk lokal, `False` untuk produksi/Docker) |
| `SECRET_KEY` | Kunci kriptografi Django & penandatanganan token (wajib acak di produksi, jangan di-commit) |
| `ALLOWED_HOSTS` | Daftar host yang diizinkan (pisahkan dengan koma, mis. `localhost,127.0.0.1,api.smpmuh2masaran.my.id`) |
| `CSRF_TRUSTED_ORIGINS` | Origin HTTPS/HTTP yang dipercaya untuk CSRF (mis. `https://smpmuh2masaran.my.id`) |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang diizinkan mengakses API (tanpa `CORS_ALLOW_ALL_ORIGINS=True`) |
| `DATABASE_URL` | Connection string PostgreSQL (Neon dengan `?sslmode=require` atau container `db` pada Docker Compose) |
| `PESAN_THROTTLE_RATE` | Batas laju pengiriman pesan publik (default `10/hour`) |

#### Frontend (`frontend/.env.example`)
| Variabel | Fungsi |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | URL dasar API backend yang dipanggil dari browser (mis. `http://localhost:8000/api` atau `https://api.smpmuh2masaran.my.id/api`) |
| `API_INTERNAL_URL` | URL internal API backend untuk SSR di jaringan Docker Compose (mis. `http://api:8000/api`) |
| `NEXT_PUBLIC_SITE_URL` | URL publik situs frontend untuk metadata canonical & OpenGraph (mis. `https://smpmuh2masaran.my.id`) |

### Penyimpanan Token JWT, Risiko XSS & Kedaluwarsa
- **Lokasi Penyimpanan:** Token JWT (`access` dan `refresh`) staf disimpan di `window.sessionStorage` (lihat `frontend/src/lib/auth.ts`), dan dikirim melalui header `Authorization: Bearer <access>` (bukan cookie). Penggunaan `sessionStorage` membatasi masa hidup sesi hanya pada tab aktif dan otomatis terhapus saat tab/browser ditutup.
- **Risiko XSS:** Token yang disimpan di `sessionStorage` (maupun `localStorage`) tetap dapat dibaca oleh JavaScript apabila terjadi celah *Cross-Site Scripting* (XSS). Mitigasi yang diterapkan: seluruh tampilan React/Next.js memanfaatkan *auto-escaping* bawaan (tanpa `dangerouslySetInnerHTML`), validasi URL eksternal/unduhan terhadap skema aman (`http://`/`https://`), serta CORS ketat berbasis daftar origin. Untuk pengerasan produksi lanjutan, pola BFF dengan `HttpOnly; Secure; SameSite` cookie disarankan.
- **Perilaku Saat Kedaluwarsa (*Expired*):** Sebelum mengirim request terautentikasi (`/api/kelola/*`), client memeriksa klaim `exp` token (`isTokenExpired` dengan buffer 30 detik) dan otomatis memanggil `POST /api/auth/token/refresh/` menggunakan refresh token. Jika refresh gagal atau API mengembalikan `401`/`403`, sesi di `sessionStorage` langsung dihapus (`clearAuthSession()`) dan pengguna diarahkan kembali ke halaman `/masuk`.

---

## Akun Demo Staf (Untuk Penilaian)

`[DIKIRIM TERPISAH, JANGAN DI-COMMIT]`

Kredensial akun demo staf untuk keperluan evaluasi dan penilaian dikirim secara terpisah melalui **Google Classroom** dan tidak disimpan di dalam repository ini.

---

## Footer & Atribusi

**Dikembangkan oleh mahasiswa dalam tugas kuliah Pemrograman Web berbasis Framework** (TIF1336).

- **Atribusi Wajib:** Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.
