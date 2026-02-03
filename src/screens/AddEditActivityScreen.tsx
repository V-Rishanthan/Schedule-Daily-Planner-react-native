import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { addHours, format } from 'date-fns';
import { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { CategoryChip } from '../components/CategoryChip';
import { useActivities } from '../context/ActivitiesContext';
import { COLORS, SIZES, SPACING } from '../theme/theme';
import { Activity, RootStackParamList } from '../types';

const CATEGORIES = ["Work", "Study", "Personal", "Health", "Other"];
const REMINDERS = [
    { label: 'None', value: 0 },
    { label: '5 mins', value: 5 },
    { label: '10 mins', value: 10 },
    { label: '15 mins', value: 15 },
    { label: '30 mins', value: 30 },
    { label: '1 hour', value: 60 },
];

type Props = NativeStackScreenProps<RootStackParamList, 'AddEditActivity'>;

export const AddEditActivityScreen = ({ route, navigation }: Props) => {
    const { addActivity, updateActivity, checkOverlap, activities } = useActivities();
    const editingActivity = route.params?.activity;
    const initialDate = route.params?.date || format(new Date(), 'yyyy-MM-dd');

    const [title, setTitle] = useState(editingActivity?.title || '');
    const [category, setCategory] = useState(editingActivity?.category || 'Work');
    const [date, setDate] = useState(new Date(editingActivity ? `${editingActivity.date}T00:00:00` : `${initialDate}T00:00:00`));
    const [startTime, setStartTime] = useState(new Date(editingActivity ? `${editingActivity.date}T${editingActivity.startTime}:00` : new Date()));
    const [endTime, setEndTime] = useState(new Date(editingActivity ? `${editingActivity.date}T${editingActivity.endTime}:00` : addHours(new Date(), 1)));
    const [reminder, setReminder] = useState(editingActivity?.reminderMinutesBefore ?? 10);
    const [notes, setNotes] = useState(editingActivity?.notes || '');
    const [conflict, setConflict] = useState(false);

    useEffect(() => {
        const checkCurrentOverlap = () => {
            const dateStr = format(date, 'yyyy-MM-dd');
            const startStr = format(startTime, 'HH:mm');
            const endStr = format(endTime, 'HH:mm');

            const activityData: Pick<Activity, 'date' | 'startTime' | 'endTime' | 'id'> = {
                id: editingActivity?.id || '',
                date: dateStr,
                startTime: startStr,
                endTime: endStr,
            };

            setConflict(checkOverlap(activityData, activities));
        };
        checkCurrentOverlap();
    }, [date, startTime, endTime, activities, editingActivity, checkOverlap]);

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showStartTimePicker, setShowStartTimePicker] = useState(false);
    const [showEndTimePicker, setShowEndTimePicker] = useState(false);

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Please enter a title');
            return;
        }

        const dateStr = format(date, 'yyyy-MM-dd');
        const startStr = format(startTime, 'HH:mm');
        const endStr = format(endTime, 'HH:mm');

        if (startStr >= endStr) {
            Alert.alert('Error', 'End time must be after start time');
            return;
        }

        const activityData: any = { // Temporarily any to satisfy union/intersection
            title,
            category,
            date: dateStr,
            startTime: startStr,
            endTime: endStr,
            reminderMinutesBefore: reminder,
            notes,
            status: editingActivity?.status || 'active',
            id: editingActivity?.id,
            notificationId: editingActivity?.notificationId,
        };

        const hasOverlap = checkOverlap({
            id: editingActivity?.id || '',
            date: dateStr,
            startTime: startStr,
            endTime: endStr,
        }, activities);

        if (hasOverlap) {
            Alert.alert(
                'Time Conflict',
                'This activity overlaps with another one. Do you want to save anyway?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Save Anyway', onPress: () => save(activityData) }
                ]
            );
        } else {
            save(activityData);
        }
    };

    const save = async (data: Activity) => {
        if (editingActivity) {
            await updateActivity(data);
        } else {
            await addActivity(data);
        }
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <MaterialCommunityIcons name="close" size={28} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{editingActivity ? 'Update Plan' : 'New Plan'}</Text>
                        <TouchableOpacity onPress={handleSave} style={styles.headerSaveBtn}>
                            <Text style={styles.headerSaveText}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.form}>
                        {conflict && (
                            <View style={styles.warningBanner}>
                                <MaterialCommunityIcons name="alert-circle" size={20} color={COLORS.warning} />
                                <Text style={styles.warningText}>Time conflict with another activity</Text>
                            </View>
                        )}

                        <View style={styles.inputSection}>
                            <TextInput
                                style={styles.mainInput}
                                placeholder="What's the plan?"
                                placeholderTextColor={COLORS.textMuted}
                                value={title}
                                onChangeText={setTitle}
                                autoFocus={!editingActivity}
                            />
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.label}>Category</Text>
                            <View style={styles.chipContainer}>
                                {CATEGORIES.map(cat => (
                                    <CategoryChip
                                        key={cat}
                                        category={cat}
                                        selected={category === cat}
                                        onSelect={setCategory}
                                    />
                                ))}
                            </View>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.label}>Schedule</Text>
                            <View style={styles.grid}>
                                <TouchableOpacity style={styles.gridItem} onPress={() => setShowDatePicker(true)}>
                                    <MaterialCommunityIcons name="calendar" size={20} color={COLORS.primary} />
                                    <View style={styles.gridItemContent}>
                                        <Text style={styles.gridLabel}>Date</Text>
                                        <Text style={styles.gridValue}>{format(date, 'MMM dd, yyyy')}</Text>
                                    </View>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.gridItem} onPress={() => setShowStartTimePicker(true)}>
                                    <MaterialCommunityIcons name="clock-outline" size={20} color={COLORS.primary} />
                                    <View style={styles.gridItemContent}>
                                        <Text style={styles.gridLabel}>Start</Text>
                                        <Text style={styles.gridValue}>{format(startTime, 'HH:mm')}</Text>
                                    </View>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.gridItem} onPress={() => setShowEndTimePicker(true)}>
                                    <MaterialCommunityIcons name="clock-check-outline" size={20} color={COLORS.primary} />
                                    <View style={styles.gridItemContent}>
                                        <Text style={styles.gridLabel}>End</Text>
                                        <Text style={styles.gridValue}>{format(endTime, 'HH:mm')}</Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={styles.gridItem}>
                                    <MaterialCommunityIcons name="bell-outline" size={20} color={COLORS.primary} />
                                    <View style={styles.gridItemContent}>
                                        <Text style={styles.gridLabel}>Reminder</Text>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.miniChipScroll}>
                                            {REMINDERS.map(r => (
                                                <TouchableOpacity
                                                    key={r.value}
                                                    onPress={() => setReminder(r.value)}
                                                    style={[styles.miniChip, reminder === r.value && styles.miniChipActive]}
                                                >
                                                    <Text style={[styles.miniChipText, reminder === r.value && styles.miniChipTextActive]}>{r.label}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </View>
                            </View>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.label}>Notes</Text>
                            <TextInput
                                style={styles.notesInput}
                                placeholder="Any additional details..."
                                placeholderTextColor={COLORS.textMuted}
                                multiline
                                numberOfLines={4}
                                value={notes}
                                onChangeText={setNotes}
                            />
                        </View>

                        <Button
                            title={editingActivity ? "Update Activity" : "Create Activity"}
                            onPress={handleSave}
                            style={styles.saveBtn}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {showDatePicker && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
                        setShowDatePicker(false);
                        if (selectedDate) setDate(selectedDate);
                    }}
                />
            )}

            {showStartTimePicker && (
                <DateTimePicker
                    value={startTime}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    onChange={(event: DateTimePickerEvent, selectedTime?: Date) => {
                        setShowStartTimePicker(false);
                        if (selectedTime) setStartTime(selectedTime);
                    }}
                />
            )}

            {showEndTimePicker && (
                <DateTimePicker
                    value={endTime}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    onChange={(event: DateTimePickerEvent, selectedTime?: Date) => {
                        setShowEndTimePicker(false);
                        if (selectedTime) setEndTime(selectedTime);
                    }}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        paddingBottom: SPACING.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
    headerSaveBtn: {
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: SIZES.radiusSm,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
    },
    headerSaveText: {
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 14,
    },
    backBtn: {
        padding: 4,
    },
    form: {
        paddingHorizontal: SPACING.lg,
    },
    warningBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        padding: SPACING.md,
        borderRadius: SIZES.radiusMd,
        marginBottom: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.warning,
    },
    warningText: {
        color: COLORS.warning,
        fontSize: 13,
        fontWeight: '600',
        marginLeft: SPACING.sm,
    },
    inputSection: {
        marginBottom: SPACING.xl,
    },
    mainInput: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        paddingVertical: SPACING.sm,
    },
    section: {
        marginBottom: SPACING.xl,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: SPACING.md,
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    grid: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        padding: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    gridItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    gridItemContent: {
        marginLeft: SPACING.md,
        flex: 1,
    },
    gridLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontWeight: '600',
        marginBottom: 2,
    },
    gridValue: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '600',
    },
    miniChipScroll: {
        marginTop: 4,
    },
    miniChip: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: COLORS.surfaceLight,
        marginRight: 8,
    },
    miniChipActive: {
        backgroundColor: COLORS.primary,
    },
    miniChipText: {
        color: COLORS.textSecondary,
        fontSize: 11,
        fontWeight: '600',
    },
    miniChipTextActive: {
        color: COLORS.white,
    },
    notesInput: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        padding: SPACING.md,
        fontSize: 15,
        color: COLORS.text,
        minHeight: 100,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    saveBtn: {
        marginTop: SPACING.md,
        backgroundColor: COLORS.primary,
    }
});
