from rest_framework import serializers  # Import des outils DRF pour créer des serializers
from .models import User, Beat, AudioFile, Sale, License  # On importe nos models


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User  # On lie le serializer au model User
        # Les champs qu’on veut exposer via l’API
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
