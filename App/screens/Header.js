import React from 'react';
import { View, TouchableOpacity, Image, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function Header({ navigation, isDarkMode, profileImage, title }) {
    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
                {profileImage ? (
                    <Image
                        source={{ uri: profileImage }}
                        style={styles.profileIcon}
                    />
                ) : (
                    <View style={styles.defaultProfileIcon}>
                        <Ionicons name="person" size={30} color={isDarkMode ? '#ccc' : '#666'} />
                    </View>
                )}
            </TouchableOpacity>
            <View style={styles.titleContainer}>
                <Text style={[styles.appName, { color: isDarkMode ? '#007AFF' : '#007AFF' }]}>LIFE FLOW</Text>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#fff' : '#000' }]}>{title}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        width: '100%',
        height: 120,
        justifyContent: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 40,
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        borderTopWidth: 1,
        borderTopColor: '#ccc',
        borderLeftColor: '#ccc',
        borderRightWidth: 1,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        marginLeft: 20,
    },
    appName: {
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginTop: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 2,
    },
    profileIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: '#eee',
        marginTop: 20,
    },
    defaultProfileIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: '#eee',
        marginTop: 20,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default Header; 