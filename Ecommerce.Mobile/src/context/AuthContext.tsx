import React, { createContext, useContext, useState, useEffect } from 'react';
import { UsuarioDto, LoginModel, RegistroModel } from '../types/api.types';
import { apiService, setAuthToken } from '../services/api.service';

interface AuthContextData {
  usuario: UsuarioDto | null;
  loading: boolean;
  login: (modelo: LoginModel) => Promise<void>;
  registro: (modelo: RegistroModel) => Promise<void>;
  logout: () => void;
  esAdmin: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<UsuarioDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Inicialización de sesión
    setLoading(false);
  }, []);

  const login = async (modelo: LoginModel) => {
    setLoading(true);
    try {
      const { usuario: userDto } = await apiService.login(modelo);
      setUsuario(userDto);
    } finally {
      setLoading(false);
    }
  };

  const registro = async (modelo: RegistroModel) => {
    setLoading(true);
    try {
      const { usuario: userDto } = await apiService.registro(modelo);
      setUsuario(userDto);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setUsuario(null);
  };

  const esAdmin = Boolean(usuario?.roles?.includes('Admin'));

  return (
    <AuthContext.Provider value={{ usuario, loading, login, registro, logout, esAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
