import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { villeService } from '../src/services/api';
import CarteMeteo from '../src/components/CarteMeteo';
import { Colors } from '../src/constants/Colors';

export default function ListeVillesScreen() {
  const router = useRouter();
  const [villes, setVilles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<'favoris' | 'az' | 'temp'>('favoris');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Charger villes au focus
  useFocusEffect(
    React.useCallback(() => {
      chargerVilles();
    }, [])
  );

  // Auto-refresh toutes les 10 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('🔄 Auto-refresh liste');
      chargerVillesSilencieux();
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Géolocalisation automatique au premier lancement
  useEffect(() => {
    detecterVilleUtilisateur();
  }, []);

  const chargerVilles = async () => {
    try {
      setLoading(true);
      const data = await villeService.getAllVilles();
      setVilles(data);
    } catch (error) {
      console.error('Erreur chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  const chargerVillesSilencieux = async () => {
    try {
      const data = await villeService.getAllVilles();
      setVilles(data);
    } catch (error) {
      console.log('Erreur refresh silencieux');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerVilles();
    setRefreshing(false);
  };

  // Géolocalisation automatique
  const detecterVilleUtilisateur = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission géolocalisation refusée');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Reverse geocoding pour obtenir le nom de la ville
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      const city = geocode[0]?.city || geocode[0]?.district;

      if (!city) return;

      // Vérifier si la ville existe déjà
      const villesExistantes = await villeService.getAllVilles();
      const villeExiste = villesExistantes.some((v: any) =>
        v.nom.toLowerCase() === city?.toLowerCase()
      );

      if (!villeExiste && city) {
        // Ajouter automatiquement la ville de l'utilisateur
        try {
          const countryCode = geocode[0]?.isoCountryCode || geocode[0]?.country?.substring(0, 2)?.toUpperCase() || 'MA';

          console.log('📍 Géolocalisation:', { city, countryCode, latitude, longitude });

          await villeService.ajouterVille({
            nom: city,
            pays: countryCode,
            latitude,
            longitude,
          });
          chargerVilles();
          console.log(`✅ Ville ajoutée automatiquement: ${city}, ${countryCode}`);
        } catch (error: any) {
          console.log('⚠️ Erreur ajout ville:', error.response?.data || error.message);
          console.log('Ville déjà existante ou erreur ajout');
        }
      }
    } catch (error) {
      console.log('Erreur géolocalisation:', error);
    }
  };

  // Toggle favori
  const toggleFavori = async (villeId: number) => {
    try {
      await villeService.toggleFavori(villeId);
      chargerVilles();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de modifier le favori');
    }
  };

  // Filtrer et trier
  const villesAffichees = React.useMemo(() => {
    let result = [...villes];

    // Recherche
    if (searchQuery) {
      result = result.filter(v =>
        v.nom.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Tri
    if (sortMode === 'favoris') {
      result.sort((a, b) => (b.est_favori ? 1 : 0) - (a.est_favori ? 1 : 0));
    } else if (sortMode === 'az') {
      result.sort((a, b) => a.nom.localeCompare(b.nom));
    } else if (sortMode === 'temp') {
      result.sort((a, b) =>
        (b.meteo_actuelle?.temperature || 0) - (a.meteo_actuelle?.temperature || 0)
      );
    }

    return result;
  }, [villes, searchQuery, sortMode]);

  const allerVersDetail = (id: number) => {
    router.push(`/detail/${id}`);
  };

  const allerVersAjouter = () => {
    router.push('/ajouter');
  };

  // Skeleton loading
  if (loading && villes.length === 0) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={Colors.primary.gradient as any}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Ma Météo</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary.main} />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </View>
    );
  }

  // Empty state
  if (villesAffichees.length === 0 && !searchQuery) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={Colors.primary.gradient as any}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Ma Météo</Text>
          <TouchableOpacity onPress={allerVersAjouter} style={styles.headerButton}>
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.emptyContainer}>
          <Ionicons name="partly-sunny-outline" size={80} color={Colors.primary.main} />
          <Text style={styles.emptyTitle}>Aucune ville</Text>
          <Text style={styles.emptySubtitle}>
            Ajoutez votre première ville pour suivre la météo
          </Text>
          <TouchableOpacity onPress={allerVersAjouter} style={styles.emptyButton}>
            <LinearGradient
              colors={Colors.primary.gradient as any}
              style={styles.emptyButtonGradient}
            >
              <Ionicons name="add-circle-outline" size={20} color="#fff" />
              <Text style={styles.emptyButtonText}>Ajouter une ville</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header avec gradient bleu */}
      <LinearGradient
        colors={Colors.primary.gradient as any}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>Ma Météo</Text>
            <TouchableOpacity onPress={allerVersAjouter} style={styles.headerButton}>
              <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Barre de recherche */}
          <View style={styles.searchContainer as any}>
            <Ionicons name="search" size={20} color={Colors.text.secondary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput as any, { outlineStyle: 'none' } as any]}
              placeholder="Rechercher une ville..."
              placeholderTextColor={Colors.text.light}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color={Colors.text.secondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Filtres de tri */}
          <View style={styles.filtersRow}>
            <TouchableOpacity
              style={[styles.filterChip, sortMode === 'favoris' && styles.filterChipActive]}
              onPress={() => setSortMode('favoris')}
            >
              <Ionicons
                name="star"
                size={16}
                color={sortMode === 'favoris' ? '#fff' : Colors.text.secondary}
              />
              <Text style={[
                styles.filterText,
                sortMode === 'favoris' && styles.filterTextActive
              ]}>
                Favoris
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, sortMode === 'az' && styles.filterChipActive]}
              onPress={() => setSortMode('az')}
            >
              <Ionicons
                name="text"
                size={16}
                color={sortMode === 'az' ? '#fff' : Colors.text.secondary}
              />
              <Text style={[
                styles.filterText,
                sortMode === 'az' && styles.filterTextActive
              ]}>
                A-Z
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, sortMode === 'temp' && styles.filterChipActive]}
              onPress={() => setSortMode('temp')}
            >
              <Ionicons
                name="thermometer"
                size={16}
                color={sortMode === 'temp' ? '#fff' : Colors.text.secondary}
              />
              <Text style={[
                styles.filterText,
                sortMode === 'temp' && styles.filterTextActive
              ]}>
                Température
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Liste des villes */}
      <FlatList
        data={villesAffichees}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(Math.min(index * 100, 500)).springify()}>
            <CarteMeteo
              ville={item}
              onPress={() => allerVersDetail(item.id)}
              onToggleFavoris={toggleFavori}
            />
          </Animated.View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary.main}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    gap: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text.primary,
  },
  clearButton: {
    padding: 4,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyButton: {
    marginTop: 16,
    borderRadius: 25,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});