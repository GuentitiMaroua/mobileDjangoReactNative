# 🌤️ Application Météo Multi-villes

Une application mobile moderne de consultation météorologique développée avec Django, React Native et Expo, permettant de suivre la météo actuelle et les prévisions sur 24h pour plusieurs villes.

---

## 📋 Table des matières

- [Description du projet](#-description-du-projet)
- [Fonctionnalités](#-fonctionnalités)
- [Architecture du projet](#-architecture-du-projet)
- [Technologies utilisées](#-technologies-utilisées)
- [Plan de développement](#-plan-de-développement)
- [Installation et configuration](#-installation-et-configuration)
- [Tâches réalisées](#-tâches-réalisées)
- [Prochaines étapes](#-prochaines-étapes)
- [Équipe](#-équipe)

---

## 📖 Description du projet

Cette application mobile permet aux utilisateurs de :
- Consulter la météo actuelle de plusieurs villes
- Visualiser les prévisions météorologiques sur 24 heures
- Ajouter et gérer une liste personnalisée de villes
- Actualiser les données météo en temps réel
- Profiter d'une interface moderne et intuitive

L'application utilise l'API OpenWeatherMap pour obtenir des données météorologiques précises et à jour.

---

## ✨ Fonctionnalités

### Fonctionnalités actuelles
- ✅ **Liste des villes** : Affichage de toutes les villes enregistrées avec leur météo actuelle
- ✅ **Ajout de ville** : Recherche et ajout de nouvelles villes via l'API OpenWeatherMap
- ✅ **Détails météo** : Vue détaillée avec température, humidité, pression, vitesse du vent
- ✅ **Prévisions 24h** : Prévisions météo toutes les 3 heures sur 24 heures
- ✅ **Actualisation** : Mise à jour manuelle des données météo
- ✅ **Suppression** : Retrait de villes avec confirmation élégante
- ✅ **Interface responsive** : Design adapté aux différentes tailles d'écran
- ✅ **Icônes météo** : Visualisation avec icônes OpenWeatherMap

---

## 🏗️ Architecture du projet

### Structure générale
```
meteo-app/
│
├── backend/                    # Backend Django (API REST)
│   ├── api/                   # Application Django principale
│   │   ├── migrations/       # Migrations de base de données
│   │   ├── models.py         # Modèles (Ville, Meteo, Prevision)
│   │   ├── serializers.py    # Serializers Django REST Framework
│   │   ├── views.py          # ViewSets et endpoints API
│   │   ├── urls.py           # Routes de l'API
│   │   └── weather_service.py # Service d'intégration OpenWeatherMap
│   │
│   ├── meteo_project/         # Configuration Django
│   │   ├── settings.py       # Configuration générale
│   │   ├── urls.py           # URLs principales
│   │   └── wsgi.py
│   │
│   ├── venv/                  # Environnement virtuel Python
│   ├── db.sqlite3            # Base de données SQLite
│   ├── manage.py             # Script de gestion Django
│   └── .env                  # Variables d'environnement
│
└── mobile/                    # Application mobile React Native
    ├── app/                  # Structure Expo Router
    │   ├── _layout.tsx      # Layout principal de navigation
    │   ├── index.tsx        # Écran liste des villes
    │   ├── ajouter.tsx      # Écran ajout de ville
    │   └── detail/
    │       └── [id].tsx     # Écran détails (route dynamique)
    │
    ├── src/                  # Code source organisé
    │   ├── components/      # Composants réutilisables
    │   │   ├── CarteMeteo.tsx
    │   │   ├── CartePrevision.tsx
    │   │   └── ConfirmDialog.tsx
    │   │
    │   ├── services/        # Services et API
    │   │   └── api.js       # Client Axios et appels API
    │   │
    │   └── constants/       # Configuration
    │       └── config.js    # URL de l'API
    │
    ├── assets/              # Images et ressources
    ├── node_modules/        # Dépendances Node.js
    ├── package.json         # Dépendances du projet
    └── app.json            # Configuration Expo
```

### Architecture technique

#### Backend (Django REST Framework)
```
┌─────────────────┐
│   Client App   │
└────────┬────────┘
         │ HTTP/JSON
         ▼
┌─────────────────┐
│   Django REST   │
│   Framework     │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌──────────────┐
│ SQLite │ │ OpenWeather  │
│   DB   │ │     API      │
└────────┘ └──────────────┘
```

#### Modèles de données

**Ville**
- `nom` : Nom de la ville
- `pays` : Code pays (ex: MA, FR)
- `latitude` : Latitude géographique
- `longitude` : Longitude géographique
- `date_ajout` : Date d'ajout

**Meteo**
- `ville` : Relation avec Ville (ForeignKey)
- `temperature`, `temperature_min`, `temperature_max`
- `ressenti` : Température ressentie
- `description` : Description météo
- `icone` : Code icône OpenWeather
- `humidite`, `pression`, `vitesse_vent`
- `timestamp` : Horodatage des données

**Prevision**
- `ville` : Relation avec Ville (ForeignKey)
- `timestamp` : Horodatage de la prévision
- `temperature` : Température prévue
- `description` : Description météo
- `icone` : Code icône
- `probabilite_pluie` : Probabilité de pluie (%)

#### Frontend (React Native + Expo Router)

**Navigation**
- Expo Router pour la navigation file-based
- Routes dynamiques pour les détails des villes
- Navigation stack avec headers personnalisés

**Gestion d'état**
- React Hooks (useState, useEffect, useCallback)
- useFocusEffect pour le rechargement automatique
- État local pour chaque écran

**Communication API**
- Axios pour les requêtes HTTP
- Service centralisé dans `api.js`
- Gestion des erreurs et timeouts

---

## 🛠️ Technologies utilisées

### Backend
| Technologie | Version | Rôle |
|-------------|---------|------|
| **Python** | 3.11+ | Langage de programmation |
| **Django** | 5.0 | Framework web backend |
| **Django REST Framework** | 3.14+ | API REST |
| **SQLite** | 3.x | Base de données |
| **django-cors-headers** | - | Gestion CORS |
| **python-decouple** | - | Variables d'environnement |
| **requests** | - | Appels API externes |

### Frontend
| Technologie | Version | Rôle |
|-------------|---------|------|
| **React Native** | 0.74+ | Framework mobile |
| **Expo** | SDK 51+ | Plateforme de développement |
| **Expo Router** | - | Navigation file-based |
| **TypeScript** | 5.x | Typage statique |
| **Axios** | - | Client HTTP |

### API Externe
- **OpenWeatherMap API** : Données météorologiques en temps réel

---

## 📅 Plan de développement

Notre projet a été structuré en 3 phases principales :

### **Phase 1 : Préparation et Configuration** ⏱️ Jour 1
- Installation des prérequis (Node.js, Python, Expo CLI)
- Création de la structure du projet
- Configuration de l'environnement de développement
- Inscription à OpenWeatherMap et obtention de la clé API

### **Phase 2 : Développement Backend** ⏱️ Jours 2-3
- Configuration de Django et Django REST Framework
- Création des modèles de données (Ville, Meteo, Prevision)
- Développement des serializers
- Création des endpoints API (CRUD complet)
- Intégration de l'API OpenWeatherMap
- Service de récupération des données météo
- Tests des endpoints

### **Phase 3 : Développement Frontend** ⏱️ Jours 4-7
- Configuration de React Native avec Expo Router
- Création des services API (client Axios)
- Développement des composants réutilisables
  - CarteMeteo
  - CartePrevision
  - ConfirmDialog
- Création des écrans
  - Liste des villes
  - Ajout de ville (avec recherche)
  - Détails météo avec prévisions
- Intégration avec le backend
- Design et styling de l'interface
- Tests et débogage

---

## 🚀 Installation et configuration

### Prérequis
- Python 3.11+
- Node.js 18+
- npm ou yarn
- Compte OpenWeatherMap (gratuit)

### Backend
```bash
# 1. Naviguer vers le dossier backend
cd backend

# 2. Créer et activer l'environnement virtuel
python -m venv venv
# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

# 3. Installer les dépendances
pip install django djangorestframework django-cors-headers requests python-decouple

# 4. Créer le fichier .env
echo "SECRET_KEY=votre-cle-django" > .env
echo "DEBUG=True" >> .env
echo "OPENWEATHER_API_KEY=votre-cle-openweather" >> .env

# 5. Appliquer les migrations
python manage.py migrate

# 6. Lancer le serveur
python manage.py runserver
```

### Frontend
```bash
# 1. Naviguer vers le dossier mobile
cd mobile

# 2. Installer les dépendances
npm install

# 3. Lancer l'application
npx expo start
```

### Configuration API
Modifiez `mobile/src/constants/config.js` avec l'URL de votre backend :
```javascript
export const API_URL = 'http://127.0.0.1:8000/api';
```

---

## ✅ Tâches réalisées

### Backend
- [x] Configuration initiale de Django
- [x] Création des modèles de données
- [x] Configuration de Django REST Framework
- [x] Création des serializers
- [x] Développement des ViewSets
- [x] Configuration CORS
- [x] Intégration OpenWeatherMap API
- [x] Service de recherche de villes
- [x] Service de récupération météo actuelle
- [x] Service de récupération des prévisions
- [x] Endpoint d'actualisation manuelle
- [x] Tests et validation des endpoints

### Frontend
- [x] Configuration Expo Router
- [x] Structure du projet mobile
- [x] Service API avec Axios
- [x] Composant CarteMeteo
- [x] Composant CartePrevision
- [x] Composant ConfirmDialog
- [x] Écran liste des villes
- [x] Écran ajout de ville avec recherche
- [x] Écran détails avec prévisions 24h
- [x] Fonction d'actualisation de la météo
- [x] Fonction de suppression avec confirmation
- [x] Rechargement automatique des listes
- [x] Design responsive et moderne
- [x] Gestion des erreurs
- [x] États de chargement
- [x] Logs de débogage

### Infrastructure
- [x] Configuration de la base de données SQLite
- [x] Gestion des variables d'environnement
- [x] Configuration CORS pour le développement
- [x] Structure de fichiers organisée

---

## 🔮 Prochaines étapes

### Améliorations fonctionnelles
- [ ] **Rafraîchissement automatique** : Actualiser la météo toutes les 30 minutes
- [ ] **Géolocalisation** : Détecter et ajouter automatiquement la ville actuelle
- [ ] **Notifications push** : Alertes météo (pluie, températures extrêmes)
- [ ] **Favoris** : Système de villes favorites avec étoile
- [ ] **Historique** : Graphiques des températures sur plusieurs jours
- [ ] **Recherche avancée** : Filtres par pays, région
- [ ] **Unités de mesure** : Basculer entre Celsius/Fahrenheit

### Améliorations UI/UX
- [ ] **Thème sombre** : Mode nuit pour l'application
- [ ] **Animations** : Transitions fluides entre écrans
- [ ] **Graphiques** : Courbes de température interactives
- [ ] **Widget météo** : Affichage sur l'écran d'accueil
- [ ] **Partage** : Partager la météo sur les réseaux sociaux
- [ ] **Multilingue** : Support français, anglais, arabe

### Optimisations techniques
- [ ] **Cache** : Mise en cache des données météo
- [ ] **Optimisation des images** : Compression et lazy loading
- [ ] **Tests unitaires** : Backend (Django) et Frontend (Jest)
- [ ] **CI/CD** : Pipeline d'intégration continue
- [ ] **Documentation API** : Swagger/OpenAPI
- [ ] **Authentification** : Système de comptes utilisateurs
- [ ] **Base de données** : Migration vers PostgreSQL pour production

### Déploiement
- [ ] **Backend** : Déploiement sur Heroku/Railway/AWS
- [ ] **Application mobile** : Publication sur Play Store et App Store
- [ ] **Domain** : Configuration d'un nom de domaine personnalisé
- [ ] **SSL** : Sécurisation HTTPS

---

## 👥 Équipe

**Binôme de développement**
- Développeur 1 : [Votre nom]
- Développeur 2 : [Nom de votre binôme]

**Encadrement**
- Encadrant : [Nom de votre professeur/encadrant]

**Établissement**
- [Nom de votre école/université]
- Année académique : 2024-2025

---

## 📞 Contact

Pour toute question ou suggestion concernant ce projet :
- Email : [votre.email@example.com]
- GitHub : [lien-vers-votre-repo]

---

## 📄 Licence

Ce projet est développé dans un cadre académique.

---

## 🙏 Remerciements

- **OpenWeatherMap** pour l'API météo gratuite
- **Anthropic** pour l'assistance au développement
- **Communauté Django & React Native** pour la documentation

---

**Dernière mise à jour** : 28 décembre 2025

---

## 📸 Captures d'écran

*(À ajouter : captures d'écran de votre application)*

1. **Écran liste des villes**
2. **Écran détails météo**
3. **Écran ajout de ville**
4. **Dialog de confirmation**

---

## 🐛 Problèmes connus

Aucun problème majeur identifié pour le moment.

---

## 📚 Ressources

- [Documentation Django](https://docs.djangoproject.com/)
- [Documentation React Native](https://reactnative.dev/)
- [Documentation Expo](https://docs.expo.dev/)
- [API OpenWeatherMap](https://openweathermap.org/api)