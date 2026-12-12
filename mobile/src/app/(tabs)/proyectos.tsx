import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';
import { EmptyState, ErrorState } from '@/components/state';
import { Screen, Surface } from '@/components/screen';

type Project = { ProyectoID: number; Nombre: string; Descripcion: string; FechaInicio: string; FechaFin: string; Progreso: number };
type Assignment = { Proyecto: number };

export default function ProjectsScreen() {
  const { employee } = useAuth(); const [items, setItems] = useState<Project[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => { if (!employee) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const [projects, assignments] = await Promise.all([apiFetch<Project[]>('/ccp/proyecto/'), apiFetch<Assignment[]>(`/ccp/empleadoproyecto/?empleado=${employee.EmpleadoID}`)]); const ids = new Set(assignments.map((item) => item.Proyecto)); setItems(projects.filter((project) => ids.has(project.ProyectoID))); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron cargar los proyectos.'); } finally { setLoading(false); setRefreshing(false); } }, [employee]);
  useEffect(() => { void load(); }, [load]);
  return <Screen refreshing={refreshing} onRefresh={() => load(true)}><Stack.Screen options={{ title: 'Mis proyectos' }} /><Text style={typography.title}>Mis proyectos</Text><Text style={typography.subhead}>Proyectos en los que participas.</Text>{loading ? <ActivityIndicator color={colors.accent} /> : error ? <ErrorState message={error} onRetry={() => load()} /> : <FlatList data={items} scrollEnabled={false} keyExtractor={(item) => String(item.ProyectoID)} ListEmptyComponent={<EmptyState message="No estás asignado a ningún proyecto." />} renderItem={({ item }) => <Surface style={{ gap: spacing.sm }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}><Text style={typography.headline} selectable>{item.Nombre}</Text><Text style={{ color: colors.accent, fontWeight: '800' }}>{item.Progreso}%</Text></View><Text style={typography.subhead} numberOfLines={2}>{item.Descripcion}</Text><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={typography.caption}>Inicio: {item.FechaInicio}</Text><Text style={typography.caption}>Fin: {item.FechaFin}</Text></View></Surface>} />}</Screen>;
}
