import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import WeatherIcon from './WeatherIcon';
import { Colors } from '../constants/Colors';

interface WeekForecastProps {
    previsions: any[];
}

export default function WeekForecast({ previsions }: WeekForecastProps) {
    if (!previsions || previsions.length === 0) return null;

    // Grouper les prévisions par jour calendaire
    const getDailyForecasts = () => {
        const dailyMap = new Map<string, any>();

        previsions.forEach((prev) => {
            try {
                const date = new Date(prev.date_heure || prev.timestamp);
                if (isNaN(date.getTime())) return;

                // Clé unique par jour (YYYY-MM-DD)
                const dayKey = date.toISOString().split('T')[0];

                if (!dailyMap.has(dayKey)) {
                    dailyMap.set(dayKey, {
                        date: date,
                        dayName: date.toLocaleDateString('fr-FR', { weekday: 'short' }),
                        dayNumber: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
                        temps: [],
                        icones: [],
                    });
                }

                const dayData = dailyMap.get(dayKey);
                dayData.temps.push(prev.temperature || 0);
                dayData.icones.push(prev.icone || '01d');
            } catch (e) {
                // Skip invalid dates
            }
        });

        // Calculer min/max et icône dominante pour chaque jour
        const dailyForecasts = Array.from(dailyMap.values()).map((day) => {
            const max = Math.round(Math.max(...day.temps));
            const min = Math.round(Math.min(...day.temps));

            // Icône la plus fréquente du jour
            const iconCounts: Record<string, number> = {};
            day.icones.forEach((icon: string) => {
                iconCounts[icon] = (iconCounts[icon] || 0) + 1;
            });
            const mostFrequentIcon = Object.keys(iconCounts).reduce((a, b) =>
                iconCounts[a] > iconCounts[b] ? a : b
            );

            return {
                dayName: day.dayName,
                dayNumber: day.dayNumber,
                max,
                min,
                icon: mostFrequentIcon,
                fullDate: day.date,
            };
        });

        // Trier par date et limiter à 7 jours
        return dailyForecasts
            .sort((a, b) => a.fullDate.getTime() - b.fullDate.getTime())
            .slice(0, 7);
    };

    const forecasts = getDailyForecasts();
    if (forecasts.length === 0) return null;

    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>Prévisions {forecasts.length} Jours</Text>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.forecastList}
            >
                {forecasts.map((forecast, index) => (
                    <View key={index} style={styles.forecastCard}>
                        <Text style={styles.dayName}>{forecast.dayName}</Text>
                        <Text style={styles.dayNumber}>{forecast.dayNumber}</Text>
                        <WeatherIcon code={forecast.icon} size={40} />
                        <View style={styles.tempContainer}>
                            <Text style={styles.maxTemp}>{forecast.max}°</Text>
                            <Text style={styles.minTemp}>{forecast.min}°</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text.primary,
        marginBottom: 16,
        paddingHorizontal: 20,
    },
    forecastList: {
        paddingHorizontal: 16,
        gap: 12,
    },
    forecastCard: {
        alignItems: 'center',
        backgroundColor: Colors.background.card,
        borderRadius: 16,
        padding: 16,
        gap: 8,
        minWidth: 90,
    },
    dayName: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text.primary,
        textTransform: 'capitalize',
    },
    dayNumber: {
        fontSize: 12,
        color: Colors.text.secondary,
        marginBottom: 4,
    },
    tempContainer: {
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    maxTemp: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    minTemp: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.text.secondary,
    },
});
