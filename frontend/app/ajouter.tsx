import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { villeService } from '../src/services/api';

export default function AjouterVilleScreen() {
  const router = useRouter();
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [ajoutEnCours, setAjoutEnCours] = useState(false);

  const rechercherVille = async () => {
    if (recherche.trim().length < 2) {
      Alert.alert('Attention', 'Entrez au moins 2 caractères');
      return;
    }

    try {
      setLoading(true);
      const data = await villeService.rechercherVille(recherche);
      
      if (data.length === 0) {
        Alert.alert('Aucun résultat', 'Aucune ville trouvée avec ce nom');
      }
      
      setResultats(data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de rechercher la ville');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const ajouterVille = async (ville: any) => {
    try {
      setAjoutEnCours(true);
      
      const villeData = {
        nom: ville.name,
        pays: ville.country,
        latitude: ville.lat,
        longitude: ville.lon,
      };

      await villeService.ajouterVille(villeData);
      Alert.alert('Succès', `${ville.name} ajoutée avec succès !`);
      router.back();
    } catch (error: any) {
      if (error.response?.status === 400) {
        Alert.alert('Erreur', 'Cette ville existe déjà');
      } else {
        Alert.alert('Erreur', "Impossible d'ajouter la ville");
      }
      console.error(error);
    } finally {
      setAjoutEnCours(false);
    }
  };

  const renderResultat = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.resultatItem}
      onPress={() => ajouterVille(item)}
      disabled={ajoutEnCours}
    >
      <View style={styles.resultatInfo}>
        <Text style={styles.resultatNom}>{item.name}</Text>
        <Text style={styles.resultatPays}>
          {item.country} {item.state ? `• ${item.state}` : ''}
        </Text>
        <Text style={styles.resultatCoords}>
          📍 {item.lat.toFixed(2)}, {item.lon.toFixed(2)}
        </Text>
      </View>
      <Text style={styles.ajouterIcon}>+</Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Entrez le nom d'une ville..."
          value={recherche}
          onChangeText={setRecherche}
          onSubmitEditing={rechercherVille}
          autoCapitalize="words"
          returnKeyType="search"
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={rechercherVille}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.searchButtonText}>🔍</Text>
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Recherche en cours...</Text>
        </View>
      ) : resultats.length > 0 ? (
        <FlatList
          data={resultats}
          keyExtractor={(item, index) => `${item.lat}-${item.lon}-${index}`}
          renderItem={renderResultat}
          contentContainerStyle={styles.listeResultats}
        />
      ) : (
        <View style={styles.centeredContainer}>
          <Text style={styles.emptyText}>
            {recherche.length > 0
              ? 'Aucun résultat. Essayez un autre nom.'
              : "🌍 Recherchez une ville pour l'ajouter"}
          </Text>
        </View>
      )}

      {ajoutEnCours && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.overlayText}>Ajout en cours...</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  searchButton: {
    width: 50,
    height: 50,
    backgroundColor: '#4A90E2',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  searchButtonText: {
    fontSize: 24,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  listeResultats: {
    padding: 10,
  },
  resultatItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginVertical: 5,
    marginHorizontal: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  resultatInfo: {
    flex: 1,
  },
  resultatNom: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  resultatPays: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
  resultatCoords: {
    fontSize: 12,
    color: '#999',
    marginTop: 3,
  },
  ajouterIcon: {
    fontSize: 32,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
  },
});