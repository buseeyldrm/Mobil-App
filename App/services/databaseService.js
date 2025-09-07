import {
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    addDoc,
    serverTimestamp,
    writeBatch
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';

// Temizleme işlemleri
export const cleanupService = {
    // Mevcut kullanıcının tüm verilerini temizle
    async cleanupAllData() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const batch = writeBatch(db);

            // Mevcut kullanıcının tüm verilerini sil
            const collections = ['todos', 'activities', 'calendarNotes', 'certificates', 'places', 'verificationCodes'];

            for (const collectionName of collections) {
                const q = query(collection(db, collectionName), where('userId', '==', user.uid));
                const querySnapshot = await getDocs(q);
                querySnapshot.docs.forEach((doc) => {
                    batch.delete(doc.ref);
                });
            }

            // Kullanıcı dokümanını da sil
            const userRef = doc(db, 'users', user.uid);
            batch.delete(userRef);

            await batch.commit();
            console.log('Mevcut kullanıcının tüm verileri temizlendi');
        } catch (error) {
            console.error('Veri temizleme hatası:', error);
            throw error;
        }
    },

    // Belirli bir kullanıcının verilerini temizle
    async cleanupUserData(userId) {
        try {
            const batch = writeBatch(db);

            // Kullanıcının tüm verilerini bul ve sil
            const collections = ['todos', 'activities', 'calendarNotes', 'certificates', 'places', 'verificationCodes'];

            for (const collectionName of collections) {
                const q = query(collection(db, collectionName), where('userId', '==', userId));
                const querySnapshot = await getDocs(q);
                querySnapshot.docs.forEach((doc) => {
                    batch.delete(doc.ref);
                });
            }

            // Kullanıcı dokümanını da sil
            const userRef = doc(db, 'users', userId);
            batch.delete(userRef);

            await batch.commit();
            console.log('Kullanıcı verileri temizlendi');
        } catch (error) {
            console.error('Kullanıcı veri temizleme hatası:', error);
            throw error;
        }
    }
};

// Kullanıcı işlemleri
export const userService = {
    // Kullanıcı oluştur
    async createUser(userData) {
        try {
            const userRef = doc(db, 'users', userData.id);
            await setDoc(userRef, {
                ...userData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return userData;
        } catch (error) {
            console.error('Kullanıcı oluşturma hatası:', error);
            throw error;
        }
    },

    // Kullanıcı getir
    async getUser(userId) {
        try {
            const userRef = doc(db, 'users', userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                return { id: userSnap.id, ...userSnap.data() };
            }
            return null;
        } catch (error) {
            console.error('Kullanıcı getirme hatası:', error);
            throw error;
        }
    },

    // Mevcut kullanıcıyı getir
    async getCurrentUser() {
        try {
            const user = auth.currentUser;
            if (user) {
                return await this.getUser(user.uid);
            }
            return null;
        } catch (error) {
            console.error('Mevcut kullanıcı getirme hatası:', error);
            throw error;
        }
    },

    // Kullanıcı güncelle
    async updateUser(userId, userData) {
        try {
            const userRef = doc(db, 'users', userId);
            await updateDoc(userRef, {
                ...userData,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Kullanıcı güncelleme hatası:', error);
            throw error;
        }
    }
};

// Todo işlemleri
export const todoService = {
    // Todo oluştur
    async createTodo(todoData) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const todoRef = collection(db, 'todos');
            const newTodo = await addDoc(todoRef, {
                ...todoData,
                userId: user.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return { id: newTodo.id, ...todoData };
        } catch (error) {
            console.error('Todo oluşturma hatası:', error);
            throw error;
        }
    },

    // Kullanıcının todolarını getir
    async getUserTodos() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const todosRef = collection(db, 'todos');
            const q = query(
                todosRef,
                where('userId', '==', user.uid)
            );
            const querySnapshot = await getDocs(q);
            const todos = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Client-side sorting
            return todos.sort((a, b) => {
                if (a.createdAt && b.createdAt) {
                    return b.createdAt.toDate() - a.createdAt.toDate();
                }
                return 0;
            });
        } catch (error) {
            console.error('Todo getirme hatası:', error);
            throw error;
        }
    },

    // Todo güncelle
    async updateTodo(todoId, todoData) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const todoRef = doc(db, 'todos', todoId);
            await updateDoc(todoRef, {
                ...todoData,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Todo güncelleme hatası:', error);
            throw error;
        }
    },

    // Todo sil
    async deleteTodo(todoId) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const todoRef = doc(db, 'todos', todoId);
            await deleteDoc(todoRef);
        } catch (error) {
            console.error('Todo silme hatası:', error);
            throw error;
        }
    }
};

// Aktivite işlemleri
export const activityService = {
    // Aktivite kaydet
    async saveActivity(date, count) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const activityRef = doc(db, 'activities', `${user.uid}_${date}`);
            await setDoc(activityRef, {
                userId: user.uid,
                date,
                count,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Aktivite kaydetme hatası:', error);
            throw error;
        }
    },

    // Kullanıcının aktivitelerini getir
    async getUserActivities() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const activitiesRef = collection(db, 'activities');
            const q = query(
                activitiesRef,
                where('userId', '==', user.uid)
            );
            const querySnapshot = await getDocs(q);
            const activities = {};
            querySnapshot.docs.forEach(doc => {
                const data = doc.data();
                activities[data.date] = data.count;
            });
            return activities;
        } catch (error) {
            console.error('Aktivite getirme hatası:', error);
            throw error;
        }
    }
};

// Takvim notları işlemleri
export const calendarService = {
    // Takvim notu kaydet
    async saveCalendarNote(date, note) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const noteRef = doc(db, 'calendarNotes', `${user.uid}_${date}`);
            await setDoc(noteRef, {
                userId: user.uid,
                date,
                note,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Takvim notu kaydetme hatası:', error);
            throw error;
        }
    },

    // Kullanıcının takvim notlarını getir
    async getUserCalendarNotes() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const notesRef = collection(db, 'calendarNotes');
            const q = query(
                notesRef,
                where('userId', '==', user.uid)
            );
            const querySnapshot = await getDocs(q);
            const notes = {};
            querySnapshot.docs.forEach(doc => {
                const data = doc.data();
                notes[data.date] = data.note;
            });
            return notes;
        } catch (error) {
            console.error('Takvim notu getirme hatası:', error);
            throw error;
        }
    }
};

// Sertifika işlemleri
export const certificateService = {
    // Sertifika oluştur
    async createCertificate(certificateData) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const certRef = collection(db, 'certificates');
            const newCert = await addDoc(certRef, {
                ...certificateData,
                userId: user.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return { id: newCert.id, ...certificateData };
        } catch (error) {
            console.error('Sertifika oluşturma hatası:', error);
            throw error;
        }
    },

    // Kullanıcının sertifikalarını getir
    async getUserCertificates() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const certsRef = collection(db, 'certificates');
            const q = query(
                certsRef,
                where('userId', '==', user.uid)
            );
            const querySnapshot = await getDocs(q);
            const certificates = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Client-side sorting
            return certificates.sort((a, b) => {
                if (a.createdAt && b.createdAt) {
                    return b.createdAt.toDate() - a.createdAt.toDate();
                }
                return 0;
            });
        } catch (error) {
            console.error('Sertifika getirme hatası:', error);
            throw error;
        }
    },

    // Sertifika sil
    async deleteCertificate(certId) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const certRef = doc(db, 'certificates', certId);
            await deleteDoc(certRef);
        } catch (error) {
            console.error('Sertifika silme hatası:', error);
            throw error;
        }
    }
};

// Gezilen yerler işlemleri
export const placeService = {
    // Yer oluştur
    async createPlace(placeData) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const placeRef = collection(db, 'places');
            const newPlace = await addDoc(placeRef, {
                ...placeData,
                userId: user.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return { id: newPlace.id, ...placeData };
        } catch (error) {
            console.error('Yer oluşturma hatası:', error);
            throw error;
        }
    },

    // Kullanıcının gezdiği yerleri getir
    async getUserPlaces() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const placesRef = collection(db, 'places');
            const q = query(
                placesRef,
                where('userId', '==', user.uid)
            );
            const querySnapshot = await getDocs(q);
            const places = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Client-side sorting
            return places.sort((a, b) => {
                if (a.visitDate && b.visitDate) {
                    return new Date(b.visitDate) - new Date(a.visitDate);
                }
                return 0;
            });
        } catch (error) {
            console.error('Yer getirme hatası:', error);
            throw error;
        }
    },

    // Yer sil
    async deletePlace(placeId) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const placeRef = doc(db, 'places', placeId);
            await deleteDoc(placeRef);
        } catch (error) {
            console.error('Yer silme hatası:', error);
            throw error;
        }
    },

    // Kullanıcının tüm yerlerini kaydet (batch update)
    async saveUserPlaces(placesData) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Kullanıcı girişi yapılmamış');

            const batch = writeBatch(db);

            // Mevcut yerleri sil
            const placesRef = collection(db, 'places');
            const q = query(placesRef, where('userId', '==', user.uid));
            const querySnapshot = await getDocs(q);
            querySnapshot.docs.forEach((doc) => {
                batch.delete(doc.ref);
            });

            // Yeni yerleri ekle
            placesData.forEach((place) => {
                const newPlaceRef = doc(placesRef);
                batch.set(newPlaceRef, {
                    ...place,
                    userId: user.uid,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
            });

            await batch.commit();
            console.log('✅ Tüm yerler kaydedildi');
        } catch (error) {
            console.error('❌ Yerler kaydedilemedi:', error);
            throw error;
        }
    }
};
