import React from 'react';
import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';

export default function ProfileScreen() {
  const { employee } = useAuth();
  if (!employee) return null;
  return <Screen><View style={{ alignItems: 'center', gap: spacing.sm }}><Image source={employee.Foto || require('../../../assets/usuario.png')} contentFit="cover" style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: colors.accentSoft }} /><Text style={typography.title}>{employee.NombrePila} {employee.ApellidoPat}</Text><Text style={typography.subhead}>Perfil de empleado</Text></View><Surface style={{ gap: spacing.md }}><Text style={typography.headline}>Datos personales</Text><Info label="Nombre completo" value={`${employee.NombrePila} ${employee.ApellidoPat} ${employee.ApellidoMat || ''}`} /><Info label="Género" value={employee.Genero || 'No definido'} /><Info label="Dirección" value={employee.Direccion || 'No definida'} /><Info label="Fecha de nacimiento" value={employee.FechaNacimiento || 'No definida'} /></Surface></Screen>;
}

function Info({ label, value }: { label: string; value: string }) { return <View style={{ gap: 4 }}><Text style={typography.caption}>{label}</Text><Text selectable style={typography.body}>{value}</Text></View>; }
