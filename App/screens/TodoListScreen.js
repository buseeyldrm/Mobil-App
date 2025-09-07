import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Modal, Alert, FlatList } from 'react-native';
import Header from './Header';
import { Ionicons } from '@expo/vector-icons';
import { todoService, activityService, calendarService } from '../services/databaseService';

function TodoListScreen({ navigation, isDarkMode, profileImage }) {
    const [todos, setTodos] = useState([]);
    const [calendarNotes, setCalendarNotes] = useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [newTodo, setNewTodo] = useState('');

    // Stilleri isDarkMode prop'una göre dinamik olarak oluştur
    const styles = getDynamicStyles(isDarkMode);

    useEffect(() => {
        loadTodos();
        loadCalendarNotes();
    }, []);

    const loadTodos = async () => {
        try {
            const userTodos = await todoService.getUserTodos();
            setTodos(userTodos);
        } catch (error) {
            console.error('Todo\'lar yüklenemedi:', error);
            setTodos([]);
        }
    };

    const loadCalendarNotes = async () => {
        try {
            const userNotes = await calendarService.getUserCalendarNotes();
            setCalendarNotes(userNotes);
        } catch (error) {
            console.error('Takvim notları yüklenemedi:', error);
            setCalendarNotes({});
        }
    };

    const addTodo = async () => {
        if (newTodo.trim()) {
            try {
                const todoData = {
                    text: newTodo.trim(),
                    completed: false,
                    dueDate: null
                };

                const newTodoItem = await todoService.createTodo(todoData);
                const newTodos = [...todos, newTodoItem];
                setTodos(newTodos);
                addActivityToHome();
                setNewTodo('');
                setModalVisible(false);
            } catch (error) {
                console.error('Todo eklenemedi:', error);
                Alert.alert('Hata', 'Todo eklenirken bir hata oluştu.');
            }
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

    const toggleTodo = async (id) => {
        try {
            const todo = todos.find(t => t.id === id);
            if (todo) {
                await todoService.updateTodo(id, { completed: !todo.completed });
                const newTodos = todos.map(t =>
                    t.id === id ? { ...t, completed: !t.completed } : t
                );
                setTodos(newTodos);
            }
        } catch (error) {
            console.error('Todo güncellenemedi:', error);
            Alert.alert('Hata', 'Todo güncellenirken bir hata oluştu.');
        }
    };

    const deleteTodo = async (id) => {
        Alert.alert('Todo Sil', 'Bu todo\'yu silmek istediğinize emin misiniz?', [
            { text: 'İptal', style: 'cancel' },
            {
                text: 'Sil',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await todoService.deleteTodo(id);
                        const newTodos = todos.filter(todo => todo.id !== id);
                        setTodos(newTodos);
                    } catch (error) {
                        console.error('Todo silinemedi:', error);
                        Alert.alert('Hata', 'Todo silinirken bir hata oluştu.');
                    }
                }
            }
        ]);
    };


    const convertNoteToTodo = async (date, note) => {
        try {
            const todoData = {
                text: note,
                completed: false,
                dueDate: date,
                fromCalendar: true
            };

            const newTodo = await todoService.createTodo(todoData);
            const newTodos = [...todos, newTodo];
            setTodos(newTodos);
            Alert.alert('Başarılı', 'Not todo listesine eklendi!');
        } catch (error) {
            console.error('Todo eklenemedi:', error);
            Alert.alert('Hata', 'Not todo listesine eklenirken bir hata oluştu.');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const getCalendarNotesList = () => {
        return Object.entries(calendarNotes)
            .filter(([, note]) => note && note.trim() !== '')
            .map(([date, note]) => ({ date, note, formattedDate: formatDate(date) }))
            .sort((a, b) => new Date(a.date) - new Date(b.date));
    };

    const renderTodo = ({ item }) => (
        <View style={styles.todoItem}>
            <TouchableOpacity style={styles.todoContent} onPress={() => toggleTodo(item.id)}>
                <View style={[styles.checkbox, {
                    backgroundColor: item.completed ? '#007AFF' : 'transparent',
                    borderColor: item.completed ? '#007AFF' : '#ccc'
                }]}>
                    {item.completed && <Ionicons name="checkmark" size={16} color="#fff" />}
                </View>
                <View style={styles.todoTextContainer}>
                    <Text style={[styles.todoText, {
                        textDecorationLine: item.completed ? 'line-through' : 'none',
                        opacity: item.completed ? 0.6 : 1
                    }]}>
                        {item.text}
                    </Text>
                    {item.dueDate && <Text style={styles.dueDate}>📅 {formatDate(item.dueDate)}</Text>}
                    {item.fromCalendar && <Text style={styles.fromCalendar}>📝 Takvimden eklendi</Text>}
                </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteTodo(item.id)} style={styles.deleteButton}>
                <Ionicons name="trash" size={20} color="#f44336" />
            </TouchableOpacity>
        </View>
    );

    const renderCalendarNote = ({ item }) => (
        <View style={styles.noteItem}>
            <View style={styles.noteContent}>
                <Text style={styles.noteDate}>📅 {item.formattedDate}</Text>
                <Text style={styles.noteText}>{item.note}</Text>
            </View>
            <TouchableOpacity onPress={() => convertNoteToTodo(item.date, item.note)} style={styles.addToTodoButton}>
                <Ionicons name="add-circle" size={24} color="#007AFF" />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.mainContainer}>
            <Header navigation={navigation} isDarkMode={isDarkMode} profileImage={profileImage} title="To Do List" />
            <ScrollView style={styles.container}>
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{todos.length}</Text>
                        <Text style={styles.statLabel}>Toplam</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{todos.filter(t => !t.completed).length}</Text>
                        <Text style={styles.statLabel}>Bekleyen</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{todos.filter(t => t.completed).length}</Text>
                        <Text style={styles.statLabel}>Tamamlanan</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
                    <Ionicons name="add" size={24} color="#007AFF" />
                    <Text style={styles.addButtonText}>Yeni Todo Ekle</Text>
                </TouchableOpacity>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Todo Listesi ({todos.length})</Text>
                    {todos.length > 0 ? (
                        <FlatList data={todos} renderItem={renderTodo} keyExtractor={item => item.id} scrollEnabled={false} />
                    ) : (
                        <Text style={styles.emptyText}>Henüz todo eklenmemiş</Text>
                    )}
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Takvim Notları ({getCalendarNotesList().length})</Text>
                    {getCalendarNotesList().length > 0 ? (
                        <FlatList data={getCalendarNotesList()} renderItem={renderCalendarNote} keyExtractor={item => item.date} scrollEnabled={false} />
                    ) : (
                        <Text style={styles.emptyText}>Takvimde not bulunmuyor</Text>
                    )}
                </View>
            </ScrollView>

            <Modal visible={modalVisible} transparent={true} animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Yeni Todo Ekle</Text>
                        <TextInput
                            value={newTodo}
                            onChangeText={setNewTodo}
                            placeholder="Yapılacak işi yazın..."
                            placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                            multiline
                            style={styles.todoInput}
                            textAlignVertical="top"
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.modalButton, { backgroundColor: '#666' }]}>
                                <Text style={styles.modalButtonText}>İptal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={addTodo} style={[styles.modalButton, { backgroundColor: '#007AFF' }]}>
                                <Text style={styles.modalButtonText}>Ekle</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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
        statsContainer: {
            flexDirection: 'row',
            justifyContent: 'space-around',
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
        statItem: {
            alignItems: 'center',
        },
        statNumber: {
            fontSize: 24,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
        },
        statLabel: {
            fontSize: 12,
            marginTop: 4,
            color: isDarkMode ? '#ccc' : '#666',
        },
        addButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            borderRadius: 12,
            marginBottom: 20,
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 2,
            elevation: 2,
        },
        addButtonText: {
            fontSize: 16,
            fontWeight: '600',
            marginLeft: 8,
            color: isDarkMode ? '#fff' : '#000',
        },
        sectionContainer: {
            marginBottom: 24,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 12,
            color: isDarkMode ? '#fff' : '#000',
        },
        todoItem: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDarkMode ? 0.2 : 0.05,
            shadowRadius: 2,
            elevation: 2,
        },
        todoContent: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
        },
        checkbox: {
            width: 24,
            height: 24,
            borderRadius: 12,
            borderWidth: 2,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
        },
        todoTextContainer: {
            flex: 1,
        },
        todoText: {
            fontSize: 16,
            marginBottom: 4,
            color: isDarkMode ? '#fff' : '#000',
        },
        dueDate: {
            fontSize: 12,
            fontStyle: 'italic',
            color: isDarkMode ? '#ccc' : '#666',
        },
        fromCalendar: {
            fontSize: 12,
            fontStyle: 'italic',
            color: '#007AFF',
        },
        deleteButton: {
            padding: 8,
        },
        noteItem: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDarkMode ? 0.2 : 0.05,
            shadowRadius: 2,
            elevation: 2,
        },
        noteContent: {
            flex: 1,
        },
        noteDate: {
            fontSize: 14,
            fontWeight: '600',
            marginBottom: 4,
            color: isDarkMode ? '#fff' : '#000',
        },
        noteText: {
            fontSize: 14,
            color: isDarkMode ? '#ccc' : '#333',
        },
        addToTodoButton: {
            padding: 8,
        },
        emptyText: {
            textAlign: 'center',
            fontStyle: 'italic',
            marginTop: 20,
            color: isDarkMode ? '#ccc' : '#666',
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.6)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContent: {
            width: '90%',
            borderRadius: 12,
            padding: 20,
            backgroundColor: isDarkMode ? '#2c2c2e' : '#fff',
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
            color: isDarkMode ? '#fff' : '#000',
        },
        todoInput: {
            borderWidth: 1,
            borderColor: isDarkMode ? '#555' : '#ddd',
            borderRadius: 8,
            padding: 12,
            minHeight: 100,
            marginBottom: 16,
            fontSize: 16,
            backgroundColor: isDarkMode ? '#3a3a3c' : '#f8f9fa',
            color: isDarkMode ? '#fff' : '#000',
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
};

export default TodoListScreen;
