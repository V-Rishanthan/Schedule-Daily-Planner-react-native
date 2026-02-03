import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from '../storage/storage';
import { Settings } from '../types';

interface SettingsContextType {
    settings: Settings;
    updateSettings: (newSettings: Partial<Settings>) => Promise<void>;
    loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
    const [settings, setSettings] = useState<Settings>({
        notificationsEnabled: true,
        defaultReminderMinutes: 10,
        quietHours: { enabled: false, start: '22:00', end: '07:00' },
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            const storedSettings = await loadSettings();
            if (storedSettings) {
                setSettings(storedSettings);
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const updateSettings = async (newSettings: Partial<Settings>) => {
        const updated = { ...settings, ...newSettings };
        setSettings(updated);
        await saveSettings(updated);
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
