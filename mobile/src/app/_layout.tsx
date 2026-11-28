import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { colors } from '@/theme';

function Navigator() {
  const { hydrated } = useAuth();
  if (!hydrated) return <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.accent} /></View>;
  return <Stack screenOptions={{ headerTintColor: colors.brand, headerTitleStyle: { fontWeight: '700' } }}><Stack.Screen name="login" options={{ headerShown: false }} /><Stack.Screen name="(tabs)" options={{ headerShown: false }} /></Stack>;
}

export default function RootLayout() {
  return <AuthProvider><Navigator /></AuthProvider>;
}
