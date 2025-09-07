import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Image, StyleSheet, ScrollView, Alert, Pressable, Dimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Header from './Header';
import { Ionicons } from '@expo/vector-icons';
import { FlatList } from 'react-native';
import { Video } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get('window').width;

function PlaceVisitedScreen({ navigation, isDarkMode, profileImage }) {
    const [city, setCity] = useState('');
    const [cities, setCities] = useState([]);
    const [selectedCityIndex, setSelectedCityIndex] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [place, setPlace] = useState('');
    const [comment, setComment] = useState('');
    const [placeImages, setPlaceImages] = useState([]);

    // Modal büyük fotoğraflar
    const [imageModalVisible, setImageModalVisible] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [modalImages, setModalImages] = useState([]);

    // Şehir kapak resmi için
    const [coverImageModalVisible, setCoverImageModalVisible] = useState(false);
    const [selectedCityForCover, setSelectedCityForCover] = useState(null);

    // Video ekleme
    const [placeVideos, setPlaceVideos] = useState([]);
    const [videoModal, setVideoModal] = useState({ visible: false, uri: null });

    // Düzenleme için
    const [editingPlaceIndex, setEditingPlaceIndex] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    // Firebase'den verileri yükle
    useEffect(() => {
        loadCities();
    }, []);

    // Şehirleri kaydet
    const saveCities = async (citiesData) => {
        try {
            // AsyncStorage kullanarak şehirleri kaydet
            await AsyncStorage.setItem('userCities', JSON.stringify(citiesData));
            console.log('✅ Şehirler kaydedildi');
        } catch (error) {
            console.error('❌ Şehirler kaydedilemedi:', error);
            Alert.alert('Hata', 'Şehirler kaydedilirken bir hata oluştu.');
        }
    };

    // AsyncStorage'dan şehirleri yükle
    const loadCities = async () => {
        try {
            console.log('🔄 Şehirler yükleniyor...');
            const savedCities = await AsyncStorage.getItem('userCities');
            if (savedCities) {
                setCities(JSON.parse(savedCities));
                console.log('✅ Şehirler yüklendi:', JSON.parse(savedCities).length);
            } else {
                setCities([]);
                console.log('✅ Yeni kullanıcı - boş şehir listesi');
            }
        } catch (error) {
            console.error('❌ Şehirler yüklenemedi:', error);
            setCities([]);
        }
    };

    // Türkçe büyük harf fonksiyonu
    function toTurkishUpperCase(str) {
        if (!str) return '';
        const letters = { 'i': 'İ', 'ş': 'Ş', 'ğ': 'Ğ', 'ü': 'Ü', 'ö': 'Ö', 'ç': 'Ç', 'ı': 'I' };
        str = str.replace(/([iışğüçö])/g, letter => letters[letter]);
        return str.toUpperCase();
    }

    // Şehir adını normalize et (I ve İ düzeltmesi)
    function normalizeCityName(str) {
        if (!str) return '';
        // Metni önce Türkçeye uygun şekilde büyük harfe çevir.
        return toTurkishUpperCase(str.trim());
    }

    // Türkiye şehirleri listesi
    const TURKISH_CITIES = [
        'ADANA', 'ADIYAMAN', 'AFYONKARAHİSAR', 'AĞRI', 'AMASYA', 'ANKARA', 'ANTALYA', 'ARTVİN', 'AYDIN', 'BALIKESİR', 'BİLECİK', 'BİNGÖL', 'BİTLİS', 'BOLU', 'BURDUR', 'BURSA', 'ÇANAKKALE', 'ÇANKIRI', 'ÇORUM', 'DENİZLİ', 'DİYARBAKIR', 'EDİRNE', 'ELAZIĞ', 'ERZİNCAN', 'ERZURUM', 'ESKİŞEHİR', 'GAZİANTEP', 'GİRESUN', 'GÜMÜŞHANE', 'HAKKARİ', 'HATAY', 'ISPARTA', 'MERSİN', 'İSTANBUL', 'İZMİR', 'KARS', 'KASTAMONU', 'KAYSERİ', 'KIRKLARELİ', 'KIRŞEHİR', 'KOCAELİ', 'KONYA', 'KÜTAHYA', 'MALATYA', 'MANİSA', 'KAHRAMANMARAŞ', 'MARDİN', 'MUĞLA', 'MUŞ', 'NEVŞEHİR', 'NİĞDE', 'ORDU', 'RİZE', 'SAKARYA', 'SAMSUN', 'SİİRT', 'SİNOP', 'SİVAS', 'TEKİRDAĞ', 'TOKAT', 'TRABZON', 'TUNCELİ', 'ŞANLIURFA', 'UŞAK', 'VAN', 'YOZGAT', 'ZONGULDAK', 'AKSARAY', 'BAYBURT', 'KARAMAN', 'KIRIKKALE', 'BATMAN', 'ŞIRNAK', 'BARTIN', 'ARDAHAN', 'IĞDIR', 'YALOVA', 'KARABÜK', 'KİLİS', 'OSMANİYE', 'DÜZCE'
    ];

    const addCity = async () => {
        if (!city || city.trim() === '') {
            Alert.alert('Uyarı', 'Lütfen bir şehir adı girin.');
            return;
        }

        const cityName = normalizeCityName(city);
        console.log('Girilen şehir:', city, 'Normalize edilmiş:', cityName);

        if (!cityName) {
            Alert.alert('Uyarı', 'Geçersiz şehir adı!');
            return;
        }

        const existingCity = cities.find(c => c.name.toLowerCase() === cityName.toLowerCase());
        if (existingCity) {
            Alert.alert('Uyarı', `${cityName} şehri zaten mevcut!`);
            return;
        }

        if (!TURKISH_CITIES.includes(cityName)) {
            Alert.alert('Uyarı', `'${cityName}' Türkiye'de bir şehir olarak bulunamadı!`);
            return;
        }

        try {
            const placeData = {
                name: cityName,
                places: [],
                coverImage: null,
                visitDate: new Date().toISOString()
            };

            const newCities = [...cities, placeData];
            setCities(newCities);
            saveCities(newCities);
            setCity('');

            console.log('✅ Şehir başarıyla eklendi:', cityName);
        } catch (error) {
            console.error('❌ Şehir eklenemedi:', error);
            Alert.alert('Hata', `Şehir eklenirken bir hata oluştu: ${error.message}`);
        }
    };

    const openModal = (index) => {
        setSelectedCityIndex(index);
        setModalVisible(true);
        setPlace('');
        setComment('');
        setPlaceImages([]);
        setPlaceVideos([]);
        setIsEditing(false);
        setEditingPlaceIndex(null);
    };

    const addPlace = () => {
        if (place && selectedCityIndex !== null) {
            if (isEditing && editingPlaceIndex !== null) {
                // Düzenleme modu
                const updatedCities = [...cities];
                updatedCities[selectedCityIndex].places[editingPlaceIndex] = {
                    name: toTurkishUpperCase(place),
                    comment,
                    images: placeImages,
                    videos: placeVideos
                };
                setCities(updatedCities);
                saveCities(updatedCities);
                setIsEditing(false);
                setEditingPlaceIndex(null);
                // Form temizle
                setPlace('');
                setComment('');
                setPlaceImages([]);
                setPlaceVideos([]);
            } else {
                // Yeni ekleme
                const newPlace = { name: toTurkishUpperCase(place), comment, images: placeImages, videos: placeVideos };
                const updatedCities = [...cities];
                updatedCities[selectedCityIndex].places.push(newPlace);
                setCities(updatedCities);
                saveCities(updatedCities);

                // Aktivite ekle
                addActivityToHome();

                // Form temizle
                setPlace('');
                setComment('');
                setPlaceImages([]);
                setPlaceVideos([]);
            }
        }
    };

    const addActivityToHome = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            // Aktivite sayısını AsyncStorage'da sakla
            const existingActivities = await AsyncStorage.getItem('dailyActivities');
            const activities = existingActivities ? JSON.parse(existingActivities) : {};
            activities[today] = (activities[today] || 0) + 1;
            await AsyncStorage.setItem('dailyActivities', JSON.stringify(activities));
            console.log('✅ Aktivite eklendi:', today);
        } catch (error) {
            console.error('Aktivite eklenemedi:', error);
        }
    };

    const editPlace = (placeIndex) => {
        const place = cities[selectedCityIndex].places[placeIndex];
        setPlace(place.name || '');
        setComment(place.comment || '');
        setPlaceImages(place.images ? [...place.images] : []);
        setPlaceVideos(place.videos ? [...place.videos] : []);
        setIsEditing(true);
        setEditingPlaceIndex(placeIndex);
    };

    const deleteCity = (index) => {
        Alert.alert(
            "Şehri Sil",
            `${cities[index].name} şehrini silmek istediğinize emin misiniz?`,
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Sil",
                    onPress: () => {
                        const updatedCities = [...cities];
                        updatedCities.splice(index, 1);
                        setCities(updatedCities);
                        saveCities(updatedCities);
                        closeModal();
                    },
                    style: "destructive"
                }
            ]
        );
    };

    const deletePlace = (placeIndex) => {
        if (selectedCityIndex !== null) {
            const updatedCities = [...cities];
            updatedCities[selectedCityIndex].places.splice(placeIndex, 1);
            setCities(updatedCities);
            saveCities(updatedCities);
        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });
        if (!result.canceled) {
            setPlaceImages([...placeImages, result.assets[0].uri]);
        }
    };

    // Kapak resmi seçme fonksiyonu
    const pickCoverImage = async (cityIndex) => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });
        if (!result.canceled) {
            const updatedCities = [...cities];
            updatedCities[cityIndex].coverImage = result.assets[0].uri;
            setCities(updatedCities);
            saveCities(updatedCities);
        }
    };

    // Video ekleme
    const pickVideo = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Videos,
            allowsEditing: false,
            quality: 1,
        });
        if (!result.canceled) {
            setPlaceVideos([...placeVideos, result.assets[0].uri]);
        }
    };

    const closeModal = () => {
        setModalVisible(false);
        setSelectedCityIndex(null);
    };

    const openImageModal = (images, index) => {
        setModalImages(images);
        setSelectedImageIndex(index);
        setImageModalVisible(true);
    };

    const closeImageModal = () => {
        setImageModalVisible(false);
        setModalImages([]);
        setSelectedImageIndex(0);
    };

    return (
        <View style={{ flex: 1, backgroundColor: isDarkMode ? '#111' : '#fff' }}>
            <Header navigation={navigation} isDarkMode={isDarkMode} profileImage={profileImage} title="Gezilen Yerler" />

            {/* Şehir ekleme */}
            <View style={{ flexDirection: 'row', marginTop: 20, justifyContent: 'center', marginBottom: 20, }}>
                <TextInput
                    value={city}
                    // DEĞİŞİKLİK: onChangeText artık metni olduğu gibi alıyor.
                    onChangeText={text => setCity(text)}
                    // DEĞİŞİKLİK: autoCapitalize klavyenin büyük harf modunda açılmasını sağlar.
                    autoCapitalize="characters"
                    placeholder="Şehir girin"
                    style={{
                        borderWidth: 1, borderColor: '#ccc', borderRadius: 8,
                        padding: 12, width: 220, marginRight: 8,
                        backgroundColor: isDarkMode ? '#222' : '#fff',
                        color: isDarkMode ? '#fff' : '#111'
                    }}
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                />
                <TouchableOpacity onPress={addCity} style={styles.addButton}>
                    <Text style={{ color: '#fff' }}>Ekle</Text>
                </TouchableOpacity>
            </View>

            {/* Şehir listesi */}
            <ScrollView style={{ height: '90%' }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 16 }}>
                    {cities.map((c, idx) => (
                        <View key={idx} style={{ alignItems: 'center', marginBottom: 16 }}>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: isDarkMode ? '#fff' : '#111' }}>
                                {c.name}
                            </Text>
                            <View style={styles.cityBoxContainer}>
                                <TouchableOpacity style={styles.cityBox} onPress={() => openModal(idx)}>
                                    {c.coverImage ? (
                                        <Image source={{ uri: c.coverImage }} style={{ width: '100%', height: '100%' }} />
                                    ) : c.places.length > 0 && c.places[0].images.length > 0 ? (
                                        <Image source={{ uri: c.places[0].images[0] }} style={{ width: '100%', height: '100%' }} />
                                    ) : (
                                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', }}>
                                            <Text style={{ color: '#666' }}>Fotoğraf Yok</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => pickCoverImage(idx)}
                                    style={styles.coverImageButton}
                                >
                                    <Ionicons name="camera" size={20} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>

            {/* Şehir içeriği modalı */}
            <Modal visible={modalVisible} animationType="slide" onRequestClose={closeModal}>
                {selectedCityIndex !== null && (
                    <View style={{ flex: 1, backgroundColor: isDarkMode ? '#222' : '#fff', marginTop: 30 }}>
                        <ScrollView style={{ padding: 20 }}>
                            <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 20, color: isDarkMode ? '#fff' : '#111' }}>
                                {cities[selectedCityIndex].name}
                            </Text>

                            <TouchableOpacity onPress={() => deleteCity(selectedCityIndex)} style={[styles.addButton, { backgroundColor: '#f44336', marginBottom: 10 }]}>
                                <Text style={{ color: '#fff' }}>Şehri Sil</Text>
                            </TouchableOpacity>

                            <TextInput
                                value={place}
                                onChangeText={setPlace}
                                placeholder="Gezilecek yer girin"
                                style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#111' }]}
                                placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                            />
                            <TextInput
                                value={comment}
                                onChangeText={setComment}
                                placeholder="Yorum girin"
                                multiline
                                style={[styles.input, { height: 80, textAlignVertical: 'top', backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#111' }]}
                                placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                            />
                            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                                <TouchableOpacity onPress={pickImage} style={[styles.addButton, { marginRight: 10, flex: 1 }]}>
                                    <Text style={{ color: '#fff' }}>Fotoğraf Ekle</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={pickVideo} style={[styles.addButton, { flex: 1 }]}>
                                    <Text style={{ color: '#fff' }}>Video Ekle</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                {placeImages && Array.isArray(placeImages) && placeImages.map((uri, idx) => (
                                    <Image key={idx} source={{ uri }} style={styles.imageThumb} />
                                ))}
                                {placeVideos && Array.isArray(placeVideos) && placeVideos.map((uri, idx) => (
                                    <TouchableOpacity key={idx} onPress={() => setVideoModal({ visible: true, uri })}>
                                        <View style={styles.videoThumb}><Ionicons name="play" size={32} color="#fff" /></View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            {/* Video Modal */}
                            <Modal visible={videoModal.visible} transparent={true} animationType="fade" onRequestClose={() => setVideoModal({ visible: false, uri: null })}>
                                <View style={styles.fullImageContainer}>
                                    <TouchableOpacity onPress={() => setVideoModal({ visible: false, uri: null })} style={styles.closeButton}>
                                        <Ionicons name="close" size={30} color="#fff" />
                                    </TouchableOpacity>
                                    {videoModal.uri && (
                                        <Video source={{ uri: videoModal.uri }} style={styles.modalVideo} useNativeControls resizeMode="contain" />
                                    )}
                                </View>
                            </Modal>

                            <TouchableOpacity onPress={addPlace} style={[styles.addButton, { marginTop: 12 }]}>
                                <Text style={{ color: '#fff' }}>{isEditing ? 'Güncelle' : 'Kaydet'}</Text>
                            </TouchableOpacity>

                            <Text style={{ fontSize: 18, marginTop: 24, fontWeight: 'bold', color: isDarkMode ? '#fff' : '#111' }}>GEZİLECEK YERLER</Text>
                            {cities[selectedCityIndex].places && cities[selectedCityIndex].places.map((p, idx) => (
                                <View key={idx} style={[styles.placeContainer, { backgroundColor: isDarkMode ? '#333' : '#f9f9f9' }]}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text style={{ fontWeight: 'bold', fontSize: 16, color: isDarkMode ? '#fff' : '#111' }}>{p.name || 'İsimsiz Yer'}</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <TouchableOpacity onPress={() => editPlace(idx)} style={{ marginRight: 10 }}>
                                                <Ionicons name="create" size={20} color="#007AFF" />
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => deletePlace(idx)}>
                                                <Ionicons name="trash-bin" size={20} color="#f44336" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <Text style={{ marginBottom: 6, color: isDarkMode ? '#fff' : '#111' }}>{p.comment || ''}</Text>

                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                        {p.images && Array.isArray(p.images) && p.images.map((imgUri, i) => (
                                            <Pressable key={i} onPress={() => openImageModal(p.images, i)}>
                                                <Image source={{ uri: imgUri }} style={styles.imageThumb} />
                                            </Pressable>
                                        ))}
                                        {p.videos && Array.isArray(p.videos) && p.videos.map((videoUri, i) => (
                                            <TouchableOpacity key={i} onPress={() => setVideoModal({ visible: true, uri: videoUri })}>
                                                <View style={styles.videoThumb}>
                                                    <Ionicons name="play" size={32} color="#fff" />
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            ))}

                            <TouchableOpacity onPress={closeModal} style={[styles.addButton, { marginTop: 30, backgroundColor: '#666' }]}>
                                <Text style={{ color: '#fff' }}>Kapat</Text>
                            </TouchableOpacity>
                        </ScrollView>

                        {/* Büyük görsel modalı - Şehir modalı içinde */}
                        <Modal visible={imageModalVisible} transparent={true} animationType="fade" onRequestClose={closeImageModal}>
                            <View style={styles.fullImageContainer}>
                                <TouchableOpacity onPress={closeImageModal} style={styles.closeButton}>
                                    <Ionicons name="close" size={30} color="#fff" />
                                </TouchableOpacity>

                                <View style={styles.imageModalContent}>
                                    <FlatList
                                        data={modalImages}
                                        horizontal
                                        pagingEnabled
                                        initialScrollIndex={selectedImageIndex}
                                        getItemLayout={(data, index) => ({
                                            length: screenWidth - 40,
                                            offset: (screenWidth - 40) * index,
                                            index,
                                        })}
                                        keyExtractor={(item, index) => index.toString()}
                                        renderItem={({ item }) => (
                                            <View style={styles.imageModalItem}>
                                                <Image
                                                    source={{ uri: item }}
                                                    style={styles.modalImage}
                                                    resizeMode="contain"
                                                />
                                            </View>
                                        )}
                                    />
                                </View>
                            </View>
                        </Modal>
                    </View>
                )}
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    cityBoxContainer: {
        position: 'relative',
    },
    cityBox: {
        width: 150,
        height: 150,
        backgroundColor: '#fff',
        borderRadius: 100,
        overflow: 'hidden',
        margin: 8,
        borderWidth: 1,
        borderColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomColor: '#007AFF',
        borderBottomWidth: 2,
    },
    coverImageButton: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0, 122, 255, 0.8)',
        borderRadius: 20,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    addButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
    },
    imageThumb: {
        width: 60,
        height: 60,
        margin: 4,
        borderRadius: 8,
    },
    placeContainer: {
        marginTop: 16,
        padding: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
    },
    fullImageContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.95)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageModalContent: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageModalItem: {
        width: screenWidth - 40,
        height: '80%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalImage: {
        width: '100%',
        height: '100%',
    },
    closeButton: {
        position: 'absolute',
        top: 50,
        right: 30,
        zIndex: 1,
    },
    videoThumb: {
        width: 60,
        height: 60,
        margin: 4,
        borderRadius: 8,
        backgroundColor: '#222',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalVideo: {
        width: '100%',
        height: 300,
    }
});

export default PlaceVisitedScreen;
