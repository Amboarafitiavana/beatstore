from django.contrib.auth.models import AbstractUser
from django.db import models


# -------------------------------
# USER MODEL
# -------------------------------
class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('client', 'Client'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='client')

    def __str__(self):
        return f"{self.username} ({self.role})"


# -------------------------------
# BEAT MODEL
# -------------------------------
class Beat(models.Model):
    title = models.CharField(max_length=255)
    genre = models.CharField(max_length=50)
    bpm = models.IntegerField()
    key = models.CharField(max_length=10)
    price_basic = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    price_premium = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    price_exclusive = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    description = models.TextField()
    cover_image = models.ImageField(upload_to='covers/', null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='beats_created')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.genre})"

    # Méthode pour récupérer le prix selon type de licence
    def get_price(self, license_type):
        if license_type == 'basic':
            return self.price_basic
        elif license_type == 'premium':
            return self.price_premium
        elif license_type == 'exclusive':
            return self.price_exclusive
        return 0.0


# -------------------------------
# AUDIO FILE MODEL
# -------------------------------
class AudioFile(models.Model):
    FILE_TYPE_CHOICES = (
        ('preview', 'Preview'),
        ('full', 'Full'),
    )
    beat = models.ForeignKey(Beat, related_name='audio_files', on_delete=models.CASCADE)
    file_path = models.FileField(upload_to='beats/')
    file_type = models.CharField(max_length=10, choices=FILE_TYPE_CHOICES)
    duration = models.FloatField()

    def __str__(self):
        return f"{self.beat.title} - {self.file_type}"


# -------------------------------
# LICENSE MODEL
# -------------------------------
class License(models.Model):
    LICENSE_CHOICES = (
        ('basic', 'Basic'),
        ('premium', 'Premium'),
        ('exclusive', 'Exclusive'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='licenses')
    beat = models.ForeignKey(Beat, on_delete=models.CASCADE, related_name='licenses')
    license_type = models.CharField(max_length=20, choices=LICENSE_CHOICES)
    issued_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'beat', 'license_type')  # Un user ne peut posséder qu'une licence du même type pour un beat

    def __str__(self):
        return f"{self.user.username} - {self.license_type} ({self.beat.title})"


# -------------------------------
# SALE MODEL
# -------------------------------
class Sale(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sales')
    beat = models.ForeignKey(Beat, on_delete=models.CASCADE, related_name='sales')
    license_type = models.CharField(max_length=20)
    price_paid = models.DecimalField(max_digits=10, decimal_places=2)  # Prix payé au moment de l'achat
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'beat', 'license_type')  # Un user ne peut acheter la même licence qu'une seule fois
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.license_type} ({self.beat.title})"
