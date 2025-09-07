import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from './config/firebase';
import { onAuthStateChanged } from 'firebase/auth';


// Ekranları ve diğer bileşenleri import et
import CustomDrawerContent from './screens/CustomDrawerContent';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import HomeScreen from './screens/HomeScreen';
import DashboardScreen from './screens/DashboardScreen';
import CalendarScreen from './screens/CalendarScreen';
import AboutScreen from './screens/AboutScreen';
import CertificateScreen from './screens/CertificateScreen';
import TodoListScreen from './screens/TodoListScreen';
import PlaceVisitedScreen from './screens/PlaceVisited';
import SettingsScreen from './screens/SettingsScreen';
import AppGuideScreen from './screens/AppGuideScreen';
import ProjectsScreen from './screens/ProjectsScreen';
import menuData from './screens/menuData';
import ProfileScreen from './screens/ProfileScreen'; // EKSIK IMPORT EKLENDI

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

// Drawer Navigator'ı tanımlayan bileşen. Bu kısımda değişiklik yok.
function AppDrawer({ isDarkMode, profileImage, handleSetProfileImage, toggleDarkMode, onLogout }) {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={props => (
        <CustomDrawerContent
          {...props}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          menuData={menuData}
          profileImage={profileImage}
          setProfileImage={handleSetProfileImage}
          onLogout={onLogout}
        />
      )}
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        overlayColor: 'rgba(0,0,0,0.3)',
      }}
    >
      <Drawer.Screen name="Home">
        {props => <HomeScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="Dashboard">
        {props => <DashboardScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="Calendar">
        {props => <CalendarScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="About">
        {props => <AboutScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="Profile">
        {props => <ProfileScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} handleSetProfileImage={handleSetProfileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="Projects">
        {props => <ProjectsScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="Certificate">
        {props => <CertificateScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="PlaceVisited">
        {props => <PlaceVisitedScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="TodoList">
        {props => <TodoListScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="Settings">
        {props => <SettingsScreen {...props} navigation={props.navigation} isDarkMode={isDarkMode} profileImage={profileImage} toggleDarkMode={toggleDarkMode} handleSetProfileImage={handleSetProfileImage} />}
      </Drawer.Screen>
      <Drawer.Screen name="AppGuide">
        {props => <AppGuideScreen {...props} isDarkMode={isDarkMode} profileImage={profileImage} />}
      </Drawer.Screen>
    </Drawer.Navigator>
  );
}

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Firebase Auth durumunu dinle.
    // Bu, uygulamanın oturum durumunu yönetmek için TEK DOĞRU KAYNAK olmalıdır.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoggedIn(!!user); // user nesnesi varsa true, yoksa false olur.

      if (user) {
        // Kullanıcı giriş yaptığında, o kullanıcıya özel profil resmini yükle
        try {
          const uri = await AsyncStorage.getItem(`profileImage_${user.uid}`);
          if (uri) {
            setProfileImage(uri);
          } else {
            setProfileImage(null); // Önceki kullanıcının resmini temizle
          }
        } catch (e) {
          console.error('Profil resmi yüklenirken hata:', e);
          setProfileImage(null);
        }
      } else {
        // Kullanıcı çıkış yaptığında profil resmini temizle
        setProfileImage(null);
      }

      setIsLoading(false); // Kontrol bitti, yükleme ekranını kaldır.
    });

    // Component kaldırıldığında (unmount) dinleyiciyi temizle
    return () => unsubscribe();
  }, []);

  const handleSetProfileImage = async (uri) => {
    setProfileImage(uri);
    try {
      const user = auth.currentUser;
      if (user) {
        if (uri) {
          await AsyncStorage.setItem(`profileImage_${user.uid}`, uri);
        } else {
          await AsyncStorage.removeItem(`profileImage_${user.uid}`);
        }
      }
    } catch (e) {
      console.error('Profil resmi kaydedilirken hata:', e);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      // onAuthStateChanged bunu zaten dinlediği için setIsLoggedIn(false) demeye gerek yok.
    } catch (e) {
      console.error('Çıkış yaparken hata:', e);
    }
  };

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: isDarkMode ? '#111' : '#fff' }]}>
        <Text style={[styles.loadingText, { color: isDarkMode ? '#fff' : '#000' }]}>
          Yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          // Giriş yapılmamışsa, Auth ekranlarını göster.
          <>
            <Stack.Screen name="Login">
              {props => (
                <LoginScreen
                  {...props}
                  isDarkMode={isDarkMode}
                // onLoginSuccess prop'u gereksiz, çünkü onAuthStateChanged durumu yönetiyor.
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="Signup">
              {props => (
                <SignupScreen
                  {...props}
                  isDarkMode={isDarkMode}
                // onSignupSuccess prop'u gereksiz, çünkü onAuthStateChanged durumu yönetiyor.
                />
              )}
            </Stack.Screen>
          </>
        ) : (
          // **ANA DÜZELTME:** Giriş yapıldıysa, DrawerNavigator'ı bir Stack.Screen içinde göster.
          // Bu, 'component not registered' hatasını çözer.
          <Stack.Screen name="AppDrawer">
            {props => (
              <AppDrawer
                {...props}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                handleSetProfileImage={handleSetProfileImage}
                toggleDarkMode={toggleDarkMode}
                onLogout={handleLogout}
              />
            )}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
  },
});

