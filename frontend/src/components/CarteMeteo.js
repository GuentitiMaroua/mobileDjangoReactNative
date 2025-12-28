import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

const CarteMeteo = ({ ville, onPress }) => {
  const meteo = ville.meteo_actuelle;

  if (!meteo) {
    return (
      <TouchableOpacity style={styles.carte} onPress={onPress}>
        <Text style={styles.nomVille}>{ville.nom}, {ville.pays}</Text>
        <Text style={styles.chargement}>Chargement...</Text>
      </TouchableOpacity>
    );
  }

  const iconeUrl = `https://openweathermap.org/img/wn/${meteo.icone}@2x.png`;

  return (
    <TouchableOpacity style={styles.carte} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.nomVille}>{ville.nom}, {ville.pays}</Text>
        <Image source={{ uri: iconeUrl }} style={styles.icone} />
      </View>
      
      <Text style={styles.temperature}>{Math.round(meteo.temperature)}°C</Text>
      <Text style={styles.description}>{meteo.description}</Text>
      
      <View style={styles.details}>
        <Text style={styles.detailText}>💧 {meteo.humidite}%</Text>
        <Text style={styles.detailText}>💨 {meteo.vitesse_vent} m/s</Text>
        <Text style={styles.detailText}>🌡️ Ressenti: {Math.round(meteo.ressenti)}°C</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  carte: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginVertical: 10,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  nomVille: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  icone: {
    width: 60,
    height: 60,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginVertical: 5,
  },
  description: {
    fontSize: 18,
    color: '#666',
    textTransform: 'capitalize',
    marginBottom: 15,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  detailText: {
    fontSize: 14,
    color: '#888',
  },
  chargement: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default CarteMeteo;