import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';

export type Employee = {
  EmpleadoID: number;
  NombrePila: string;
  ApellidoPat: string;
  ApellidoMat?: string;
  FechaNacimiento?: string;
  Genero?: string;
  Foto?: string | null;
  Direccion?: string;
  Puesto?: number;
  Horario?: number;
  Ciudad?: number;
  Credenciales?: number;
  Escolaridad?: number;
};

type LoginResponse = { employee: Employee; credential: { CredencialID: number; Rol: number } };

type AuthContextValue = {
  employee: Employee | null;
  hydrated: boolean;
  login: (correo: string, contrasena: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const EMPLOYEE_KEY = 'spirh_employee';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(EMPLOYEE_KEY)
      .then((value) => value && setEmployee(JSON.parse(value)))
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    employee,
    hydrated,
    login: async (correo, contrasena) => {
      const response = await apiFetch<LoginResponse>('/emp/login', {
        method: 'POST',
        body: JSON.stringify({ Correo: correo.trim(), Contrasena: contrasena }),
      });
      setEmployee(response.employee);
      await SecureStore.setItemAsync(EMPLOYEE_KEY, JSON.stringify(response.employee));
    },
    logout: async () => {
      setEmployee(null);
      await SecureStore.deleteItemAsync(EMPLOYEE_KEY);
    },
  }), [employee, hydrated]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return value;
}
