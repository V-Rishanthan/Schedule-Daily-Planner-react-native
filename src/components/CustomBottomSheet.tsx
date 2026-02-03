import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { COLORS, SHADOWS, SIZES, SPACING } from '../theme/theme';
import { Activity } from '../types';
import { Button } from './Button';

interface CustomBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    activity: Activity | null;
    onEdit: (activity: Activity) => void;
    onCancel: (id: string) => void;
    onMarkDone: (id: string) => void;
}

const { height } = Dimensions.get('window');

export const CustomBottomSheet = ({ visible, onClose, activity, onEdit, onCancel, onMarkDone }: CustomBottomSheetProps) => {
    const translateY = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        if (visible) {
            Animated.spring(translateY, {
                toValue: 0,
                useNativeDriver: true,
                tension: 50,
                friction: 8
            }).start();
        } else {
            Animated.timing(translateY, {
                toValue: height,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [visible, translateY]);

    if (!activity) return null;

    const isDone = activity.status === 'done';
    const isCanceled = activity.status === 'canceled';

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
                            <View style={styles.handle} />

                            <View style={styles.header}>
                                <View style={styles.titleContainer}>
                                    <Text style={styles.title}>{activity.title}</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(activity.status) + '20' }]}>
                                        <Text style={[styles.statusBadgeText, { color: getStatusColor(activity.status) }]}>
                                            {activity.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>
                                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                                    <MaterialCommunityIcons name="close" size={24} color={COLORS.textSecondary} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.details}>
                                <DetailItem icon="calendar-outline" text={activity.date} />
                                <DetailItem icon="clock-outline" text={`${activity.startTime} — ${activity.endTime}`} />
                                <DetailItem icon="folder-outline" text={activity.category} />
                                {activity.description ? <DetailItem icon="file-document-outline" text={activity.description} /> : null}
                            </View>

                            <View style={styles.actions}>
                                <Button
                                    title={isDone ? "Completed" : "Mark as Done"}
                                    onPress={() => { onMarkDone(activity.id); onClose(); }}
                                    style={[styles.actionBtn, isDone && { backgroundColor: COLORS.success }]}
                                    disabled={isDone || isCanceled}
                                />
                                <View style={styles.row}>
                                    <Button
                                        variant="secondary"
                                        title="Edit"
                                        onPress={() => { onEdit(activity); onClose(); }}
                                        style={[styles.actionBtn, { flex: 1, marginRight: SPACING.sm }]}
                                    />
                                    <Button
                                        variant="secondary"
                                        title="Cancel"
                                        onPress={() => { onCancel(activity.id); onClose(); }}
                                        style={[styles.actionBtn, { flex: 1 }]}
                                        disabled={isCanceled || isDone}
                                        textStyle={isCanceled ? { color: COLORS.textMuted } : { color: COLORS.error }}
                                    />
                                </View>
                            </View>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const getStatusColor = (status: Activity['status']) => {
    switch (status) {
        case 'done': return COLORS.success;
        case 'canceled': return COLORS.error;
        default: return COLORS.primary;
    }
};

interface DetailItemProps {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    text: string;
    color?: string;
}

const DetailItem = ({ icon, text, color = COLORS.textSecondary }: DetailItemProps) => (
    <View style={styles.detailItem}>
        <View style={styles.detailIcon}>
            <MaterialCommunityIcons name={icon} size={18} color={COLORS.primary} />
        </View>
        <Text style={[styles.detailText, { color }]}>{text}</Text>
    </View>
);

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: SIZES.radiusXl,
        borderTopRightRadius: SIZES.radiusXl,
        padding: SPACING.lg,
        paddingBottom: SPACING.xxl,
        borderWidth: 1,
        borderColor: COLORS.border,
        ...SHADOWS.medium,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: SPACING.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.xl,
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 6,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: '800',
    },
    closeBtn: {
        backgroundColor: COLORS.surfaceLight,
        padding: 6,
        borderRadius: 20,
    },
    details: {
        marginBottom: SPACING.xl,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    detailIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    detailText: {
        fontSize: 15,
        fontWeight: '500',
        flex: 1,
    },
    actions: {
        gap: SPACING.md,
    },
    actionBtn: {
        height: 52,
    },
    row: {
        flexDirection: 'row',
    }
});
