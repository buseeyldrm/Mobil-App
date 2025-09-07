import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Header from './Header';
import { Ionicons } from '@expo/vector-icons';

function AppGuideScreen({ navigation, isDarkMode, profileImage }) {
    const styles = getDynamicStyles(isDarkMode);

    const guideSections = [
        {
            title: '🎯 Uygulama Nedir?',
            content: 'Bu uygulama, günlük hayatınızı organize etmenizi sağlayan kapsamlı bir kişisel asistan uygulamasıdır. Todo listesi, takvim notları, aktivite takibi ve daha fazlasını tek bir yerden yönetebilirsiniz.',
            icon: 'apps'
        },
        {
            title: '📝 Todo Listesi',
            content: '• Yapılacak işlerinizi ekleyin ve takip edin\n• Tamamlanan görevleri işaretleyin\n• Takvim notlarınızı todo listesine dönüştürün\n• İstatistiklerinizi görüntüleyin',
            icon: 'checkmark-circle'
        },
        {
            title: '📅 Takvim Notları',
            content: '• Önemli tarihler için notlar ekleyin\n• Günlük planlarınızı kaydedin\n• Notlarınızı todo listesine kolayca aktarın',
            icon: 'calendar'
        },
        {
            title: '📊 Dashboard',
            content: '• Günlük aktivite istatistiklerinizi görün\n• Performansınızı takip edin\n• Motivasyonunuzu artırın',
            icon: 'stats-chart'
        },
        {
            title: '☁️ Senkronizasyon',
            content: '• Verileriniz otomatik olarak bulutta saklanır\n• Telefon ve emülatör arasında senkronizasyon\n• İnternet bağlantısı olmadan da çalışır\n• Manuel senkronizasyon seçeneği',
            icon: 'cloud-upload'
        },
        {
            title: '🔔 Bildirimler',
            content: '• Günlük hatırlatıcılar alın\n• Todo hatırlatıcıları\n• Özelleştirilebilir bildirim ayarları',
            icon: 'notifications'
        },
        {
            title: '🌙 Karanlık Mod',
            content: '• Göz yorgunluğunu azaltan karanlık tema\n• Otomatik tema değişimi\n• Kişiselleştirilebilir görünüm',
            icon: 'moon'
        },
        {
            title: '💡 İpuçları',
            content: '• Düzenli olarak todo listenizi güncelleyin\n• Takvim notlarınızı aktif kullanın\n• Senkronizasyonu düzenli yapın\n• Bildirimleri açık tutun',
            icon: 'bulb'
        }
    ];

    const renderSection = (section, index) => (
        <View key={index} style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name={section.icon} size={24} color="#007AFF" style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <Text style={styles.sectionContent}>{section.content}</Text>
        </View>
    );

    return (
        <View style={styles.mainContainer}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Uygulama Kılavuzu"
            />

            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <View style={styles.welcomeSection}>
                    <Ionicons name="book" size={48} color="#007AFF" />
                    <Text style={styles.welcomeTitle}>Hoş Geldiniz!</Text>
                    <Text style={styles.welcomeSubtitle}>
                        Uygulamanızı daha etkili kullanmak için bu kılavuzu okuyun
                    </Text>
                </View>

                {guideSections.map((section, index) => renderSection(section, index))}

                <View style={styles.footerSection}>
                    <Text style={styles.footerTitle}>Başlamaya Hazır mısınız?</Text>
                    <Text style={styles.footerText}>
                        Artık uygulamanızın tüm özelliklerini kullanabilirsiniz. Herhangi bir sorunuz olursa ayarlar bölümünden bize ulaşabilirsiniz.
                    </Text>
                    <TouchableOpacity
                        style={styles.startButton}
                        onPress={() => navigation.navigate('Home')}
                    >
                        <Ionicons name="play" size={20} color="#fff" />
                        <Text style={styles.startButtonText}>Başla</Text>
                    </TouchableOpacity>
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
        welcomeSection: {
            alignItems: 'center',
            paddingVertical: 30,
            marginBottom: 20,
        },
        welcomeTitle: {
            fontSize: 24,
            fontWeight: 'bold',
            marginTop: 16,
            marginBottom: 8,
            color: isDarkMode ? '#fff' : '#000',
        },
        welcomeSubtitle: {
            fontSize: 16,
            textAlign: 'center',
            color: isDarkMode ? '#ccc' : '#666',
            paddingHorizontal: 20,
        },
        section: {
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        sectionHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
        },
        sectionIcon: {
            marginRight: 12,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
        },
        sectionContent: {
            fontSize: 14,
            lineHeight: 20,
            color: isDarkMode ? '#ccc' : '#333',
        },
        footerSection: {
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            borderRadius: 12,
            padding: 20,
            marginTop: 20,
            marginBottom: 30,
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        footerTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            marginBottom: 12,
            color: isDarkMode ? '#fff' : '#000',
        },
        footerText: {
            fontSize: 14,
            textAlign: 'center',
            lineHeight: 20,
            marginBottom: 20,
            color: isDarkMode ? '#ccc' : '#666',
        },
        startButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#007AFF',
            paddingVertical: 12,
            paddingHorizontal: 24,
            borderRadius: 8,
        },
        startButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
            marginLeft: 8,
        },
    });
};

export default AppGuideScreen;

