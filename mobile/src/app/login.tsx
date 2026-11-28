import React, { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/button';
import { Screen, Surface } from '@/components/screen';
import { useAuth } from '@/context/auth-context';
import { colors, spacing, typography } from '@/theme';

export default function LoginScreen() {
  const { employee, login } = useAuth();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (employee) router.replace('/'); }, [employee]);

  const submit = async () => {
    if (!correo.trim() || !contrasena) { setError('Ingresa tu correo y contraseña.'); return; }
    setError(''); setLoading(true);
    try { await login(correo, contrasena); router.replace('/'); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.'); }
    finally { setLoading(false); }
  };

  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.background }}><Screen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}><Surface style={{ gap: spacing.lg }}><View style={{ alignItems: 'center', gap: spacing.sm }}><Image source={require('../../assets/spi-rh.png')} contentFit="contain" style={{ width: 150, height: 72 }} /><Text style={typography.title}>Iniciar sesión</Text><Text style={typography.subhead}>Accede a tu información de SPI RH</Text></View><View style={{ gap: spacing.sm }}><Text style={typography.caption}>Correo</Text><TextInput autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="correo@empresa.com" placeholderTextColor={colors.muted} value={correo} onChangeText={setCorreo} style={inputStyle} /><Text style={typography.caption}>Contraseña</Text><View style={{ position: 'relative' }}><TextInput autoCapitalize="none" secureTextEntry={!showPassword} placeholder="Tu contraseña" placeholderTextColor={colors.muted} value={contrasena} onChangeText={setContrasena} style={inputStyle} /><Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onPress={() => setShowPassword((visible) => !visible)} style={toggleStyle}><Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.muted} /></Pressable></View></View>{error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}<Button title="Entrar" onPress={submit} loading={loading} /></Surface></Screen></KeyboardAvoidingView>;
}

const inputStyle = { borderColor: colors.border, borderRadius: 12, borderWidth: 1, color: colors.text, paddingHorizontal: 14, paddingVertical: 13, paddingRight: 52, fontSize: 16 };
const toggleStyle = { alignItems: 'center' as const, justifyContent: 'center' as const, padding: 8, position: 'absolute' as const, right: 4, top: 4, bottom: 4, width: 44 };
