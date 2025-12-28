import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { villeService } from '../../src/services/api';
import CartePrevision from '../../src/components/CartePrevision';
import ConfirmDialog from '../../src/components/ConfirmDialog';

export default function DetailVilleScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [ville, setVille] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actualisationEnCours, setActualisationEnCours] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    chargerDetailVille();
  }, []);

  const chargerDetailVille = async () => {
    try {
      setLoading(true);
      const data = await villeService.getVilleById(Number(id));
      setVille(data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les détails');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const actualiserMeteo = async () => {
  try {
    console.log('🔄 === DÉBUT ACTUALISATION MÉTÉO ===');
    console.log('🔄 ID de la ville:', id);
    console.log('🔄 Données avant actualisation:', {
      temperature: ville?.meteo_actuelle?.temperature,
      description: ville?.meteo_actuelle?.description,
      timestamp: ville?.meteo_actuelle?.timestamp,
    });
    
    setActualisationEnCours(true);
    console.log('🔄 Appel API actualiser_meteo...');
    
    const data = await villeService.actualiserMeteo(Number(id));
    
    console.log('✅ Données reçues de l\'API:', data);
    console.log('✅ Nouvelle météo:', {
      temperature: data?.meteo_actuelle?.temperature,
      description: data?.meteo_actuelle?.description,
      timestamp: data?.meteo_actuelle?.timestamp,
    });
    console.log('✅ Nombre de prévisions:', data?.previsions?.length);
    
    setVille(data);
    console.log('✅ État ville mis à jour');
    console.log('🔄 === FIN ACTUALISATION MÉTÉO ===');
    
    Alert.alert('Succès', 'Météo actualisée !');
  } catch (error: any) {
    console.error('❌ === ERREUR ACTUALISATION MÉTÉO ===');
    console.error('❌ Erreur:', error);
    console.error('❌ Message:', error.message);
    console.error('❌ Response:', error.response?.data);
    console.error('❌ Status:', error.response?.status);
    
    Alert.alert('Erreur', "Impossible d'actualiser la météo");
  } finally {
    setActualisationEnCours(false);
    console.log('🔄 Actualisation terminée (actualisationEnCours = false)');
  }
};

  const supprimerVille = () => {
    console.log('🔴 Tentative de suppression');
    setShowDeleteDialog(true);
  };

  const confirmerSuppression = async () => {
    setShowDeleteDialog(false);
    
    try {
      console.log('📡 Appel API DELETE pour ville ID:', Number(id));
      await villeService.supprimerVille(Number(id));
      console.log('✅ Ville supprimée avec succès');
      router.replace('/');
    } catch (error: any) {
      console.error('❌ Erreur lors de la suppression:', error);
      Alert.alert('Erreur', 'Impossible de supprimer la ville');
    }
  };

  const annulerSuppression = () => {
    console.log('❌ Suppression annulée');
    setShowDeleteDialog(false);
  };

  if (loading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (!ville || !ville.meteo_actuelle) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>Données non disponibles</Text>
      </View>
    );
  }

  const meteo = ville.meteo_actuelle;
  const iconeUrl = `https://openweathermap.org/img/wn/${meteo.icone}@4x.png`;

  return (
    <ScrollView style={styles.container}>
      {/* En-tête avec ville et météo actuelle */}
      <View style={styles.header}>
        <Text style={styles.nomVille}>{ville.nom}, {ville.pays}</Text>
        <Image source={{ uri: iconeUrl }} style={styles.iconeGrande} />
        <Text style={styles.temperatureGrande}>{Math.round(meteo.temperature)}°C</Text>
        <Text style={styles.description}>{meteo.description}</Text>
        <Text style={styles.ressenti}>Ressenti: {Math.round(meteo.ressenti)}°C</Text>
      </View>

      {/* Détails météo */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Min</Text>
            <Text style={styles.detailValue}>{Math.round(meteo.temperature_min)}°C</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Max</Text>
            <Text style={styles.detailValue}>{Math.round(meteo.temperature_max)}°C</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>💧 Humidité</Text>
            <Text style={styles.detailValue}>{meteo.humidite}%</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>🌬️ Vent</Text>
            <Text style={styles.detailValue}>{meteo.vitesse_vent} m/s</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>🎚️ Pression</Text>
            <Text style={styles.detailValue}>{meteo.pression} hPa</Text>
          </View>
        </View>
      </View>

      {/* Prévisions sur 24h */}
      <View style={styles.previsionsContainer}>
        <Text style={styles.sectionTitle}>Prévisions sur 24h</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {ville.previsions && ville.previsions.map((prevision: any) => (
            <CartePrevision key={prevision.id} prevision={prevision} />
          ))}
        </ScrollView>
      </View>

      {/* Boutons d'action */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.refreshButton]}
          onPress={actualiserMeteo}
          disabled={actualisationEnCours}
        >
          {actualisationEnCours ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>🔄 Actualiser</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.deleteButton]}
          onPress={supprimerVille}
        >
          <Text style={styles.buttonText}>🗑️ Supprimer</Text>
        </TouchableOpacity>
      </View>

      {/* Dialog de confirmation de suppression */}
      <ConfirmDialog
        visible={showDeleteDialog}
        title="🗑️ Supprimer la ville"
        message={`Voulez-vous vraiment supprimer ${ville.nom} de votre liste ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        onConfirm={confirmerSuppression}
        onCancel={annulerSuppression}
      />
    </ScrollView>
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
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#999',
  },
  header: {
    backgroundColor: '#4A90E2',
    paddingVertical: 30,
    alignItems: 'center',
  },
  nomVille: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  iconeGrande: {
    width: 120,
    height: 120,
  },
  temperatureGrande: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#fff',
  },
  description: {
    fontSize: 20,
    color: '#fff',
    textTransform: 'capitalize',
    marginTop: 5,
  },
  ressenti: {
    fontSize: 16,
    color: '#e0e0e0',
    marginTop: 5,
  },
  detailsContainer: {
    backgroundColor: '#fff',
    marginVertical: 15,
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
  },
  detailItem: {
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  previsionsContainer: {
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 20,
    marginBottom: 15,
  },
  buttonsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginVertical: 20,
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  refreshButton: {
    backgroundColor: '#4A90E2',
  },
  deleteButton: {
    backgroundColor: '#E74C3C',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});