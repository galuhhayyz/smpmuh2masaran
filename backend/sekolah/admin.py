from django.contrib import admin

from .models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan, Unduhan

admin.site.site_header = "Admin Website SMP Muhammadiyah 2 Masaran"
admin.site.site_title = "Admin Website SMP Muhammadiyah 2 Masaran"
admin.site.index_title = "Pengelolaan Konten SMP Muhammadiyah 2 Masaran"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "jenis", "organisasi_induk", "telepon")
    search_fields = ("nama", "nama_singkat", "organisasi_induk", "alamat")
    list_filter = ("jenis",)

    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan", "periode")
    list_filter = ("periode",)
    ordering = ("urutan", "id")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama", "ringkasan", "deskripsi")
    list_filter = ("urutan",)
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit", "slug")
    search_fields = ("judul", "ringkasan", "isi")
    list_filter = ("status", "tanggal_terbit")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    list_filter = ("waktu_mulai",)


@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    search_fields = ("nama", "email", "subjek", "pesan")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama", "url")
    list_filter = ("urutan",)


@admin.register(Unduhan)
class UnduhanAdmin(admin.ModelAdmin):
    list_display = (
        "judul",
        "kategori",
        "tipe_file",
        "ukuran_ringkas",
        "jumlah_unduhan",
        "aktif",
        "dibuat_pada",
    )
    search_fields = ("judul", "tipe_file")
    list_filter = ("kategori", "aktif", "dibuat_pada")
    readonly_fields = ("jumlah_unduhan", "dibuat_pada")

    @admin.display(description="Ukuran")
    def ukuran_ringkas(self, obj: Unduhan) -> str:
        size = obj.ukuran_bytes or 0
        if size >= 1024 * 1024:
            return f"{size / (1024 * 1024):.2f} MB"
        if size >= 1024:
            return f"{size / 1024:.1f} KB"
        return f"{size} B"
