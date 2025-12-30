import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

/**
 * Composant WeatherIcon - Vraies icônes météo professionnelles
 * Mappe les codes OpenWeatherMap vers des icônes Ionicons réalistes
 */

interface WeatherIconProps {
    code: string;           // Code OpenWeather (ex: "01d", "10n")
    size?: number;          // Taille en pixels
    color?: string;         // Couleur personnalisée
    style?: any;            // Style additionnel
}

export default function WeatherIcon({
    code,
    size = 60,
    color,
    style
}: WeatherIconProps) {

    // Mapper code OpenWeather → Icône Ionicons
    const getIconName = (weatherCode: string): keyof typeof Ionicons.glyphMap => {
        const isDay = weatherCode.endsWith('d');
        const baseCode = weatherCode.substring(0, 2);

        const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
            // Ciel dégagé
            '01': isDay ? 'sunny' : 'moon',

            // Peu nuageux
            '02': isDay ? 'partly-sunny' : 'cloudy-night',

            // Nuageux dispersé
            '03': 'cloud',

            // Très nuageux
            '04': 'cloudy',

            // Pluie faible
            '09': 'rainy',

            // Pluie
            '10': isDay ? 'rainy' : 'rainy',

            // Orage
            '11': 'thunderstorm',

            // Neige
            '13': 'snow',

            // Brouillard
            '50': 'partly-sunny', // Pas d'icône fog, on utilise partiellement ensoleillé
        };

        return iconMap[baseCode] || 'cloud';
    };

    // Obtenir couleur selon type météo
    const getIconColor = (weatherCode: string): string => {
        if (color) return color;

        const baseCode = weatherCode.substring(0, 2);
        const isDay = weatherCode.endsWith('d');

        const colorMap: Record<string, string> = {
            '01': isDay ? Colors.weatherIcons.sun : Colors.weatherIcons.moon,
            '02': isDay ? Colors.weatherIcons.sun : Colors.weatherIcons.moon,
            '03': Colors.weatherIcons.cloud,
            '04': Colors.weatherIcons.cloud,
            '09': Colors.weatherIcons.rain,
            '10': Colors.weatherIcons.rain,
            '11': Colors.weatherIcons.thunder,
            '13': Colors.weatherIcons.snow,
            '50': Colors.weatherIcons.wind,
        };

        return colorMap[baseCode] || Colors.primary.main;
    };

    const iconName = getIconName(code);
    const iconColor = getIconColor(code);

    return (
        <View style={[styles.container, style]}>
            <Ionicons
                name={iconName}
                size={size}
                color={iconColor}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
