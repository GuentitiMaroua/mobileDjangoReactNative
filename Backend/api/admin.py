from django.contrib import admin
from .models import Ville, Meteo, Prevision


@admin.register(Ville)
class VilleAdmin(admin.ModelAdmin):
    """Interface d'administration pour les villes"""
    list_display = ['nom', 'pays', 'est_favori', 'ordre_affichage', 'latitude', 'longitude', 'date_ajout']
    list_filter = ['pays', 'est_favori', 'date_ajout']
    search_fields = ['nom', 'pays']
    list_editable = ['est_favori', 'ordre_affichage']
    ordering = ['-est_favori', 'ordre_affichage', 'nom']
    date_hierarchy = 'date_ajout'
    
    fieldsets = (
        ('Informations de base', {
            'fields': ('nom', 'pays')
        }),
        ('Géolocalisation', {
            'fields': ('latitude', 'longitude'),
            'description': 'Coordonnées GPS de la ville'
        }),
        ('Préférences', {
            'fields': ('est_favori', 'ordre_affichage'),
            'description': 'Gestion des favoris et de l\'ordre d\'affichage'
        }),
    )
    
    readonly_fields = ['date_ajout']
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # En édition
            return self.readonly_fields + ['date_ajout']
        return self.readonly_fields


@admin.register(Meteo)
class MeteoAdmin(admin.ModelAdmin):
    """Interface d'administration pour les données météo"""
    list_display = ['ville', 'temperature', 'description', 'humidite', 'vitesse_vent', 'timestamp', 'date_recuperation']
    list_filter = ['ville', 'timestamp', 'date_recuperation']
    search_fields = ['ville__nom', 'description']
    date_hierarchy = 'timestamp'
    ordering = ['-timestamp']
    
    fieldsets = (
        ('Ville', {
            'fields': ('ville',)
        }),
        ('Températures', {
            'fields': ('temperature', 'temperature_min', 'temperature_max', 'ressenti'),
            'description': 'Données de température en Celsius'
        }),
        ('Conditions météorologiques', {
            'fields': ('description', 'icone'),
        }),
        ('Mesures atmosphériques', {
            'fields': ('humidite', 'pression', 'vitesse_vent'),
            'description': 'Humidité en %, pression en hPa, vent en m/s'
        }),
        ('Horodatage', {
            'fields': ('timestamp', 'date_recuperation'),
        }),
    )
    
    readonly_fields = ['date_recuperation']
    
    def has_add_permission(self, request):
        # Les données météo sont récupérées automatiquement
        return False


@admin.register(Prevision)
class PrevisionAdmin(admin.ModelAdmin):
    """Interface d'administration pour les prévisions"""
    list_display = ['ville', 'timestamp', 'temperature', 'description', 'probabilite_pluie', 'date_recuperation']
    list_filter = ['ville', 'timestamp', 'date_recuperation']
    search_fields = ['ville__nom', 'description']
    date_hierarchy = 'timestamp'
    ordering = ['timestamp']
    
    fieldsets = (
        ('Ville', {
            'fields': ('ville',)
        }),
        ('Prévision', {
            'fields': ('timestamp', 'temperature', 'description', 'icone', 'probabilite_pluie'),
        }),
        ('Métadonnées', {
            'fields': ('date_recuperation',),
        }),
    )
    
    readonly_fields = ['date_recuperation']
    
    def has_add_permission(self, request):
        # Les prévisions sont récupérées automatiquement
        return False


# Configuration personnalisée de l'admin
admin.site.site_header = "Administration Météo Multi-villes"
admin.site.site_title = "Météo Admin"
admin.site.index_title = "Bienvenue dans l'administration Météo"

