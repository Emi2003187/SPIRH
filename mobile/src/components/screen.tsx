import React from 'react';
import { RefreshControl, ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, spacing } from '@/theme';

export function Screen({ children, contentStyle, refreshing = false, onRefresh }: { children: React.ReactNode; contentStyle?: StyleProp<ViewStyle>; refreshing?: boolean; onRefresh?: () => void | Promise<void> }) {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" style={styles.root} contentContainerStyle={[styles.content, contentStyle]} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={() => { void onRefresh(); }} tintColor={colors.accent} colors={[colors.accent]} /> : undefined}>
      {children}
    </ScrollView>
  );
}

export function Surface({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  surface: { backgroundColor: colors.surface, borderRadius: 18, padding: spacing.lg, borderCurve: 'continuous', boxShadow: `0 2px 8px ${colors.shadow}` },
});
