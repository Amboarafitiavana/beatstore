Voici les réponses que je donnerais en tant qu'architecte du projet, en cohérence avec tout ce que nous avons construit jusqu'à présent.

1. Pourquoi SaleViewSet utilise CanPurchase au lieu de SalePermission ?

Réponse :

Ce n'est pas volontaire, c'est une amélioration à apporter.

La logique métier est différente selon les opérations :

POST → seul un client authentifié peut acheter (CanPurchase).
GET → un client ne voit que ses achats, l'admin voit toutes les ventes.
PUT / PATCH / DELETE → un achat ne doit jamais être modifié ou supprimé par un client. Seul l'administrateur peut éventuellement intervenir.

La bonne approche est donc d'utiliser une permission dédiée (SalePermission) qui gère les permissions selon la méthode HTTP.

Exemple de comportement :

Méthode	Client	Admin
GET	✅ ses achats	✅ toutes les ventes
POST	✅ acheter	✅ créer si nécessaire
PUT/PATCH	❌	✅
DELETE	❌	✅
2. LicenseViewSet doit-il exposer DELETE/PATCH aux clients ?

Réponse :

Non.

Dans notre architecture, une licence représente une preuve d'achat.

Elle est créée automatiquement après un achat réussi.

Flux prévu :

Client
   │
   ▼
Achète un beat
   │
   ▼
Création Sale
   │
   ▼
Création automatique License

Le client ne doit jamais :

créer une licence,
modifier une licence,
supprimer une licence.

Le client peut uniquement consulter les licences qu'il possède.

L'administrateur peut consulter, corriger ou supprimer exceptionnellement une licence en cas de besoin.

3. Restriction de création d'AudioFile

Réponse :

Oui.

L'upload des fichiers audio est réservé aux administrateurs (beatmaker).

Règles prévues :

Action	Client	Admin
GET preview	✅	✅
GET full	uniquement après achat	✅
POST	❌	✅
PUT	❌	✅
DELETE	❌	✅

La permission est implémentée dans AudioFileViewSet via une permission personnalisée de type :

IsAdminOrReadOnly

ou une permission spécifique dédiée aux fichiers audio.

4. Utilisation de django-cors-headers

Réponse :

Oui.

Le frontend React (Vite) est séparé du backend Django.

Pendant le développement :

Frontend
http://localhost:5173

Backend
http://127.0.0.1:8000

Configuration prévue :

INSTALLED_APPS = [
    ...
    "corsheaders",
]

Middleware :

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    ...
]

Puis :

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
]

En production :

https://beatstore.com

ou

https://app.beatstore.com
5. Gestion des secrets

Réponse :

Oui.

La stratégie prévue est :

.env

avec python-dotenv.

Exemple :

SECRET_KEY=xxxxxxxxxxxx

DEBUG=True

DB_NAME=beatstore

DB_USER=root

DB_PASSWORD=xxxxxx

DB_HOST=localhost

DB_PORT=3306

Puis :

from dotenv import load_dotenv

load_dotenv()

Les valeurs sont récupérées avec :

os.getenv(...)

Le fichier .env ne sera jamais versionné sur GitHub.

6. RegisterSerializer ne valide pas le mot de passe

Réponse :

Oui.

C'est un oubli.

Le serializer doit appeler :

validate_password()

afin de respecter les règles définies dans :

AUTH_PASSWORD_VALIDATORS

Cela garantit :

longueur minimale,
mot de passe trop courant,
trop proche du username,
uniquement numérique, etc.

Cette correction est prévue avant la mise en production.

7. Architecture prévue pour frontend/src/lib/axios.jsx

Réponse :

Une seule instance Axios sera utilisée dans toute l'application.

Architecture :

src/

lib/

axios.jsx

Responsabilités :

baseURL centralisée ;
ajout automatique du JWT dans Authorization ;
refresh automatique du token lorsqu'il expire ;
gestion globale des erreurs 401 ;
redirection vers Login si le refresh échoue.

Structure prévue :

axios instance

↓

request interceptor

↓

Bearer Access Token

↓

API

↓

401 ?

↓

Refresh Token

↓

Nouvel Access Token

↓

Retry automatique

Tous les services (beatService, saleService, authService, etc.) utiliseront cette instance unique.

8. MEDIA_URL / MEDIA_ROOT

Réponse :

Oui.

Pendant le développement, Django servira directement les fichiers médias.

Configuration prévue :

MEDIA_URL = "/media/"

MEDIA_ROOT = BASE_DIR / "media"

Dans urls.py :

from django.conf import settings
from django.conf.urls.static import static

urlpatterns += static(
    settings.MEDIA_URL,
    document_root=settings.MEDIA_ROOT,
)

En production, la stratégie évoluera :

les fichiers audio (AudioFile.file_path) seront stockés sur un service externe (Amazon S3, Cloudinary ou équivalent) pour des raisons de performances, de scalabilité et de sécurité ;
les images de couverture (Beat.cover_image) pourront également être migrées vers ce stockage externe.

Le backend conservera uniquement les références (URL ou chemins) vers ces ressources.

Vision d'ensemble de l'architecture

Le projet BeatStore suit une architecture orientée API avec séparation claire des responsabilités :

Backend : Django REST Framework (API REST, logique métier, authentification JWT, permissions, gestion des médias).
Frontend : React + Vite + Tailwind CSS, consommant exclusivement l'API REST via une instance Axios centralisée.
Base de données : MySQL.
Authentification : JWT (Access + Refresh Token).
Gestion des fichiers : Django en développement, stockage cloud prévu en production.
Gestion des secrets : .env via python-dotenv.
Sécurité : permissions personnalisées par rôle (Admin / Client), validation des mots de passe, CORS configuré explicitement, et contrôle d'accès aux ressources selon les règles métier.