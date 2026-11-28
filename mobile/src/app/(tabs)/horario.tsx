import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { ErrorState, EmptyState } from '@/components/state';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { apiFetch } from '@/lib/api';
import { colors, spacing, typography } from '@/theme';

type Schedule = { Dias: string; HoraEntrada: string; HoraSalida: string };
export default function ScheduleScreen() {
  const { employee } = useAuth(); const [schedule, setSchedule] = useState<Schedule | null>(null); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async (showLoading = true) => { if (!employee?.Horario) return; showLoading ? setLoading(true) : setRefreshing(true); setError(''); try { setSchedule(await apiFetch<Schedule>(`/emp/horario/${employee.Horario}/`)); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo cargar el horario'); } finally { setLoading(false); setRefreshing(false); } }, [employee?.Horario]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <Screen><Text style={typography.subhead}>Cargando horario...</Text></Screen>;
  if (error) return <Screen><ErrorState message={error} onRetry={load} /></Screen>;
  if (!schedule) return <Screen><EmptyState message="No tienes un horario asignado." /></Screen>;
  return <Screen refreshing={refreshing} onRefresh={() => load(false)}><Text style={typography.title}>Mi horario</Text><Surface style={{ gap: spacing.md }}><Text style={typography.headline}>{schedule.Dias}</Text><View style={{ flexDirection: 'row', gap: spacing.lg }}><Info label="Entrada" value={schedule.HoraEntrada?.slice(0, 5)} /><Info label="Salida" value={schedule.HoraSalida?.slice(0, 5)} /></View></Surface></Screen>;
}
function Info({ label, value }: { label: string; value: string }) { return <View style={{ flex: 1, backgroundColor: colors.accentSoft, borderRadius: 12, padding: spacing.md, gap: 4 }}><Text style={typography.caption}>{label}</Text><Text style={typography.headline}>{value}</Text></View>; }
