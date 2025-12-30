import requests
from django.conf import settings
from decouple import config
from datetime import datetime
from .models import Ville, Meteo, Prevision


class WeatherService:
    """Service pour interagir avec l'API OpenWeatherMap"""
    
    BASE_URL = "https://api.openweathermap.org/data/2.5"
    API_KEY = config('OPENWEATHER_API_KEY', default='')
    
    @classmethod
    def rechercher_ville(cls, nom_ville):
        """Recherche une ville par nom"""
        url = f"http://api.openweathermap.org/geo/1.0/direct"
        params = {
            'q': nom_ville,
            'limit': 5,
            'appid': cls.API_KEY
        }
        
        try:
            response = requests.get(url, params=params)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Erreur lors de la recherche de ville: {e}")
            return []
    
    @classmethod
    def obtenir_meteo_actuelle(cls, ville):
        """Récupère la météo actuelle pour une ville"""
        url = f"{cls.BASE_URL}/weather"
        params = {
            'lat': ville.latitude,
            'lon': ville.longitude,
            'appid': cls.API_KEY,
            'units': 'metric',
            'lang': 'fr'
        }
        
        try:
            response = requests.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            # Créer ou mettre à jour la météo
            meteo, created = Meteo.objects.update_or_create(
                ville=ville,
                timestamp=datetime.fromtimestamp(data['dt']),
                defaults={
                    'temperature': data['main']['temp'],
                    'temperature_min': data['main']['temp_min'],
                    'temperature_max': data['main']['temp_max'],
                    'ressenti': data['main']['feels_like'],
                    'description': data['weather'][0]['description'],
                    'icone': data['weather'][0]['icon'],
                    'humidite': data['main']['humidity'],
                    'pression': data['main']['pressure'],
                    'vitesse_vent': data['wind']['speed'],
                    'lever_soleil': data.get('sys', {}).get('sunrise'),
                    'coucher_soleil': data.get('sys', {}).get('sunset'),
                }
            )
            
            return meteo
            
        except requests.exceptions.RequestException as e:
            print(f"Erreur lors de la récupération de la météo: {e}")
            return None
    
    @classmethod
    def obtenir_previsions(cls, ville):
        """Récupère les prévisions sur 5 jours pour une ville"""
        url = f"{cls.BASE_URL}/forecast"
        params = {
            'lat': ville.latitude,
            'lon': ville.longitude,
            'appid': cls.API_KEY,
            'units': 'metric',
            'lang': 'fr',
            'cnt': 40  # 40 périodes de 3h = 5 jours
        }
        
        try:
            response = requests.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            # Supprimer les anciennes prévisions
            Prevision.objects.filter(ville=ville).delete()
            
            # Créer les nouvelles prévisions
            previsions = []
            for item in data['list']:
                prevision = Prevision.objects.create(
                    ville=ville,
                    timestamp=datetime.fromtimestamp(item['dt']),
                    temperature=item['main']['temp'],
                    description=item['weather'][0]['description'],
                    icone=item['weather'][0]['icon'],
                    probabilite_pluie=item.get('pop', 0) * 100
                )
                previsions.append(prevision)
            
            return previsions
            
        except requests.exceptions.RequestException as e:
            print(f"Erreur lors de la récupération des prévisions: {e}")
            return []