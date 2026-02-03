import AsyncStorage from '@react-native-async-storage/async-storage';
import { Activity, Settings } from '../types';

const KEYS = {
    ACTIVITIES: 'timecraft_activities',
    SETTINGS: 'timecraft_settings',
};

export const saveActivities = async (activities: Activity[]): Promise<void> => {
    try {
        const jsonValue = JSON.stringify(activities);
        await AsyncStorage.setItem(KEYS.ACTIVITIES, jsonValue);
    } catch (e) {
        console.error('Error saving activities:', e);
    }
};

export const loadActivities = async (): Promise<Activity[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(KEYS.ACTIVITIES);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Error loading activities:', e);
        return [];
    }
};

export const saveSettings = async (settings: Settings): Promise<void> => {
    try {
        const jsonValue = JSON.stringify(settings);
        await AsyncStorage.setItem(KEYS.SETTINGS, jsonValue);
    } catch (e) {
        console.error('Error saving settings:', e);
    }
};

export const loadSettings = async (): Promise<Settings | null> => {
    try {
        const jsonValue = await AsyncStorage.getItem(KEYS.SETTINGS);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
        console.error('Error loading settings:', e);
        return null;
    }
};

export const clearAllData = async (): Promise<void> => {
    try {
        await AsyncStorage.multiRemove([KEYS.ACTIVITIES, KEYS.SETTINGS]);
    } catch (e) {
        console.error('Error clearing data:', e);
    }
};
