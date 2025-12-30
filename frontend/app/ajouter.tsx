import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { villeService } from '../src/services/api';
import { Colors } from '../src/constants/Colors';

export default function AjouterVilleScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<any>(null);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      // Debounce de 500ms
      if (searchTimeout) clearTimeout(searchTimeout);

      const timeout = setTimeout(() => {
        rechercherVille();
      }, 500);

      setSearchTimeout(timeout);
    } else {
      setResults([]);
    }

    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchQuery]);

  const rechercherVille = async () => {
    try {
      setLoading(true);
      const data = await villeService.rechercherVille(searchQuery);
      setResults(data);
    } catch (error) {
      console.error('Erreur recherche:', error);
    } finally {
      setLoading(false);
    }
  };

  const ajouterVille = async (ville: any) => {
    // Empêcher double-clic
    if (loading) return;

    setLoading(true);

    try {
      const villeData = {
        nom: ville.name,
        pays: ville.country,
        latitude: ville.lat,
        longitude: ville.lon,
      };

      await villeService.ajouterVille(villeData);

      // Succès - redirection immédiate
      router.push('/');

      setTimeout(() => {
        Alert.alert('✅ Ajoutée', `${ville.name} a été ajoutée à votre liste !`);
      }, 300);
    } catch (error: any) {
      // Suppression du console.log pour éviter pollution console

      // Gestion professionnelle des erreurs
      if (error.response?.status === 400 || error.message?.includes('déjà')) {
        Alert.alert(
          '⚠️ Déjà ajoutée',
          `${ville.name} est déjà dans votre liste.`,
          [{ text: 'OK', onPress: () => router.push('/') }]
        );
      } else if (error.response?.status === 404) {
        Alert.alert('❌ Erreur', 'Service indisponible. Vérifiez votre connexion.');
      } else {
        Alert.alert('❌ Erreur', 'Impossible d\'ajouter la ville. Réessayez.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderResultItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => ajouterVille(item)}
      disabled={loading}
      activeOpacity={loading ? 1 : 0.7}
    >
      <View style={styles.resultLeft}>
        <Ionicons name="location" size={24} color={Colors.primary.main} />
        <View style={styles.resultInfo}>
          <Text style={styles.resultName}>{item.name}</Text>
          <Text style={styles.resultDetails}>
            {item.country}{item.state ? ` • ${item.state}` : ''}
          </Text>
          <Text style={styles.resultCoords}>
            {item.lat.toFixed(2)}°, {item.lon.toFixed(2)}°
          </Text>
        </View>
      </View>
      <Ionicons
        name={loading ? "checkmark-circle" : "add-circle"}
        size={32}
        color={loading ? Colors.accent.success : Colors.primary.main}
      />
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header gradient */}
      <LinearGradient
        colors={Colors.primary.gradient as any}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ajouter une ville</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Barre de recherche */}
        <View style={styles.searchContainer as any}>
          <Ionicons name="search" size={22} color={Colors.text.secondary} />
          <TextInput
            style={[styles.searchInput as any, { outlineStyle: 'none' } as any]}
            placeholder="Rechercher une ville..."
            placeholderTextColor={Colors.text.light}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={22} color={Colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Contenu */}
      <View style={styles.content}>
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary.main} />
            <Text style={styles.loadingText}>Recherche en cours...</Text>
          </View>
        )}

        {!loading && searchQuery.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons
              name="search-circle-outline"
              size={80}
              color={Colors.primary.light}
            />
            <Text style={styles.emptyTitle}>Recherchez une ville</Text>
            <Text style={styles.emptySubtitle}>
              Tapez au moins 2 caractères pour voir les suggestions
            </Text>
          </View>
        )}

        {!loading && searchQuery.length > 0 && results.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons
              name="sad-outline"
              size={80}
              color={Colors.text.light}
            />
            <Text style={styles.emptyTitle}>Aucune ville trouvée</Text>
            <Text style={styles.emptySubtitle}>
              Essayez avec un autre nom
            </Text>
          </View>
        )}

        {!loading && results.length > 0 && (
          <FlatList
            data={results}
            keyExtractor={(item, index) => `${item.name}-${index}`}
            renderItem={renderResultItem}
            contentContainerStyle={styles.resultsContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </KeyboardAvoidingView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text.primary,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  resultsContainer: {
    padding: 16,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(124, 179, 232, 0.15)',
  },
  resultLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  resultDetails: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  resultCoords: {
    fontSize: 12,
    color: Colors.text.light,
    fontWeight: '400',
  },
});