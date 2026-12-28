from rest_framework import serializers

from .models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan, Unduhan


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "hero",
            "stat_1_label",
            "stat_1_nilai",
            "stat_2_label",
            "stat_2_nilai",
            "stat_3_label",
            "stat_3_nilai",
        ]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
        ]


class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
        ]
        read_only_fields = ["id"]


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class PesanCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]
        read_only_fields = ["id", "waktu_kirim"]

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError(
                "Pesan harus terdiri dari minimal 20 karakter."
            )
        return cleaned


class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = [
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
            "sudah_dibaca",
        ]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tautan
        fields = ["id", "nama", "url", "urutan"]


class UnduhanSerializer(serializers.ModelSerializer):
    kategori_label = serializers.CharField(
        source="get_kategori_display", read_only=True
    )

    class Meta:
        model = Unduhan
        fields = [
            "id",
            "judul",
            "kategori",
            "kategori_label",
            "file",
            "tipe_file",
            "ukuran_bytes",
            "jumlah_unduhan",
            "dibuat_pada",
        ]
        read_only_fields = fields
