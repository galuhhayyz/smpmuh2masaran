import os

from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def _generate_unique_slug(instance, source_text: str, slug_field: str = "slug") -> str:
    """Generate a unique slug for a model instance from source_text."""
    base_slug = slugify(source_text) or "item"
    slug = base_slug
    model_cls = instance.__class__
    counter = 1
    while model_cls.objects.filter(**{slug_field: slug}).exclude(pk=instance.pk).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1
    return slug


class Profil(models.Model):
    """Profil tunggal sekolah (hanya boleh 1 baris)."""

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=80)
    jenis = models.CharField(max_length=120)
    organisasi_induk = models.CharField(max_length=200)
    tagline = models.CharField(max_length=255, blank=True)
    tentang = models.TextField()
    sejarah = models.TextField(blank=True)
    visi = models.TextField()
    misi = models.TextField()
    alamat = models.TextField()
    telepon = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=150, blank=True)
    hero = models.ImageField(upload_to="profil/", blank=True, null=True)
    stat_1_label = models.CharField(max_length=80, blank=True)
    stat_1_nilai = models.CharField(max_length=40, blank=True)
    stat_2_label = models.CharField(max_length=80, blank=True)
    stat_2_nilai = models.CharField(max_length=40, blank=True)
    stat_3_label = models.CharField(max_length=80, blank=True)
    stat_3_nilai = models.CharField(max_length=40, blank=True)

    class Meta:
        verbose_name = "Profil Sekolah"
        verbose_name_plural = "Profil Sekolah"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Hanya diperbolehkan 1 data Profil Sekolah.")

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class Pengurus(models.Model):
    """Data pimpinan dan pengurus sekolah."""

    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50, blank=True)
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"

    def __str__(self) -> str:
        return f"{self.nama} - {self.jabatan}"


class Layanan(models.Model):
    """Program, layanan, atau fasilitas unggulan sekolah."""

    nama = models.CharField(max_length=150)
    slug = models.SlugField(max_length=170, unique=True, blank=True)
    ringkasan = models.CharField(max_length=255)
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Layanan"
        verbose_name_plural = "Layanan"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _generate_unique_slug(self, self.nama)
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def published(self):
        return self.filter(
            status=Berita.Status.TERBIT,
            tanggal_terbit__lte=timezone.localdate(),
        )


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def published(self):
        return self.get_queryset().published()


class Berita(models.Model):
    """Berita dan pengumuman sekolah."""

    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateField(default=timezone.localdate)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.DRAF,
    )

    objects = BeritaManager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _generate_unique_slug(self, self.judul)
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.judul


class Agenda(models.Model):
    """Agenda kegiatan sekolah."""

    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai", "id"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self) -> str:
        return self.nama_kegiatan


class Pesan(models.Model):
    """Pesan atau pertanyaan dari pengunjung publik."""

    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim", "-id"]
        verbose_name = "Pesan"
        verbose_name_plural = "Pesan"

    def __str__(self) -> str:
        return f"{self.subjek} ({self.nama})"


class Tautan(models.Model):
    """Tautan eksternal atau layanan terkait sekolah."""

    nama = models.CharField(max_length=120)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Tautan"
        verbose_name_plural = "Tautan"

    def __str__(self) -> str:
        return self.nama


class Unduhan(models.Model):
    """Dokumen dan file unduhan resmi sekolah."""

    class Kategori(models.TextChoices):
        PETUNJUK_TEKNIS = "petunjuk_teknis", "Petunjuk Teknis"
        FORMULIR = "formulir", "Formulir"
        UMUM = "umum", "Umum"

    judul = models.CharField(max_length=220)
    kategori = models.CharField(
        max_length=40,
        choices=Kategori.choices,
        default=Kategori.UMUM,
    )
    file = models.FileField(
        upload_to="unduhan/",
        validators=[
            FileExtensionValidator(
                allowed_extensions=[
                    "pdf",
                    "doc",
                    "docx",
                    "xls",
                    "xlsx",
                    "ppt",
                    "pptx",
                    "zip",
                    "jpg",
                    "jpeg",
                    "png",
                ]
            )
        ],
    )
    tipe_file = models.CharField(
        max_length=20,
        blank=True,
        help_text="Otomatis terisi dari ekstensi file (mis. .pdf) jika dikosongkan.",
    )
    ukuran_bytes = models.PositiveBigIntegerField(
        default=0,
        blank=True,
        help_text="Otomatis dihitung dari ukuran file jika bernilai 0.",
    )
    jumlah_unduhan = models.PositiveIntegerField(default=0)
    aktif = models.BooleanField(default=True)
    dibuat_pada = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["kategori", "-dibuat_pada", "-id"]
        verbose_name = "Unduhan"
        verbose_name_plural = "Unduhan"

    def save(self, *args, **kwargs):
        if self.file:
            _, ext = os.path.splitext(self.file.name)
            if ext:
                self.tipe_file = ext.lower()
            try:
                self.ukuran_bytes = self.file.size or 0
            except (OSError, ValueError):
                pass
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.judul
