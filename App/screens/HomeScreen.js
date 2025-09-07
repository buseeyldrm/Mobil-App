import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import Header from './Header';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get('window').width;

function HomeScreen({ navigation, isDarkMode, profileImage }) {
    const [activities, setActivities] = useState({});
    const [currentWeek, setCurrentWeek] = useState([]);

    // Stilleri isDarkMode prop'una göre dinamik olarak oluştur
    const styles = getDynamicStyles(isDarkMode);

    useEffect(() => {
        loadActivities();
        generateCurrentWeek();
    }, []);

    const generateCurrentWeek = () => {
        const today = new Date();
        const week = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            week.push(date);
        }
        setCurrentWeek(week);
    };

    const loadActivities = async () => {
        try {
            const savedActivities = await AsyncStorage.getItem('activities');
            if (savedActivities) {
                setActivities(JSON.parse(savedActivities));
            }
        } catch (error) {
            console.error('Aktiviteler yüklenemedi:', error);
        }
    };

    // Aktivite renklerini belirleyen fonksiyon (karanlık mod uyumlu)
    const getActivityColor = (count) => {
        if (count === 0) return isDarkMode ? '#2d3748' : '#ebedf0'; // Karanlık mod için koyu gri
        if (count <= 3) return '#9be9a8';
        if (count <= 6) return '#40c463';
        if (count <= 9) return '#30a14e';
        return '#216e39';
    };

    const formatDate = (date) => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Bugün';
        if (date.toDateString() === yesterday.toDateString()) return 'Dün';
        return date.toLocaleDateString('tr-TR', { weekday: 'short' });
    };

    const getTotalActivities = () => {
        return Object.values(activities).reduce((sum, count) => sum + count, 0);
    };

    return (
        <View style={styles.mainContainer}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Ana Sayfa"
            />

            <ScrollView style={styles.container}>
                {/* GitHub Tarzı Takvim */}
                <View style={styles.calendarContainer}>
                    <Text style={styles.calendarTitle}>
                        Haftalık Aktivite Takvimi
                    </Text>

                    <View style={styles.statsContainer}>
                        <Text style={styles.statsText}>
                            Bu hafta {getTotalActivities()} aktivite
                        </Text>
                    </View>

                    <View style={styles.weekContainer}>
                        {currentWeek.map((date, index) => {
                            const dateStr = date.toISOString().split('T')[0];
                            const count = activities[dateStr] || 0;
                            return (
                                <View key={index} style={styles.dayContainer}>
                                    <View
                                        style={[
                                            styles.dayBox,
                                            { backgroundColor: getActivityColor(count) }
                                        ]}
                                    >
                                        {count > 0 && (
                                            <Text style={styles.activityCount}>{count}</Text>
                                        )}
                                    </View>
                                    <Text style={styles.dayLabel}>
                                        {formatDate(date)}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>

                    <View style={styles.legendContainer}>
                        <Text style={styles.legendTitle}>
                            Aktivite Seviyeleri:
                        </Text>
                        <View style={styles.legendItems}>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, { backgroundColor: isDarkMode ? '#2d3748' : '#ebedf0' }]} />
                                <Text style={styles.legendText}>0</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, { backgroundColor: '#9be9a8' }]} />
                                <Text style={styles.legendText}>1-3</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, { backgroundColor: '#40c463' }]} />
                                <Text style={styles.legendText}>4-6</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, { backgroundColor: '#30a14e' }]} />
                                <Text style={styles.legendText}>7-9</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, { backgroundColor: '#216e39' }]} />
                                <Text style={styles.legendText}>10+</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Hızlı Erişim */}
                <View style={styles.quickAccessContainer}>
                    <Text style={styles.sectionTitle}>
                        Hızlı Erişim
                    </Text>
                    <View style={styles.quickAccessGrid}>
                        <TouchableOpacity
                            style={styles.quickAccessItem}
                            onPress={() => navigation.navigate('Dashboard')}
                        >
                            <Text style={styles.quickAccessText}>
                                📊 Dashboard
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAccessItem}
                            onPress={() => navigation.navigate('Calendar')}
                        >
                            <Text style={styles.quickAccessText}>
                                📅 Detaylı Takvim
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAccessItem}
                            onPress={() => navigation.navigate('TodoList')}
                        >
                            <Text style={styles.quickAccessText}>
                                ✅ To Do List
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAccessItem}
                            onPress={() => navigation.navigate('PlaceVisited')}
                        >
                            <Text style={styles.quickAccessText}>
                                🗺️ Gezilen Yerler
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAccessItem}
                            onPress={() => navigation.navigate('Certificate')}
                        >
                            <Text style={styles.quickAccessText}>
                                🏆 Sertifikalar
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAccessItem}
                            onPress={() => navigation.navigate('Settings')}
                        >
                            <Text style={styles.quickAccessText}>
                                ⚙️ Ayarlar
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

// Stilleri dinamik olarak oluşturan fonksiyon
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
        calendarContainer: {
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa', // Dinamik arkaplan
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1, // Karanlık modda gölge daha belirgin
            shadowRadius: 4,
            elevation: 3,
        },
        calendarTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            marginBottom: 12,
            textAlign: 'center',
            color: isDarkMode ? '#fff' : '#000', // Dinamik metin rengi
        },
        statsContainer: {
            alignItems: 'center',
            marginBottom: 16,
        },
        statsText: {
            fontSize: 16,
            fontWeight: '600',
            color: isDarkMode ? '#ccc' : '#333', // Dinamik metin rengi
        },
        weekContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 16,
        },
        dayContainer: {
            alignItems: 'center',
            flex: 1,
        },
        dayBox: {
            width: 32,
            height: 32,
            borderRadius: 4,
            marginBottom: 4,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
        },
        activityCount: {
            fontSize: 10,
            fontWeight: 'bold',
            color: '#fff',
        },
        dayLabel: {
            fontSize: 12,
            fontWeight: '500',
            color: isDarkMode ? '#ccc' : '#333', // Dinamik metin rengi
        },
        legendContainer: {
            borderTopWidth: 1,
            borderTopColor: isDarkMode ? '#444' : '#e1e5e9', // Dinamik ayraç rengi
            paddingTop: 12,
        },
        legendTitle: {
            fontSize: 14,
            fontWeight: '600',
            marginBottom: 8,
            color: isDarkMode ? '#fff' : '#000', // Dinamik metin rengi
        },
        legendItems: {
            flexDirection: 'row',
            justifyContent: 'space-around',
        },
        legendItem: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        legendBox: {
            width: 12,
            height: 12,
            borderRadius: 2,
            marginRight: 4,
        },
        legendText: {
            fontSize: 12,
            color: isDarkMode ? '#ccc' : '#333', // Dinamik metin rengi
        },
        quickAccessContainer: {
            marginTop: 10,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 12,
            color: isDarkMode ? '#fff' : '#000', // Dinamik metin rengi
        },
        quickAccessGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
        },
        quickAccessItem: {
            width: '48%',
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            alignItems: 'center',
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa', // Dinamik arkaplan
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 2,
            elevation: 2,
        },
        quickAccessText: {
            fontSize: 14,
            fontWeight: '600',
            textAlign: 'center',
            color: isDarkMode ? '#fff' : '#000', // Dinamik metin rengi
        },
    });
};

export default HomeScreen;
