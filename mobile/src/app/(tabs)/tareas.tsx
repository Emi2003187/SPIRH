import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { colors, radius, spacing, typography } from '@/theme';
import { EmptyState, ErrorState } from '@/components/state';
import { Screen, Surface } from '@/components/screen';

type Task = { TareaID: number; Descripcion: string; Estado: string; Progreso: number; FechaLimite?: string | null; EmpleadoID: number; ProyectoID?: number | null; CapacitacionID?: number | null };

export default function TasksScreen() {
  const { employee } = useAuth();
  const [items, setItems] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => { if (!employee) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const data = await apiFetch<Task[]>('/ccp/tarea/'); setItems(data.filter((task) => task.EmpleadoID === employee.EmpleadoID)); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron cargar las tareas.'); } finally { setLoading(false); setRefreshing(false); } }, [employee]);
  useEffect(() => { void load(); }, [load]);
  return <Screen refreshing={refreshing} onRefresh={() => load(true)}><Stack.Screen options={{ title: 'Mis tareas' }} /><Text style={typography.title}>Mis tareas</Text><Text style={typography.subhead}>Actividades asignadas y su avance.</Text>{loading ? <ActivityIndicator color={colors.accent} /> : error ? <ErrorState message={error} onRetry={() => load()} /> : <FlatList data={items} scrollEnabled={false} keyExtractor={(item) => String(item.TareaID)} ListEmptyComponent={<EmptyState message="No tienes tareas asignadas." />} renderItem={({ item }) => <Surface style={{ gap: spacing.sm }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}><Text style={typography.headline} selectable>{item.Descripcion}</Text><Text style={{ color: item.Progreso >= 100 ? colors.success : colors.accent, fontWeight: '800' }}>{item.Progreso}%</Text></View><Text style={typography.caption}>{item.ProyectoID ? 'Proyecto' : 'Capacitación'} · {item.Estado}</Text><View style={{ height: 8, overflow: 'hidden', borderRadius: radius.full, backgroundColor: colors.accentSoft }}><View style={{ width: `${item.Progreso}%`, height: '100%', backgroundColor: item.Progreso >= 100 ? colors.success : colors.accent }} /></View>{item.FechaLimite && <Text style={typography.subhead}>Límite: {item.FechaLimite}</Text>}</Surface>} />}</Screen>;
}
