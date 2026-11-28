import React from 'react';
import { Tabs, router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { useAuth } from '@/context/auth-context';
import { colors } from '@/theme';

export default function TabsLayout() {
  const { employee, logout } = useAuth();
  React.useEffect(() => { if (!employee) router.replace('/login'); }, [employee]);
  return <Tabs screenOptions={{ headerStyle: { backgroundColor: colors.brand }, headerTintColor: colors.white, headerTitleStyle: { fontWeight: '700' }, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontWeight: '600' } }}><Tabs.Screen name="index" options={{ title: 'Inicio', tabBarLabel: 'Inicio' }} /><Tabs.Screen name="asistencia" options={{ title: 'Mis asistencias', tabBarLabel: 'Asistencias' }} /><Tabs.Screen name="horario" options={{ title: 'Mi horario', tabBarLabel: 'Horario' }} /><Tabs.Screen name="perfil" options={{ title: 'Mi perfil', tabBarLabel: 'Perfil', headerRight: () => <Pressable onPress={() => logout()} style={{ marginRight: 16 }}><Text style={{ color: colors.white, fontWeight: '700' }}>Salir</Text></Pressable> }} /></Tabs>;
}
