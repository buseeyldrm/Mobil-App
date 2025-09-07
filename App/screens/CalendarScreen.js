import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Modal, Alert, Dimensions } from 'react-native';
import Header from './Header';
import { Ionicons } from '@expo/vector-icons';
import { calendarService, activityService } from '../services/databaseService';

const screenWidth = Dimensions.get('window').width;

function CalendarScreen({ navigation, isDarkMode, profileImage }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [notes, setNotes] = useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [noteText, setNoteText] = useState('');
    const [activities, setActivities] = useState({});

    useEffect(() => {
        loadNotes();
        loadActivities();
    }, []);

    const loadNotes = async () => {
        try {
            const userNotes = await calendarService.getUserCalendarNotes();
            setNotes(userNotes);
        } catch (error) {
            console.error('Notlar yüklenemedi:', error);
            setNotes({});
        }
    };

    const loadActivities = async () => {
        try {
            const userActivities = await activityService.getUserActivities();
            setActivities(userActivities);
        } catch (error) {
            console.error('Aktiviteler yüklenemedi:', error);
            setActivities({});
        }
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();

        // Türk takvimi için Pazartesi = 0, Pazar = 6 olacak şekilde ayarla
        let startingDay = firstDay.getDay() - 1; // 0 = Pazartesi, 6 = Pazar
        if (startingDay < 0) startingDay = 6; // Pazar günü için 6 yap

        const days = [];

        // Önceki ayın günleri
        for (let i = startingDay - 1; i >= 0; i--) {
            const prevDate = new Date(year, month, 0);
            prevDate.setDate(prevDate.getDate() - i);
            days.push({ date: prevDate, isCurrentMonth: false });
        }

        // Bu ayın günleri
        for (let i = 1; i <= daysInMonth; i++) {
            const currentDate = new Date(year, month, i);
            days.push({ date: currentDate, isCurrentMonth: true });
        }

        // Sonraki ayın günleri (6 haftalık grid için)
        const remainingDays = 42 - days.length;
        for (let i = 1; i <= remainingDays; i++) {
            const nextDate = new Date(year, month + 1, i);
            days.push({ date: nextDate, isCurrentMonth: false });
        }

        return days;
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long'
        });
    };

    const getActivityColor = (date) => {
        const dateStr = date.toISOString().split('T')[0];
        const count = activities[dateStr] || 0;

        if (count === 0) return 'transparent';
        if (count <= 3) return '#9be9a8';
        if (count <= 6) return '#40c463';
        if (count <= 9) return '#30a14e';
        return '#216e39';
    };

    // Güvenli hasNote fonksiyonu
    const hasNote = (date) => {
        if (!date) return false;
        const dateStr = date.toISOString().split('T')[0];
        return notes[dateStr] && notes[dateStr].trim() !== '';
    };

    // Güvenli openNoteModal
    const openNoteModal = (date) => {
        if (!date) return;
        const dateStr = date.toISOString().split('T')[0];
        setSelectedDate(date);
        setNoteText(notes[dateStr] || '');
        setModalVisible(true);
    };

    // Güvenli saveNote
    const saveNote = async () => {
        if (!selectedDate) return;
        const dateStr = selectedDate.toISOString().split('T')[0];
        const hadNote = notes[dateStr] && notes[dateStr].trim() !== '';

        try {
            if (noteText.trim() === '') {
                // Notu sil
                const newNotes = { ...notes };
                delete newNotes[dateStr];
                setNotes(newNotes);
            } else {
                // Notu kaydet
                await calendarService.saveCalendarNote(dateStr, noteText.trim());
                const newNotes = { ...notes, [dateStr]: noteText.trim() };
                setNotes(newNotes);
                
                // Yeni not eklendiyse aktivite ekle
                if (!hadNote) {
                    addActivityToHome();
                }
            }
            setModalVisible(false);
            setNoteText('');
            setSelectedDate(null);
        } catch (error) {
            console.error('Not kaydedilemedi:', error);
            Alert.alert('Hata', 'Not kaydedilirken bir hata oluştu.');
        }
    };

    const addActivityToHome = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            await activityService.saveActivity(today, 1);
        } catch (error) {
            console.error('Aktivite eklenemedi:', error);
        }
    };

    // Güvenli deleteNote
    const deleteNote = () => {
        if (!selectedDate) return;
        Alert.alert(
            'Notu Sil',
            'Bu notu silmek istediğinize emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Sil',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            if (!selectedDate) return;
                            const dateStr = selectedDate.toISOString().split('T')[0];
                            await calendarService.saveCalendarNote(dateStr, ''); // Boş string ile sil
                            const newNotes = { ...notes };
                            delete newNotes[dateStr];
                            setNotes(newNotes);
                            setModalVisible(false);
                            setNoteText('');
                            setSelectedDate(null);
                        } catch (error) {
                            console.error('Not silinemedi:', error);
                            Alert.alert('Hata', 'Not silinirken bir hata oluştu.');
                        }
                    }
                }
            ]
        );
    };

    const changeMonth = (direction) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(currentDate.getMonth() + direction);
        setCurrentDate(newDate);
    };

    const isToday = (date) => {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    const days = getDaysInMonth(currentDate);

    return (
        <View style={{ flex: 1, backgroundColor: isDarkMode ? '#111' : '#fff' }}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Takvim"
            />

            <ScrollView style={styles.container}>
                {/* Ay Navigasyonu */}
                <View style={styles.monthNavigation}>
                    <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.navButton}>
                        <Ionicons name="chevron-back" size={24} color={isDarkMode ? '#fff' : '#000'} />
                    </TouchableOpacity>
                    <Text style={[styles.monthTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                        {formatDate(currentDate)}
                    </Text>
                    <TouchableOpacity onPress={() => changeMonth(1)} style={styles.navButton}>
                        <Ionicons name="chevron-forward" size={24} color={isDarkMode ? '#fff' : '#000'} />
                    </TouchableOpacity>
                </View>

                {/* Hafta Başlıkları */}
                <View style={styles.weekHeader}>
                    {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day, index) => (
                        <Text key={index} style={[styles.weekDay, { color: isDarkMode ? '#fff' : '#000' }]}>
                            {day}
                        </Text>
                    ))}
                </View>

                {/* Takvim Grid */}
                <View style={styles.calendarGrid}>
                    {days.map((day, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.calendarDay,
                                {
                                    backgroundColor: day.isCurrentMonth
                                        ? (isToday(day.date) ? '#007AFF' : 'transparent')
                                        : (isDarkMode ? '#1a1a1a' : '#f5f5f5'),
                                    borderColor: isToday(day.date) ? '#007AFF' : 'transparent',
                                    borderWidth: isToday(day.date) ? 2 : 0,
                                }
                            ]}
                            onPress={() => day.isCurrentMonth && openNoteModal(day.date)}
                        >
                            <View style={styles.dayContent}>
                                <Text style={[
                                    styles.dayNumber,
                                    {
                                        color: day.isCurrentMonth
                                            ? (isToday(day.date) ? '#fff' : (isDarkMode ? '#fff' : '#000'))
                                            : (isDarkMode ? '#666' : '#ccc')
                                    }
                                ]}>
                                    {day.date.getDate()}
                                </Text>

                                {/* Aktivite İndikatörü */}
                                {day.isCurrentMonth && (
                                    <View style={[
                                        styles.activityIndicator,
                                        { backgroundColor: getActivityColor(day.date) }
                                    ]} />
                                )}

                                {/* Not İndikatörü */}
                                {day.isCurrentMonth && hasNote(day.date) && (
                                    <View style={styles.noteIndicator}>
                                        <Ionicons name="document-text" size={8} color="#FF9500" />
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Açıklama */}
                <View style={styles.legendContainer}>
                    <Text style={[styles.legendTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Açıklama:
                    </Text>
                    <View style={styles.legendItems}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendBox, { backgroundColor: '#007AFF' }]} />
                            <Text style={[styles.legendText, { color: isDarkMode ? '#fff' : '#000' }]}>Bugün</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendBox, { backgroundColor: '#9be9a8' }]} />
                            <Text style={[styles.legendText, { color: isDarkMode ? '#fff' : '#000' }]}>Aktivite</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <Ionicons name="document-text" size={12} color="#FF9500" />
                            <Text style={[styles.legendText, { color: isDarkMode ? '#fff' : '#000' }]}>Not</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Not Modal */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#222' : '#fff' }]}>
                        <Text style={[styles.modalTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                            {selectedDate ? selectedDate.toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            }) : ''}
                        </Text>

                        <TextInput
                            value={noteText}
                            onChangeText={setNoteText}
                            placeholder="Bu gün için notunuzu yazın..."
                            placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                            multiline
                            style={[styles.noteInput, {
                                backgroundColor: isDarkMode ? '#333' : '#f8f9fa',
                                color: isDarkMode ? '#fff' : '#000'
                            }]}
                            textAlignVertical="top"
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                                style={[styles.modalButton, { backgroundColor: '#666' }]}
                            >
                                <Text style={styles.modalButtonText}>İptal</Text>
                            </TouchableOpacity>

                            {hasNote(selectedDate) && (
                                <TouchableOpacity
                                    onPress={deleteNote}
                                    style={[styles.modalButton, { backgroundColor: '#f44336' }]}
                                >
                                    <Text style={styles.modalButtonText}>Sil</Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                onPress={saveNote}
                                style={[styles.modalButton, { backgroundColor: '#007AFF' }]}
                            >
                                <Text style={styles.modalButtonText}>Kaydet</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    monthNavigation: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    navButton: {
        padding: 8,
    },
    monthTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    weekHeader: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    weekDay: {
        flex: 1,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '600',
        paddingVertical: 8,
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    calendarDay: {
        width: (screenWidth - 32) / 7,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: '#e1e5e9',
    },
    dayContent: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
    },
    dayNumber: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 2,
    },
    activityIndicator: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginTop: 2,
    },
    noteIndicator: {
        position: 'absolute',
        top: 2,
        right: 2,
    },
    legendContainer: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 16,
        marginTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    legendTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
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
        borderRadius: 6,
        marginRight: 6,
    },
    legendText: {
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '90%',
        maxHeight: '80%',
        borderRadius: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
    },
    noteInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        height: 120,
        marginBottom: 16,
        fontSize: 16,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginHorizontal: 4,
        alignItems: 'center',
    },
    modalButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default CalendarScreen; 