from django.db import models
from django.utils import timezone

class Ville(models.Model):
    """Modèle pour stocker les villes"""
    nom = models.CharField(max_length=100)
    pays = models.CharField(max_length=2)  # Code pays (ex: FR, MA, US)
    latitude = models.FloatField()
    longitude = models.FloatField()
    date_ajout = models.DateTimeField(auto_now_add=True)
    
    # Système de favoris
    est_favori = models.BooleanField(default=False)
    ordre_affichage = models.IntegerField(default=0)
    
    class Meta:
        verbose_name = "Ville"
        verbose_name_plural = "Villes"
        unique_together = ['nom', 'pays']  # Évite les doublons
        ordering = ['-est_favori', 'ordre_affichage', 'nom']  # Favoris en premier
    
    def __str__(self):
        return f"{self.nom}, {self.pays}"


class Meteo(models.Model):
    """Modèle pour stocker les données météo"""
    ville = models.ForeignKey(Ville, on_delete=models.CASCADE, related_name='meteos')
    temperature = models.FloatField()  # En Celsius
    temperature_min = models.FloatField()
    temperature_max = models.FloatField()
    ressenti = models.FloatField()  # Température ressentie
    description = models.CharField(max_length=200)
    icone = models.CharField(max_length=10)  # Code icône OpenWeather
    humidite = models.IntegerField()  # En pourcentage
    pression = models.IntegerField()  # En hPa
    vitesse_vent = models.FloatField()  # En m/s
    lever_soleil = models.IntegerField(null=True, blank=True)  # Timestamp UNIX
    coucher_soleil = models.IntegerField(null=True, blank=True)  # Timestamp UNIX
    timestamp = models.DateTimeField()
    date_recuperation = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Météo"
        verbose_name_plural = "Météos"
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.ville.nom} - {self.temperature}°C - {self.description}"


class Prevision(models.Model):
    """Modèle pour stocker les prévisions météo"""
    ville = models.ForeignKey(Ville, on_delete=models.CASCADE, related_name='previsions')
    timestamp = models.DateTimeField()
    temperature = models.FloatField()
    description = models.CharField(max_length=200)
    icone = models.CharField(max_length=10)
    probabilite_pluie = models.FloatField(default=0)  # En pourcentage
    date_recuperation = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Prévision"
        verbose_name_plural = "Prévisions"
        ordering = ['timestamp']
    
    def __str__(self):
        return f"{self.ville.nom} - {self.timestamp} - {self.temperature}°C"