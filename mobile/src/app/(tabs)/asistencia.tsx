import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { EmptyState, ErrorState } from '@/components/state';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { apiFetch } from '@/lib/api';
import { colors, radius, spacing, typography } from '@/theme';

type Attendance = { AsistenciaID: number; Fecha: string; HoraLlegada?: string; HoraSalida?: string; Estado: string };
const statusColor: Record<string, string> = { Presente: colors.success, Tarde: colors.warning, Ausente: colors.danger, Justificado: colors.accent, Vacaciones: colors.teal };

export default function AttendanceScreen() {
  const { employee } = useAuth();
  const [items, setItems] = useState<Attendance[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const now = new Date(); const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const load = useCallback(async (showLoading = true) => { if (!employee) return; showLoading ? setLoading(true) : setRefreshing(true); setError(''); try { setItems(await apiFetch<Attendance[]>(`/emp/asistencia/?Empleado=${employee.EmpleadoID}`)); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron cargar tus asistencias'); } finally { setLoading(false); setRefreshing(false); } }, [employee]);
  useEffect(() => { load(); }, [load]);
  const byDate = useMemo(() => Object.fromEntries(items.map((item) => [item.Fecha, item])), [items]);
  const days = useMemo(() => buildCalendar(month), [month]);
  const stats = useMemo(() => ({ present: items.filter((x) => x.Estado === 'Presente').length, late: items.filter((x) => x.Estado === 'Tarde').length, absent: items.filter((x) => x.Estado === 'Ausente').length }), [items]);
  if (loading) return <Screen><Text style={typography.subhead}>Cargando tus asistencias...</Text></Screen>;
  if (error) return <Screen><ErrorState message={error} onRetry={load} /></Screen>;
  return <Screen refreshing={refreshing} onRefresh={() => load(false)}><View style={{ gap: spacing.xs }}><Text style={typography.title}>Mis asistencias</Text><Text style={typography.subhead}>Consulta tus entradas, salidas, retardos y faltas.</Text></View><View style={{ flexDirection: 'row', gap: spacing.sm }}><Metric label="Asistencias" value={stats.present} color={colors.success} /><Metric label="Retardos" value={stats.late} color={colors.warning} /><Metric label="Faltas" value={stats.absent} color={colors.danger} /></View><Surface style={{ gap: spacing.md }}><View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}><Pressable accessibilityLabel="Mes anterior" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><Text style={navText}>‹</Text></Pressable><Text style={typography.headline}>{month.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</Text><Pressable accessibilityLabel="Mes siguiente" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><Text style={navText}>›</Text></Pressable></View><View style={{ flexDirection: 'row' }}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => <Text key={`${day}-${index}`} style={calendarHeader}>{day}</Text>)}</View><View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{days.map((day, index) => { const item = day ? byDate[formatKey(day)] : undefined; return <View key={`${day || 'empty'}-${index}`} style={calendarCell}>{day ? <View style={[dayBubble, item ? { backgroundColor: statusColor[item.Estado] || colors.accent } : undefined]}><Text style={{ color: item ? colors.white : colors.text, fontWeight: '700' }}>{day.getDate()}</Text></View> : null}</View>; })}</View><View style={{ gap: spacing.sm }}>{items.length === 0 ? <EmptyState message="Todavía no tienes asistencias registradas." /> : items.slice().sort((a, b) => b.Fecha.localeCompare(a.Fecha)).slice(0, 8).map((item) => <View key={item.AsistenciaID} style={{ borderBottomColor: colors.border, borderBottomWidth: 1, paddingBottom: spacing.sm, gap: 4 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={typography.body}>{formatDate(item.Fecha)}</Text><Text style={{ color: statusColor[item.Estado] || colors.text, fontWeight: '700' }}>{item.Estado}</Text></View><Text style={typography.subhead}>Entrada: {item.HoraLlegada?.slice(0, 5) || '--:--'} · Salida: {item.HoraSalida?.slice(0, 5) || '--:--'}</Text></View>)}</View></Surface><Link href="/scan" asChild><Button title="Registrar con QR" onPress={() => undefined} /></Link></Screen>;
}

function Metric({ label, value, color }: { label: string; value: number; color: string }) { return <Surface style={{ flex: 1, alignItems: 'center', padding: spacing.md }}><Text style={[typography.title, { color }]}>{value}</Text><Text style={[typography.caption, { textAlign: 'center' }]}>{label}</Text></Surface>; }
function buildCalendar(month: Date) { const first = new Date(month.getFullYear(), month.getMonth(), 1); const offset = (first.getDay() + 6) % 7; const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(); return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1))]; }
function formatKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
function formatDate(value: string) { return new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }); }
const navText = { color: colors.accent, fontSize: 38, lineHeight: 32 };
const calendarHeader = { color: colors.muted, flex: 1, fontSize: 12, fontWeight: '700' as const, textAlign: 'center' as const };
const calendarCell = { alignItems: 'center' as const, height: 42, justifyContent: 'center' as const, width: '14.2857%' as const };
const dayBubble = { alignItems: 'center' as const, borderRadius: radius.full, height: 30, justifyContent: 'center' as const, width: 30 };
