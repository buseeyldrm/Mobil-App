import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import Header from './Header';
import { Ionicons } from '@expo/vector-icons';
import { todoService, activityService, placeService, certificateService } from '../services/databaseService';

const screenWidth = Dimensions.get('window').width;

function DashboardScreen({ navigation, isDarkMode, profileImage }) {
    const [stats, setStats] = useState({
        totalTodos: 0,
        completedTodos: 0,
        totalActivities: 0,
        totalPlaces: 0,
        totalCertificates: 0
    });
    const [weeklyData, setWeeklyData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);

    const styles = getDynamicStyles(isDarkMode);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            console.log('🔄 Dashboard verileri yükleniyor...');

            // Firebase'den verileri yükle - Hata durumunda boş array/object döndür
            const [todoList, activityData, placeList, certificateList] = await Promise.allSettled([
                todoService.getUserTodos(),
                activityService.getUserActivities(),
                placeService.getUserPlaces(),
                certificateService.getUserCertificates()
            ]);

            // Promise.allSettled sonuçlarını işle
            const todos = todoList.status === 'fulfilled' ? todoList.value : [];
            const activities = activityData.status === 'fulfilled' ? activityData.value : {};
            const places = placeList.status === 'fulfilled' ? placeList.value : [];
            const certificates = certificateList.status === 'fulfilled' ? certificateList.value : [];

            console.log('✅ Dashboard verileri yüklendi:', {
                todos: todos.length,
                activities: Object.keys(activities).length,
                places: places.length,
                certificates: certificates.length
            });

            setStats({
                totalTodos: Array.isArray(todos) ? todos.length : 0,
                completedTodos: Array.isArray(todos) ? todos.filter(t => t && t.completed).length : 0,
                totalActivities: typeof activities === 'object' ? Object.values(activities).reduce((sum, count) => sum + (count || 0), 0) : 0,
                totalPlaces: Array.isArray(places) ? places.length : 0,
                totalCertificates: Array.isArray(certificates) ? certificates.length : 0
            });

            // Haftalık ve aylık veri oluştur
            generateWeeklyData(activities);
            generateMonthlyData(activities);

        } catch (error) {
            console.error('❌ Dashboard verisi yüklenemedi:', error);

            // Hata durumunda varsayılan değerler
            setStats({
                totalTodos: 0,
                completedTodos: 0,
                totalActivities: 0,
                totalPlaces: 0,
                totalCertificates: 0
            });

            // Boş grafik verileri
            generateWeeklyData({});
            generateMonthlyData({});
        }
    };

    const generateWeeklyData = (activityData) => {
        const today = new Date();
        const weekData = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            weekData.push({
                date: date.toLocaleDateString('tr-TR', { weekday: 'short' }),
                value: activityData[dateStr] || 0
            });
        }
        setWeeklyData(weekData);
    };

    const generateMonthlyData = (activityData) => {
        const today = new Date();
        const monthData = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            monthData.push({
                date: date.getDate(),
                value: activityData[dateStr] || 0
            });
        }
        setMonthlyData(monthData);
    };

    const chartConfig = {
        backgroundColor: isDarkMode ? '#222' : '#fff',
        backgroundGradientFrom: isDarkMode ? '#222' : '#fff',
        backgroundGradientTo: isDarkMode ? '#222' : '#fff',
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
        labelColor: (opacity = 1) => isDarkMode ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
        style: {
            borderRadius: 16
        },
        propsForDots: {
            r: "6",
            strokeWidth: "2",
            stroke: "#007AFF"
        }
    };

    const StatCard = ({ title, value, icon, color, onPress }) => (
        <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
            <View style={styles.statContent}>
                <Ionicons name={icon} size={24} color={color} />
                <View style={styles.statTextContainer}>
                    <Text style={styles.statValue}>{value}</Text>
                    <Text style={styles.statTitle}>{title}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.mainContainer}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Dashboard"
            />

            <ScrollView style={styles.container}>
                {/* İstatistik Kartları */}
                <View style={styles.statsGrid}>
                    <StatCard
                        title="Toplam Todo"
                        value={stats.totalTodos}
                        icon="list"
                        color="#007AFF"
                        onPress={() => navigation.navigate('TodoList')}
                    />
                    <StatCard
                        title="Tamamlanan"
                        value={stats.completedTodos}
                        icon="checkmark-circle"
                        color="#34C759"
                        onPress={() => navigation.navigate('TodoList')}
                    />
                    <StatCard
                        title="Aktiviteler"
                        value={stats.totalActivities}
                        icon="trending-up"
                        color="#FF9500"
                        onPress={() => navigation.navigate('Calendar')}
                    />
                    <StatCard
                        title="Gezilen Yerler"
                        value={stats.totalPlaces}
                        icon="location"
                        color="#FF3B30"
                        onPress={() => navigation.navigate('PlaceVisited')}
                    />
                </View>

                {/* Haftalık Aktivite Grafiği */}
                <View style={styles.chartContainer}>
                    <Text style={styles.chartTitle}>Haftalık Aktivite</Text>
                    <LineChart
                        data={{
                            labels: weeklyData.map(d => d.date),
                            datasets: [{
                                data: weeklyData.map(d => d.value)
                            }]
                        }}
                        width={screenWidth - 32}
                        height={220}
                        chartConfig={chartConfig}
                        bezier
                        style={styles.chart}
                    />
                </View>

                {/* Aylık Aktivite Grafiği */}
                <View style={styles.chartContainer}>
                    <Text style={styles.chartTitle}>Aylık Aktivite</Text>
                    <BarChart
                        data={{
                            labels: ['1H', '2H', '3H', '4H'],
                            datasets: [{
                                data: [
                                    monthlyData.slice(0, 7).reduce((sum, d) => sum + d.value, 0),
                                    monthlyData.slice(7, 14).reduce((sum, d) => sum + d.value, 0),
                                    monthlyData.slice(14, 21).reduce((sum, d) => sum + d.value, 0),
                                    monthlyData.slice(21, 28).reduce((sum, d) => sum + d.value, 0)
                                ]
                            }]
                        }}
                        width={screenWidth - 32}
                        height={220}
                        chartConfig={chartConfig}
                        style={styles.chart}
                    />
                </View>

                {/* Hızlı Erişim */}
                <View style={styles.quickActionsContainer}>
                    <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
                    <View style={styles.quickActionsGrid}>
                        <TouchableOpacity
                            style={styles.quickActionButton}
                            onPress={() => navigation.navigate('TodoList')}
                        >
                            <Ionicons name="add-circle" size={32} color="#007AFF" />
                            <Text style={styles.quickActionText}>Todo Ekle</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickActionButton}
                            onPress={() => navigation.navigate('Calendar')}
                        >
                            <Ionicons name="calendar" size={32} color="#34C759" />
                            <Text style={styles.quickActionText}>Takvim</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickActionButton}
                            onPress={() => navigation.navigate('PlaceVisited')}
                        >
                            <Ionicons name="location" size={32} color="#FF9500" />
                            <Text style={styles.quickActionText}>Yer Ekle</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickActionButton}
                            onPress={() => navigation.navigate('Certificate')}
                        >
                            <Ionicons name="trophy" size={32} color="#FF3B30" />
                            <Text style={styles.quickActionText}>Sertifika</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const getDynamicStyles = (isDarkMode) => {
    return StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: isDarkMode ? '#111' : '#fff',
        },
        container: {
            flex: 1,
            padding: 16,
        },
        statsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            marginBottom: 20,
        },
        statCard: {
            width: '48%',
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            borderLeftWidth: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        statContent: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        statTextContainer: {
            marginLeft: 12,
            flex: 1,
        },
        statValue: {
            fontSize: 24,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
        },
        statTitle: {
            fontSize: 12,
            color: isDarkMode ? '#ccc' : '#666',
            marginTop: 2,
        },
        chartContainer: {
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        chartTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 16,
            textAlign: 'center',
            color: isDarkMode ? '#fff' : '#000',
        },
        chart: {
            marginVertical: 8,
            borderRadius: 16,
        },
        quickActionsContainer: {
            marginBottom: 20,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 12,
            color: isDarkMode ? '#fff' : '#000',
        },
        quickActionsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
        },
        quickActionButton: {
            width: '48%',
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            borderRadius: 12,
            padding: 20,
            marginBottom: 12,
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 2,
            elevation: 2,
        },
        quickActionText: {
            fontSize: 14,
            fontWeight: '600',
            marginTop: 8,
            textAlign: 'center',
            color: isDarkMode ? '#fff' : '#000',
        },
    });
};

export default DashboardScreen;
