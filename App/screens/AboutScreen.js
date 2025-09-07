import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TextInput, TouchableOpacity, Linking, Alert, ScrollView } from 'react-native';
import Header from './Header';
import Entypo from '@expo/vector-icons/Entypo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

function AboutScreen({ navigation, isDarkMode }) {
    const [currentUser, setCurrentUser] = useState(null);

    // Her alan için ayrı düzenleme state'leri
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [isEditingAbout, setIsEditingAbout] = useState(false);
    const [isEditingEmail, setIsEditingEmail] = useState(false);
    const [isEditingLinkedin, setIsEditingLinkedin] = useState(false);
    const [isEditingPhone, setIsEditingPhone] = useState(false);

    // Veri state'leri
    const [profileImage, setProfileImage] = useState(null);
    const [title, setTitle] = useState('');
    const [aboutText, setAboutText] = useState('');
    const [email, setEmail] = useState('');
    const [linkedin, setLinkedin] = useState('');
    const [phone, setPhone] = useState('');

    useEffect(() => {
        loadUserData();
        loadAboutData();
    }, []);

    const loadUserData = async () => {
        try {
            const userData = await AsyncStorage.getItem('currentUser');
            if (userData) setCurrentUser(JSON.parse(userData));
        } catch (error) {
            console.error('Kullanıcı bilgileri yüklenemedi:', error);
        }
    };

    const loadAboutData = async () => {
        try {
            const savedAbout = await AsyncStorage.getItem('aboutData');
            if (savedAbout) {
                const data = JSON.parse(savedAbout);
                setProfileImage(data.profileImage || null);
                setTitle(data.title || 'Unvanınızı ekleyin');
                setAboutText(data.aboutText || 'Kendiniz hakkında bilgi yazın...');
                setEmail(data.email || '');
                setLinkedin(data.linkedin || '');
                setPhone(data.phone || '');
            } else {
                setTitle('Unvanınızı ekleyin');
                setAboutText('Kendiniz hakkında bilgi yazın...');
            }
        } catch (error) {
            console.error('Hakkımda bilgileri yüklenemedi:', error);
        }
    };

    const saveAboutData = async () => {
        try {
            const aboutData = { profileImage, title, aboutText, email, linkedin, phone };
            await AsyncStorage.setItem('aboutData', JSON.stringify(aboutData));
            // Tüm düzenleme modlarını kapat
            setIsEditingProfile(false);
            setIsEditingAbout(false);
            setIsEditingEmail(false);
            setIsEditingLinkedin(false);
            setIsEditingPhone(false);
            Alert.alert('Başarılı', 'Bilgiler kaydedildi!');
        } catch (error) {
            Alert.alert('Hata', 'Bilgiler kaydedilemedi.');
        }
    };

    const handleCancel = () => {
        loadAboutData(); // Değişiklikleri geri al
        setIsEditingProfile(false);
        setIsEditingAbout(false);
        setIsEditingEmail(false);
        setIsEditingLinkedin(false);
        setIsEditingPhone(false);
    };

    const pickImage = async () => {
        if (!isEditingProfile) return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });
        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const getFullName = () => currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Kullanıcı Adı';
    const getUsername = () => currentUser ? currentUser.username : 'kullanici';

    // Her alan için düzenleme ikonlarını render eden yardımcı fonksiyon
    const renderEditIcons = (isEditing, onEdit, onSave, onCancel) => (
        <View style={styles.editIconContainer}>
            {isEditing ? (
                <>
                    <TouchableOpacity onPress={onCancel} style={styles.iconButton}>
                        <Ionicons name="close-circle-outline" size={24} color="#E53935" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onSave} style={styles.iconButton}>
                        <Ionicons name="save-outline" size={24} color="#007AFF" />
                    </TouchableOpacity>
                </>
            ) : (
                <TouchableOpacity onPress={onEdit} style={styles.iconButton}>
                    <Ionicons name="create-outline" size={24} color={isDarkMode ? '#ccc' : '#666'} />
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: isDarkMode ? '#111' : '#fff' }}>
            <Header navigation={navigation} isDarkMode={isDarkMode} profileImage={profileImage} title="Hakkımda" />
            <ScrollView style={styles.container}>
                {/* Profil Bölümü */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000' }]}>Profil</Text>
                        {renderEditIcons(isEditingProfile, () => setIsEditingProfile(true), saveAboutData, handleCancel)}
                    </View>
                    <View style={styles.profileSection}>
                        <TouchableOpacity onPress={pickImage} disabled={!isEditingProfile}>
                            <View style={[styles.imageContainer, { backgroundColor: isDarkMode ? '#222' : '#e0e0e0' }]}>
                                {profileImage ? <Image source={{ uri: profileImage }} style={styles.image} /> : <Ionicons name="camera" size={40} color={isDarkMode ? '#666' : '#888'} />}
                                {isEditingProfile && <View style={styles.cameraIconOverlay}><Ionicons name="camera" size={20} color="#fff" /></View>}
                            </View>
                        </TouchableOpacity>
                        <Text style={[styles.name, { color: isDarkMode ? '#fff' : '#000' }]}>{getFullName()}</Text>
                        {isEditingProfile ? (
                            <TextInput style={[styles.titleInput, { backgroundColor: isDarkMode ? '#222' : '#f0f0f0', color: isDarkMode ? '#fff' : '#000' }]} value={title} onChangeText={setTitle} placeholder="Unvanınız" />
                        ) : (
                            <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#000' }]}>{title}</Text>
                        )}
                        <Text style={[styles.username, { color: isDarkMode ? '#ccc' : '#666' }]}>@{getUsername()}</Text>
                    </View>
                </View>

                {/* Hakkımda Bölümü */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000' }]}>Hakkımda</Text>
                        {renderEditIcons(isEditingAbout, () => setIsEditingAbout(true), saveAboutData, handleCancel)}
                    </View>
                    {isEditingAbout ? (
                        <TextInput style={[styles.aboutInput, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa', color: isDarkMode ? '#fff' : '#000' }]} value={aboutText} onChangeText={setAboutText} multiline />
                    ) : (
                        <Text style={[styles.aboutText, { color: isDarkMode ? '#fff' : '#000' }]}>{aboutText}</Text>
                    )}
                </View>

                {/* İletişim Bölümü */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#000', marginBottom: 15 }]}>İletişim Bilgileri</Text>
                    {/* E-posta */}
                    <View style={styles.contactRow}>
                        <View style={styles.contactItem}>
                            <Entypo name="mail" size={20} color={isDarkMode ? '#fff' : '#000'} style={styles.contactIcon} />
                            {isEditingEmail ? (
                                <TextInput style={[styles.contactInput, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa', color: isDarkMode ? '#fff' : '#000' }]} value={email} onChangeText={setEmail} placeholder="E-posta" keyboardType="email-address" />
                            ) : (
                                <Text style={[styles.contactText, { color: isDarkMode ? '#fff' : '#000' }]}>{email || 'Belirtilmemiş'}</Text>
                            )}
                        </View>
                        {renderEditIcons(isEditingEmail, () => setIsEditingEmail(true), saveAboutData, handleCancel)}
                    </View>
                    {/* LinkedIn */}
                    <View style={styles.contactRow}>
                        <View style={styles.contactItem}>
                            <Entypo name="linkedin" size={20} color={isDarkMode ? '#fff' : '#000'} style={styles.contactIcon} />
                            {isEditingLinkedin ? (
                                <TextInput style={[styles.contactInput, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa', color: isDarkMode ? '#fff' : '#000' }]} value={linkedin} onChangeText={setLinkedin} placeholder="LinkedIn URL" />
                            ) : (
                                <TouchableOpacity onPress={() => linkedin && Linking.openURL(linkedin)} disabled={!linkedin}>
                                    <Text style={[styles.contactText, { color: linkedin ? '#00A9E8' : (isDarkMode ? '#fff' : '#000') }]}>{linkedin || 'Belirtilmemiş'}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        {renderEditIcons(isEditingLinkedin, () => setIsEditingLinkedin(true), saveAboutData, handleCancel)}
                    </View>
                    {/* Telefon */}
                    <View style={styles.contactRow}>
                        <View style={styles.contactItem}>
                            <Entypo name="phone" size={20} color={isDarkMode ? '#fff' : '#000'} style={styles.contactIcon} />
                            {isEditingPhone ? (
                                <TextInput style={[styles.contactInput, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa', color: isDarkMode ? '#fff' : '#000' }]} value={phone} onChangeText={setPhone} placeholder="Telefon" keyboardType="phone-pad" />
                            ) : (
                                <Text style={[styles.contactText, { color: isDarkMode ? '#fff' : '#000' }]}>{phone || 'Belirtilmemiş'}</Text>
                            )}
                        </View>
                        {renderEditIcons(isEditingPhone, () => setIsEditingPhone(true), saveAboutData, handleCancel)}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    sectionContainer: {
        marginBottom: 25,
        padding: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ddd',

    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

    },
    sectionTitle: { fontSize: 18, fontWeight: 'bold' },
    editIconContainer: { flexDirection: 'row' },
    iconButton: { padding: 5, marginLeft: 10 },
    profileSection: { alignItems: 'center' },
    imageContainer: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 5, position: 'relative', overflow: 'hidden' },
    image: { width: '100%', height: '100%' },
    cameraIconOverlay: { position: 'absolute', bottom: 0, width: '100%', height: '30%', backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    name: { fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
    title: { fontSize: 16, fontWeight: '600', paddingHorizontal: 10, paddingVertical: 5 },
    titleInput: { fontSize: 16, fontWeight: '600', textAlign: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 5, marginBottom: 5, minWidth: 150 },
    username: { fontSize: 14, fontStyle: 'italic' },
    aboutText: { fontSize: 16, lineHeight: 24 },
    aboutInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, minHeight: 120, fontSize: 16, textAlignVertical: 'top' },
    contactRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 15 },
    contactItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    contactIcon: { marginRight: 15 },
    contactText: { fontSize: 15, flex: 1 },
    contactInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 8, fontSize: 15 },
});

export default AboutScreen;
