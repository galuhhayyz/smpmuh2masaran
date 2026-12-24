from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Mengizinkan akses hanya untuk pengguna terautentikasi dengan status is_staff=True."""

    message = "Akses ditolak. Hanya akun staf yang diizinkan."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
