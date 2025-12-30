import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { villeService } from '../../src/services/api';
import WeatherIcon from '../../src/components/WeatherIcon';
import SunMoonCard from '../../src/components/SunMoonCard';
import WeekForecast from '../../src/components/WeekForecast';
import { Colors } from '../../src/constants/Colors';
import ConfirmDialog from '../../src/components/ConfirmDialog';

export default function DetailVilleScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [ville, setVille] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    chargerVille();
  }, []);

  // Auto-refresh toutes les 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      chargerVilleSilencieux();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const chargerVille = async () => {
    try {
      setLoading(true);
      const data = await villeService.getVilleById(Number(id));
      setVille(data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les détails');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const chargerVilleSilencieux = async () => {
    try {
      const data = await villeService.getVilleById(Number(id));
      setVille(data);
    } catch (error) {
      console.log('Erreur refresh silencieux');
    }
  };

  const supprimerVille = async () => {
    try {
      await villeService.supprimerVille(Number(id));
      router.push('/');
      setTimeout(() => {
        Alert.alert('Supprimée', 'La ville a été supprimée');
      }, 300);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de supprimer la ville');
    }
  };

  if (loading || !ville) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
      </View>
    );
  }

  const meteo = ville.meteo_actuelle;

  return (
    <View style={styles.container}>
      {/* Header gradient */}
      <LinearGradient
        colors={Colors.primary.gradient as any}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>{ville.nom}</Text>

          <TouchableOpacity
            onPress={() => setShowDeleteDialog(true)}
            style={styles.headerButton}
          >
            <Ionicons name="trash-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.country}>{ville.pays}</Text>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Grande icône météo et température */}
        <View style={styles.mainWeatherSection}>
          <WeatherIcon code={meteo.icone} size={120} />
          <Text style={styles.temperature}>{Math.round(meteo.temperature)}°</Text>
          <Text style={styles.description}>{meteo.description}</Text>
          <View style={styles.minMaxRow}>
            <View style={styles.minMaxItem}>
              <Ionicons name="arrow-up" size={16} color="#FFB74D" />
              <Text style={styles.minMaxText}>Max {Math.round(meteo.temperature_max)}°</Text>
            </View>
            <View style={styles.minMaxItem}>
              <Ionicons name="arrow-down" size={16} color="#64B5F6" />
              <Text style={styles.minMaxText}>Min {Math.round(meteo.temperature_min)}°</Text>
            </View>
          </View>
        </View>

        {/* Stats détaillées */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="water" size={28} color={Colors.primary.main} />
            <Text style={styles.statValue}>{meteo.humidite}%</Text>
            <Text style={styles.statLabel}>Humidité</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="speedometer" size={28} color={Colors.primary.main} />
            <Text style={styles.statValue}>{meteo.vitesse_vent}</Text>
            <Text style={styles.statLabel}>Vent (m/s)</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="analytics" size={28} color={Colors.primary.main} />
            <Text style={styles.statValue}>{meteo.pression}</Text>
            <Text style={styles.statLabel}>Pression</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="thermometer" size={28} color={Colors.primary.main} />
            <Text style={styles.statValue}>{Math.round(meteo.ressenti)}°</Text>
            <Text style={styles.statLabel}>Ressenti</Text>
          </View>
        </View>

        {/* Soleil & Lune - Afficher seulement si données disponibles */}
        {(meteo.lever_soleil || meteo.coucher_soleil) && (
          <SunMoonCard
            sunrise={meteo.lever_soleil}
            sunset={meteo.coucher_soleil}
          />
        )}

        {/* Prévisions prochains jours */}
        <WeekForecast previsions={ville.previsions || []} />

        {/* Prévisions horaires */}
        {ville.previsions && ville.previsions.length > 0 && (
          <View style={styles.forecastSection}>
            <Text style={styles.sectionTitle}>Prévisions 24h</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.forecastList}
            >
              {ville.previsions.slice(0, 8).map((prev: any, index: number) => {
                // Parser l'heure de manière robuste
                let heureStr = '';
                try {
                  if (prev.date_heure) {
                    const date = new Date(prev.date_heure);
                    if (!isNaN(date.getTime())) {
                      heureStr = `${date.getHours()}h`;
                    } else {
                      heureStr = `+${index * 3}h`;
                    }
                  } else {
                    heureStr = `+${index * 3}h`;
                  }
                } catch (e) {
                  heureStr = `+${index * 3}h`;
                }

                return (
                  <View key={index} style={styles.forecastItem}>
                    <Text style={styles.forecastTime}>{heureStr}</Text>
                    <WeatherIcon code={prev.icone || '01d'} size={40} />
                    <Text style={styles.forecastTemp}>
                      {Math.round(prev.temperature || 0)}°
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Auto-refresh indicator */}
        <View style={styles.autoRefreshInfo}>
          <Ionicons name="refresh-circle" size={16} color={Colors.text.light} />
          <Text style={styles.autoRefreshText}>
            Actualisation automatique toutes les 5 minutes
          </Text>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDeleteDialog}
        title="Supprimer cette ville ?"
        message={`Voulez-vous vraiment supprimer ${ville.nom} de votre liste ?`}
        onConfirm={() => {
          setShowDeleteDialog(false);
          supprimerVille();
        }}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.default,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  country: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  mainWeatherSection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  temperature: {
    fontSize: 72,
    fontWeight: '200',
    color: Colors.text.primary,
    letterSpacing: -4,
    marginTop: 16,
  },
  description: {
    fontSize: 20,
    color: Colors.text.secondary,
    textTransform: 'capitalize',
    fontWeight: '500',
    marginTop: 8,
  },
  minMaxRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 16,
  },
  minMaxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  minMaxText: {
    fontSize: 16,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  forecastSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 20,
    marginBottom: 16,
  },
  forecastList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  forecastItem: {
    alignItems: 'center',
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    minWidth: 80,
  },
  forecastTime: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  forecastTemp: {
    fontSize: 18,
    color: Colors.text.primary,
    fontWeight: '700',
  },
  autoRefreshInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  autoRefreshText: {
    fontSize: 13,
    color: Colors.text.light,
    fontWeight: '500',
  },
});