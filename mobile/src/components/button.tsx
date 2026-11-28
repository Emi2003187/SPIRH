import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, Text, ViewStyle } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';

export function Button({ title, onPress, loading = false, variant = 'primary', style }: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: loading, disabled: loading }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [{
        alignItems: 'center',
        backgroundColor: variant === 'primary' ? colors.accent : colors.accentSoft,
        borderRadius: radius.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        opacity: pressed || loading ? 0.7 : 1,
      }, style]}
    >
      {loading ? <ActivityIndicator color={variant === 'primary' ? colors.white : colors.accent} /> : (
        <Text style={[typography.headline, { color: variant === 'primary' ? colors.white : colors.accent }]}>{title}</Text>
      )}
    </Pressable>
  );
}
