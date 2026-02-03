export interface Activity {
    id: string;
    title: string;
    category: string;
    date: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    description?: string;
    reminderMinutesBefore: number;
    status: 'active' | 'done' | 'canceled';
    notificationId?: string | null;
    createdAt?: number;
    updatedAt?: number;
    notes?: string;
}

export interface Settings {
    theme?: 'dark' | 'light' | 'system';
    notificationsEnabled: boolean;
    defaultReminderMinutes: number;
    quietHours: {
        enabled: boolean;
        start: string;
        end: string;
    };
}

export type RootStackParamList = {
    Main: undefined;
    AddEditActivity: { activity?: Activity; date?: string } | undefined;
};

// We might not strictly need RootTabParamList exported unless used in screens
export type RootTabParamList = {
    Dashboard: undefined;
    Agenda: undefined;
    Add: undefined;
    Stats: undefined;
    Settings: undefined;
};
