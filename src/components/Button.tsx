import { ActivityIndicator, StyleProp, StyleSheet, Text, TextStyle, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { COLORS, SHADOWS, SIZES, SPACING } from '../theme/theme';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary';
    textStyle?: StyleProp<TextStyle>;
    loading?: boolean;
}

export const Button = ({ title, onPress, variant = 'primary', style, textStyle, loading, ...props }: ButtonProps) => {
    const isPrimary = variant === 'primary';
    const isSecondary = variant === 'secondary';

    return (
        <TouchableOpacity
            style={[
                styles.button,
                isPrimary ? styles.primary : styles.secondary,
                style
            ]}
            onPress={onPress}
            activeOpacity={0.8}
            disabled={loading || props.disabled}
            {...props}
        >
            {loading ? (
                <ActivityIndicator color={isPrimary ? COLORS.white : COLORS.primary} />
            ) : (
                <Text style={[
                    styles.text,
                    isPrimary ? styles.primaryText : styles.secondaryText,
                    textStyle
                ]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        height: SIZES.btnHeight,
        borderRadius: SIZES.radiusLg,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        ...SHADOWS.soft,
    },
    primary: {
        backgroundColor: COLORS.primary,
    },
    secondary: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: COLORS.border,
    },
    text: {
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    primaryText: {
        color: COLORS.white,
    },
    secondaryText: {
        color: COLORS.text,
    },
});
