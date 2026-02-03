import { MaterialCommunityIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { Alert, GestureResponderEvent, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useActivities } from '../context/ActivitiesContext';
import { useSettings } from '../context/SettingsContext';
import { sendInstantTestNotification } from '../services/notifications';
import { COLORS, SIZES, SPACING } from '../theme/theme';

interface SettingRowProps {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    title: string;
    value?: boolean;
    onToggle?: (value: boolean) => void;
    type?: 'switch' | 'press';
    onPress?: (event: GestureResponderEvent) => void;
    subtitle?: string;
}

export const SettingsScreen = () => {
    const { settings, updateSettings } = useSettings();
    const { clearActivities } = useActivities();
    const isExpoGo = Constants.appOwnership === 'expo';

    const handleClearData = () => {
        Alert.alert(
            "Clear All Data",
            "Are you sure you want to delete all activities? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Clear Data",
                    style: "destructive",
                    onPress: async () => {
                        await clearActivities();
                        Alert.alert("Success", "All activities have been cleared.");
                    }
                }
            ]
        );
    };

    const handleTestNotification = async () => {
        const success = await sendInstantTestNotification();
        if (success) {
            Alert.alert("Success", "A test notification has been sent!");
        } else {
            Alert.alert("Error", "Could not send test notification. Please check app permissions.");
        }
    };

    const SettingRow = ({ icon, title, value, onToggle, type = 'switch', onPress, subtitle }: SettingRowProps) => (
        <TouchableOpacity
            style={styles.settingRow}
            onPress={onPress}
            activeOpacity={type === 'switch' ? 1 : 0.7}
            disabled={type === 'switch'}
        >
            <View style={styles.settingLeft}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name={icon} size={20} color={COLORS.primary} />
                </View>
                <View>
                    <Text style={styles.settingTitle}>{title}</Text>
                    {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
                </View>
            </View>
            {type === 'switch' ? (
                <Switch
                    value={value}
                    onValueChange={onToggle}
                    trackColor={{ false: COLORS.surfaceLight, true: COLORS.primary }}
                    thumbColor={COLORS.white}
                    ios_backgroundColor={COLORS.surfaceLight}
                />
            ) : (
                <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.textMuted} />
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Settings</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {isExpoGo && (
                    <View style={styles.infoBox}>
                        <MaterialCommunityIcons name="information" size={20} color={COLORS.primary} />
                        <Text style={styles.infoText}>
                            You are using <Text style={{ fontWeight: 'bold' }}>Expo Go</Text>. Notifications might be delayed in this testing environment but will work perfectly in the final app build.
                        </Text>
                    </View>
                )}

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Preferences</Text>
                    <View style={styles.sectionCard}>
                        <SettingRow
                            icon="bell-ring-outline"
                            title="Push Notifications"
                            value={settings.notificationsEnabled}
                            onToggle={(v) => updateSettings({ notificationsEnabled: v })}
                        />
                        <View style={styles.divider} />
                        <SettingRow
                            icon="test-tube"
                            title="Test Notification"
                            subtitle="Send a test alert right now"
                            type="press"
                            onPress={handleTestNotification}
                        />
                        <View style={styles.divider} />
                        <SettingRow
                            icon="clock-outline"
                            title="Default Reminder"
                            subtitle={`${settings.defaultReminderMinutes} minutes before`}
                            type="press"
                            onPress={() => {
                                Alert.alert("Default Reminder", "Choose your preferred reminder time", [
                                    { text: "5 mins", onPress: () => updateSettings({ defaultReminderMinutes: 5 }) },
                                    { text: "10 mins", onPress: () => updateSettings({ defaultReminderMinutes: 10 }) },
                                    { text: "15 mins", onPress: () => updateSettings({ defaultReminderMinutes: 15 }) },
                                    { text: "30 mins", onPress: () => updateSettings({ defaultReminderMinutes: 30 }) },
                                    { text: "Cancel", style: "cancel" }
                                ]);
                            }}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Maintenance</Text>
                    <View style={styles.sectionCard}>
                        <TouchableOpacity style={styles.dangerRow} onPress={handleClearData}>
                            <View style={styles.settingLeft}>
                                <View style={[styles.iconContainer, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                                    <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.error} />
                                </View>
                                <View>
                                    <Text style={[styles.settingTitle, { color: COLORS.error }]}>Clear Data</Text>
                                    <Text style={styles.settingSubtitle}>Force delete all saved activities</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.brandName}>TimeCraft</Text>
                    <Text style={styles.versionText}>Version 1.0.0 (Stable)</Text>
                </View>
            </ScrollView>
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
    scrollContent: {
        paddingBottom: 120,
    },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: 'rgba(99, 102, 241, 0.05)',
        margin: SPACING.md,
        padding: SPACING.md,
        borderRadius: SIZES.radiusMd,
        borderWidth: 1,
        borderColor: 'rgba(99, 102, 241, 0.2)',
        alignItems: 'center',
    },
    infoText: {
        color: COLORS.textSecondary,
        fontSize: 12,
        flex: 1,
        marginLeft: SPACING.sm,
        lineHeight: 18,
    },
    section: {
        marginTop: SPACING.md,
        paddingHorizontal: SPACING.md,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: SPACING.md,
        marginLeft: 4,
    },
    sectionCard: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.md,
    },
    dangerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.md,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: 'rgba(99, 102, 241, 0.08)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    settingTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    settingSubtitle: {
        fontSize: 11,
        color: COLORS.textMuted,
        marginTop: 2,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginHorizontal: SPACING.md,
    },
    footer: {
        marginTop: 60,
        alignItems: 'center',
    },
    brandName: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.text,
        letterSpacing: 2,
    },
    versionText: {
        color: COLORS.textMuted,
        fontSize: 11,
        fontWeight: '600',
        marginTop: 4,
    }
});
