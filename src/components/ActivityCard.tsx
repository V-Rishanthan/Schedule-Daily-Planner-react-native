import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SHADOWS, SIZES, SPACING } from '../theme/theme';
import { Activity } from '../types';

interface ActivityCardProps {
    activity: Activity;
    onPress?: (activity: Activity) => void;
}

export const ActivityCard = ({ activity, onPress }: ActivityCardProps) => {
    const isCanceled = activity.status === 'canceled';
    const isDone = activity.status === 'done';

    const getStatusColor = (status: Activity['status']) => {
        switch (status) {
            case 'done': return COLORS.success;
            case 'canceled': return COLORS.error;
            default: return COLORS.primary;
        }
    };

    const getCategoryIcon = (category: string): keyof typeof MaterialCommunityIcons.glyphMap => {
        switch (category) {
            case 'Work': return 'briefcase-outline';
            case 'Study': return 'book-open-variant';
            case 'Health': return 'heart-pulse';
            case 'Personal': return 'account-outline';
            default: return 'dots-horizontal';
        }
    };

    return (
        <TouchableOpacity
            style={[styles.card, isCanceled && styles.canceledCard]}
            onPress={() => onPress && onPress(activity)}
            activeOpacity={0.7}
        >
            <View style={[styles.accentBar, { backgroundColor: getStatusColor(activity.status) }]} />
            <View style={styles.content}>
                <View style={styles.mainInfo}>
                    <Text style={[styles.title, isCanceled && styles.canceledText]} numberOfLines={1}>
                        {activity.title}
                    </Text>
                    <View style={styles.timeRow}>
                        <MaterialCommunityIcons name="clock-outline" size={14} color={COLORS.textMuted} />
                        <Text style={styles.timeText}>{activity.startTime} — {activity.endTime}</Text>
                    </View>
                </View>

                <View style={styles.sideInfo}>
                    <View style={styles.categoryBadge}>
                        <MaterialCommunityIcons name={getCategoryIcon(activity.category)} size={14} color={COLORS.primary} />
                        <Text style={styles.categoryText}>{activity.category}</Text>
                    </View>
                    {isDone && (
                        <View style={styles.doneBadge}>
                            <MaterialCommunityIcons name="check-circle" size={14} color={COLORS.success} />
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusMd,
        marginVertical: 6,
        marginHorizontal: SPACING.md,
        flexDirection: 'row',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
        ...SHADOWS.soft,
    },
    canceledCard: {
        opacity: 0.5,
        backgroundColor: 'transparent',
    },
    accentBar: {
        width: 4,
    },
    content: {
        flex: 1,
        padding: SPACING.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    mainInfo: {
        flex: 1,
        marginRight: SPACING.md,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    canceledText: {
        textDecorationLine: 'line-through',
        color: COLORS.textMuted,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    timeText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    sideInfo: {
        alignItems: 'flex-end',
        gap: 6,
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
    },
    doneBadge: {
        justifyContent: 'center',
        alignItems: 'center',
    }
});
