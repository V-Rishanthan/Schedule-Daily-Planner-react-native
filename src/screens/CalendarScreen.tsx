import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
    addMonths,
    eachDayOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    isSameDay,
    isSameMonth,
    startOfMonth,
    startOfWeek,
    subMonths
} from 'date-fns';
import { useMemo, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityCard } from '../components/ActivityCard';
import { CustomBottomSheet } from '../components/CustomBottomSheet';
import { useActivities } from '../context/ActivitiesContext';
import { COLORS, SHADOWS, SIZES, SPACING } from '../theme/theme';
import { Activity, RootStackParamList, RootTabParamList } from '../types';

const { width } = Dimensions.get('window');
const CALENDAR_PADDING = SPACING.md;
const DAY_WIDTH = (width - CALENDAR_PADDING * 2 - SPACING.md * 2) / 7;
const CATEGORIES = ["All", "Work", "Study", "Personal", "Health", "Other"];

type CalendarScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<RootTabParamList, 'Agenda'>,
    NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
    navigation: CalendarScreenNavigationProp;
}

export const CalendarScreen = ({ navigation }: Props) => {
    const { activities, markAsDone, cancelActivity } = useActivities();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [filter, setFilter] = useState("All");
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
    const [sheetVisible, setSheetVisible] = useState(false);

    const days = useMemo(() => {
        const start = startOfWeek(startOfMonth(currentMonth));
        const end = endOfWeek(endOfMonth(currentMonth));
        return eachDayOfInterval({ start, end });
    }, [currentMonth]);

    const filteredActivities = useMemo(() => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        return activities.filter(act => {
            const isDay = act.date === dateStr;
            const isCat = filter === "All" || act.category === filter;
            return isDay && isCat;
        });
    }, [activities, selectedDate, filter]);

    const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

    const handleActivityPress = (activity: Activity) => {
        setSelectedActivity(activity);
        setSheetVisible(true);
    };

    const hasActivity = (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        return activities.some(act => act.date === dateStr && act.status !== 'canceled');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Calendar</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Custom Calendar */}
                <View style={styles.calendarContainer}>
                    <View style={styles.monthHeader}>
                        <TouchableOpacity onPress={handlePrevMonth} style={styles.monthNavBtn}>
                            <MaterialCommunityIcons name="chevron-left" size={24} color={COLORS.text} />
                        </TouchableOpacity>
                        <Text style={styles.monthTitle}>{format(currentMonth, 'MMMM yyyy')}</Text>
                        <TouchableOpacity onPress={handleNextMonth} style={styles.monthNavBtn}>
                            <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.weekDays}>
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                            <Text key={i} style={styles.weekDayText}>{d}</Text>
                        ))}
                    </View>

                    <View style={styles.daysGrid}>
                        {days.map((day, i) => {
                            const activeDay = isSameDay(day, selectedDate);
                            const activityCount = hasActivity(day);

                            return (
                                <TouchableOpacity
                                    key={i}
                                    style={[
                                        styles.dayCell,
                                        !isSameMonth(day, currentMonth) && styles.disabledDay,
                                        activeDay && styles.selectedDay
                                    ]}
                                    onPress={() => setSelectedDate(day)}
                                >
                                    <Text style={[
                                        styles.dayText,
                                        activeDay && styles.selectedDayText,
                                        !isSameMonth(day, currentMonth) && { color: COLORS.textMuted }
                                    ]}>
                                        {format(day, 'd')}
                                    </Text>
                                    {activityCount && (
                                        <View style={[
                                            styles.dot,
                                            activeDay && { backgroundColor: COLORS.white }
                                        ]} />
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Filters */}
                <View style={styles.filtersContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                        {CATEGORIES.map(cat => (
                            <TouchableOpacity
                                key={cat}
                                style={[styles.filterChip, filter === cat && styles.filterChipActive]}
                                onPress={() => setFilter(cat)}
                            >
                                <Text style={[styles.filterChipText, filter === cat && styles.filterChipTextActive]}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Agenda */}
                <View style={styles.agendaContainer}>
                    <View style={styles.agendaHeader}>
                        <Text style={styles.agendaTitle}>
                            {isSameDay(selectedDate, new Date()) ? 'Today' : format(selectedDate, 'MMMM dd')}
                        </Text>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{filteredActivities.length} Tasks</Text>
                        </View>
                    </View>

                    {filteredActivities.length === 0 ? (
                        <View style={styles.emptyAgenda}>
                            <MaterialCommunityIcons name="calendar-blank" size={40} color={COLORS.textMuted} style={{ opacity: 0.3 }} />
                            <Text style={styles.emptyAgendaText}>No tasks scheduled</Text>
                        </View>
                    ) : (
                        filteredActivities.map(act => (
                            <ActivityCard
                                key={act.id}
                                activity={act}
                                onPress={handleActivityPress}
                            />
                        ))
                    )}
                </View>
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
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
    },
    calendarContainer: {
        backgroundColor: COLORS.surface,
        margin: SPACING.md,
        borderRadius: SIZES.radiusLg,
        padding: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        ...SHADOWS.soft,
    },
    monthHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    monthNavBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    monthTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
    },
    weekDays: {
        flexDirection: 'row',
        marginBottom: SPACING.sm,
    },
    weekDayText: {
        width: DAY_WIDTH,
        textAlign: 'center',
        color: COLORS.textMuted,
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    daysGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: DAY_WIDTH,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
        marginVertical: 2,
    },
    dayText: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '600',
    },
    disabledDay: {
        opacity: 0.3,
    },
    selectedDay: {
        backgroundColor: COLORS.primary,
    },
    selectedDayText: {
        color: COLORS.white,
        fontWeight: '700',
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.primary,
        marginTop: 4,
    },
    filtersContainer: {
        marginBottom: SPACING.md,
    },
    filterScroll: {
        paddingHorizontal: SPACING.md,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        marginRight: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    filterChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterChipText: {
        color: COLORS.textSecondary,
        fontSize: 12,
        fontWeight: '600',
    },
    filterChipTextActive: {
        color: COLORS.white,
    },
    agendaContainer: {
        paddingBottom: 120,
    },
    agendaHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        marginBottom: SPACING.md,
        marginTop: SPACING.sm,
    },
    agendaTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
    badge: {
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 12,
        color: COLORS.primary,
        fontWeight: '700',
    },
    emptyAgenda: {
        padding: 40,
        alignItems: 'center',
    },
    emptyAgendaText: {
        color: COLORS.textMuted,
        fontSize: 14,
        fontWeight: '600',
        marginTop: 8,
    },
    scrollContent: {
        flexGrow: 1,
    }
});
