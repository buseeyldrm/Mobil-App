import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image, KeyboardAvoidingView, Platform } from 'react-native';
import Header from './Header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

function ProfileScreen({ navigation, isDarkMode, profileImage, handleSetProfileImage }) {
    const [profile, setProfile] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        profession: '',
        about: '',
        skills: '',
        experience: '',
        education: '',
        certificates: '',
        phone: '',
        location: '',
        website: '',
        linkedin: '',
        github: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const styles = getDynamicStyles(isDarkMode);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                // Firebase'den profil bilgilerini yükle
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (userDoc.exists()) {
                    setProfile(userDoc.data());
                } else {
                    // Varsayılan profil oluştur
                    const defaultProfile = {
                        firstName: currentUser.displayName?.split(' ')[0] || '',
                        lastName: currentUser.displayName?.split(' ')[1] || '',
                        username: currentUser.email?.split('@')[0] || '',
                        email: currentUser.email || '',
                        profession: '',
                        about: '',
                        skills: '',
                        experience: '',
                        education: '',
                        certificates: '',
                        phone: '',
                        location: '',
                        website: '',
                        linkedin: '',
                        github: ''
                    };
                    setProfile(defaultProfile);
                    await saveProfile(defaultProfile);
                }
            }
        } catch (error) {
            console.error('Profil yüklenemedi:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const saveProfile = async (profileData) => {
        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                await setDoc(doc(db, 'users', currentUser.uid), profileData);
                Alert.alert('Başarılı', 'Profil bilgileri kaydedildi!');
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Profil kaydedilemedi:', error);
            Alert.alert('Hata', 'Profil kaydedilirken bir hata oluştu.');
        }
    };

    const handleSave = () => {
        if (!profile.firstName.trim() || !profile.lastName.trim()) {
            Alert.alert('Hata', 'Ad ve soyad alanları zorunludur.');
            return;
        }
        saveProfile(profile);
    };

    const ProfileField = ({ label, value, onChangeText, placeholder, multiline = false, numberOfLines = 1 }) => {
        // Boş değerleri düzenleme modunda olmadığı sürece gösterme
        if (!isEditing && (!value || value.trim() === '')) {
            return null;
        }

        return (
            <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>{label}</Text>
                <TextInput
                    style={[styles.fieldInput, multiline && styles.multilineInput]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    editable={isEditing}
                    keyboardShouldPersistTaps="handled"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    autoCapitalize={multiline ? "sentences" : "none"}
                    returnKeyType={multiline ? "default" : "next"}
                    textAlignVertical={multiline ? "top" : "center"}
                />
            </View>
        );
    };

    if (isLoading) {
        return (
            <View style={[styles.mainContainer, styles.centerContent]}>
                <Text style={styles.loadingText}>Yükleniyor...</Text>
            </View>
        );
    }

    return (
        <View style={styles.mainContainer}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Profil"
            />

            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView
                    style={styles.container}
                    keyboardShouldPersistTaps="always"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                >
                    {/* Profil Başlığı */}
                    <View style={styles.profileHeader}>
                        <View style={styles.profileImageContainer}>
                            {profileImage ? (
                                <Image source={{ uri: profileImage }} style={styles.profileImage} />
                            ) : (
                                <View style={styles.defaultProfileImage}>
                                    <Ionicons name="person" size={40} color="#fff" />
                                </View>
                            )}
                        </View>
                        <Text style={styles.profileName}>
                            {profile.firstName} {profile.lastName}
                        </Text>
                        <Text style={styles.profileProfession}>{profile.profession || 'Meslek belirtilmemiş'}</Text>
                    </View>

                    {/* Düzenleme Butonu */}
                    <View style={styles.editButtonContainer}>
                        {isEditing ? (
                            <View style={styles.editButtons}>
                                <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
                                    <Text style={styles.cancelButtonText}>İptal</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                                    <Text style={styles.saveButtonText}>Kaydet</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
                                <Ionicons name="create" size={20} color="#fff" />
                                <Text style={styles.editButtonText}>Düzenle</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Temel Bilgiler */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Temel Bilgiler</Text>
                        <ProfileField
                            label="Ad"
                            value={profile.firstName}
                            onChangeText={(text) => setProfile({ ...profile, firstName: text })}
                            placeholder="Adınızı girin"
                        />
                        <ProfileField
                            label="Soyad"
                            value={profile.lastName}
                            onChangeText={(text) => setProfile({ ...profile, lastName: text })}
                            placeholder="Soyadınızı girin"
                        />
                        <ProfileField
                            label="Kullanıcı Adı"
                            value={profile.username}
                            onChangeText={(text) => setProfile({ ...profile, username: text })}
                            placeholder="Kullanıcı adınızı girin"
                        />
                        <ProfileField
                            label="E-posta"
                            value={profile.email}
                            onChangeText={(text) => setProfile({ ...profile, email: text })}
                            placeholder="E-posta adresinizi girin"
                        />
                        <ProfileField
                            label="Meslek"
                            value={profile.profession}
                            onChangeText={(text) => setProfile({ ...profile, profession: text })}
                            placeholder="Mesleğinizi girin"
                        />
                    </View>

                    {/* İletişim Bilgileri */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>İletişim Bilgileri</Text>
                        <ProfileField
                            label="Telefon"
                            value={profile.phone}
                            onChangeText={(text) => setProfile({ ...profile, phone: text })}
                            placeholder="Telefon numaranızı girin"
                        />
                        <ProfileField
                            label="Konum"
                            value={profile.location}
                            onChangeText={(text) => setProfile({ ...profile, location: text })}
                            placeholder="Şehir/Ülke"
                        />
                        <ProfileField
                            label="Website"
                            value={profile.website}
                            onChangeText={(text) => setProfile({ ...profile, website: text })}
                            placeholder="Website adresiniz"
                        />
                        <ProfileField
                            label="LinkedIn"
                            value={profile.linkedin}
                            onChangeText={(text) => setProfile({ ...profile, linkedin: text })}
                            placeholder="LinkedIn profiliniz"
                        />
                        <ProfileField
                            label="GitHub"
                            value={profile.github}
                            onChangeText={(text) => setProfile({ ...profile, github: text })}
                            placeholder="GitHub profiliniz"
                        />
                    </View>

                    {/* Hakkımda */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Hakkımda</Text>
                        <ProfileField
                            label="Hakkımda"
                            value={profile.about}
                            onChangeText={(text) => setProfile({ ...profile, about: text })}
                            placeholder="Kendiniz hakkında detaylı bilgi verin. Hobileriniz, ilgi alanlarınız, hedefleriniz, deneyimleriniz, başarılarınız ve daha fazlası..."
                            multiline={true}
                            numberOfLines={12}
                        />
                    </View>

                    {/* Yetenekler ve Deneyim */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Yetenekler ve Deneyim</Text>
                        <ProfileField
                            label="Yetenekler"
                            value={profile.skills}
                            onChangeText={(text) => setProfile({ ...profile, skills: text })}
                            placeholder="Yeteneklerinizi virgülle ayırarak yazın"
                            multiline={true}
                            numberOfLines={3}
                        />
                        <ProfileField
                            label="Deneyim"
                            value={profile.experience}
                            onChangeText={(text) => setProfile({ ...profile, experience: text })}
                            placeholder="İş deneyimlerinizi yazın"
                            multiline={true}
                            numberOfLines={4}
                        />
                    </View>

                    {/* Eğitim ve Sertifikalar */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Eğitim ve Sertifikalar</Text>
                        <ProfileField
                            label="Eğitim"
                            value={profile.education}
                            onChangeText={(text) => setProfile({ ...profile, education: text })}
                            placeholder="Eğitim bilgilerinizi yazın"
                            multiline={true}
                            numberOfLines={3}
                        />
                        <ProfileField
                            label="Sertifikalar"
                            value={profile.certificates}
                            onChangeText={(text) => setProfile({ ...profile, certificates: text })}
                            placeholder="Sertifikalarınızı yazın"
                            multiline={true}
                            numberOfLines={3}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const getDynamicStyles = (isDarkMode) => {
    return StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: isDarkMode ? '#111' : '#fff',
        },
        keyboardAvoidingView: {
            flex: 1,
        },
        centerContent: {
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingText: {
            fontSize: 16,
            color: isDarkMode ? '#fff' : '#000',
        },
        container: {
            flex: 1,
            padding: 16,
        },
        profileHeader: {
            alignItems: 'center',
            paddingVertical: 20,
            marginBottom: 20,
        },
        profileImageContainer: {
            marginBottom: 16,
        },
        profileImage: {
            width: 100,
            height: 100,
            borderRadius: 50,
        },
        defaultProfileImage: {
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: '#007AFF',
            justifyContent: 'center',
            alignItems: 'center',
        },
        profileName: {
            fontSize: 24,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
            marginBottom: 4,
        },
        profileProfession: {
            fontSize: 16,
            color: isDarkMode ? '#ccc' : '#666',
        },
        editButtonContainer: {
            marginBottom: 20,
        },
        editButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#007AFF',
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 8,
        },
        editButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
            marginLeft: 8,
        },
        editButtons: {
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        cancelButton: {
            flex: 1,
            alignItems: 'center',
            backgroundColor: '#FF3B30',
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 8,
            marginRight: 8,
        },
        cancelButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
        },
        saveButton: {
            flex: 1,
            alignItems: 'center',
            backgroundColor: '#34C759',
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 8,
            marginLeft: 8,
        },
        saveButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
        },
        section: {
            marginBottom: 24,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 16,
            color: isDarkMode ? '#fff' : '#000',
        },
        fieldContainer: {
            marginBottom: 16,
        },
        fieldLabel: {
            fontSize: 14,
            fontWeight: '600',
            marginBottom: 8,
            color: isDarkMode ? '#fff' : '#000',
        },
        fieldInput: {
            borderWidth: 1,
            borderColor: isDarkMode ? '#333' : '#ddd',
            borderRadius: 8,
            padding: 12,
            fontSize: 16,
            color: isDarkMode ? '#fff' : '#000',
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
        },
        multilineInput: {
            minHeight: 150,
            maxHeight: 300,
            textAlignVertical: 'top',
        },
    });
};

export default ProfileScreen;

