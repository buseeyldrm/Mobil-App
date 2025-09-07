# 📱 LifeFlow - Kişisel Yönetim Uygulaması

Modern ve kullanıcı dostu bir React Native uygulaması. Todo listesi, takvim, aktivite takibi, sertifika yönetimi, gezilen yerler ve basit doğrulama sistemi gibi özellikleri içerir.

## ✨ Özellikler

### 🔐 Kimlik Doğrulama
- Kullanıcı adı/şifre ile giriş
- Basit doğrulama kodu sistemi (rastgele 6 haneli kod)
- Güvenli oturum yönetimi
- Firebase Authentication

### 📊 Dashboard
- İstatistik kartları
- Haftalık ve aylık aktivite grafikleri
- Hızlı erişim butonları
- Gerçek zamanlı veri görselleştirme

### ✅ Todo List
- Görev ekleme, düzenleme, silme
- Tamamlanma durumu takibi
- Tarih bazlı görevler
- Takvim notlarını todo'ya dönüştürme

### 📅 Takvim
- Aylık görünüm
- Günlük notlar
- Aktivite takibi
- GitHub tarzı aktivite grafiği

### 🏆 Sertifika Yönetimi
- Sertifika ekleme ve düzenleme
- PDF görüntüleme
- Kategorilere göre filtreleme
- Tarih bazlı sıralama

### 🗺️ Gezilen Yerler
- Şehir ekleme (Türkiye şehirleri)
- Konum ekleme
- Fotoğraf ve video yükleme
- Ziyaret tarihi takibi

### 🔐 Basit Doğrulama Sistemi
- Rastgele 6 haneli doğrulama kodu
- Popup'ta kod gösterimi
- 5 dakika süre sınırı
- Backend gerektirmez

### ⚙️ Ayarlar
- Bildirim yönetimi
- Senkronizasyon ayarları
- Karanlık/Aydınlık mod
- Veri yönetimi

## 🚀 Kurulum

### Gereksinimler
- Node.js (v16 veya üzeri)
- Expo CLI
- Firebase hesabı

### Adımlar

1. **Projeyi klonlayın**
```bash
git clone <repository-url>
cd App
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Firebase konfigürasyonu**
   - Firebase Console'da yeni proje oluşturun
   - `App/config/firebase.js` dosyasındaki konfigürasyonu güncelleyin
   - Firestore Database'i etkinleştirin
   - Authentication'ı etkinleştirin

4. **Uygulamayı başlatın**
```bash
npm start
```

## 🔧 Konfigürasyon

### Firebase Ayarları
```javascript
// App/config/firebase.js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## 📱 Kullanım

### Kayıt Olma
1. Kayıt ol ekranında bilgilerinizi girin
2. "Doğrulama Kodu Gönder" butonuna basın
3. Popup'ta çıkan 6 haneli kodu görün (örn: `847392`)
4. Kodu doğrulama ekranına girin
5. "Üye Ol" butonuna basın

### Senkronizasyon
- Uygulama otomatik olarak verileri Firebase ile senkronize eder
- Manuel senkronizasyon için Ayarlar > Manuel Senkronizasyon
- Telefon ve emülatör arasında veriler otomatik senkronize olur

### Bildirimler
- Todo hatırlatıcıları
- Günlük hatırlatıcılar
- Özelleştirilebilir bildirim ayarları

### Veri Yönetimi
- Tüm veriler Firebase'de saklanır
- Offline çalışma desteği
- Veri yedekleme ve geri yükleme

## 🛠️ Teknolojiler

### Frontend
- **React Native** - Mobil uygulama geliştirme
- **Expo** - Geliştirme platformu
- **React Navigation** - Navigasyon
- **AsyncStorage** - Yerel veri saklama
- **React Native Chart Kit** - Grafik görselleştirme
- **Expo Notifications** - Bildirim sistemi

### Database & Services
- **Firebase Firestore** - NoSQL veritabanı
- **Firebase Authentication** - Kullanıcı kimlik doğrulama

## 📁 Proje Yapısı

```
App/
├── config/
│   └── firebase.js              # Firebase konfigürasyonu
├── services/
│   ├── databaseService.js       # Firebase veritabanı işlemleri
│   ├── syncService.js           # Senkronizasyon servisi
│   └── notificationService.js   # Bildirim servisi
├── screens/
│   ├── LoginScreen.js           # Giriş ekranı
│   ├── SignupScreen.js          # Kayıt ekranı (doğrulama kodu ile)
│   ├── HomeScreen.js            # Ana sayfa
│   ├── DashboardScreen.js       # Dashboard
│   ├── TodoListScreen.js        # Todo listesi
│   ├── CalendarScreen.js        # Takvim
│   ├── PlaceVisited.js          # Gezilen yerler
│   ├── CertificateScreen.js     # Sertifika yönetimi
│   ├── SettingsScreen.js        # Ayarlar
│   └── ...                      # Diğer ekranlar
├── App.js                       # Ana uygulama bileşeni
└── package.json                 # Bağımlılıklar
```

## 🔄 Senkronizasyon Sistemi

### Otomatik Senkronizasyon
- Uygulama açıldığında otomatik senkronizasyon
- 5 dakikada bir kontrol
- Arka plan senkronizasyonu

### Manuel Senkronizasyon
- Ayarlar ekranından manuel senkronizasyon
- Gerçek zamanlı durum takibi
- Hata yönetimi

### Veri Tipleri
- Todo'lar
- Aktiviteler
- Takvim notları
- Sertifikalar
- Gezilen yerler
- Kullanıcı bilgileri

## 🎨 Tasarım

### Karanlık/Aydınlık Mod
- Otomatik tema değişimi
- Kullanıcı tercihi kaydetme
- Tüm bileşenlerde tema desteği

### Responsive Tasarım
- Farklı ekran boyutlarına uyum
- Tablet desteği
- Yatay/dikey mod desteği

## 🔐 Doğrulama Sistemi

### Basit Kod Sistemi
1. Kullanıcı kayıt olurken bilgilerini girer
2. "Doğrulama Kodu Gönder" butonuna basar
3. Rastgele 6 haneli kod oluşturulur (örn: `847392`)
4. Kod popup'ta gösterilir
5. Kullanıcı kodu doğrulama ekranına girer
6. Kod doğru ise Firebase'e kayıt olur

### Özellikler
- Rastgele 6 haneli kod (100000-999999)
- 5 dakika süre sınırı
- Backend gerektirmez
- Popup'ta net gösterim

## 🚀 Production Deployment

### Frontend Build
```bash
# Android
npx expo build:android

# iOS
npx expo build:ios

# Web
npx expo build:web
```

### Environment Variables
```env
NODE_ENV=production
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
```

## 🔒 Güvenlik

### Firebase Güvenlik
- Firestore güvenlik kuralları
- Authentication güvenlik ayarları
- Kullanıcı veri izolasyonu

### Uygulama Güvenliği
- Input validation
- Secure storage
- Error handling

## 🚨 Sorun Giderme

### Firebase Sorunları
- Firebase konfigürasyonunu kontrol edin
- Firestore kurallarını kontrol edin
- Authentication ayarlarını kontrol edin

### Doğrulama Sorunları
- Kodun 6 haneli olduğundan emin olun
- 5 dakika süre sınırını kontrol edin
- Popup'ta gösterilen kodu kullanın

### Genel Sorunlar
- Cache'i temizleyin: `npx expo start --clear`
- Node modules'ı yeniden yükleyin: `rm -rf node_modules && npm install`
- Expo CLI'yi güncelleyin: `npm install -g @expo/cli`

## 🚀 Geliştirme Önerileri

### Eklenebilecek Özellikler
1. **Çoklu Dil Desteği**
   - Türkçe, İngilizce, Almanca
   - Dinamik dil değişimi

2. **Gelişmiş Analitik**
   - Detaylı raporlar
   - Performans grafikleri
   - Hedef takibi

3. **Sosyal Özellikler**
   - Arkadaş ekleme
   - Görev paylaşımı
   - Grup projeleri

4. **AI Entegrasyonu**
   - Akıllı görev önerileri
   - Otomatik kategorilendirme
   - Sesli komutlar

5. **Gelişmiş Medya**
   - Video yükleme
   - Ses kayıtları
   - QR kod tarama

6. **Güvenlik**
   - Biyometrik giriş
   - Şifreleme
   - İki faktörlü doğrulama

## 📞 Destek

Herhangi bir sorun yaşarsanız:
- GitHub Issues kullanın
- Detaylı hata raporu gönderin
- Ekran görüntüleri ekleyin
- Console loglarını paylaşın

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📊 Proje İstatistikleri

- **Frontend**: React Native + Expo
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Platform**: iOS, Android, Web
- **Dil**: JavaScript
- **Doğrulama**: Basit kod sistemi (backend gerektirmez)

---

**Not**: Bu uygulama backend gerektirmez. Tüm işlemler Firebase üzerinden yapılır ve doğrulama sistemi basit rastgele kod ile çalışır.