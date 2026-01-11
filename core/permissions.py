from rest_framework.permissions import BasePermission, SAFE_METHODS
from rest_framework.permissions import IsAuthenticatedOrReadOnly

class IsAdminUser(BasePermission):
    """
    Autorise l'accès uniquement aux utilisateurs admin
    """

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_staff

class IsAdminOrReadOnly(BasePermission):
    """
    - Lecture (GET) autorisée à tous
    - Écriture (POST, PUT, DELETE) réservée à l'admin
    """

    def has_permission(self, request, view):
        # Lecture : autorisée
        if request.method in SAFE_METHODS:
            return True

        # Écriture : uniquement admin
        return request.user.is_authenticated and request.user.is_staff

class IsAuthenticatedOrReadOnly(BasePermission):
    """
    - Lecture (GET) autorisée à tous
    - Écriture (POST, PUT, DELETE) réservée aux utilisateurs authentifiés
    """

    def has_permission(self, request, view):
        # Lecture : autorisée
        if request.method in SAFE_METHODS:
            return True

        # Écriture : uniquement pour les utilisateurs authentifiés
        return request.user.is_authenticated
    
class SalePermission(BasePermission):
    """
    - POST : client uniquement
    - GET  : client (ses ventes) / admin (toutes)
    - PUT / DELETE : interdit
    """

    def has_permission(self, request, view):
        if request.method in ["PUT", "PATCH", "DELETE"]:
            return False

        if request.method == "POST":
            return request.user.is_authenticated and not request.user.is_staff

        return request.user.is_authenticated
    
    #permissions for clients not admin to buy a beat with the license type they wanted to have
class CanPurchase(BasePermission):
    """
    Seul un client peut acheter
    """
    def has_permission(self, request, view):
        if request.method == "POST":
            return request.user.is_authenticated and not request.user.is_staff
        return request.user.is_authenticated

    #permission pour les utilisateurs authentifiés d'accéder aux fichiers audio

class CanAccessAudioFile(BasePermission):
    """
    - Admin → accès total
    - Preview → accès public (connecté)
    - Full → seulement si licence achetée
    """

    def has_object_permission(self, request, view, obj):
        user = request.user

        # admin → tout
        if user.is_staff:
            return True

        # Preview → autorisé à tous les utilisateurs connectés
        if obj.file_type == "preview":
            return True

        # Full → seulement si licence existe
        return License.objects.filter(
            user=user,
            beat=obj.beat
        ).exists()
