import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';
import { EmptyState, ErrorState } from '@/components/state';
import { Screen, Surface } from '@/components/screen';

type Training = { CapacitacionID: number; Nombre: string; Descripcion: string; FechaInicio: string; FechaFin: string; Estado: string };
type Enrollment = { Capacitacion: number };

export default function TrainingsScreen() {
  const { employee } = useAuth(); const [items, setItems] = useState<Training[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => { if (!employee) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const [trainings, enrollments] = await Promise.all([apiFetch<Training[]>('/ccp/capacitacion/'), apiFetch<Enrollment[]>(`/ccp/empleadocapacitacion/?empleado=${employee.EmpleadoID}`)]); const ids = new Set(enrollments.map((item) => item.Capacitacion)); setItems(trainings.filter((training) => ids.has(training.CapacitacionID))); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron cargar las capacitaciones.'); } finally { setLoading(false); setRefreshing(false); } }, [employee]);
  useEffect(() => { void load(); }, [load]);
  return <Screen refreshing={refreshing} onRefresh={() => load(true)}><Stack.Screen options={{ title: 'Mis capacitaciones' }} /><Text style={typography.title}>Mis capacitaciones</Text><Text style={typography.subhead}>Formaciones en las que estás inscrito.</Text>{loading ? <ActivityIndicator color={colors.accent} /> : error ? <ErrorState message={error} onRetry={() => load()} /> : <FlatList data={items} scrollEnabled={false} keyExtractor={(item) => String(item.CapacitacionID)} ListEmptyComponent={<EmptyState message="No estás inscrito en capacitaciones." />} renderItem={({ item }) => <Surface style={{ gap: spacing.sm }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}><Text style={typography.headline} selectable>{item.Nombre}</Text><Text style={{ color: item.Estado === 'Finalizada' ? colors.success : colors.accent, fontWeight: '800' }}>{item.Estado}</Text></View><Text style={typography.subhead} numberOfLines={2}>{item.Descripcion}</Text><Text style={typography.caption}>{item.FechaInicio} → {item.FechaFin}</Text></Surface>} />}</Screen>;
}
