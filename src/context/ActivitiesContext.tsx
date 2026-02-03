import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { cancelNotification, rescheduleNotification, scheduleActivityNotification } from '../services/notifications';
import { loadActivities, saveActivities } from '../storage/storage';
import { Activity } from '../types';

interface ActivitiesContextType {
    activities: Activity[];
    loading: boolean;
    addActivity: (activity: Omit<Activity, 'id' | 'notificationId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    updateActivity: (updatedActivity: Activity) => Promise<void>;
    deleteActivity: (id: string) => Promise<void>;
    markAsDone: (id: string) => Promise<void>;
    cancelActivity: (id: string) => Promise<void>;
    checkOverlap: (newActivity: Pick<Activity, 'date' | 'startTime' | 'endTime' | 'id'>, existingActivities: Activity[]) => boolean;
    clearActivities: () => Promise<void>;
}

const ActivitiesContext = createContext<ActivitiesContextType | undefined>(undefined);

export const ActivitiesProvider = ({ children }: { children: ReactNode }) => {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivities = async () => {
            const stored = await loadActivities();
            setActivities(stored.sort((a, b) => a.startTime.localeCompare(b.startTime)));
            setLoading(false);
        };
        fetchActivities();
    }, []);

    const checkOverlap = (newActivity: Pick<Activity, 'date' | 'startTime' | 'endTime' | 'id'>, existingActivities: Activity[]) => {
        const conflicts = existingActivities.filter(act => {
            if (act.date !== newActivity.date || act.id === newActivity.id || act.status === 'canceled') return false;

            const newStart = newActivity.startTime;
            const newEnd = newActivity.endTime;
            const actStart = act.startTime;
            const actEnd = act.endTime;

            // Overlap logic: (StartA < EndB) and (EndA > StartB)
            return (newStart < actEnd) && (newEnd > actStart);
        });
        return conflicts.length > 0;
    };

    const addActivity = async (activity: Omit<Activity, 'id' | 'notificationId' | 'createdAt' | 'updatedAt'>) => {
        const id = Math.random().toString(36).substr(2, 9);
        const now = Date.now();

        const tempActivity: Activity = {
            ...activity,
            id,
            notificationId: null,
            createdAt: now,
            updatedAt: now,
        };

        let notificationId: string | null = null;
        if (tempActivity.status === 'active') {
            notificationId = await scheduleActivityNotification(tempActivity);
        }

        const newActivity: Activity = {
            ...tempActivity,
            notificationId,
        };

        const updated = [...activities, newActivity].sort((a, b) => a.startTime.localeCompare(b.startTime));
        setActivities(updated);
        await saveActivities(updated);
    };

    const updateActivity = async (updatedActivity: Activity) => {
        let notificationId = updatedActivity.notificationId;

        if (updatedActivity.status === 'active') {
            notificationId = await rescheduleNotification(updatedActivity);
        } else {
            await cancelNotification(updatedActivity.notificationId);
            notificationId = null;
        }

        const updated = activities.map(act =>
            act.id === updatedActivity.id ? { ...updatedActivity, notificationId, updatedAt: Date.now() } : act
        ).sort((a, b) => a.startTime.localeCompare(b.startTime));

        setActivities(updated);
        await saveActivities(updated);
    };

    const deleteActivity = async (id: string) => {
        const activity = activities.find(a => a.id === id);
        if (activity?.notificationId) {
            await cancelNotification(activity.notificationId);
        }
        const updated = activities.filter(act => act.id !== id);
        setActivities(updated);
        await saveActivities(updated);
    };

    const markAsDone = async (id: string) => {
        const activity = activities.find(a => a.id === id);
        if (activity) {
            await cancelNotification(activity.notificationId);
            const updatedAct: Activity = { ...activity, status: 'done', notificationId: null, updatedAt: Date.now() };
            // Note: Use internal update logic to avoid recursive calls if possible, but updateActivity handles notification cancellation which is duplicate but safe?
            // Actually updateActivity cancels notification if status != active.
            // markAsDone manually cancels first?
            // Let's just use updateActivity.

            // Re-implementing logic to be safe:
            // Since we already cancelled notification above (line 85 in original), 
            // the updateActivity call will try to cancel again or reschedule.

            // Let's simplify markAsDone to just call updateActivity with new status.
            const updatedActSimpler: Activity = { ...activity, status: 'done', updatedAt: Date.now() };
            await updateActivity(updatedActSimpler);
        }
    };

    const cancelActivity = async (id: string) => {
        const activity = activities.find(a => a.id === id);
        if (activity) {
            const updatedAct: Activity = { ...activity, status: 'canceled', updatedAt: Date.now() };
            await updateActivity(updatedAct);
        }
    };

    const clearActivities = async () => {
        // Cancel all notifications
        for (const act of activities) {
            if (act.notificationId) {
                await cancelNotification(act.notificationId);
            }
        }
        setActivities([]);
        await saveActivities([]);
    };

    return (
        <ActivitiesContext.Provider value={{
            activities,
            loading,
            addActivity,
            updateActivity,
            deleteActivity,
            markAsDone,
            cancelActivity,
            checkOverlap,
            clearActivities
        }}>
            {children}
        </ActivitiesContext.Provider>
    );
};

export const useActivities = () => {
    const context = useContext(ActivitiesContext);
    if (!context) {
        throw new Error('useActivities must be used within an ActivitiesProvider');
    }
    return context;
};
