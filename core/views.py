from rest_framework import viewsets, permissions  # outils DRF
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import ValidationError
from django.db.models import Q
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User, Beat, AudioFile, Sale, License
from .serializers import RegisterSerializer, UserSerializer, BeatSerializer, AudioFileSerializer, SaleSerializer, LicenseSerializer, MyTokenObtainPairSerializer
from .permissions import IsAdminOrReadOnly, IsAuthenticatedOrReadOnly, IsAdminUser, SalePermission, CanAccessAudioFile


class MyTokenObtainPairView(TokenObtainPairView):
    """
    Endpoint /api/token/ — identique à SimpleJWT, mais renvoie un JWT
    enrichi (username, role, is_staff). Voir MyTokenObtainPairSerializer.
    """
    serializer_class = MyTokenObtainPairSerializer


class RegisterView(APIView):
    """
    Endpoint d'inscription avec auto-login.
    """

    # Tout le monde peut s'inscrire
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            # 1️⃣ Création du user
            user = serializer.save()

            # 2️⃣ Génération des tokens JWT (mêmes claims enrichis que le login,
            #    pour que le frontend gère inscription et connexion de la même façon)
            refresh = MyTokenObtainPairSerializer.get_token(user)

            # 3️⃣ Réponse avec auto-login
            return Response(
                {
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                    },
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
                status=status.HTTP_201_CREATED
            )

        # Si données invalides
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()  # tous les utilisateurs
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]  # seuls les admins peuvent gerer les users


class BeatViewSet(viewsets.ModelViewSet):
    queryset = Beat.objects.all()
    serializer_class = BeatSerializer  # transformer le Model en fichier JSON
    # Catalogue public : la lecture ne doit PAS être derrière une auth,
    # sinon la vitrine est invisible pour un visiteur non connecté.
    # IsAdminOrReadOnly gère déjà : lecture = tout le monde, écriture = admin.
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        return Beat.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
        print(f"Beat ajouté par {self.request.user}")


class AudioFileViewSet(viewsets.ModelViewSet):
    """
    Gère les fichiers audio liés aux beats.

    Règle métier : l'upload (POST/PUT/DELETE) est réservé aux admins
    (beatmaker). La lecture dépend du type de fichier (preview/full)
    et de la possession d'une licence — voir CanAccessAudioFile.
    """
    serializer_class = AudioFileSerializer

    permission_classes = [
        permissions.IsAuthenticated,
        CanAccessAudioFile
    ]

    def get_queryset(self):
        """
        Détermine quels fichiers audio sont visibles.

        Règle métier (debug.md) :
        - Admin → tout
        - Preview → visible par TOUT utilisateur authentifié, peu importe
          s'il a acheté le beat ou non
        - Full → uniquement si une licence a été achetée pour ce beat

        ⚠️ Correction : la version précédente filtrait la queryset entière
        (preview inclus) par les beats déjà licenciés, ce qui cachait les
        previews à quiconque n'avait rien acheté — cassant la vitrine.
        """
        user = self.request.user

        if user.is_staff:
            queryset = AudioFile.objects.all()
        else:
            licensed_beats = License.objects.filter(user=user).values_list('beat_id', flat=True)
            queryset = AudioFile.objects.filter(
                Q(file_type='preview') | Q(beat_id__in=licensed_beats)
            )

        # Filtre optionnel par beat (utilisé par la page détail :
        # GET /api/audiofiles/?beat=<id>)
        beat_id = self.request.query_params.get('beat')
        if beat_id:
            queryset = queryset.filter(beat_id=beat_id)

        return queryset

    def perform_create(self, serializer):
        """
        Lors d'un POST (upload audio) — accessible uniquement au staff
        grâce à CanAccessAudioFile.has_permission
        """
        serializer.save()


class SaleViewSet(viewsets.ModelViewSet):
    """
    Vente d'un beat sous licence.

    Permission : SalePermission (cf. core/permissions.py)
    - POST : client ou admin
    - GET : client (ses ventes) / admin (toutes)
    - PUT/PATCH/DELETE : réservé à l'admin (jamais au client)
    """
    serializer_class = SaleSerializer
    permission_classes = [permissions.IsAuthenticated, SalePermission]

    def get_queryset(self):
        user = self.request.user

        # Admin → voit tout
        if user.is_staff:
            return Sale.objects.all()

        # Client → voit ses achats
        return Sale.objects.filter(user=user)

    def perform_create(self, serializer):
        user = self.request.user

        # 1️⃣ Données envoyées par le client
        beat_id = self.request.data.get("beat_id")
        license_type = self.request.data.get("license_type")

        if not beat_id or not license_type:
            raise ValidationError("beat_id et license_type sont requis")

        # 2️⃣ Récupération du beat
        try:
            beat = Beat.objects.get(id=beat_id)
        except Beat.DoesNotExist:
            raise ValidationError("Beat introuvable")

        # 3️⃣ Calcul du prix selon licence
        if license_type == "basic":
            price = beat.price_basic
        elif license_type == "premium":
            price = beat.price_premium
        elif license_type == "exclusive":
            price = beat.price_exclusive
        else:
            raise ValidationError("Type de licence invalide")

        # 4️⃣ Vérifier si déjà acheté
        if License.objects.filter(
            user=user,
            beat=beat,
            license_type=license_type
        ).exists():
            raise ValidationError("Licence déjà achetée")

        # 5️⃣ Création de la vente
        sale = serializer.save(
            user=user,
            beat=beat,
            price_paid=price
        )

        # 6️⃣ Création de la licence
        License.objects.create(
            user=user,
            beat=beat,
            license_type=license_type
        )

        return sale


class LicenseViewSet(viewsets.ModelViewSet):
    """
    Gère les licences (basic, premium, exclusive).

    Une licence est une preuve d'achat : elle est créée automatiquement
    par SaleViewSet.perform_create. Le client ne peut que la consulter
    (IsAdminOrReadOnly bloque déjà l'écriture aux non-admins — c'était
    déjà correct dans la version précédente).
    """

    serializer_class = LicenseSerializer

    permission_classes = [
        permissions.IsAuthenticated,
        IsAdminOrReadOnly
    ]

    def get_queryset(self):
        """
        Détermine quelles licences sont visibles
        """
        if self.request.user.is_staff:
            return License.objects.all()

        return License.objects.filter(user=self.request.user)
