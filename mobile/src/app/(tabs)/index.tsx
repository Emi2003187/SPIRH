import React from 'react';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';

export default function HomeScreen() {
  const { employee } = useAuth();
  const name = employee ? `${employee.NombrePila} ${employee.ApellidoPat}` : 'Usuario';
  return <Screen><View style={{ gap: spacing.xs }}><Text style={typography.largeTitle}>Hola, {employee?.NombrePila}</Text><Text style={typography.subhead}>Consulta tu jornada y registra tu asistencia.</Text></View><Surface style={{ backgroundColor: colors.brand, gap: spacing.sm }}><Text style={[typography.headline, { color: colors.white }]}>Tu jornada de hoy</Text><Text style={{ color: '#D6EEF2', fontSize: 15 }}>Hola {name}, usa el escáner cuando veas el código QR.</Text><Link href="/scan" asChild><Button title="Escanear QR" onPress={() => undefined} /></Link></Surface><View style={{ flexDirection: 'row', gap: spacing.sm }}><Link href="/tareas" asChild><Pressable style={{ flex: 1 }}><Surface><Text style={typography.caption}>Trabajo</Text><Text style={[typography.headline, { marginTop: 6 }]}>Mis tareas</Text></Surface></Pressable></Link><Link href="/proyectos" asChild><Pressable style={{ flex: 1 }}><Surface><Text style={typography.caption}>Seguimiento</Text><Text style={[typography.headline, { marginTop: 6 }]}>Proyectos</Text></Surface></Pressable></Link></View><View style={{ flexDirection: 'row', gap: spacing.sm }}><Link href="/capacitaciones" asChild><Pressable style={{ flex: 1 }}><Surface><Text style={typography.caption}>Formación</Text><Text style={[typography.headline, { marginTop: 6 }]}>Capacitaciones</Text></Surface></Pressable></Link><Link href="/notificaciones" asChild><Pressable style={{ flex: 1 }}><Surface><Text style={typography.caption}>Avisos</Text><Text style={[typography.headline, { marginTop: 6 }]}>Notificaciones</Text></Surface></Pressable></Link></View><Link href="/asistencia" asChild><Button title="Ver mis asistencias" onPress={() => undefined} variant="secondary" /></Link></Screen>;
}
