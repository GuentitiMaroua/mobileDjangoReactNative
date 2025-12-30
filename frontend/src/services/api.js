import axios from 'axios';
import { API_URL } from '../constants/config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Service pour gérer les villes
export const villeService = {
  // Récupérer toutes les villes
  getAllVilles: async () => {
    try {
      const response = await api.get('/villes/');
      return response.data;
    } catch (error) {
      console.error('Erreur getAllVilles:', error);
      throw error;
    }
  },

  // Récupérer une ville par ID
  getVilleById: async (id) => {
    try {
      const response = await api.get(`/villes/${id}/`);
      return response.data;
    } catch (error) {
      console.error('Erreur getVilleById:', error);
      throw error;
    }
  },

  // Rechercher une ville
  rechercherVille: async (query) => {
    try {
      const response = await api.get(`/villes/rechercher/?q=${query}`);
      return response.data;
    } catch (error) {
      console.error('Erreur rechercherVille:', error);
      throw error;
    }
  },

  // Ajouter une ville
  ajouterVille: async (villeData) => {
    try {
      const response = await api.post('/villes/', villeData);
      return response.data;
    } catch (error) {
      console.error('Erreur ajouterVille:', error);
      throw error;
    }
  },

  // Actualiser la météo
  actualiserMeteo: async (id) => {
    try {
      console.log('🔵 Service API: actualiserMeteo appelé avec ID:', id);
      console.log('🔵 URL:', `/villes/${id}/actualiser_meteo/`);
      console.log('🔵 Envoi de la requête POST...');

      const response = await api.post(`/villes/${id}/actualiser_meteo/`);

      console.log('🔵 Réponse reçue!');
      console.log('🔵 Status:', response.status);
      console.log('🔵 Données:', response.data);
      console.log('🔵 Météo actuelle dans la réponse:', response.data?.meteo_actuelle);
      console.log('🔵 Prévisions dans la réponse:', response.data?.previsions?.length, 'prévisions');

      return response.data;
    } catch (error) {
      console.error('🔴 Erreur actualiserMeteo dans le service:', error);
      console.error('🔴 Response:', error.response);
      console.error('🔴 Data:', error.response?.data);
      throw error;
    }
  },

  // Basculer le statut favori d'une ville
  toggleFavori: async (id) => {
    try {
      console.log('⭐ Service API: toggleFavori appelé avec ID:', id);
      const response = await api.post(`/villes/${id}/toggle_favori/`);
      console.log('⭐ Favori togglé:', response.data);
      return response.data;
    } catch (error) {
      console.error('🔴 Erreur toggleFavori:', error);
      throw error;
    }
  },

  // Supprimer une ville
  supprimerVille: async (id) => {
    try {
      console.log('🔵 Service API: supprimerVille appelé avec ID:', id);
      console.log('🔵 URL de suppression:', `/villes/${id}/`);

      const response = await api.delete(`/villes/${id}/`);

      console.log('🔵 Réponse API suppression:', response);
      console.log('🔵 Status:', response.status);

      return true;
    } catch (error) {
      console.error('🔴 Erreur supprimerVille dans le service:', error);
      console.error('🔴 Response:', error.response);
      throw error;
    }
  },
};  // ← Ajout de l'accolade fermante et de la virgule

export default api;