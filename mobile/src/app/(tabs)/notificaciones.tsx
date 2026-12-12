import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';
import { EmptyState, ErrorState } from '@/components/state';
import { Screen, Surface } from '@/components/screen';

type Notification = { NotificacionID: number; Titulo: string; Mensaje: string; Prioridad: 'alta' | 'media' | 'baja'; Leida: boolean; FechaCreacion: string; Url?: string };

export default function NotificationsScreen() {
  const { employee } = useAuth(); const [items, setItems] = useState<Notification[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => { if (!employee) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setItems(await apiFetch<Notification[]>(`/notificaciones/?empleado=${employee.EmpleadoID}`)); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron cargar las notificaciones.'); } finally { setLoading(false); setRefreshing(false); } }, [employee]);
  useEffect(() => { void load(); }, [load]);
  const markRead = async (item: Notification) => { if (item.Leida) return; await apiFetch(`/notificaciones/${item.NotificacionID}/leer/`, { method: 'POST' }); setItems((current) => current.map((notification) => notification.NotificacionID === item.NotificacionID ? { ...notification, Leida: true } : notification)); };
  return <Screen refreshing={refreshing} onRefresh={() => load(true)}><Stack.Screen options={{ title: 'Notificaciones' }} /><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View><Text style={typography.title}>Notificaciones</Text><Text style={typography.subhead}>Avisos importantes de RH.</Text></View><Text style={{ color: colors.accent, fontWeight: '800' }}>{items.filter((item) => !item.Leida).length} nuevas</Text></View>{loading ? <ActivityIndicator color={colors.accent} /> : error ? <ErrorState message={error} onRetry={() => load()} /> : <FlatList data={items} scrollEnabled={false} keyExtractor={(item) => String(item.NotificacionID)} ListEmptyComponent={<EmptyState message="No tienes notificaciones." />} renderItem={({ item }) => <Pressable onPress={() => markRead(item)}><Surface style={{ flexDirection: 'row', gap: spacing.sm, borderLeftWidth: 4, borderLeftColor: item.Prioridad === 'alta' ? colors.danger : item.Prioridad === 'media' ? colors.warning : colors.accent, opacity: item.Leida ? .65 : 1 }}><View style={{ flex: 1, gap: 5 }}><Text style={typography.headline}>{item.Titulo}</Text><Text style={typography.subhead}>{item.Mensaje}</Text><Text style={typography.caption}>{new Date(item.FechaCreacion).toLocaleString('es-MX')}</Text></View></Surface></Pressable>} />}</Screen>;
}
