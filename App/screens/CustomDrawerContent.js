import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Image, Text, StyleSheet, Alert, Modal, Pressable } from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import Feather from '@expo/vector-icons/Feather';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

function CustomDrawerContent(props) {
    const { isDarkMode, toggleDarkMode, menuData, profileImage, setProfileImage, onLogout } = props;
    const [openKeys, setOpenKeys] = React.useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        loadCurrentUser();
    }, []);

    // Kullanıcı değiştiğinde bilgileri yeniden yükle
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
            if (user) {
                await loadCurrentUser();
            } else {
                setCurrentUser(null);
            }
        });

        return () => unsubscribe();
    }, []);

    const loadCurrentUser = async () => {
        try {
            const user = auth.currentUser;
            if (user) {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    setCurrentUser(userData);
                    console.log('Kullanıcı bilgileri yüklendi:', userData);
                } else {
                    // Eğer kullanıcı dokümanı yoksa, Firebase Auth'dan temel bilgileri al
                    setCurrentUser({
                        email: user.email,
                        firstName: user.displayName ? user.displayName.split(' ')[0] : '',
                        lastName: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
                        username: user.email ? user.email.split('@')[0] : 'kullanici'
                    });
                    console.log('Firebase Auth bilgileri kullanıldı');
                }
            }
        } catch (error) {
            console.error('Kullanıcı bilgileri yüklenemedi:', error);
            // Hata durumunda Firebase Auth bilgilerini kullan
            const user = auth.currentUser;
            if (user) {
                setCurrentUser({
                    email: user.email,
                    firstName: user.displayName ? user.displayName.split(' ')[0] : '',
                    lastName: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
                    username: user.email ? user.email.split('@')[0] : 'kullanici'
                });
            }
        }
    };

    const handlePress = (item) => {
        if (item.children) {
            setOpenKeys(prev => ({ ...prev, [item.key]: !prev[item.key] }));
        } else {
            if (item.key === 'ana-sayfa') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Home');
                }, 250);
            } else if (item.key === 'takvim') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Calendar');
                }, 250);
            } else if (item.key === 'profile') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Profile');
                }, 250);
            } else if (item.key === 'projects') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Projects');
                }, 250);
            } else if (item.key === 'home') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Home');
                }, 250);
            } else if (item.key === 'todo') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('TodoList');
                }, 250);
            } else if (item.key === 'sertifikalarım') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Certificate');
                }, 250);
            } else if (item.key === 'gezilen-yerler') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('PlaceVisited');
                }, 250);
            } else if (item.key === 'dashboard') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Dashboard');
                }, 250);
            } else if (item.key === 'ayarlar') {
                props.navigation.closeDrawer();
                setTimeout(() => {
                    props.navigation.navigate('Settings');
                }, 250);
            }
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Çıkış Yap',
            'Hesabınızdan çıkış yapmak istediğinize emin misiniz?',
            [
                {
                    text: 'İptal',
                    style: 'cancel',
                },
                {
                    text: 'Çıkış Yap',
                    style: 'destructive',
                    onPress: () => {
                        if (onLogout) {
                            onLogout();
                        }
                    },
                },
            ]
        );
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('İzin Gerekli', 'Galeriye erişim izni verilmedi.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
            const newImageUri = result.assets[0].uri;
            setProfileImage(newImageUri);

            // Kullanıcıya özel olarak kaydet
            try {
                const user = auth.currentUser;
                if (user) {
                    await AsyncStorage.setItem(`profileImage_${user.uid}`, newImageUri);
                }
            } catch (error) {
                console.error('Profil resmi kaydedilirken hata:', error);
            }

            setModalVisible(false);
        }
    };

    const getFullName = () => {
        if (currentUser && currentUser.firstName && currentUser.lastName) {
            return `${currentUser.firstName} ${currentUser.lastName}`;
        } else if (currentUser && currentUser.email) {
            const emailName = currentUser.email.split('@')[0];
            return emailName.charAt(0).toUpperCase() + emailName.slice(1); // İlk harfi büyük yap
        }
        return 'Kullanıcı';
    };

    const getUsername = () => {
        if (currentUser && currentUser.username) {
            return currentUser.username;
        } else if (currentUser && currentUser.email) {
            return currentUser.email.split('@')[0];
        }
        return 'kullanici';
    };

    const getUserEmail = () => {
        if (currentUser && currentUser.email) {
            return currentUser.email;
        }
        return '';
    };

    const renderMenu = (items, level = 0) => (
        items.map(item => (
            <View key={item.key}>
                <TouchableOpacity
                    style={{
                        paddingLeft: 20 * level, flexDirection: 'row',
                        alignItems: 'center', paddingVertical: 8,
                    }}
                    onPress={() => handlePress(item)}
                >
                    {item.icon && item.icon(isDarkMode ? '#fff' : '#000')}
                    <Text style={{ color: isDarkMode ? '#fff' : '#000', fontSize: 22, marginLeft: 8, margin: 10, fontFamily: 'fantasy' }}>
                        {item.label}
                    </Text>
                    {item.children && (
                        <Text style={{ marginLeft: 4, color: isDarkMode ? '#fff' : '#000' }}>{openKeys[item.key] ? '▲' : '▼'}</Text>
                    )}
                </TouchableOpacity>
                {item.children && openKeys[item.key] && (
                    <View>
                        {renderMenu(item.children, level + 1)}
                    </View>
                )}
            </View>
        ))
    );

    return (
        <View style={{ flex: 1, backgroundColor: isDarkMode ? '#111' : '#fff' }}>
            <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }} showsVerticalScrollIndicator={false}>
                <View style={[styles.profileSection, { backgroundColor: isDarkMode ? '#111' : '#fff' }]} >
                    <TouchableOpacity onPress={() => setModalVisible(true)} style={{ alignItems: 'center' }}>
                        {profileImage ? (
                            <Image
                                source={{ uri: profileImage }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <View style={styles.defaultProfileImage}>
                                <Ionicons name="person" size={40} color={isDarkMode ? '#ccc' : '#666'} />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={[styles.profileName, { color: isDarkMode ? '#fff' : '#000' }]}>
                        {currentUser ? getFullName() : 'Yükleniyor...'}
                    </Text>
                    <Text style={[styles.profileUserName, { color: isDarkMode ? '#ccc' : '#666' }]}>
                        @{currentUser ? getUsername() : 'kullanici'}
                    </Text>
                </View>
                {renderMenu(menuData)}
                <View style={[styles.footer, { backgroundColor: isDarkMode ? '#111' : '#fff', borderTopColor: isDarkMode ? '#333' : '#ccc' }]}>
                    {isDarkMode ? (
                        <TouchableOpacity onPress={toggleDarkMode}>
                            <Feather name="sun" size={30} color="#fff" />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity onPress={toggleDarkMode}>
                            <Entypo name="moon" size={30} color="#222" />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        style={[styles.footerButton, { backgroundColor: isDarkMode ? '#222' : '#f44336' }]}
                        onPress={handleLogout}
                    >
                        <Ionicons name="log-out-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={[styles.footerButtonText, { color: '#fff' }]}>Çıkış Yap</Text>
                    </TouchableOpacity>
                </View>
            </DrawerContentScrollView>

            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#222' : '#fff' }]}>
                        {profileImage ? (
                            <Image
                                source={{ uri: profileImage }}
                                style={styles.bigProfileImage}
                            />
                        ) : (
                            <View style={styles.bigDefaultProfileImage}>
                                <Ionicons name="person" size={80} color={isDarkMode ? '#ccc' : '#666'} />
                            </View>
                        )}
                        <Pressable style={styles.addPhotoButton} onPress={pickImage}>
                            <Text style={{ color: '#fff', fontSize: 16 }}>Fotoğraf Ekle</Text>
                        </Pressable>
                        <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
                            <Text style={{ color: isDarkMode ? '#fff' : '#222', fontSize: 16 }}>Kapat</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    profileSection: {
        alignItems: 'center',
        marginBottom: 20,
        boxShadow: '0 0 10px 0 rgba(0, 0, 0, 0.1)',
        backgroundColor: '#fff',
        width: '100%',
        alignSelf: 'center',
        marginTop: 40,
    },
    profileImage: {
        width: 90,
        height: 90,
        borderRadius: 50,
        marginTop: 10,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: '#eee',
    },
    defaultProfileImage: {
        width: 90,
        height: 90,
        borderRadius: 50,
        marginTop: 10,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: '#eee',
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bigProfileImage: {
        width: 220,
        height: 220,
        borderRadius: 110,
        marginBottom: 20,
        borderWidth: 3,
        borderColor: '#00A9E8',
        alignSelf: 'center',
    },
    bigDefaultProfileImage: {
        width: 220,
        height: 220,
        borderRadius: 110,
        marginBottom: 20,
        borderWidth: 3,
        borderColor: '#00A9E8',
        alignSelf: 'center',
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        padding: 24,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    addPhotoButton: {
        backgroundColor: '#00A9E8',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 8,
        marginBottom: 12,
    },
    closeButton: {
        paddingVertical: 8,
        paddingHorizontal: 32,
        borderRadius: 8,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#aaa',
    },
    profileName: {
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    profileUserName: {
        marginBottom: 5,
    },
    profileFullName: {
        fontSize: 14,
        marginBottom: 5,
        fontStyle: 'italic',
    },
    footerButton: {
        width: 100,
        backgroundColor: '#00A9E8',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
        alignItems: 'center',
        bottom: 0,
    },
    footerButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 40,
        padding: 20,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#ccc',
        bottom: -30
    },
});

export default CustomDrawerContent; 