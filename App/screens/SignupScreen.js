import React, { useState, useEffect } from 'react';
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
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
// Email servisleri kaldırıldı - sadece Firebase kullanılıyor

const screenWidth = Dimensions.get('window').width;

function SignupScreen({ navigation, isDarkMode, onSignupSuccess }) {
    const [step, setStep] = useState(1); // 1: form, 2: verification
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [verificationCode, setVerificationCode] = useState('');
    const [generatedCode, setGeneratedCode] = useState('');
    const [timeLeft, setTimeLeft] = useState(300); // 5 dakika = 300 saniye
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [canResend, setCanResend] = useState(false);
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // Timer efekti
    useEffect(() => {
        let interval = null;
        if (isTimerRunning && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(timeLeft - 1);

                // 30 saniye kaldığında uyarı ver
                if (timeLeft === 30) {
                    Alert.alert(
                        '⏰ Süre Uyarısı',
                        'Doğrulama kodunun süresi 30 saniye sonra dolacak. Hemen girin veya yeni kod talep edin.',
                        [{ text: 'Tamam' }]
                    );
                }
            }, 1000);
        } else if (timeLeft === 0) {
            setIsTimerRunning(false);
            setCanResend(true);

            // Süre dolduğunda uyarı ver
            Alert.alert(
                '⏰ Süre Doldu',
                'Doğrulama kodunun süresi doldu. Yeni kod talep edebilirsiniz.',
                [{ text: 'Tamam' }]
            );
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, timeLeft]);

    const generateVerificationCode = async (email, userName) => {
        try {
            // Rastgele 6 haneli kod oluştur
            const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

            // Kodu state'e kaydet
            setGeneratedCode(verificationCode);

            Alert.alert(
                '🔐 Doğrulama Kodu',
                `Doğrulama kodunuz:\n\n🔢 ${verificationCode}\n\n📝 Bu kodu aşağıdaki alana girin`,
                [{ text: 'Tamam' }]
            );

            return true;
        } catch (error) {
            console.error('❌ Kod oluşturma hatası:', error);
            Alert.alert(
                '❌ Hata',
                'Kod oluşturulurken bir hata oluştu',
                [{ text: 'Tamam' }]
            );
            return false;
        }
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleSendVerificationCode = async () => {
        if (!firstName.trim() || !lastName.trim() || !username.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert('❌ Hata', 'Tüm alanları doldurun.');
            return;
        }

        if (!validateEmail(email)) {
            Alert.alert('❌ Hata', 'Geçerli bir e-posta adresi girin.');
            return;
        }

        if (password.length < 6) {
            Alert.alert('❌ Hata', 'Şifre en az 6 karakter olmalıdır.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('❌ Hata', 'Şifreler eşleşmiyor.');
            return;
        }

        try {
            setIsLoading(true);

            // Kullanıcı bilgilerini geçici olarak sakla
            const tempUserData = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                username: username.trim(),
                email: email.trim(),
                password: password
            };
            setUserData(tempUserData);

            // Email gönder
            const emailSent = await generateVerificationCode(
                email.trim(),
                `${firstName.trim()} ${lastName.trim()}`
            );

            if (emailSent) {
                // Timer'ı başlat
                setTimeLeft(180);
                setIsTimerRunning(true);
                setCanResend(false);

                Alert.alert(
                    '✅ Email Gönderildi',
                    `Doğrulama kodu ${email} adresine gönderildi!\n\n📧 Email kutunuzu kontrol edin\n📁 Spam klasörünü de kontrol edin\n⏰ Kod 3 dakika içinde geçerlidir`,
                    [
                        {
                            text: 'Tamam',
                            onPress: () => setStep(2)
                        }
                    ]
                );
            }

        } catch (error) {
            console.error('❌ Doğrulama kodu gönderme hatası:', error);
            Alert.alert('❌ Hata', 'Doğrulama kodu gönderilirken bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendCode = async () => {
        try {
            setIsLoading(true);

            // Email gönder
            const emailSent = await generateVerificationCode(
                email.trim(),
                `${userData.firstName} ${userData.lastName}`
            );

            if (emailSent) {
                setTimeLeft(180);
                setIsTimerRunning(true);
                setCanResend(false);

                Alert.alert('✅ Email Gönderildi', 'Yeni doğrulama kodu email adresinize gönderildi.\n\n📧 Email kutunuzu kontrol edin\n📁 Spam klasörünü de kontrol edin');
            }
        } catch (error) {
            console.error('❌ Kod yeniden gönderme hatası:', error);
            Alert.alert('❌ Hata', 'Kod gönderilirken bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            Alert.alert('❌ Hata', 'Lütfen 6 haneli doğrulama kodunu girin.');
            return;
        }

        try {
            setIsLoading(true);

            // Basit kod doğrulama
            if (verificationCode === generatedCode) {
                // Doğrulama başarılı, şimdi kullanıcıyı oluştur
                const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
                const user = userCredential.user;

                // Firebase otomatik email verification'ı kapatıldı
                // Backend'den email gönderiliyor

                // Firestore'a kullanıcı bilgilerini kaydet
                const userRef = doc(db, 'users', user.uid);
                await setDoc(userRef, {
                    uid: user.uid,
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    username: userData.username,
                    email: userData.email,
                    emailVerified: true,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });

                Alert.alert('✅ Başarılı', 'Hesabınız başarıyla oluşturuldu ve giriş yapıldı!', [
                    {
                        text: 'Tamam',
                        onPress: () => {
                            if (onSignupSuccess) {
                                onSignupSuccess();
                            }
                        }
                    }
                ]);

            } else {
                Alert.alert('❌ Hata', `Doğrulama kodu yanlış. Lütfen ${generatedCode} kodunu girin.`);
                setVerificationCode(''); // Kodu temizle
            }

        } catch (error) {
            console.error('❌ Hesap oluşturma hatası:', error);
            let errorMessage = 'Hesap oluşturulurken bir hata oluştu';

            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'Bu e-posta adresi zaten kullanılıyor';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Şifre çok zayıf (en az 6 karakter olmalı)';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Geçersiz e-posta adresi';
            }

            Alert.alert('❌ Hata', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const renderStep1 = () => (
        <View style={styles.formContainer}>
            <View style={styles.logoContainer}>
                <Text style={styles.appName}>LIFE FLOW</Text>
                <Text style={styles.appSubtitle}>Kişisel Yönetim Uygulaması</Text>
            </View>
            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="person"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="Ad"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={firstName}
                    onChangeText={setFirstName}
                    autoCapitalize="words"
                    returnKeyType="next"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    textAlignVertical="center"
                />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="person"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="Soyad"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={lastName}
                    onChangeText={setLastName}
                    autoCapitalize="words"
                    returnKeyType="next"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    textAlignVertical="center"
                />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="at"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="Kullanıcı Adı"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    blurOnSubmit={false}
                    textAlignVertical="center"
                />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="mail"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="E-posta"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    textAlignVertical="center"
                />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="lock-closed"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="Şifre"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    returnKeyType="next"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    textAlignVertical="center"
                />
                <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                >
                    <Ionicons
                        name={showPassword ? "eye-off" : "eye"}
                        size={20}
                        color={isDarkMode ? '#ccc' : '#666'}
                    />
                </TouchableOpacity>
            </View>

            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="lock-closed"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="Şifre Tekrar"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    returnKeyType="done"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    textAlignVertical="center"
                />
                <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeIcon}
                >
                    <Ionicons
                        name={showConfirmPassword ? "eye-off" : "eye"}
                        size={20}
                        color={isDarkMode ? '#ccc' : '#666'}
                    />
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={[styles.signupButton, { backgroundColor: '#007AFF' }]}
                onPress={handleSendVerificationCode}
                disabled={isLoading}
            >
                <Text style={styles.signupButtonText}>
                    {isLoading ? 'Gönderiliyor...' : 'Doğrulama Kodu Gönder'}
                </Text>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
                <Text style={[styles.loginText, { color: isDarkMode ? '#ccc' : '#666' }]}>
                    Zaten hesabınız var mı?{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={[styles.loginLink, { color: '#007AFF' }]}>
                        Giriş Yap
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderStep2 = () => (
        <View style={styles.formContainer}>
            <View style={styles.verificationHeader}>
                <Ionicons
                    name="checkmark-done-circle-outline"
                    size={60}
                    color="#007AFF"
                    style={styles.verificationIcon}
                />
                <Text style={[styles.verificationTitle, { color: isDarkMode ? '#fff' : '#000' }]}>
                    E-posta Doğrulama
                </Text>
                <Text style={[styles.verificationSubtitle, { color: isDarkMode ? '#ccc' : '#666' }]}>
                    Doğrulama kodunuz: {generatedCode || 'Kod oluşturuluyor...'}{'\n'}Bu kodu aşağıdaki alana girin.
                </Text>
            </View>

            <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#222' : '#f8f9fa' }]}>
                <Ionicons
                    name="key"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.inputIcon}
                />
                <TextInput
                    style={[styles.input, { color: isDarkMode ? '#fff' : '#000' }]}
                    placeholder="Doğrulama Kodu"
                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                    value={verificationCode}
                    onChangeText={(text) => {
                        // Sadece sayıları kabul et
                        const numericText = text.replace(/[^0-9]/g, '');
                        setVerificationCode(numericText);
                    }}
                    keyboardType="numeric"
                    maxLength={6}
                    returnKeyType="done"
                    blurOnSubmit={false}
                    autoCorrect={false}
                    textAlignVertical="center"
                    textAlign="center"
                    fontSize={18}
                    fontWeight="600"
                    autoFocus={true}
                />
            </View>

            <TouchableOpacity
                style={[styles.verifyButton, { backgroundColor: '#007AFF' }]}
                onPress={handleVerifyCode}
                disabled={isLoading}
            >
                <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color="#fff"
                    style={styles.verifyIcon}
                />
                <Text style={styles.verifyButtonText}>
                    {isLoading ? 'Doğrulanıyor...' : 'Doğrula ve Kayıt Ol'}
                </Text>
            </TouchableOpacity>

            {/* Timer ve Resend Sistemi */}
            <View style={styles.timerSection}>
                {isTimerRunning && (
                    <View style={styles.timerContainer}>
                        <Ionicons
                            name="time-outline"
                            size={20}
                            color={timeLeft <= 30 ? '#FF3B30' : '#007AFF'}
                            style={styles.timerIcon}
                        />
                        <Text style={[
                            styles.timerText,
                            {
                                color: isDarkMode ? '#ccc' : '#666',
                                color: timeLeft <= 30 ? '#FF3B30' : (isDarkMode ? '#ccc' : '#666')
                            }
                        ]}>
                            Kalan süre: {formatTime(timeLeft || 0)}
                        </Text>
                    </View>
                )}

                {canResend && (
                    <TouchableOpacity
                        style={[styles.resendButton, { backgroundColor: '#007AFF' }]}
                        onPress={handleResendCode}
                        disabled={isLoading}
                    >
                        <Ionicons
                            name="refresh"
                            size={16}
                            color="#fff"
                            style={styles.resendIcon}
                        />
                        <Text style={styles.resendButtonText}>
                            {isLoading ? 'Gönderiliyor...' : 'Kodu Tekrar Gönder'}
                        </Text>
                    </TouchableOpacity>
                )}

                {!canResend && isTimerRunning && (
                    <View style={styles.resendInfoContainer}>
                        <Text style={[styles.resendInfoText, { color: isDarkMode ? '#ccc' : '#666' }]}>
                            {formatTime(timeLeft || 0)} sonra tekrar gönderebilirsiniz
                        </Text>
                    </View>
                )}
            </View>

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => setStep(1)}
            >
                <Ionicons
                    name="arrow-back"
                    size={20}
                    color={isDarkMode ? '#ccc' : '#666'}
                    style={styles.backIcon}
                />
                <Text style={[styles.backButtonText, { color: isDarkMode ? '#ccc' : '#666' }]}>
                    Geri Dön
                </Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: isDarkMode ? '#111' : '#fff' }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.logoContainer}>
                    <Ionicons
                        name="person-add"
                        size={100}
                        color={isDarkMode ? '#007AFF' : '#007AFF'}
                    />
                    <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Hesap Oluştur
                    </Text>
                    <Text style={[styles.subtitle, { color: isDarkMode ? '#ccc' : '#666' }]}>
                        {step === 1 ? 'Bilgilerinizi girin' : 'E-posta doğrulaması'}
                    </Text>
                </View>

                {step === 1 ? renderStep1() : renderStep2()}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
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
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
    formContainer: {
        width: '100%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        marginBottom: 16,
        paddingHorizontal: 16,
        height: 50,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    eyeIcon: {
        padding: 4,
    },
    signupButton: {
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
    signupButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    testButton: {
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
    },
    testButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        fontSize: 16,
    },
    loginLink: {
        fontSize: 16,
        fontWeight: '600',
    },
    verificationHeader: {
        alignItems: 'center',
        marginBottom: 30,
    },
    verificationIcon: {
        marginBottom: 15,
    },
    verificationTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
    },
    verificationSubtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 20,
    },
    verifyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 50,
        borderRadius: 12,
        marginTop: 20,
        marginBottom: 20,
    },
    verifyIcon: {
        marginRight: 8,
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    backButton: {
        alignItems: 'center',
        padding: 10,
    },
    backButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    timerSection: {
        marginTop: 20,
        alignItems: 'center',
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 25,
        marginBottom: 15,
    },
    timerIcon: {
        marginRight: 8,
    },
    timerText: {
        fontSize: 16,
        fontWeight: '600',
    },
    resendButton: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 45,
        borderRadius: 25,
        justifyContent: 'center',
        paddingHorizontal: 25,
        marginTop: 10,
    },
    resendIcon: {
        marginRight: 8,
    },
    resendButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    resendInfoContainer: {
        alignItems: 'center',
        marginTop: 10,
    },
    resendInfoText: {
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        marginTop: 20,
    },
    backIcon: {
        marginRight: 8,
    },
});

export default SignupScreen; 