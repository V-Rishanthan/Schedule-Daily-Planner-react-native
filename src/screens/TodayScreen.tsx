import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { addDays, format, subDays } from 'date-fns';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityCard } from '../components/ActivityCard';
import { CustomBottomSheet } from '../components/CustomBottomSheet';
import { useActivities } from '../context/ActivitiesContext';
import { COLORS, SHADOWS, SIZES, SPACING } from '../theme/theme';
import { Activity, RootStackParamList, RootTabParamList } from '../types';

const HOURS = Array.from({ length: 18 }, (_, i) => `${(i + 6).toString().padStart(2, '0')}:00`);

type TodayScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<RootTabParamList, 'Dashboard'>,
    NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
    navigation: TodayScreenNavigationProp;
}

export const TodayScreen = ({ navigation }: Props) => {
    const { activities, markAsDone, cancelActivity } = useActivities();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
    const [sheetVisible, setSheetVisible] = useState(false);

    const filteredActivities = useMemo(() => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        return activities.filter(act => act.date === dateStr);
    }, [activities, selectedDate]);

    const handlePrevDay = () => setSelectedDate(subDays(selectedDate, 1));
    const handleNextDay = () => setSelectedDate(addDays(selectedDate, 1));
    const handleToday = () => setSelectedDate(new Date());

    const handleActivityPress = (activity: Activity) => {
        setSelectedActivity(activity);
        setSheetVisible(true);
    };

    const renderTimeline = () => {
        return (
            <View style={styles.timelineContainer}>
                {HOURS.map(hour => {
                    const hourActivities = filteredActivities.filter(act => act.startTime.startsWith(hour.split(':')[0]));

                    return (
                        <View key={hour} style={styles.hourRow}>
                            <View style={styles.hourLabelContainer}>
                                <Text style={styles.hourLabel}>{hour}</Text>
                            </View>
                            <View style={styles.hourContent}>
                                <View style={styles.hourLine} />
                                {hourActivities.map(act => (
                                    <ActivityCard
                                        key={act.id}
                                        activity={act}
                                        onPress={handleActivityPress}
                                    />
                                ))}
                            </View>
                        </View>
                    );
                })}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerSubtitle}>{format(selectedDate, 'EEEE')}</Text>
                    <Text style={styles.headerTitle}>{format(selectedDate, 'MMMM do')}</Text>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity onPress={handlePrevDay} style={styles.navBtn}>
                        <MaterialCommunityIcons name="chevron-left" size={28} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleToday} style={styles.todayBtn}>
                        <Text style={styles.todayBtnText}>Today</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleNextDay} style={styles.navBtn}>
                        <MaterialCommunityIcons name="chevron-right" size={28} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {filteredActivities.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconContainer}>
                            <MaterialCommunityIcons name="calendar-check" size={48} color={COLORS.primary} />
                        </View>
                        <Text style={styles.emptyText}>No plans for this day</Text>
                        <TouchableOpacity
                            style={styles.addBtn}
                            onPress={() => navigation.navigate('AddEditActivity', { date: format(selectedDate, 'yyyy-MM-dd') })}
                        >
                            <Text style={styles.addBtnText}>+ Add Activity</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    renderTimeline()
                )}
            </ScrollView>

            <CustomBottomSheet
                visible={sheetVisible}
                activity={selectedActivity}
                onClose={() => setSheetVisible(false)}
                onEdit={(act) => navigation.navigate('AddEditActivity', { activity: act })}
                onMarkDone={markAsDone}
                onCancel={cancelActivity}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        padding: SPACING.lg,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
    },
    headerSubtitle: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    navBtn: {
        padding: SPACING.xs,
    },
    todayBtn: {
        backgroundColor: COLORS.surfaceLight,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: SIZES.radiusSm,
        marginHorizontal: SPACING.sm,
    },
    todayBtnText: {
        color: COLORS.text,
        fontWeight: '700',
        fontSize: 12,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 120, // For Tabs
    },
    timelineContainer: {
        paddingTop: SPACING.lg,
    },
    hourRow: {
        flexDirection: 'row',
        minHeight: 80,
    },
    hourLabelContainer: {
        width: 65,
        alignItems: 'center',
        paddingTop: 4,
    },
    hourLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontWeight: '700',
    },
    hourContent: {
        flex: 1,
        borderLeftWidth: 1,
        borderLeftColor: COLORS.border,
        paddingBottom: SPACING.md,
    },
    hourLine: {
        position: 'absolute',
        top: 10,
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: COLORS.border,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.xl,
        marginTop: 100,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontSize: 18,
        textAlign: 'center',
        fontWeight: '600',
        marginBottom: SPACING.xl,
    },
    addBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.md,
        borderRadius: SIZES.radiusLg,
        ...SHADOWS.medium,
    },
    addBtnText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 16,
    },
});
