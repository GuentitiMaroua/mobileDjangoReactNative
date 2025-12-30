/**
 * Système de couleurs professionnel - Design bleu doux et clair
 * Optimisé pour une application météo moderne et élégante
 */

const Colors = {
  // Couleurs principales - Bleu doux et pastel
  primary: {
    main: '#7CB3E8',           // Bleu principal doux
    light: '#A8D0EF',          // Bleu clair
    lighter: '#C9E3F5',        // Bleu très clair
    dark: '#5B97CF',           // Bleu foncé
    gradient: ['#7CB3E8', '#A8D0EF'], // Gradient bleu doux
  },

  // Backgrounds - Tons clairs et aérés  
  background: {
    default: '#F5F9FC',        // Fond principal très clair
    card: '#FFFFFF',           // Cartes blanches
    gradient: ['#E8F4FD', '#F5F9FC'], // Gradient fond
    cardGradient: ['#FFFFFF', '#F8FCFF'], // Gradient carte
  },

  // Gradients spéciaux pour cartes météo
  weather: {
    sunny: ['#FFE5B4', '#FFD98E'],      // Ensoleillé - jaune doux
    cloudy: ['#D6E4F0', '#C9DCEA'],     // Nuageux - gris bleuté
    rainy: ['#91C4E8', '#7CB3E8'],      // Pluvieux - bleu pluie visible
    stormy: ['#6B97C8', '#5B8ABE'],     // Orageux - bleu foncé
    snowy: ['#E8F1F5', '#D9E8EE'],      // Neigeux - blanc bleuté
    night: ['#4A5F7F', '#5B748F'],      // Nuit - bleu nuit
  },

  // Textes - Hiérarchie claire
  text: {
    primary: '#2C3E50',        // Texte principal
    secondary: '#5A6C7D',      // Texte secondaire
    light: '#8B9BA8',          // Texte clair
    white: '#FFFFFF',          // Texte blanc
    disabled: '#B0BEC5',       // Texte désactivé
  },

  // Accents et états
  accent: {
    success: '#81C784',        // Vert doux succès
    warning: '#FFB74D',        // Orange doux warning
    error: '#E57373',          // Rouge doux erreur
    info: '#64B5F6',           // Bleu info
  },

  // Ombres et elevations
  shadows: {
    card: 'rgba(124, 179, 232, 0.08)',
    light: 'rgba(124, 179, 232, 0.04)',
    medium: 'rgba(124, 179, 232, 0.12)',
    strong: 'rgba(124, 179, 232, 0.20)',
  },

  // Overlays et transparences
  overlay: {
    light: 'rgba(255, 255, 255, 0.9)',
    medium: 'rgba(255, 255, 255, 0.7)',
    dark: 'rgba(0, 0, 0, 0.3)',
    gradient: 'linear-gradient(180deg, rgba(124, 179, 232, 0) 0%, rgba(124, 179, 232, 0.1) 100%)',
  },

  // Températures (pour graphiques)
  temperature: {
    veryHot: '#FF6B6B',        // > 30°C
    hot: '#FFA07A',            // 25-30°C
    warm: '#FFD93D',           // 20-25°C
    mild: '#6BCF7F',           // 15-20°C
    cool: '#4ECDC4',           // 10-15°C
    cold: '#45B7D1',           // 5-10°C
    veryCold: '#5B8DEE',       // < 5°C
  },

  // Icônes météo (couleurs d'accentuation)
  weatherIcons: {
    sun: '#FDB813',            // Soleil - jaune doré
    moon: '#E8E8E8',           // Lune - gris clair
    cloud: '#B0BEC5',          // Nuage - gris
    rain: '#64B5F6',           // Pluie - bleu
    snow: '#E3F2FD',           // Neige - bleu très clair
    wind: '#90CAF9',           // Vent - bleu clair
    thunder: '#9575CD',        // Orage - violet
  },
};

// Fonction helper pour obtenir gradient selon température
export const getTemperatureGradient = (temp: number): string[] => {
  if (temp >= 30) return ['#FF6B6B', '#FF8E8E'];
  if (temp >= 25) return ['#FFA07A', '#FFB69A'];
  if (temp >= 20) return ['#FFD93D', '#FFE066'];
  if (temp >= 15) return ['#6BCF7F', '#8FD9A3'];
  if (temp >= 10) return ['#4ECDC4', '#71D9D0'];
  if (temp >= 5) return ['#45B7D1', '#6BC7DD'];
  return ['#5B8DEE', '#7BA3F2'];
};

// Fonction helper pour obtenir gradient selon condition météo
export const getWeatherGradient = (condition: string, isDay: boolean): string[] => {
  const cond = condition.toLowerCase();

  if (cond.includes('clear') || cond.includes('sunny')) {
    return isDay ? Colors.weather.sunny : Colors.weather.night;
  }
  if (cond.includes('cloud')) {
    return Colors.weather.cloudy;
  }
  if (cond.includes('rain') || cond.includes('drizzle')) {
    return Colors.weather.rainy;
  }
  if (cond.includes('thunder') || cond.includes('storm')) {
    return Colors.weather.stormy;
  }
  if (cond.includes('snow')) {
    return Colors.weather.snowy;
  }

  return isDay ? Colors.primary.gradient : Colors.weather.night;
};

export { Colors };
