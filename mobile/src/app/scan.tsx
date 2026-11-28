import React, { useEffect, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { Button } from '@/components/button';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { apiFetch } from '@/lib/api';
import { colors, spacing, typography } from '@/theme';
import { Alert, Text, View } from 'react-native';

type RegisterResponse = { tipo_registro: string; mensaje: string; estado?: string };
export default function ScanScreen() {
  const { employee } = useAuth(); const [permission, requestPermission] = useCameraPermissions(); const [scanned, setScanned] = useState(false); const [processing, setProcessing] = useState(false);
  useEffect(() => { if (!permission) requestPermission(); }, [permission, requestPermission]);
  const handleScan = async ({ data }: { data: string }) => {
    if (scanned || processing || !employee) return; setScanned(true); setProcessing(true);
    try {
      const payload = JSON.parse(data); const token = payload.token; const accion = payload.accion;
      if (!token || payload.tipo !== 'asistencia' || !['entrada', 'salida'].includes(accion)) throw new Error('Este código no pertenece a SPI RH o no indica una acción válida.');
      const response = await apiFetch<RegisterResponse>('/emp/asistencia/qr/registrar/', { method: 'POST', body: JSON.stringify({ token, accion, Empleado_id: employee.EmpleadoID }) });
      Alert.alert('Asistencia registrada', response.estado ? `${response.mensaje}. Estado: ${response.estado}.` : response.mensaje, [{ text: 'Continuar', onPress: () => router.back() }]);
    } catch (error) { Alert.alert('No se pudo registrar', error instanceof Error ? error.message : 'Código inválido.', [{ text: 'Reintentar', onPress: () => { setScanned(false); setProcessing(false); } }]); }
  };
  if (!permission) return <Screen><Text style={typography.subhead}>Preparando cámara...</Text></Screen>;
  if (!permission.granted) return <Screen><Surface style={{ gap: spacing.md }}><Text style={typography.headline}>Necesitamos usar la cámara</Text><Text style={typography.body}>Permite el acceso para escanear el código de asistencia.</Text><Button title="Permitir cámara" onPress={requestPermission} /></Surface></Screen>;
  return <View style={{ flex: 1, backgroundColor: '#000' }}><View style={{ flex: 1 }}><CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={scanned ? undefined : handleScan} /><View pointerEvents="none" style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 250, height: 250, borderColor: colors.white, borderWidth: 3, borderRadius: 20 }} /><Text style={{ color: colors.white, marginTop: spacing.lg, fontWeight: '700' }}>{processing ? 'Registrando...' : 'Apunta al código QR'}</Text></View></View><View style={{ padding: spacing.lg, backgroundColor: colors.surface }}><Button title="Cancelar" onPress={() => router.back()} variant="secondary" /></View></View>;
}
