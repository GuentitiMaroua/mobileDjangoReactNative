from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Ville, Meteo, Prevision
from .serializers import (
    VilleSerializer, VilleDetailSerializer,
    MeteoSerializer, PrevisionSerializer
)
from .weather_service import WeatherService


class VilleViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les villes"""
    queryset = Ville.objects.all()
    serializer_class = VilleSerializer
    
    def get_serializer_class(self):
        """Utilise VilleDetailSerializer pour list et retrieve"""
        if self.action in ['list', 'retrieve']:
            return VilleDetailSerializer
        return VilleSerializer
    
    @action(detail=False, methods=['get'])
    def rechercher(self, request):
        """Recherche une ville par nom"""
        nom_ville = request.query_params.get('q', '')
        
        if not nom_ville:
            return Response(
                {'error': 'Paramètre "q" requis'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        resultats = WeatherService.rechercher_ville(nom_ville)
        return Response(resultats)
    
    @action(detail=True, methods=['post'])
    def actualiser_meteo(self, request, pk=None):
        """Actualise la météo pour une ville"""
        ville = self.get_object()
        
        # Récupérer météo actuelle
        meteo = WeatherService.obtenir_meteo_actuelle(ville)
        
        # Récupérer prévisions
        previsions = WeatherService.obtenir_previsions(ville)
        
        if meteo:
            serializer = VilleDetailSerializer(ville)
            return Response(serializer.data)
        
        return Response(
            {'error': 'Impossible de récupérer la météo'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
    @action(detail=True, methods=['post'])
    def toggle_favori(self, request, pk=None):
        """Bascule le statut favori d'une ville"""
        ville = self.get_object()
        ville.est_favori = not ville.est_favori
        ville.save()
        
        serializer = VilleDetailSerializer(ville)
        return Response(serializer.data)
    
    def create(self, request):
        """Crée une nouvelle ville et récupère sa météo"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ville = serializer.save()
        
        # Récupérer la météo immédiatement
        WeatherService.obtenir_meteo_actuelle(ville)
        WeatherService.obtenir_previsions(ville)
        
        # Utiliser VilleDetailSerializer pour la réponse
        return Response(
            VilleDetailSerializer(ville).data,
            status=status.HTTP_201_CREATED
        )