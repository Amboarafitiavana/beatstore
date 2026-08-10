from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import License  # ⚠️ import manquant dans la version précédente (NameError garanti sur CanAccessAudioFile)


class IsAdminUser(BasePermission):
    """
    Autorise l'accès uniquement aux utilisateurs admin
    """

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_staff


class IsAdminOrReadOnly(BasePermission):
    """
    - Lecture (GET) autorisée à TOUT LE MONDE, y compris les visiteurs anonymes
      (nécessaire pour un catalogue public de beats).
    - Écriture (POST, PUT, PATCH, DELETE) réservée à l'admin.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.is_staff


class IsAuthenticatedOrReadOnly(BasePermission):
    """
    - Lecture (GET) autorisée à tous
    - Écriture (POST, PUT, DELETE) réservée aux utilisateurs authentifiés
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_authenticated


class SalePermission(BasePermission):
    """
    Règles métier (validées avec l'architecte, cf. debug.md) :

    Méthode      | Client            | Admin
    -------------|--------------------|-------------------
    GET          | ses achats         | toutes les ventes
    POST         | acheter            | créer si nécessaire
    PUT/PATCH    | ❌ interdit         | ✅ autorisé (correction exceptionnelle)
    DELETE       | ❌ interdit         | ✅ autorisé (annulation exceptionnelle)

    Une vente ne doit jamais être modifiée ou supprimée par un client :
    seul l'admin peut intervenir en cas de litige/erreur.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.method == "POST":
            # Un client achète pour lui-même ; un admin peut créer une vente
            # exceptionnellement (ex: régularisation), la logique de prix/licence
            # reste gérée dans SaleViewSet.perform_create.
            return True

        # GET (liste/détail), PUT, PATCH, DELETE : le filtrage fin par
        # utilisateur/objet est fait au niveau de has_object_permission
        # et de get_queryset().
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return request.user.is_staff or obj.user == request.user

        # PUT / PATCH / DELETE : réservé à l'admin uniquement
        return request.user.is_staff


class CanPurchase(BasePermission):
    """
    Permission utilisée uniquement pour restreindre qui peut déclencher
    un achat (POST) — conservée pour compatibilité, mais SaleViewSet
    utilise désormais SalePermission qui couvre l'ensemble du cycle de vie.
    """

    def has_permission(self, request, view):
        if request.method == "POST":
            return request.user.is_authenticated and not request.user.is_staff
        return request.user.is_authenticated


class CanAccessAudioFile(BasePermission):
    """
    Règles métier (validées avec l'architecte) :

    Action        | Client                     | Admin
    --------------|----------------------------|-------
    GET preview   | ✅                          | ✅
    GET full      | uniquement si licence achetée | ✅
    POST/PUT/DELETE | ❌ interdit                | ✅

    L'upload de fichiers audio (beatmaker) est réservé aux administrateurs.
    """

    def has_permission(self, request, view):
        # Écriture (upload/modif/suppression) réservée au staff.
        # La lecture (GET liste) est filtrée finement dans get_queryset().
        if request.method not in SAFE_METHODS:
            return request.user.is_authenticated and request.user.is_staff
        return request.user.is_authenticated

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
