import React from 'react';
import { Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';
import { Button } from './button';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <View style={{ alignItems: 'center', gap: spacing.sm, padding: spacing.xl }}><Text style={[typography.body, { color: colors.danger, textAlign: 'center' }]}>{message}</Text><Button title="Intentar de nuevo" onPress={onRetry} variant="secondary" /></View>;
}

export function EmptyState({ message }: { message: string }) {
  return <Text style={[typography.subhead, { textAlign: 'center', padding: spacing.lg }]}>{message}</Text>;
}
