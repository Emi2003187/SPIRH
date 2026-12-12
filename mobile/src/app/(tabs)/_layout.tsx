import React from 'react';
import { Tabs, router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth-context';
import { colors } from '@/theme';

export default function TabsLayout() {
  const { employee, logout } = useAuth();
  const insets = useSafeAreaInsets();
  React.useEffect(() => { if (!employee) router.replace('/login'); }, [employee]);
  const bottomInset = Math.max(insets.bottom, 8);
  const notificationsButton = () => <Pressable accessibilityRole="button" accessibilityLabel="Abrir notificaciones" hitSlop={12} onPress={() => router.push('/notificaciones')} style={{ marginRight: 18, padding: 4 }}><Ionicons name="notifications-outline" color={colors.white} size={24} /></Pressable>;
  return <Tabs screenOptions={{ headerStyle: { backgroundColor: colors.brand }, headerTintColor: colors.white, headerTitleStyle: { fontWeight: '700' }, headerRight: notificationsButton, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontWeight: '600', fontSize: 10 }, tabBarStyle: { height: 58 + bottomInset, paddingBottom: bottomInset + 3, paddingTop: 4 } }}>
    <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarLabel: 'Inicio', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="tareas" options={{ title: 'Mis tareas', tabBarLabel: 'Tareas', tabBarIcon: ({ color, size }) => <Ionicons name="checkbox-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="proyectos" options={{ title: 'Mis proyectos', tabBarLabel: 'Proyectos', tabBarIcon: ({ color, size }) => <Ionicons name="briefcase-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="capacitaciones" options={{ title: 'Mis capacitaciones', tabBarLabel: 'Cursos', tabBarIcon: ({ color, size }) => <Ionicons name="school-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="perfil" options={{ title: 'Mi perfil', tabBarLabel: 'Perfil', tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" color={color as string} size={size} />, headerRight: () => <Pressable onPress={() => logout()} style={{ marginRight: 16 }}><Text style={{ color: colors.white, fontWeight: '700' }}>Salir</Text></Pressable> }} />
    <Tabs.Screen name="asistencia" options={{ href: null, title: 'Mis asistencias' }} />
    <Tabs.Screen name="horario" options={{ href: null, title: 'Mi horario' }} />
  </Tabs>;
}
