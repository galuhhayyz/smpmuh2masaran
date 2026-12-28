from django.db.models import F
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan, Unduhan
from .pagination import BeritaPagination
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanCreateSerializer,
    PesanKelolaSerializer,
    ProfilSerializer,
    TautanSerializer,
    UnduhanSerializer,
)


class ProfilViewSet(viewsets.GenericViewSet):
    """Menampilkan profil tunggal sekolah."""

    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]

    @extend_schema(responses=ProfilSerializer)
    def list(self, request, *args, **kwargs):
        profil = self.get_queryset().first()
        if not profil:
            return Response(
                {"detail": "Profil sekolah belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = self.get_serializer(profil)
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar pengurus dan pimpinan sekolah."""

    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar dan detail layanan atau program unggulan sekolah."""

    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar dan detail berita yang sudah terbit dan tanggal terbit <= hari ini."""

    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "ringkasan", "isi"]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.published()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar agenda sekolah dengan filter ?waktu=akan-datang|selesai."""

    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="waktu",
                description="Filter agenda: 'akan-datang' atau 'selesai'",
                required=False,
                type=str,
                enum=["akan-datang", "selesai"],
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        now = timezone.now()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=now).order_by("waktu_mulai", "id")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=now).order_by("-waktu_mulai", "-id")
        return qs


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar tautan eksternal sekolah."""

    queryset = Tautan.objects.all()
    serializer_class = TautanSerializer
    permission_classes = [AllowAny]


class UnduhanViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar dokumen unduhan aktif dan pencatatan jumlah unduhan."""

    serializer_class = UnduhanSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "tipe_file"]

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="kategori",
                description="Filter kategori unduhan: 'petunjuk_teknis', 'formulir', atau 'umum'",
                required=False,
                type=str,
                enum=[choice[0] for choice in Unduhan.Kategori.choices],
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        qs = Unduhan.objects.filter(aktif=True)
        kategori = self.request.query_params.get("kategori")
        if kategori and kategori != "semua":
            qs = qs.filter(kategori=kategori)
        return qs

    @action(detail=True, methods=["post"], url_path="unduh")
    def unduh(self, request, pk=None):
        unduhan = self.get_object()
        Unduhan.objects.filter(pk=unduhan.pk, aktif=True).update(
            jumlah_unduhan=F("jumlah_unduhan") + 1
        )
        unduhan.refresh_from_db(fields=["jumlah_unduhan"])
        download_url = (
            request.build_absolute_uri(unduhan.file.url) if unduhan.file else None
        )
        return Response(
            {
                "id": unduhan.id,
                "jumlah_unduhan": unduhan.jumlah_unduhan,
                "download_url": download_url,
            }
        )


class PesanCreateViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Endpoint publik untuk mengirim pesan atau pertanyaan."""

    queryset = Pesan.objects.all()
    serializer_class = PesanCreateSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pesan"


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    """CRUD berita khusus staf (mendukung multipart/form-data untuk unggah gambar)."""

    queryset = Berita.objects.all()
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Daftar pesan masuk dan penandaan sudah dibaca khusus staf."""

    queryset = Pesan.objects.all()
    serializer_class = PesanKelolaSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    http_method_names = ["get", "patch", "post", "head", "options"]

    @action(detail=True, methods=["post", "patch"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        serializer = self.get_serializer(pesan)
        return Response(serializer.data)
