# Frontend — Portal Web SMP Muhammadiyah 2 Masaran

Aplikasi antarmuka web menggunakan **Next.js 15 App Router**, **TypeScript**, dan **Tailwind CSS v4** untuk Tugas 2 TIF1336.

## Konfigurasi Environment

Salin templat environment terlebih dahulu (jangan pernah commit `.env`):

```bash
cp .env.example .env
```

Variabel utama:
- `NEXT_PUBLIC_API_URL` — URL API backend yang diakses browser (mis. `http://localhost:8000/api` atau `https://api-smpmuh2masaran.domain.my.id/api`).
- `API_INTERNAL_URL` — URL internal API backend untuk SSR di dalam Docker Compose (mis. `http://backend:8000/api`).
- `NEXT_PUBLIC_SITE_URL` — URL publik frontend untuk metadata.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Build & Verifikasi

```bash
npm run typecheck
npm run lint
npm run build
```

## Docker Build

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:8000/api \
  --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  -t smpmuh2masaran-frontend .
```

## Catatan Logo & Privasi

- Footer memuat atribusi wajib: *"Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0."*
- Bila ingin menampilkan berkas vektor resmi Muhammadiyah dari Wikimedia Commons, simpan di `public/images/logo-muhammadiyah.svg` dan perbarui `src/components/SiteLogo.tsx`.
- Jangan menampilkan foto wajah siswa/anak yang dapat dikenali tanpa izin tertulis.
