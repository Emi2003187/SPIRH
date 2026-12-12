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
  return <Tabs screenOptions={{ headerStyle: { backgroundColor: colors.brand }, headerTintColor: colors.white, headerTitleStyle: { fontWeight: '700' }, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontWeight: '600' }, tabBarStyle: { height: 64 + bottomInset, paddingBottom: bottomInset + 5, paddingTop: 5 } }}>
    <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarLabel: 'Inicio', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="asistencia" options={{ title: 'Mis asistencias', tabBarLabel: 'Asistencias', tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="horario" options={{ title: 'Mi horario', tabBarLabel: 'Horario', tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" color={color as string} size={size} /> }} />
    <Tabs.Screen name="perfil" options={{ title: 'Mi perfil', tabBarLabel: 'Perfil', tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" color={color as string} size={size} />, headerRight: () => <Pressable onPress={() => logout()} style={{ marginRight: 16 }}><Text style={{ color: colors.white, fontWeight: '700' }}>Salir</Text></Pressable> }} />
    <Tabs.Screen name="tareas" options={{ href: null, title: 'Mis tareas' }} />
    <Tabs.Screen name="proyectos" options={{ href: null, title: 'Mis proyectos' }} />
    <Tabs.Screen name="capacitaciones" options={{ href: null, title: 'Mis capacitaciones' }} />
    <Tabs.Screen name="notificaciones" options={{ href: null, title: 'Notificaciones' }} />
  </Tabs>;
}
