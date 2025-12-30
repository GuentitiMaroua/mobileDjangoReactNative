import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors } from '../constants/Colors';

interface Prevision {
    timestamp: string;
    temperature: number;
}

interface WeatherChartProps {
    previsions: Prevision[];
}

/**
 * Composant de graphique minimaliste avec design doux
 */
const WeatherChartSimple: React.FC<WeatherChartProps> = ({ previsions }) => {
    if (!previsions || previsions.length === 0) {
        return null;
    }

    const limitedPrevisions = previsions.slice(0, 8);
    const temperatures = limitedPrevisions.map(p => p.temperature);
    const minTemp = Math.min(...temperatures);
    const maxTemp = Math.max(...temperatures);
    const tempRange = maxTemp - minTemp || 1;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>📊 Prévisions 24h</Text>
            <View style={styles.chartContainer}>
                <View style={styles.timeline}>
                    {limitedPrevisions.map((prev, index) => {
                        const date = new Date(prev.timestamp);
                        const hour = date.getHours();
                        const normalizedHeight = ((prev.temperature - minTemp) / tempRange) * 100 + 40;
                        const barColor = prev.temperature >= 20
                            ? Colors.accent.warning
                            : Colors.primary.light;

                        return (
                            <View key={index} style={styles.timeSlot}>
                                <Text style={styles.tempValue}>{Math.round(prev.temperature)}°</Text>
                                <View style={styles.barContainer}>
                                    <View
                                        style={[
                                            styles.bar,
                                            {
                                                height: normalizedHeight,
                                                backgroundColor: barColor,
                                            }
                                        ]}
                                    />
                                </View>
                                <Text style={styles.hourLabel}>{hour}h</Text>
                            </View>
                        );
                    })}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 20,
        marginHorizontal: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text.primary,
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    chartContainer: {
        backgroundColor: Colors.background.card,
        borderRadius: 16,
        padding: 20,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(123, 179, 232, 0.1)',
    },
    timeline: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 180,
    },
    timeSlot: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    tempValue: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: 6,
    },
    barContainer: {
        justifyContent: 'flex-end',
        alignItems: 'center',
        flex: 1,
        width: '100%',
    },
    bar: {
        width: '70%',
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        minHeight: 40,
        opacity: 0.85,
    },
    hourLabel: {
        fontSize: 11,
        fontWeight: '500',
        color: Colors.text.secondary,
        marginTop: 8,
    },
});

export default WeatherChartSimple;
