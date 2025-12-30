from rest_framework import serializers
from .models import Ville, Meteo, Prevision


class VilleSerializer(serializers.ModelSerializer):
    """Serializer de base pour les villes"""
    class Meta:
        model = Ville
        fields = ['id', 'nom', 'pays', 'latitude', 'longitude', 'date_ajout', 'est_favori', 'ordre_affichage']
        read_only_fields = ['date_ajout']
    
    def validate_nom(self, value):
        """Valider le nom de la ville"""
        if len(value) < 2:
            raise serializers.ValidationError(
                "Le nom de la ville doit contenir au moins 2 caractères"
            )
        if len(value) > 100:
            raise serializers.ValidationError(
                "Le nom de la ville ne peut pas dépasser 100 caractères"
            )
        return value.strip()
    
    def validate_pays(self, value):
        """Valider le code pays"""
        if len(value) != 2:
            raise serializers.ValidationError(
                "Le code pays doit contenir exactement 2 caractères"
            )
        return value.upper()
    
    def validate_latitude(self, value):
        """Valider la latitude"""
        if not -90 <= value <= 90:
            raise serializers.ValidationError(
                "La latitude doit être comprise entre -90 et 90"
            )
        return value
    
    def validate_longitude(self, value):
        """Valider la longitude"""
        if not -180 <= value <= 180:
            raise serializers.ValidationError(
                "La longitude doit être comprise entre -180 et 180"
            )
        return value


class MeteoSerializer(serializers.ModelSerializer):
    """Serializer pour les données météo"""
    class Meta:
        model = Meteo
        fields = '__all__'


class PrevisionSerializer(serializers.ModelSerializer):
    """Serializer pour les prévisions"""
    class Meta:
        model = Prevision
        fields = '__all__'


class VilleDetailSerializer(serializers.ModelSerializer):
    """Serializer détaillé avec météo et prévisions"""
    meteo_actuelle = serializers.SerializerMethodField()
    previsions = PrevisionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Ville
        fields = ['id', 'nom', 'pays', 'latitude', 'longitude', 'date_ajout', 
                  'est_favori', 'ordre_affichage', 'meteo_actuelle', 'previsions']
        read_only_fields = ['date_ajout']
    
    def get_meteo_actuelle(self, obj):
        """Récupérer la météo la plus récente"""
        meteo = obj.meteos.first()
        if meteo:
            return MeteoSerializer(meteo).data
        return None