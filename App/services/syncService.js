import { db, auth } from '../config/firebase';
import {
    doc,
    setDoc,
    getDoc,
    collection,
    query,
    where,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

class SyncService {
    constructor() {
        this.lastSyncTime = null;
    }

    // Kullanıcı ID'sini al
    async getCurrentUserId() {
        try {
            const currentUser = await AsyncStorage.getItem('currentUser');
            if (currentUser) {
                const user = JSON.parse(currentUser);
                return user.id;
            }
            return null;
        } catch (error) {
            console.error('Kullanıcı ID alınamadı:', error);
            return null;
        }
    }

    // Son senkronizasyon zamanını al
    async getLastSyncTime() {
        try {
            const lastSync = await AsyncStorage.getItem('lastSyncTime');
            return lastSync ? new Date(lastSync) : null;
        } catch (error) {
            console.error('Son senkronizasyon zamanı alınamadı:', error);
            return null;
        }
    }

    // Son senkronizasyon zamanını kaydet
    async setLastSyncTime() {
        try {
            const now = new Date().toISOString();
            await AsyncStorage.setItem('lastSyncTime', now);
            this.lastSyncTime = new Date(now);
        } catch (error) {
            console.error('Senkronizasyon zamanı kaydedilemedi:', error);
        }
    }

    // Todo'ları senkronize et
    async syncTodos() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            // Yerel todo'ları al
            const localTodos = await AsyncStorage.getItem('todos');
            const todos = localTodos ? JSON.parse(localTodos) : [];

            // Firebase'e yükle
            for (const todo of todos) {
                const todoRef = doc(db, 'todos', `${userId}_${todo.id}`);
                await setDoc(todoRef, {
                    ...todo,
                    userId: userId,
                    updatedAt: serverTimestamp()
                });
            }

            return { success: true };
        } catch (error) {
            console.error('Todo senkronizasyon hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Todo'ları Firebase'den indir
    async downloadTodos() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            const todosQuery = query(collection(db, 'todos'), where('userId', '==', userId));
            const querySnapshot = await getDocs(todosQuery);

            const todos = [];
            querySnapshot.forEach((doc) => {
                todos.push({ ...doc.data(), id: doc.id.split('_')[1] });
            });

            await AsyncStorage.setItem('todos', JSON.stringify(todos));
            return { success: true, data: todos };
        } catch (error) {
            console.error('Todo indirme hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Takvim notlarını senkronize et
    async syncCalendarNotes() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            const localNotes = await AsyncStorage.getItem('calendarNotes');
            const notes = localNotes ? JSON.parse(localNotes) : {};

            const notesRef = doc(db, 'calendarNotes', userId);
            await setDoc(notesRef, {
                notes: notes,
                userId: userId,
                updatedAt: serverTimestamp()
            });

            return { success: true };
        } catch (error) {
            console.error('Takvim notları senkronizasyon hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Takvim notlarını indir
    async downloadCalendarNotes() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            const notesRef = doc(db, 'calendarNotes', userId);
            const notesDoc = await getDoc(notesRef);

            if (notesDoc.exists()) {
                const data = notesDoc.data();
                await AsyncStorage.setItem('calendarNotes', JSON.stringify(data.notes || {}));
                return { success: true, data: data.notes };
            }

            return { success: true, data: {} };
        } catch (error) {
            console.error('Takvim notları indirme hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Aktiviteleri senkronize et
    async syncActivities() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            const localActivities = await AsyncStorage.getItem('activities');
            const activities = localActivities ? JSON.parse(localActivities) : {};

            const activitiesRef = doc(db, 'activities', userId);
            await setDoc(activitiesRef, {
                activities: activities,
                userId: userId,
                updatedAt: serverTimestamp()
            });

            return { success: true };
        } catch (error) {
            console.error('Aktiviteler senkronizasyon hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Aktiviteleri indir
    async downloadActivities() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            const activitiesRef = doc(db, 'activities', userId);
            const activitiesDoc = await getDoc(activitiesRef);

            if (activitiesDoc.exists()) {
                const data = activitiesDoc.data();
                await AsyncStorage.setItem('activities', JSON.stringify(data.activities || {}));
                return { success: true, data: data.activities };
            }

            return { success: true, data: {} };
        } catch (error) {
            console.error('Aktiviteler indirme hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Manuel senkronizasyon
    async manualSync() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            // Tüm verileri senkronize et
            const results = await Promise.all([
                this.syncTodos(),
                this.syncCalendarNotes(),
                this.syncActivities()
            ]);

            // Senkronizasyon zamanını güncelle
            await this.setLastSyncTime();

            const hasError = results.some(result => !result.success);
            return {
                success: !hasError,
                results: results
            };
        } catch (error) {
            console.error('Manuel senkronizasyon hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Otomatik senkronizasyon
    async autoSync() {
        try {
            const userId = await this.getCurrentUserId();
            if (!userId) return { success: false, error: 'Kullanıcı bulunamadı' };

            // Son senkronizasyon zamanını kontrol et
            const lastSync = await this.getLastSyncTime();
            const now = new Date();

            // 5 dakikada bir senkronize et
            if (lastSync && (now - lastSync) < 5 * 60 * 1000) {
                return { success: true, message: 'Senkronizasyon gerekli değil' };
            }

            return await this.manualSync();
        } catch (error) {
            console.error('Otomatik senkronizasyon hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Tüm verileri indir
    async downloadAllData() {
        try {
            const results = await Promise.all([
                this.downloadTodos(),
                this.downloadCalendarNotes(),
                this.downloadActivities()
            ]);

            const hasError = results.some(result => !result.success);
            return {
                success: !hasError,
                results: results
            };
        } catch (error) {
            console.error('Veri indirme hatası:', error);
            return { success: false, error: error.message };
        }
    }
}

export const syncService = new SyncService();
