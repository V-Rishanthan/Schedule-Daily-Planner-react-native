import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Activity } from '../types';

// Configure how notifications are handled when the app is open
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export const requestPermissions = async (): Promise<boolean> => {
    // Check if we are in Expo Go
    const isExpoGo = Constants.appOwnership === 'expo';

    try {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            return false;
        }

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#6366f1',
            });
        }

        return true;
    } catch (error: any) {
        console.warn('Notification permission error (often occurs in Expo Go):', error.message);
        return false;
    }
};

export const scheduleActivityNotification = async (activity: Activity): Promise<string | null> => {
    const { id, title, date, startTime, reminderMinutesBefore } = activity;

    // Simple date construction that works across environments
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = startTime.split(':').map(Number);

    const triggerDate = new Date(year, month - 1, day, hour, minute);
    triggerDate.setMinutes(triggerDate.getMinutes() - reminderMinutesBefore);

    const now = new Date();
    if (triggerDate <= now) {
        return null;
    }

    try {
        const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
                title: `TimeCraft: ${title}`,
                body: `Starting at ${startTime}`,
                data: { activityId: id },
                sound: true,
            },
            trigger: triggerDate as any,
        });
        return notificationId;
    } catch (error: any) {
        console.warn('Could not schedule notification in Expo Go:', error.message);
        return null;
    }
};

export const sendInstantTestNotification = async (): Promise<boolean> => {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: " TimeCraft Test",
                body: "Success! Notifications are working on this device.",
                sound: true,
            },
            trigger: null, // null means send immediately
        });
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
};

export const cancelNotification = async (notificationId?: string | null): Promise<void> => {
    if (!notificationId) return;
    try {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error: any) {
        console.warn('Error canceling notification:', error.message);
    }
};

export const rescheduleNotification = async (activity: Activity): Promise<string | null> => {
    if (activity.notificationId) {
        await cancelNotification(activity.notificationId);
    }
    return await scheduleActivityNotification(activity);
};
