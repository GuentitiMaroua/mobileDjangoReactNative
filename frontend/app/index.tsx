import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { villeService } from '../src/services/api';
import CarteMeteo from '../src/components/CarteMeteo';

export default function ListeVillesScreen() {
  const router = useRouter();
  const [villes, setVilles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Charger les villes à chaque fois que l'écran devient visible
  useFocusEffect(
    useCallback(() => {
      chargerVilles();
    }, [])
  );

  const chargerVilles = async () => {
    try {
      setLoading(true);
      const data = await villeService.getAllVilles();
      setVilles(data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les villes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerVilles();
    setRefreshing(false);
  };

  const allerVersDetail = (villeId: number) => {
    router.push(`/detail/${villeId}`);
  };

  const allerVersAjouter = () => {
    router.push('/ajouter');
  };

  if (loading) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (villes.length === 0) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.emptyText}>Aucune ville ajoutée</Text>
        <TouchableOpacity style={styles.addButton} onPress={allerVersAjouter}>
          <Text style={styles.addButtonText}>+ Ajouter une ville</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={villes}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }) => (
          <CarteMeteo
            ville={item}
            onPress={() => allerVersDetail(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
      <TouchableOpacity style={styles.fabButton} onPress={allerVersAjouter}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fabButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#FF6B35',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
});