import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme/theme';

interface CategoryChipProps {
    category: string;
    selected?: boolean;
    onSelect?: (category: string) => void;
}

export const CategoryChip = ({ category, selected, onSelect }: CategoryChipProps) => {
    return (
        <TouchableOpacity
            style={[
                styles.chip,
                selected && styles.selectedChip
            ]}
            onPress={() => onSelect && onSelect(category)}
            activeOpacity={0.7}
        >
            <Text style={[
                styles.text,
                selected && styles.selectedText
            ]}>
                {category}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    selectedChip: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    text: {
        color: COLORS.textSecondary,
        fontSize: 13,
        fontWeight: '600',
    },
    selectedText: {
        color: COLORS.white,
    },
});
