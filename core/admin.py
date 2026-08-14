from django.contrib import admin
from .models import User, Beat, AudioFile, License, Sale


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("id", "username", "email", "role", "is_staff")
    list_filter = ("role", "is_staff")
    search_fields = ("username", "email")


@admin.register(Beat)
class BeatAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "genre", "bpm", "price_basic", "created_by", "created_at")
    list_filter = ("genre",)
    search_fields = ("title",)


@admin.register(AudioFile)
class AudioFileAdmin(admin.ModelAdmin):
    list_display = ("id", "beat", "file_type", "duration")
    list_filter = ("file_type",)


@admin.register(License)
class LicenseAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "beat", "license_type", "issued_at")
    list_filter = ("license_type",)


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "beat", "license_type", "price_paid", "created_at")
    list_filter = ("license_type",)