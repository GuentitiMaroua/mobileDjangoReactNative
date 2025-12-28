import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const CartePrevision = ({ prevision }) => {
  const date = new Date(prevision.timestamp);
  const heure = date.toLocaleTimeString('fr-FR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const iconeUrl = `https://openweathermap.org/img/wn/${prevision.icone}@2x.png`;

  return (
    <View style={styles.carte}>
      <Text style={styles.heure}>{heure}</Text>
      <Image source={{ uri: iconeUrl }} style={styles.icone} />
      <Text style={styles.temperature}>{Math.round(prevision.temperature)}°C</Text>
      <Text style={styles.description}>{prevision.description}</Text>
      {prevision.probabilite_pluie > 0 && (
        <Text style={styles.pluie}>💧 {Math.round(prevision.probabilite_pluie)}%</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  carte: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 15,
    marginRight: 10,
    alignItems: 'center',
    width: 120,
  },
  heure: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  icone: {
    width: 50,
    height: 50,
  },
  temperature: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginVertical: 5,
  },
  description: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  pluie: {
    fontSize: 12,
    color: '#4A90E2',
    marginTop: 5,
  },
});

export default CartePrevision;