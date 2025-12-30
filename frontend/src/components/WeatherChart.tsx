import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Colors } from '../constants/Colors';

interface Prevision {
    timestamp: string;
    temperature: number;
}

interface WeatherChartProps {
    previsions: Prevision[];
}

const WeatherChart: React.FC<WeatherChartProps> = ({ previsions }) => {
    if (!previsions || previsions.length === 0) {
        return null;
    }

    // Limiter à 8 prévisions pour une meilleure lisibilité
    const limitedPrevisions = previsions.slice(0, 8);

    // Préparer les données pour le graphique
    const labels = limitedPrevisions.map(p => {
        const date = new Date(p.timestamp);
        return date.getHours() + 'h';
    });

    const temperatures = limitedPrevisions.map(p => p.temperature);

    const data = {
        labels,
        datasets: [
            {
                data: temperatures,
                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                strokeWidth: 3,
            },
        ],
    };

    const chartConfig = {
        backgroundColor: Colors.primary.main,
        backgroundGradientFrom: Colors.primary.dark,
        backgroundGradientTo: Colors.primary.light,
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.9})`,
        style: {
            borderRadius: 16,
        },
        propsForDots: {
            r: '6',
            strokeWidth: '2',
            stroke: '#fff',
        },
        propsForBackgroundLines: {
            strokeDasharray: '', // solid line
            stroke: 'rgba(255, 255, 255, 0.1)',
        },
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>📊 Évolution 24h</Text>
            <LineChart
                data={data}
                width={Dimensions.get('window').width - 40}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
                withInnerLines
                withOuterLines={false}
                withVerticalLabels
                withHorizontalLabels
                withDots
                withShadow={false}
                fromZero={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 20,
        marginHorizontal: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: Colors.text.primary,
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    chart: {
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },
});

export default WeatherChart;
