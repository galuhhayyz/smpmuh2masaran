from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from sekolah.models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan, Unduhan

User = get_user_model()


class SekolahAPITestCase(APITestCase):
    def setUp(self):
        self.profil = Profil.objects.create(
            nama="SMP Muhammadiyah 2 Masaran",
            nama_singkat="SMP Muh 2 Masaran",
            jenis="AUM Pendidikan",
            organisasi_induk="PCM Masaran",
            tagline="Unggul dan Berkemajuan",
            tentang="Profil sekolah.",
            visi="Visi sekolah.",
            misi="Misi sekolah.",
            alamat="Masaran, Sragen",
        )
        self.pengurus = Pengurus.objects.create(
            nama="Budi Santoso",
            jabatan="Kepala Sekolah",
            periode="2024-2028",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Program Tahfidz",
            ringkasan="Ringkasan tahfidz",
            deskripsi="Deskripsi tahfidz",
            urutan=1,
        )
        today = timezone.localdate()
        self.berita_terbit = Berita.objects.create(
            judul="Berita Terbit Hari Ini",
            ringkasan="Ringkasan terbit",
            isi="Isi berita terbit lengkap.",
            tanggal_terbit=today,
            status=Berita.Status.TERBIT,
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Masih Draf",
            ringkasan="Ringkasan draf",
            isi="Isi berita draf.",
            tanggal_terbit=today,
            status=Berita.Status.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Terbit Masa Depan",
            ringkasan="Ringkasan masa depan",
            isi="Isi berita masa depan.",
            tanggal_terbit=today + timedelta(days=3),
            status=Berita.Status.TERBIT,
        )
        now = timezone.now()
        self.agenda_datang = Agenda.objects.create(
            nama_kegiatan="Rapat Komite",
            waktu_mulai=now + timedelta(days=2),
            tempat="Aula",
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan="Upacara Pembukaan",
            waktu_mulai=now - timedelta(days=2),
            tempat="Lapangan",
        )
        self.tautan = Tautan.objects.create(
            nama="Muhammadiyah",
            url="https://muhammadiyah.or.id/",
            urutan=1,
        )
        self.pesan_obj = Pesan.objects.create(
            nama="Pengirim Uji",
            email="pengirim@example.com",
            subjek="Pertanyaan PPDB",
            pesan="Apakah pendaftaran peserta didik baru sudah dibuka tahun ini?",
        )

        self.regular_user = User.objects.create_user(
            username="pengguna_biasa",
            password="PasswordUji123!",
            is_staff=False,
        )
        self.staff_user = User.objects.create_user(
            username="staf_sekolah",
            password="PasswordStaf123!",
            is_staff=True,
        )

    def test_publik_endpoints_return_200(self):
        endpoints = [
            reverse("profil-list"),
            reverse("pengurus-list"),
            reverse("layanan-list"),
            reverse("layanan-detail", kwargs={"slug": self.layanan.slug}),
            reverse("berita-list"),
            reverse("berita-detail", kwargs={"slug": self.berita_terbit.slug}),
            reverse("agenda-list"),
            reverse("tautan-list"),
            reverse("schema"),
            reverse("swagger-ui"),
        ]
        for url in endpoints:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, msg=f"Gagal di {url}")

        profil_res = self.client.get(reverse("profil-list"))
        self.assertIsInstance(profil_res.data, dict)
        self.assertEqual(profil_res.data["nama"], "SMP Muhammadiyah 2 Masaran")

    def test_berita_draf_dan_masa_depan_return_404(self):
        res_draf = self.client.get(
            reverse("berita-detail", kwargs={"slug": self.berita_draf.slug})
        )
        self.assertEqual(res_draf.status_code, status.HTTP_404_NOT_FOUND)

        res_future = self.client.get(
            reverse("berita-detail", kwargs={"slug": self.berita_masa_depan.slug})
        )
        self.assertEqual(res_future.status_code, status.HTTP_404_NOT_FOUND)

        list_res = self.client.get(reverse("berita-list"))
        self.assertEqual(list_res.data["count"], 1)

    def test_agenda_filter_waktu(self):
        res_datang = self.client.get(reverse("agenda-list"), {"waktu": "akan-datang"})
        self.assertEqual(res_datang.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_datang.data), 1)
        self.assertEqual(res_datang.data[0]["nama_kegiatan"], "Rapat Komite")

        res_selesai = self.client.get(reverse("agenda-list"), {"waktu": "selesai"})
        self.assertEqual(res_selesai.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_selesai.data), 1)
        self.assertEqual(res_selesai.data[0]["nama_kegiatan"], "Upacara Pembukaan")

    def test_pesan_create_201_dan_400_validasi(self):
        url = reverse("pesan-list")
        res_invalid = self.client.post(
            url,
            {
                "nama": "Adi",
                "email": "adi@example.com",
                "subjek": "Tes",
                "pesan": "Terlalu pendek",
            },
            format="json",
        )
        self.assertEqual(res_invalid.status_code, status.HTTP_400_BAD_REQUEST)

        res_valid = self.client.post(
            url,
            {
                "nama": "Adi",
                "email": "adi@example.com",
                "subjek": "Informasi PPDB",
                "pesan": "Mohon informasi jadwal pendaftaran siswa baru tahun ajaran mendatang.",
            },
            format="json",
        )
        self.assertEqual(res_valid.status_code, status.HTTP_201_CREATED)

    def test_kelola_berita_401_tanpa_token(self):
        url = reverse("kelola-berita-list")
        res = self.client.get(url)
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_kelola_berita_403_non_staff(self):
        token_res = self.client.post(
            reverse("token_obtain_pair"),
            {"username": "pengguna_biasa", "password": "PasswordUji123!"},
            format="json",
        )
        self.assertEqual(token_res.status_code, status.HTTP_200_OK)
        access = token_res.data["access"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        res = self.client.get(reverse("kelola-berita-list"))
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_kelola_berita_201_dan_kelola_pesan_staff(self):
        token_res = self.client.post(
            reverse("token_obtain_pair"),
            {"username": "staf_sekolah", "password": "PasswordStaf123!"},
            format="json",
        )
        self.assertEqual(token_res.status_code, status.HTTP_200_OK)
        access = token_res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        # 1x1 transparent GIF bytes
        gif_bytes = (
            b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!"
            b"\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01"
            b"\x00\x00\x02\x02D\x01\x00;"
        )
        image = SimpleUploadedFile("sampul.gif", gif_bytes, content_type="image/gif")
        create_res = self.client.post(
            reverse("kelola-berita-list"),
            {
                "judul": "Berita Baru Dari Staf",
                "ringkasan": "Ringkasan berita baru.",
                "isi": "Isi lengkap berita baru dari staf.",
                "status": "terbit",
                "gambar_sampul": image,
            },
            format="multipart",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data["gambar_sampul"].startswith("http://"))

        pesan_res = self.client.patch(
            reverse("kelola-pesan-detail", kwargs={"pk": self.pesan_obj.pk}),
            {"sudah_dibaca": True},
            format="json",
        )
        self.assertEqual(pesan_res.status_code, status.HTTP_200_OK)
        self.assertTrue(pesan_res.data["sudah_dibaca"])

    def test_unduhan_list_filter_dan_counter_unduh(self):
        pdf_file = SimpleUploadedFile(
            "juknis-ppdb.pdf",
            b"%PDF-1.4 sample content for testing",
            content_type="application/pdf",
        )
        unduhan_aktif = Unduhan.objects.create(
            judul="Petunjuk Teknis PPDB 2026",
            kategori=Unduhan.Kategori.PETUNJUK_TEKNIS,
            file=pdf_file,
            aktif=True,
        )
        Unduhan.objects.create(
            judul="Dokumen Nonaktif",
            kategori=Unduhan.Kategori.UMUM,
            file=SimpleUploadedFile("arsip.pdf", b"%PDF-1.4", content_type="application/pdf"),
            aktif=False,
        )

        self.assertEqual(unduhan_aktif.tipe_file, ".pdf")
        self.assertGreater(unduhan_aktif.ukuran_bytes, 0)

        list_res = self.client.get(
            reverse("unduhan-list"),
            {"kategori": "petunjuk_teknis", "search": "PPDB"},
        )
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 1)
        self.assertEqual(list_res.data[0]["judul"], "Petunjuk Teknis PPDB 2026")
        self.assertTrue(list_res.data[0]["file"].startswith("http://"))

        unduh_res = self.client.post(
            reverse("unduhan-unduh", kwargs={"pk": unduhan_aktif.pk})
        )
        self.assertEqual(unduh_res.status_code, status.HTTP_200_OK)
        self.assertEqual(unduh_res.data["jumlah_unduhan"], 1)
        self.assertTrue(unduh_res.data["download_url"].startswith("http://"))
        unduhan_aktif.refresh_from_db()
        self.assertEqual(unduhan_aktif.jumlah_unduhan, 1)
