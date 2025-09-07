import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';

const screenWidth = Dimensions.get('window').width;

export function LoginScreen({ navigation, isDarkMode, onLoginSuccess }) {
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const findUserByUsername = async (username) => {
        try {
            const usersRef = collection(db, 'users');
            const q = query(usersRef, where('username', '==', username));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const userDoc = querySnapshot.docs[0];
                return userDoc.data();
            }
            return null;
        } catch (error) {
            console.error('Kullanıcı arama hatası:', error);
            return null;
        }
    };

    const handleLogin = async () => {
        if (usernameOrEmail === '' || password === '') {
            Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
            return;
        }

        try {
            let emailToUse = usernameOrEmail.trim();

            // Eğer @ işareti yoksa, kullanıcı adı olarak kabul et ve email'i bul
            if (!usernameOrEmail.includes('@')) {
                const userData = await findUserByUsername(usernameOrEmail.trim());
                if (userData) {
                    emailToUse = userData.email;
                } else {
                    Alert.alert('Hata', 'Bu kullanıcı adı ile kayıtlı kullanıcı bulunamadı');
                    return;
                }
            }

            // Firebase Auth ile giriş yap
            const userCredential = await signInWithEmailAndPassword(auth, emailToUse, password);
            const user = userCredential.user;

            // Kullanıcı bilgilerini Firestore'a kaydet (eğer yoksa)
            try {
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);

                if (!userDoc.exists()) {
                    // Kullanıcı dokümanı yoksa oluştur
                    const userData = {
                        id: user.uid,
                        email: user.email,
                        firstName: user.displayName ? user.displayName.split(' ')[0] : '',
                        lastName: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
                        username: user.email ? user.email.split('@')[0] : 'kullanici',
                        createdAt: new Date(),
                        updatedAt: new Date()
                    };
                    await setDoc(userDocRef, userData);
                    console.log('Kullanıcı bilgileri Firestore\'a kaydedildi');
                }
            } catch (error) {
                console.error('Kullanıcı bilgileri kaydedilirken hata:', error);
            }

            Alert.alert('Başarılı', 'Giriş yapıldı!', [
                { text: 'Tamam', onPress: () => onLoginSuccess && onLoginSuccess() }
            ]);
        } catch (error) {
            console.error('Giriş hatası:', error);
            let errorMessage = 'Giriş yapılırken bir hata oluştu';

            if (error.code === 'auth/user-not-found') {
                errorMessage = 'Bu bilgilerle kayıtlı kullanıcı bulunamadı';
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = 'Şifre yanlış';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Geçersiz giriş bilgileri';
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = 'Çok fazla başarısız giriş denemesi. Lütfen daha sonra tekrar deneyin';
            }

            Alert.alert('Hata', errorMessage);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.logoContainer}>
                    <Text style={styles.appName}>LIFE FLOW</Text>
                    <Text style={styles.appSubtitle}>Kişisel Yönetim Uygulaması</Text>
                </View>
                <Text style={styles.title}>Giriş Yap</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Kullanıcı Adı veya E-posta"
                    placeholderTextColor="#666"
                    value={usernameOrEmail}
                    onChangeText={setUsernameOrEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    blurOnSubmit={false}
                    textAlignVertical="center"
                />

                <View style={styles.passwordContainer}>
                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Şifre"
                        placeholderTextColor="#666"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="done"
                        blurOnSubmit={false}
                        textAlignVertical="center"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Ionicons
                            name={showPassword ? 'eye-off' : 'eye'}
                            size={24}
                            color="gray"
                        />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    <Text style={styles.buttonText}>Giriş Yap</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.signupLink}
                    onPress={() => navigation.navigate('Signup')}
                >
                    <Text style={styles.signupText}>Hesabınız yok mu? Kayıt olun</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        minHeight: '100%',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 20,
    },
    appName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#007AFF',
        letterSpacing: 2,
        marginBottom: 5,
    },
    appSubtitle: {
        fontSize: 14,
        color: '#666',
        fontStyle: 'italic',
    },
    title: {
        fontSize: 24,
        fontWeight: '600',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        width: screenWidth * 0.8,
        height: 50,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 20,
        fontSize: 16,
        backgroundColor: '#fff',
        color: '#000',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: screenWidth * 0.8,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 20,
        backgroundColor: '#fff',
    },
    passwordInput: {
        flex: 1,
        height: 50,
        fontSize: 16,
        color: '#000',
    },
    button: {
        width: screenWidth * 0.8,
        height: 50,
        backgroundColor: '#1976d2',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginTop: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    signupLink: {
        marginTop: 20,
        padding: 10,
    },
    signupText: {
        color: '#1976d2',
        fontSize: 16,
        textAlign: 'center',
    },
});
export default LoginScreen; 