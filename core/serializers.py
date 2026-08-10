from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers  # Import des outils DRF pour créer des serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, Beat, AudioFile, Sale, License  # On importe nos models


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Étend le JWT standard de SimpleJWT pour y embarquer des informations
    utiles au frontend (username, role, is_staff), afin d'éviter un appel
    API supplémentaire juste après le login pour savoir si l'utilisateur
    est admin ou client.

    ⚠️ Ces informations sont lisibles par n'importe qui décodant le JWT
    (le payload n'est pas chiffré, seulement signé) — jamais d'info
    sensible (mot de passe, email si confidentiel, etc.) ici.
    """

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        token['is_staff'] = user.is_staff
        return token


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User  # On lie le serializer au model User
        # Les champs qu'on veut exposer via l'API
        fields = ['id', 'username', 'email', 'role']

        # Pas de mot de passe exposé ici (sécurité)
        # Pour créer un utilisateur avec mot de passe, on utilisera un serializer spécial


class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializer pour l'inscription d'un utilisateur.
    Il transforme le JSON reçu en objet User valide.
    """

    # write_only=True → le mot de passe ne sera jamais renvoyé au client
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def validate_password(self, value):
        """
        Applique les règles définies dans AUTH_PASSWORD_VALIDATORS
        (longueur minimale, mot de passe trop courant, trop proche
        du username, uniquement numérique, etc.)
        """
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value

    def create(self, validated_data):
        """
        Cette méthode est appelée quand on fait serializer.save()
        """
        # ⚠️ IMPORTANT :
        # On ne fait JAMAIS User.objects.create() avec un mot de passe brut
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email"),
            password=validated_data["password"]  # hash automatique
        )

        return user


class BeatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Beat  # On lie au model Beat
        # Champs exposés au frontend
        fields = [
            'id',
            'title',
            'genre',
            'bpm',
            'key',
            'price_basic',
            'price_premium',
            'price_exclusive',
            'description',
            'cover_image',
            'created_at',
            'created_by',
        ]
        read_only_fields = ['created_by', 'created_at']


class AudioFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AudioFile  # Lien avec le model AudioFile
        fields = ['id', 'beat', 'file_path', 'file_type', 'duration']


class LicenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = License  # Lien avec le model License
        fields = ['id', 'user', 'beat', 'license_type', 'issued_at']
        read_only_fields = ['issued_at']  # Date automatique


class SaleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sale
        fields = [
            "id",
            "beat",
            "license_type",
            "price_paid",
            "created_at"
        ]
        read_only_fields = [
            "beat",
            "price_paid",
            "created_at"
        ]
