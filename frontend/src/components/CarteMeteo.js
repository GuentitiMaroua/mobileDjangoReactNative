import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import WeatherIcon from './WeatherIcon';
import { Colors, getWeatherGradient } from '../constants/Colors';

export default function CarteMeteo({ ville, onPress, onToggleFavoris }) {
  if (!ville?.meteo_actuelle) return null;

  const meteo = ville.meteo_actuelle;
  const isDay = meteo.icone?.endsWith('d') !== false;

  // Gradient selon conditions météo
  const gradientColors = getWeatherGradient(meteo.description, isDay);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Header avec nom ville et favori */}
        <View style={styles.header}>
          <View style={styles.cityInfo}>
            <Text style={styles.cityName}>{ville.nom}</Text>
            <Text style={styles.country}>{ville.pays}</Text>
          </View>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavoris(ville.id);
            }}
            style={styles.favoriteButton}
          >
            <Ionicons
              name={ville.est_favori ? 'star' : 'star-outline'}
              size={24}
              color="#FDB813"
            />
          </TouchableOpacity>
        </View>

        {/* Météo principale */}
        <View style={styles.mainWeather}>
          <WeatherIcon code={meteo.icone} size={70} />

          <View style={styles.tempSection}>
            <Text style={styles.temperature}>{Math.round(meteo.temperature)}°</Text>
            <Text style={styles.description}>{meteo.description}</Text>
          </View>
        </View>

        {/* Stats rapides */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="water" size={16} color="rgba(255,255,255,0.9)" />
            <Text style={styles.statText}>{meteo.humidite}%</Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons name="speedometer" size={16} color="rgba(255,255,255,0.9)" />
            <Text style={styles.statText}>{meteo.vitesse_vent} m/s</Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons name="arrow-up" size={16} color="#FFB74D" />
            <Text style={styles.statText}>{Math.round(meteo.temperature_max)}°</Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons name="arrow-down" size={16} color="#64B5F6" />
            <Text style={styles.statText}>{Math.round(meteo.temperature_min)}°</Text>
          </View>
        </View>

        {/* Mini prévisions (3 prochaines heures) */}
        {ville.previsions && ville.previsions.length > 0 && (
          <View style={styles.forecastMini}>
            {ville.previsions.slice(0, 3).map((prev, index) => {
              // Parser l'heure de manière robuste
              let heureStr = '';
              try {
                if (prev.date_heure) {
                  const date = new Date(prev.date_heure);
                  if (!isNaN(date.getTime())) {
                    heureStr = `${date.getHours()}h`;
                  } else {
                    heureStr = `+${(index + 1) * 3}h`;
                  }
                } else {
                  heureStr = `+${(index + 1) * 3}h`;
                }
              } catch (e) {
                heureStr = `+${(index + 1) * 3}h`;
              }

              return (
                <View key={index} style={styles.forecastItem}>
                  <Text style={styles.forecastTime}>{heureStr}</Text>
                  <WeatherIcon code={prev.icone || '01d'} size={24} />
                  <Text style={styles.forecastTemp}>
                    {Math.round(prev.temperature || 0)}°
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cityInfo: {
    flex: 1,
  },
  cityName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  country: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainWeather: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  tempSection: {
    alignItems: 'flex-end',
  },
  temperature: {
    fontSize: 56,
    fontWeight: '200',
    color: '#fff',
    letterSpacing: -3,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textTransform: 'capitalize',
    fontWeight: '500',
    marginTop: -4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600',
  },
  forecastMini: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  forecastItem: {
    alignItems: 'center',
    gap: 6,
  },
  forecastTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  forecastTemp: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '700',
  },
});