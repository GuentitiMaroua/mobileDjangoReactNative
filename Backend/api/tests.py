from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Ville, Meteo, Prevision
from django.utils import timezone


class VilleAPITestCase(TestCase):
    """Tests pour l'API des villes"""
    
    def setUp(self):
        """Configuration initiale avant chaque test"""
        self.client = APIClient()
        self.ville_data = {
            'nom': 'Paris',
            'pays': 'FR',
            'latitude': 48.8566,
            'longitude': 2.3522
        }
        self.ville = Ville.objects.create(**self.ville_data)
    
    def test_liste_villes(self):
        """Test : Récupérer la liste des villes"""
        response = self.client.get('/api/villes/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['nom'], 'Paris')
    
    def test_detail_ville(self):
        """Test : Récupérer les détails d'une ville"""
        response = self.client.get(f'/api/villes/{self.ville.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['nom'], 'Paris')
        self.assertEqual(response.data['pays'], 'FR')
    
    def test_ajouter_ville(self):
        """Test : Ajouter une nouvelle ville"""
        new_ville = {
            'nom': 'London',
            'pays': 'GB',
            'latitude': 51.5074,
            'longitude': -0.1278
        }
        response = self.client.post('/api/villes/', new_ville)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Ville.objects.count(), 2)
        self.assertEqual(response.data['nom'], 'London')
    
    def test_ville_doublon(self):
        """Test : Empêcher l'ajout d'une ville en double"""
        response = self.client.post('/api/villes/', self.ville_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        # La ville existe déjà, donc toujours 1 seule ville
        self.assertEqual(Ville.objects.count(), 1)
    
    def test_validation_nom_trop_court(self):
        """Test : Validation du nom de ville trop court"""
        invalid_data = {
            'nom': 'P',  # Trop court
            'pays': 'FR',
            'latitude': 48.8566,
            'longitude': 2.3522
        }
        response = self.client.post('/api/villes/', invalid_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_validation_latitude_invalide(self):
        """Test : Validation de latitude invalide"""
        invalid_data = {
            'nom': 'TestVille',
            'pays': 'FR',
            'latitude': 100,  # Invalide (> 90)
            'longitude': 2.3522
        }
        response = self.client.post('/api/villes/', invalid_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_validation_longitude_invalide(self):
        """Test : Validation de longitude invalide"""
        invalid_data = {
            'nom': 'TestVille',
            'pays': 'FR',
            'latitude': 48.8566,
            'longitude': 200  # Invalide (> 180)
        }
        response = self.client.post('/api/villes/', invalid_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_supprimer_ville(self):
        """Test : Supprimer une ville"""
        response = self.client.delete(f'/api/villes/{self.ville.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Ville.objects.count(), 0)
    
    def test_toggle_favori(self):
        """Test : Basculer le statut favori d'une ville"""
        # Par défaut, pas favori
        self.assertFalse(self.ville.est_favori)
        
        # Toggle vers favori
        response = self.client.post(f'/api/villes/{self.ville.id}/toggle_favori/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['est_favori'])
        
        # Recharger depuis la DB
        self.ville.refresh_from_db()
        self.assertTrue(self.ville.est_favori)
        
        # Toggle à nouveau
        response = self.client.post(f'/api/villes/{self.ville.id}/toggle_favori/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data['est_favori'])
    
    def test_rechercher_ville(self):
        """Test : Rechercher une ville par nom"""
        response = self.client.get('/api/villes/rechercher/?q=Paris')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # La recherche retourne les résultats de l'API OpenWeatherMap
        # On vérifie juste que ça ne crashe pas
    
    def test_rechercher_sans_query(self):
        """Test : Rechercher sans paramètre de recherche"""
        response = self.client.get('/api/villes/rechercher/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class MeteoTestCase(TestCase):
    """Tests pour le modèle Meteo"""
    
    def setUp(self):
        self.ville = Ville.objects.create(
            nom='Paris',
            pays='FR',
            latitude=48.8566,
            longitude=2.3522
        )
    
    def test_creation_meteo(self):
        """Test : Créer une entrée météo"""
        meteo = Meteo.objects.create(
            ville=self.ville,
            temperature=20.5,
            temperature_min=18.0,
            temperature_max=23.0,
            ressenti=19.5,
            description='Ensoleillé',
            icone='01d',
            humidite=60,
            pression=1013,
            vitesse_vent=5.5,
            timestamp=timezone.now()
        )
        self.assertEqual(meteo.ville, self.ville)
        self.assertEqual(meteo.temperature, 20.5)
        self.assertIn('Paris', str(meteo))
    
    def test_suppression_cascade_meteo(self):
        """Test : Suppression en cascade des météos quand ville supprimée"""
        Meteo.objects.create(
            ville=self.ville,
            temperature=20.5,
            temperature_min=18.0,
            temperature_max=23.0,
            ressenti=19.5,
            description='Ensoleillé',
            icone='01d',
            humidite=60,
            pression=1013,
            vitesse_vent=5.5,
            timestamp=timezone.now()
        )
        self.assertEqual(Meteo.objects.count(), 1)
        
        # Supprimer la ville
        self.ville.delete()
        
        # Les météos doivent être supprimées aussi
        self.assertEqual(Meteo.objects.count(), 0)


class PrevisionTestCase(TestCase):
    """Tests pour le modèle Prevision"""
    
    def setUp(self):
        self.ville = Ville.objects.create(
            nom='Paris',
            pays='FR',
            latitude=48.8566,
            longitude=2.3522
        )
    
    def test_creation_prevision(self):
        """Test : Créer une prévision"""
        prevision = Prevision.objects.create(
            ville=self.ville,
            timestamp=timezone.now(),
            temperature=22.0,
            description='Nuageux',
            icone='02d',
            probabilite_pluie=30.0
        )
        self.assertEqual(prevision.ville, self.ville)
        self.assertEqual(prevision.probabilite_pluie, 30.0)
    
    def test_suppression_cascade_previsions(self):
        """Test : Suppression en cascade des prévisions"""
        Prevision.objects.create(
            ville=self.ville,
            timestamp=timezone.now(),
            temperature=22.0,
            description='Nuageux',
            icone='02d',
            probabilite_pluie=30.0
        )
        self.assertEqual(Prevision.objects.count(), 1)
        
        # Supprimer la ville
        self.ville.delete()
        
        # Les prévisions doivent être supprimées aussi
        self.assertEqual(Prevision.objects.count(), 0)
