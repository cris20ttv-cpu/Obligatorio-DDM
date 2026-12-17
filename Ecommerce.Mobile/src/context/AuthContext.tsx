// Contexto de autenticación compartido por toda la aplicación móvil.

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UsuarioDto, LoginModel, RegistroModel } from '../types/api.types';
import { apiService, setAuthToken } from '../services/api.service';

// Datos y acciones disponibles en el contexto de autenticación.
interface AuthContextData {
  usuario: UsuarioDto | null;
  loading: boolean;
  login: (modelo: LoginModel) => Promise<void>;
  registro: (modelo: RegistroModel) => Promise<void>;
  logout: () => void;
  esAdmin: boolean;
}

// Contexto React que conserva el estado de autenticación.
const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// Proveedor: expone usuario, sesión y acciones de autenticación al resto de la app.
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Estado local: conserva usuario, setUsuario y permite actualizarlo con su setter.
  const [usuario, setUsuario] = useState<UsuarioDto | null>(null);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    // Inicialización de sesión
    setLoading(false);
  }, []);

  // Inicia sesión contra la API y guarda el usuario devuelto.
  const login = async (modelo: LoginModel) => {
    setLoading(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const { usuario: userDto } = await apiService.login(modelo);
      setUsuario(userDto);
    } finally {
      setLoading(false);
    }
  };

  // Registra el usuario contra la API y obtiene la sesión creada.
  const registro = async (modelo: RegistroModel) => {
    setLoading(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const { usuario: userDto } = await apiService.registro(modelo);
      setUsuario(userDto);
    } finally {
      setLoading(false);
    }
  };

  // Cierra la sesión eliminando el token y el usuario actual.
  const logout = () => {
    setAuthToken(null);
    setUsuario(null);
  };

  // Calcula el permiso administrativo a partir de los roles del usuario.
  const esAdmin = Boolean(usuario?.roles?.includes('Admin'));

  // Construye el JSX visible que devuelve este componente.
  return (
    <AuthContext.Provider value={{ usuario, loading, login, registro, logout, esAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook: obtiene el contexto de autenticación desde cualquier componente.
export const useAuth = () => useContext(AuthContext);
