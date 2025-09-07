import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Bildirim davranışını yapılandır
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const notificationService = {
    // Bildirim izinlerini iste
    async requestPermissions() {
        if (Device.isDevice) {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                console.log('Bildirim izni verilmedi!');
                return false;
            }

            return true;
        } else {
            console.log('Fiziksel cihaz gerekli');
            return false;
        }
    },

    // Bildirim token'ı al
    async getExpoPushToken() {
        try {
            const token = await Notifications.getExpoPushTokenAsync({
                projectId: 'expo-app-acfea', // Firebase proje ID'nizi kullanın
            });
            return token.data;
        } catch (error) {
            console.error('Push token alınamadı:', error);
            return null;
        }
    },

    // Yerel bildirim gönder
    async scheduleLocalNotification(title, body, trigger = null) {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: title,
                    body: body,
                    sound: true,
                },
                trigger: trigger || null, // null ise hemen gönder
            });
        } catch (error) {
            console.error('Bildirim gönderilemedi:', error);
        }
    },

    // Todo hatırlatıcısı
    async scheduleTodoReminder(todoText, dueDate) {
        if (!dueDate) return;

        const trigger = new Date(dueDate);
        trigger.setHours(trigger.getHours() - 1); // 1 saat önce hatırlat

        await this.scheduleLocalNotification(
            'Todo Hatırlatıcısı',
            `"${todoText}" için 1 saat kaldı!`,
            trigger
        );
    },

    // Günlük hatırlatıcı
    async scheduleDailyReminder() {
        const trigger = {
            hour: 9,
            minute: 0,
            repeats: true,
        };

        await this.scheduleLocalNotification(
            'Günlük Hatırlatıcı',
            'Bugünkü görevlerinizi kontrol edin!',
            trigger
        );
    },

    // Tüm bildirimleri temizle
    async cancelAllNotifications() {
        await Notifications.cancelAllScheduledNotificationsAsync();
    },
};
