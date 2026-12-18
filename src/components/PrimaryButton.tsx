import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/theme/colors';

type Variant = 'primary' | 'accent' | 'outline' | 'danger';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: Variant;
};

export default function PrimaryButton({ title, onPress, disabled, loading, variant = 'primary' }: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(isDisabled) }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'danger' ? colors.navy : colors.white} />
      ) : (
        <Text style={[styles.text, textStyles[variant]]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: colors.navy },
  accent: { backgroundColor: colors.amber },
  outline: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.navy },
  danger: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.danger },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  text: { fontSize: 15, fontWeight: '700' },
});

const textStyles = StyleSheet.create({
  primary: { color: colors.white },
  accent: { color: colors.navy },
  outline: { color: colors.navy },
  danger: { color: colors.danger },
});
