from django.urls import path, include
from rest_framework import routers
from .views import RegisterView, UserViewSet, BeatViewSet, AudioFileViewSet, SaleViewSet, LicenseViewSet, MyTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView  # JWT endpoints

# Router DRF : génère automatiquement les routes pour chaque ViewSet
router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'beats', BeatViewSet, basename='beats')
router.register(r'audiofiles', AudioFileViewSet, basename='audiofiles')
router.register(r'sales', SaleViewSet, basename='sales')
router.register(r'licenses', LicenseViewSet, basename='licenses')

urlpatterns = [
    path('api/', include(router.urls)),  # toutes les routes générées par le router
    # ⚠️ déplacé sous api/ (était hors préfixe auparavant) pour rester cohérent
    # avec la baseURL de l'instance Axios frontend (.../api/)
    path('api/register/', RegisterView.as_view(), name='register'),
    path('api/token/', MyTokenObtainPairView.as_view(), name='token_obtain_pair'),  # login JWT enrichi
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),  # refresh JWT
]
