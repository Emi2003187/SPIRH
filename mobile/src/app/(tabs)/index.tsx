import React from 'react';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';

type Destination = '/tareas' | '/proyectos' | '/capacitaciones' | '/asistencia' | '/horario';
type IconName = React.ComponentProps<typeof Ionicons>['name'];

function Shortcut({ title, subtitle, icon, route }: { title: string; subtitle: string; icon: IconName; route: Destination }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${title}`} onPress={() => router.navigate(route)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
    <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}>
      <View style={{ width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft }}><Ionicons name={icon} size={22} color={colors.accent} /></View>
      <View style={{ flex: 1 }}><Text style={[typography.headline, { fontSize: 16 }]}>{title}</Text><Text style={typography.subhead}>{subtitle}</Text></View>
      <Ionicons name="chevron-forward" size={19} color={colors.muted} />
    </Surface>
  </Pressable>;
}

export default function HomeScreen() {
  const { employee } = useAuth();
  return <Screen>
    <View style={{ gap: spacing.xs }}>
      <Text style={typography.caption}>PANEL PERSONAL</Text>
      <Text style={typography.largeTitle}>Hola, {employee?.NombrePila || 'bienvenido'}</Text>
      <Text style={typography.subhead}>Tu trabajo y asistencia, en un solo lugar.</Text>
    </View>
    <Surface style={{ backgroundColor: colors.brand, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}><Ionicons name="qr-code-outline" size={22} color={colors.white} /><Text style={[typography.headline, { color: colors.white }]}>Registra tu jornada</Text></View>
      <Text style={{ color: '#D6EEF2', fontSize: 14 }}>Escanea el código QR de tu centro de trabajo para marcar entrada o salida.</Text>
      <Button title="Escanear QR" onPress={() => router.push('/scan')} />
    </Surface>
    <View style={{ gap: spacing.xs, marginTop: spacing.sm }}><Text style={typography.title}>Mi actividad</Text><Text style={typography.subhead}>Consulta lo que tienes asignado.</Text></View>
    <Shortcut title="Mis tareas" subtitle="Avance y fechas límite" icon="checkbox-outline" route="/tareas" />
    <Shortcut title="Proyectos" subtitle="Trabajo en equipo" icon="briefcase-outline" route="/proyectos" />
    <Shortcut title="Capacitaciones" subtitle="Cursos y formación" icon="school-outline" route="/capacitaciones" />
    <View style={{ gap: spacing.xs, marginTop: spacing.sm }}><Text style={typography.title}>Mi jornada</Text></View>
    <Shortcut title="Asistencias" subtitle="Entradas y salidas registradas" icon="calendar-outline" route="/asistencia" />
    <Shortcut title="Horario" subtitle="Consulta tu horario" icon="time-outline" route="/horario" />
  </Screen>;
}
