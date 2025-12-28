from rest_framework import serializers
from .models import Ville, Meteo, Prevision


class VilleSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Ville"""
    meteo_actuelle = serializers.SerializerMethodField()
    
    class Meta:
        model = Ville
        fields = ['id', 'nom', 'pays', 'latitude', 'longitude', 'date_ajout', 'meteo_actuelle']
        read_only_fields = ['id', 'date_ajout']
    
    def get_meteo_actuelle(self, obj):
        """Récupère la météo la plus récente"""
        meteo = obj.meteos.first()
        if meteo:
            return {
                'id': meteo.id,
                'temperature': meteo.temperature,
                'temperature_min': meteo.temperature_min,
                'temperature_max': meteo.temperature_max,
                'ressenti': meteo.ressenti,
                'description': meteo.description,
                'icone': meteo.icone,
                'humidite': meteo.humidite,
                'pression': meteo.pression,
                'vitesse_vent': meteo.vitesse_vent,
                'timestamp': meteo.timestamp,
            }
        return None


class MeteoSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Météo"""
    ville = VilleSerializer(read_only=True)
    
    class Meta:
        model = Meteo
        fields = [
            'id', 'ville', 'temperature', 'temperature_min', 'temperature_max',
            'ressenti', 'description', 'icone', 'humidite', 'pression',
            'vitesse_vent', 'timestamp', 'date_recuperation'
        ]
        read_only_fields = ['id', 'date_recuperation']


class PrevisionSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Prévision"""
    class Meta:
        model = Prevision
        fields = [
            'id', 'timestamp', 'temperature', 'description',
            'icone', 'probabilite_pluie'
        ]
        read_only_fields = ['id']


class VilleDetailSerializer(serializers.ModelSerializer):
    """Serializer détaillé avec météo et prévisions"""
    meteo_actuelle = serializers.SerializerMethodField()
    previsions = PrevisionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Ville
        fields = ['id', 'nom', 'pays', 'latitude', 'longitude', 'meteo_actuelle', 'previsions']
    
    def get_meteo_actuelle(self, obj):
        """Récupère la météo la plus récente"""
        meteo = obj.meteos.first()
        if meteo:
            return MeteoSerializer(meteo).data
        return None