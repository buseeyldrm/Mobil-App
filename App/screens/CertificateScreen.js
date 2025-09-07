import React, { useState, useEffect } from 'react';
import { View, Text, Button, FlatList, StyleSheet, TouchableOpacity, Modal, Platform, Dimensions, TextInput, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import Header from './Header';
import { WebView } from 'react-native-webview';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as FileSystem from 'expo-file-system';
import { certificateService } from '../services/databaseService';

// Storage key for certificates
const STORAGE_KEY = 'certificates';

export default function CertificateScreen({ isDarkMode, navigation, profileImage }) {
  const [certificates, setCertificates] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [certTitle, setCertTitle] = useState('');

  // Firebase'den sertifika listesini yükle
  const loadPDFs = async () => {
    try {
      const userCertificates = await certificateService.getUserCertificates();
      setCertificates(userCertificates);
    } catch (error) {
      console.error('Sertifikalar yüklenemedi:', error);
      setCertificates([]);
    }
  };

  useEffect(() => {
    // Firebase authentication removed - just load PDFs directly
    loadPDFs();
  }, []);

  // PDF seç ve localde sakla
  const pickDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const file = result.assets[0];
      setPendingFile(file);
      setAddModalVisible(true);
    }
  };

  // Sertifika ekle ve Firebase'e kaydet
  const handleAddCertificate = async () => {
    if (pendingFile && certTitle.trim()) {
      try {
        const destPath = FileSystem.documentDirectory + Date.now() + '_' + pendingFile.name;
        await FileSystem.copyAsync({ from: pendingFile.uri, to: destPath });
        
        const certificateData = {
          name: pendingFile.name,
          uri: destPath,
          title: certTitle
        };
        
        const newCert = await certificateService.createCertificate(certificateData);
        const newList = [...certificates, newCert];
        setCertificates(newList);
        setPendingFile(null);
        setCertTitle('');
        setAddModalVisible(false);
      } catch (error) {
        console.error('Sertifika eklenemedi:', error);
        Alert.alert('Hata', 'Sertifika eklenirken bir hata oluştu.');
      }
    }
  };

  // PDF sil
  const handleDeleteCertificate = (index) => {
    Alert.alert(
      'Sertifika Sil',
      'Silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Evet', style: 'destructive', onPress: async () => {
            try {
              const cert = certificates[index];
              await FileSystem.deleteAsync(cert.uri, { idempotent: true });
              await certificateService.deleteCertificate(cert.id);
              const newList = certificates.filter((_, i) => i !== index);
              setCertificates(newList);
            } catch (error) {
              console.error('Sertifika silinemedi:', error);
              Alert.alert('Hata', 'Sertifika silinirken bir hata oluştu.');
            }
          }
        }
      ]
    );
  };

  const renderCertificate = ({ item, index }) => (
    <View style={styles.certCardWrapper}>
      <TouchableOpacity
        style={[
          styles.certCard,
          { backgroundColor: isDarkMode ? '#212121' : '#f5f5f5', borderColor: isDarkMode ? '#444' : '#eee' }
        ]}
        onPress={() => setSelectedPdf(item.uri)}
        activeOpacity={0.85}
      >
        <View style={styles.deleteIconWrapper}>
          <TouchableOpacity onPress={() => handleDeleteCertificate(index)} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
            <Text style={styles.deleteIcon}>
              <AntDesign name="delete" size={24} color="black" />
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.pdfThumbBig}>
          <Text style={styles.pdfIconBig}>📄</Text>
        </View>
        <Text style={[styles.certTitle, { color: isDarkMode ? '#fff' : '#1976d2', marginTop: 10 }]} numberOfLines={2} ellipsizeMode="tail">
          {item.title}
        </Text>
        <View style={styles.pdfLabelWrapper}>
          <Text style={styles.pdfLabel}>PDF</Text>
        </View>
        <Text style={[styles.certName, { color: isDarkMode ? '#eee' : '#555', marginTop: 4 }]} numberOfLines={1} ellipsizeMode="tail">
          {item.name}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const closeModal = () => {
    setSelectedPdf(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#111' : '#f9f9f9' }]}>
      <Header
        navigation={navigation}
        isDarkMode={isDarkMode}
        profileImage={profileImage}
        title="Sertifikalarım"
      />
      <View style={styles.certHeader}>
        <Button title="Sertifika Ekle" onPress={pickDocument} />
      </View>
      <View style={styles.listWrapper}>
        <FlatList
          data={certificates}
          keyExtractor={(item, index) => item.uri || item.name || index.toString()}
          renderItem={renderCertificate}
          contentContainerStyle={{ alignItems: 'center', paddingBottom: 40 }}
          ListEmptyComponent={
            <Text style={{ color: '#aaa', textAlign: 'center', marginTop: 24 }}>Henüz sertifika eklenmedi.</Text>
          }
        />
      </View>
      {/* Sertifika başlık girişi için modal */}
      <Modal
        visible={addModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setAddModalVisible(false);
          setPendingFile(null);
          setCertTitle('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.addModalContent}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 12 }}>Sertifika Başlığı</Text>
            <Text style={{ color: '#888', marginBottom: 8, fontSize: 13 }}>Örn: Udemy İngilizce Kursu</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Sertifika başlığı girin"
                value={certTitle}
                onChangeText={setCertTitle}
                autoFocus
              />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 }}>
              <Button title="İptal" onPress={() => {
                setAddModalVisible(false);
                setPendingFile(null);
                setCertTitle('');
              }} />
              <View style={{ width: 12 }} />
              <Button title="Ekle" onPress={handleAddCertificate} disabled={!certTitle.trim()} />
            </View>
          </View>
        </View>
      </Modal>
      {/* PDF önizleme modalı */}
      <Modal
        visible={!!selectedPdf}
        animationType="slide"
        onRequestClose={closeModal}
        transparent={false}
      >
        <View style={{ flex: 1 }}>
          {selectedPdf && (
            <>
              <WebView
                source={{ uri: selectedPdf }}
                style={{ flex: 1, width: Dimensions.get('window').width }}
                originWhitelist={['*']}
                useWebKit={true}
                startInLoadingState={true}
              />
              <View style={{ alignItems: 'center', marginVertical: 16 }}>
                <Button title="Kapat" onPress={closeModal} />
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  certHeader: { marginBottom: 12, alignItems: 'flex-end', marginTop: 20 },
  listWrapper: { flex: 1, width: '100%', alignItems: 'center' },
  certCardWrapper: { width: 350, alignItems: 'center', marginBottom: 10 },
  certCard: {
    width: 350,
    height: 220,
    borderRadius: 18,
    borderWidth: 1.5,
    marginBottom: 0,
    marginHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 6,
    padding: 10,
    backgroundColor: "red",
  },
  deleteIconWrapper: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
  deleteIcon: {
    fontSize: 22,
    color: '#d32f2f',
  },
  pdfThumbBig: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: 'rgba(25, 118, 210, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  pdfIconBig: { fontSize: 48 },
  certTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'center' },
  pdfLabelWrapper: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginTop: 6,
    alignSelf: 'center',
  },
  pdfLabel: { color: '#fff', fontWeight: 'bold', fontSize: 12, letterSpacing: 1 },
  certName: { fontSize: 13, textAlign: 'center', marginTop: 2 },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addModalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: 320,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#fafafa',
  },
  input: {
    height: 40,
    paddingHorizontal: 10,
    fontSize: 15,
    color: '#222',
  },
}); 