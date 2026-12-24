from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from sekolah.models import Agenda, Berita, Layanan, Pengurus, Profil, Tautan


class Command(BaseCommand):
    help = "Mengisi data awal contoh/placeholder untuk SMP Muhammadiyah 2 Masaran."

    def handle(self, *args, **options):
        if not Profil.objects.exists():
            Profil.objects.create(
                nama="SMP Muhammadiyah 2 Masaran",
                nama_singkat="SMP Muh 2 Masaran",
                jenis="AUM Pendidikan (Sekolah Menengah Pertama)",
                organisasi_induk="[BELUM TERVERIFIKASI — isi setelah wawancara]",
                tagline="Membentuk Generasi Berakhlak Mulia, Unggul, dan Berkemajuan",
                tentang=(
                    "SMP Muhammadiyah 2 Masaran merupakan Amal Usaha Muhammadiyah "
                    "di bidang pendidikan menengah pertama. [BELUM TERVERIFIKASI — "
                    "lengkapi profil setelah wawancara]"
                ),
                sejarah="[BELUM TERVERIFIKASI — isi setelah wawancara]",
                visi="[BELUM TERVERIFIKASI — isi visi resmi sekolah]",
                misi="[BELUM TERVERIFIKASI — isi misi resmi sekolah]",
                alamat="[BELUM TERVERIFIKASI — isi alamat lengkap sekolah]",
                telepon="[BELUM TERVERIFIKASI]",
                email="info@example.com",
                jam_layanan="Senin - Sabtu, 07.00 - 14.00 WIB [BELUM TERVERIFIKASI]",
                stat_1_label="Program Unggulan",
                stat_1_nilai="3+",
                stat_2_label="Ekstrakurikuler",
                stat_2_nilai="[BELUM TERVERIFIKASI]",
                stat_3_label="Tahun Berdiri",
                stat_3_nilai="[BELUM TERVERIFIKASI]",
            )
            self.stdout.write(self.style.SUCCESS("Profil awal dibuat."))

        pengurus_data = [
            {
                "nama": "Kepala Sekolah [BELUM TERVERIFIKASI]",
                "jabatan": "Kepala Sekolah",
                "periode": "2024–2028",
                "urutan": 1,
            },
            {
                "nama": "Wakil Kepala Kurikulum [BELUM TERVERIFIKASI]",
                "jabatan": "Wakil Kepala Bidang Kurikulum",
                "periode": "2024–2028",
                "urutan": 2,
            },
            {
                "nama": "Wakil Kepala Kesiswaan [BELUM TERVERIFIKASI]",
                "jabatan": "Wakil Kepala Bidang Kesiswaan",
                "periode": "2024–2028",
                "urutan": 3,
            },
        ]
        for item in pengurus_data:
            Pengurus.objects.get_or_create(
                jabatan=item["jabatan"],
                defaults=item,
            )

        layanan_data = [
            {
                "nama": "Program Tahfidz Al-Qur'an",
                "ringkasan": "Pembinaan hafalan Al-Qur'an terstruktur bagi peserta didik.",
                "deskripsi": "[BELUM TERVERIFIKASI — lengkapi detail program setelah wawancara]",
                "urutan": 1,
            },
            {
                "nama": "Kepanduan Hizbul Wathan",
                "ringkasan": "Pembentukan karakter, kemandirian, dan kepemimpinan siswa.",
                "deskripsi": "[BELUM TERVERIFIKASI — lengkapi detail kegiatan setelah wawancara]",
                "urutan": 2,
            },
            {
                "nama": "Layanan Informasi & PPDB",
                "ringkasan": "Informasi penerimaan peserta didik baru dan layanan administrasi.",
                "deskripsi": "[BELUM TERVERIFIKASI — lengkapi alur layanan setelah wawancara]",
                "urutan": 3,
            },
        ]
        for item in layanan_data:
            Layanan.objects.get_or_create(nama=item["nama"], defaults=item)

        today = timezone.localdate()
        berita_data = [
            {
                "judul": "Informasi Awal Portal SMP Muhammadiyah 2 Masaran",
                "ringkasan": "Portal web resmi dalam tahap pengembangan untuk mendukung layanan informasi sekolah.",
                "isi": (
                    "Konten ini merupakan data contoh awal untuk pengujian sistem. "
                    "[BELUM TERVERIFIKASI — perbarui dengan berita resmi sekolah]"
                ),
                "tanggal_terbit": today - timedelta(days=2),
                "status": Berita.Status.TERBIT,
            },
            {
                "judul": "Persiapan Kegiatan Semester Genap [Contoh]",
                "ringkasan": "Ringkasan informasi persiapan agenda pembelajaran semester genap.",
                "isi": (
                    "Artikel contoh kedua yang berstatus terbit untuk menguji daftar "
                    "berita dan pencarian pada REST API."
                ),
                "tanggal_terbit": today - timedelta(days=1),
                "status": Berita.Status.TERBIT,
            },
            {
                "judul": "Draf Pengumuman Internal [Contoh Draf]",
                "ringkasan": "Contoh berita berstatus draf yang tidak tampil di API publik.",
                "isi": "Konten draf ini hanya dapat diakses melalui endpoint kelola staf.",
                "tanggal_terbit": today,
                "status": Berita.Status.DRAF,
            },
        ]
        for item in berita_data:
            Berita.objects.get_or_create(judul=item["judul"], defaults=item)

        now = timezone.now()
        agenda_data = [
            {
                "nama_kegiatan": "Rapat Koordinasi Awal Semester [Contoh]",
                "waktu_mulai": now + timedelta(days=7),
                "tempat": "Aula SMP Muhammadiyah 2 Masaran [BELUM TERVERIFIKASI]",
                "keterangan": "Agenda contoh mendatang.",
            },
            {
                "nama_kegiatan": "Evaluasi Kegiatan Sekolah [Contoh Selesai]",
                "waktu_mulai": now - timedelta(days=7),
                "tempat": "Ruang Guru [BELUM TERVERIFIKASI]",
                "keterangan": "Agenda contoh yang sudah selesai.",
            },
        ]
        for item in agenda_data:
            Agenda.objects.get_or_create(
                nama_kegiatan=item["nama_kegiatan"],
                defaults=item,
            )

        tautan_data = [
            {
                "nama": "Persyarikatan Muhammadiyah",
                "url": "https://muhammadiyah.or.id/",
                "urutan": 1,
            },
            {
                "nama": "Kemendikdasmen RI",
                "url": "https://www.kemdikbud.go.id/",
                "urutan": 2,
            },
        ]
        for item in tautan_data:
            Tautan.objects.get_or_create(nama=item["nama"], defaults=item)

        self.stdout.write(self.style.SUCCESS("seed_data selesai dijalankan."))
