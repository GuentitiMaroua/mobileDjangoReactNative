import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

interface SunMoonCardProps {
    sunrise?: number;  // timestamp
    sunset?: number;   // timestamp
}

export default function SunMoonCard({ sunrise, sunset }: SunMoonCardProps) {
    // Formater les heures
    const formatTime = (timestamp?: number) => {
        if (!timestamp) return '--:--';
        const date = new Date(timestamp * 1000);
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    };

    // Calculer durée du jour
    const getDayDuration = () => {
        if (!sunrise || !sunset) return '--h --min';
        const duration = sunset - sunrise;
        const hours = Math.floor(duration / 3600);
        const minutes = Math.floor((duration % 3600) / 60);
        return `${hours}h ${minutes}min`;
    };

    // Calculer phase de lune (approximation)
    const getMoonPhase = () => {
        const date = new Date();
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();

        // Algorithme simple de phase lunaire
        let c = 0;
        let e = 0;
        let jd = 0;
        let b = 0;

        if (month < 3) {
            const yearAdjusted = year - 1;
            const monthAdjusted = month + 12;
            c = yearAdjusted / 100;
            e = 2 - c + Math.floor(c / 4);
            jd = Math.floor(365.25 * (yearAdjusted + 4716)) + Math.floor(30.6001 * (monthAdjusted + 1)) + day + e - 1524.5;
        } else {
            c = year / 100;
            e = 2 - c + Math.floor(c / 4);
            jd = Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + e - 1524.5;
        }

        b = jd - 2451550.1;
        const phase = (b / 29.53) % 1;

        // Déterminer l'icône et le nom
        if (phase < 0.0625 || phase >= 0.9375) {
            return { icon: 'moon-outline', name: 'Nouvelle Lune', emoji: '🌑' };
        } else if (phase < 0.1875) {
            return { icon: 'moon-outline', name: 'Premier Croissant', emoji: '🌒' };
        } else if (phase < 0.3125) {
            return { icon: 'moon-outline', name: 'Premier Quartier', emoji: '🌓' };
        } else if (phase < 0.4375) {
            return { icon: 'moon', name: 'Gibbeuse Croissante', emoji: '🌔' };
        } else if (phase < 0.5625) {
            return { icon: 'moon', name: 'Pleine Lune', emoji: '🌕' };
        } else if (phase < 0.6875) {
            return { icon: 'moon', name: 'Gibbeuse Décroissante', emoji: '🌖' };
        } else if (phase < 0.8125) {
            return { icon: 'moon-outline', name: 'Dernier Quartier', emoji: '🌗' };
        } else {
            return { icon: 'moon-outline', name: 'Dernier Croissant', emoji: '🌘' };
        }
    };

    const moonPhase = getMoonPhase();

    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>Soleil & Lune</Text>

            <View style={styles.card}>
                <View style={styles.row}>
                    {/* Lever du soleil */}
                    <View style={styles.item}>
                        <Ionicons name="sunny" size={32} color="#FFB74D" />
                        <Text style={styles.label}>Lever</Text>
                        <Text style={styles.time}>{formatTime(sunrise)}</Text>
                    </View>

                    {/* Coucher du soleil */}
                    <View style={styles.item}>
                        <Ionicons name="moon" size={32} color="#7986CB" />
                        <Text style={styles.label}>Coucher</Text>
                        <Text style={styles.time}>{formatTime(sunset)}</Text>
                    </View>

                    {/* Durée du jour */}
                    <View style={styles.item}>
                        <Ionicons name="time" size={32} color={Colors.primary.main} />
                        <Text style={styles.label}>Durée</Text>
                        <Text style={styles.duration}>{getDayDuration()}</Text>
                    </View>
                </View>

                {/* Phase de la lune */}
                <View style={styles.moonSection}>
                    <View style={styles.moonInfo}>
                        <Text style={styles.moonEmoji}>{moonPhase.emoji}</Text>
                        <View>
                            <Text style={styles.moonLabel}>Phase Lunaire</Text>
                            <Text style={styles.moonPhase}>{moonPhase.name}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text.primary,
        marginBottom: 16,
    },
    card: {
        backgroundColor: Colors.background.card,
        borderRadius: 16,
        padding: 20,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 20,
    },
    item: {
        alignItems: 'center',
        gap: 8,
    },
    label: {
        fontSize: 13,
        color: Colors.text.secondary,
        fontWeight: '500',
    },
    time: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    duration: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    moonSection: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(124, 179, 232, 0.15)',
        paddingTop: 16,
    },
    moonInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    moonEmoji: {
        fontSize: 48,
    },
    moonLabel: {
        fontSize: 13,
        color: Colors.text.secondary,
        fontWeight: '500',
        marginBottom: 4,
    },
    moonPhase: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text.primary,
    },
});
