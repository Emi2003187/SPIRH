import React from 'react';
import { Stack, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';

export default function HomeScreen() {
  const { employee } = useAuth();
  const router = useRouter();
  const name = employee ? `${employee.NombrePila} ${employee.ApellidoPat}` : 'Usuario';
  return <>
    <Stack.Screen options={{
      title: 'Inicio',
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir notificaciones"
          hitSlop={10}
          onPress={() => router.push('/notificaciones')}
          style={{ marginRight: 14 }}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.white} />
        </Pressable>
      ),
    }} />
    <Screen>
      <View style={{ gap: spacing.xs }}>
        <Text style={typography.largeTitle}>Hola, {employee?.NombrePila}</Text>
        <Text style={typography.subhead}>Consulta tu jornada y registra tu asistencia.</Text>
      </View>
      <Surface style={{ backgroundColor: colors.brand, gap: spacing.sm }}>
        <Text style={[typography.headline, { color: colors.white }]}>Tu jornada de hoy</Text>
        <Text style={{ color: '#D6EEF2', fontSize: 15 }}>Hola {name}, usa el escáner cuando veas el código QR.</Text>
        <Button title="Escanear QR" onPress={() => router.push('/scan')} />
      </Surface>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir mis tareas" onPress={() => router.push('/tareas')} style={{ flex: 1 }}>
          <Surface><Text style={typography.caption}>Trabajo</Text><Text style={[typography.headline, { marginTop: 6 }]}>Mis tareas</Text></Surface>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir proyectos" onPress={() => router.push('/proyectos')} style={{ flex: 1 }}>
          <Surface><Text style={typography.caption}>Seguimiento</Text><Text style={[typography.headline, { marginTop: 6 }]}>Proyectos</Text></Surface>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir capacitaciones" onPress={() => router.push('/capacitaciones')} style={{ flex: 1 }}>
          <Surface><Text style={typography.caption}>Formación</Text><Text style={[typography.headline, { marginTop: 6 }]}>Capacitaciones</Text></Surface>
        </Pressable>
        <Surface style={{ flex: 1, opacity: 0.75 }}><Text style={typography.caption}>Avisos</Text><Text style={[typography.headline, { marginTop: 6 }]}>Notificaciones en el encabezado</Text></Surface>
      </View>
      <Button title="Ver mis asistencias" onPress={() => router.push('/asistencia')} variant="secondary" />
    </Screen>
  </>;
}
