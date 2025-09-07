import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyDXMJEQdq-rwqqUQHnya0xpBmDM60nsziY",
    authDomain: "mobil-app-e20f7.firebaseapp.com",
    projectId: "mobil-app-e20f7",
    storageBucket: "mobil-app-e20f7.firebasestorage.app",
    messagingSenderId: "316462911105",
    appId: "1:316462911105:web:218367d3fbed81bc034780",
    measurementId: "G-TZHDW377R6"
};

// Firebase app'i başlat
const app = initializeApp(firebaseConfig);

// Auth'u React Native için özel olarak başlat
let auth;

try {
    // React Native için AsyncStorage persistence ile başlat
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
    });
} catch (error) {
    // Eğer auth zaten başlatılmışsa, mevcut auth'u kullan
    if (error.code === 'auth/duplicate-auth-instance') {
        auth = getAuth(app);
    } else {
        throw error;
    }
}

const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
export default app;
