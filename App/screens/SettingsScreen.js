import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    Switch
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanupService } from '../services/databaseService';
import { auth } from '../config/firebase';
import Header from './Header';

function SettingsScreen({ navigation, isDarkMode, toggleDarkMode, profileImage, handleSetProfileImage }) {
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    const handleClearAllData = () => {
        Alert.alert(
            'Tüm Verileri Sil',
            'Bu işlem tüm kullanıcı verilerini, sertifikaları, aktiviteleri ve diğer tüm verileri kalıcı olarak silecektir. Bu işlem geri alınamaz. Devam etmek istediğinize emin misiniz?',
            [
                {
                    text: 'İptal',
                    style: 'cancel',
                },
                {
                    text: 'Evet, Tümünü Sil',
                    style: 'destructive',
                    onPress: async () => {
                        setIsLoading(true);
                        try {
                            await cleanupService.cleanupAllData();
                            Alert.alert('Başarılı', 'Tüm veriler başarıyla silindi.');
                        } catch (error) {
                            Alert.alert('Hata', 'Veriler silinirken bir hata oluştu.');
                        } finally {
                            setIsLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const handleClearProfileImage = async () => {
        Alert.alert(
            'Profil Resmini Sil',
            'Profil resminizi silmek istediğinize emin misiniz?',
            [
                {
                    text: 'İptal',
                    style: 'cancel',
                },
                {
                    text: 'Sil',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const user = auth.currentUser;
                            if (user) {
                                await AsyncStorage.removeItem(`profileImage_${user.uid}`);
                                // Profil resmini UI'dan da kaldır
                                if (handleSetProfileImage) {
                                    handleSetProfileImage(null);
                                }
                                Alert.alert('Başarılı', 'Profil resmi silindi.');
                            }
                        } catch (error) {
                            Alert.alert('Hata', 'Profil resmi silinirken bir hata oluştu.');
                        }
                    },
                },
            ]
        );
    };

    return (
        <View style={[styles.mainContainer, { backgroundColor: isDarkMode ? '#111' : '#fff' }]}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Ayarlar"
            />
            <ScrollView style={styles.container}>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Görünüm
                    </Text>

                    <View style={[styles.settingItem, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                        <View style={styles.settingLeft}>
                            <Ionicons
                                name={isDarkMode ? "moon" : "sunny"}
                                size={24}
                                color={isDarkMode ? '#fff' : '#000'}
                            />
                            <Text style={[styles.settingText, { color: isDarkMode ? '#fff' : '#000' }]}>
                                Karanlık Mod
                            </Text>
                        </View>
                        <Switch
                            value={isDarkMode}
                            onValueChange={toggleDarkMode}
                            trackColor={{ false: '#767577', true: '#81b0ff' }}
                            thumbColor={isDarkMode ? '#f5dd4b' : '#f4f3f4'}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Bildirimler
                    </Text>

                    <View style={[styles.settingItem, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                        <View style={styles.settingLeft}>
                            <Ionicons
                                name="notifications-outline"
                                size={24}
                                color={isDarkMode ? '#fff' : '#000'}
                            />
                            <Text style={[styles.settingText, { color: isDarkMode ? '#fff' : '#000' }]}>
                                Bildirimler
                            </Text>
                        </View>
                        <Switch
                            value={notificationsEnabled}
                            onValueChange={setNotificationsEnabled}
                            trackColor={{ false: '#767577', true: '#81b0ff' }}
                            thumbColor={notificationsEnabled ? '#f5dd4b' : '#f4f3f4'}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Veri Yönetimi
                    </Text>

                    <TouchableOpacity
                        style={[styles.settingItem, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}
                        onPress={handleClearProfileImage}
                    >
                        <View style={styles.settingLeft}>
                            <Ionicons
                                name="trash-outline"
                                size={24}
                                color="#ff6b6b"
                            />
                            <Text style={[styles.settingText, { color: isDarkMode ? '#fff' : '#000' }]}>
                                Profil Resmini Sil
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={isDarkMode ? '#ccc' : '#666'}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.settingItem, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}
                        onPress={handleClearAllData}
                        disabled={isLoading}
                    >
                        <View style={styles.settingLeft}>
                            <Ionicons
                                name="trash-outline"
                                size={24}
                                color="#ff4757"
                            />
                            <Text style={[styles.settingText, { color: isDarkMode ? '#fff' : '#000' }]}>
                                {isLoading ? 'Siliniyor...' : 'Tüm Verileri Sil'}
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={isDarkMode ? '#ccc' : '#666'}
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Uygulama Bilgileri
                    </Text>

                    <View style={[styles.settingItem, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                        <View style={styles.settingLeft}>
                            <Ionicons
                                name="information-circle-outline"
                                size={24}
                                color={isDarkMode ? '#fff' : '#000'}
                            />
                            <Text style={[styles.settingText, { color: isDarkMode ? '#fff' : '#000' }]}>
                                Versiyon
                            </Text>
                        </View>
                        <Text style={[styles.settingValue, { color: isDarkMode ? '#ccc' : '#666' }]}>
                            1.0.0
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    container: {
        flex: 1,
        padding: 20,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    settingText: {
        fontSize: 16,
        marginLeft: 15,
    },
    settingValue: {
        fontSize: 14,
    },
});

export default SettingsScreen;
