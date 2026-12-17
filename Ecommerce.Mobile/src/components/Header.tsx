// Componente de cabecera con identidad del usuario y navegación principal.

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';

// Contrato de propiedades recibidas por el componente Header.
interface HeaderProps {
  titulo?: string;
  onNavigate: (pantalla: string, params?: any) => void;
  pantallaActual: string;
}

// Componente de cabecera: muestra navegación según sesión y rol.
export const Header: React.FC<HeaderProps> = ({ titulo = 'Tienda DDA', onNavigate, pantallaActual }) => {
  const { usuario, esAdmin } = useAuth();

  // Construye el JSX visible que devuelve este componente.
  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => onNavigate('Catalogo')}>
          <Text style={styles.logo}>{titulo}</Text>
        </TouchableOpacity>
        <View style={styles.userInfo}>
          {usuario ? (
            <TouchableOpacity onPress={() => onNavigate('Perfil')}>
              <Text style={styles.userName}>Hola, {usuario.nombre}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.loginBtn} onPress={() => onNavigate('Login')}>
              <Text style={styles.loginBtnText}>Ingresar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.navScroll}>
        <TouchableOpacity
          style={[styles.navItem, pantallaActual === 'Catalogo' && styles.navItemActive]}
          onPress={() => onNavigate('Catalogo')}
        >
          <Text style={[styles.navText, pantallaActual === 'Catalogo' && styles.navTextActive]}>
            Catálogo
          </Text>
        </TouchableOpacity>

        {usuario && (
          <>
            <TouchableOpacity
              style={[styles.navItem, pantallaActual === 'Carrito' && styles.navItemActive]}
              onPress={() => onNavigate('Carrito')}
            >
              <Text style={[styles.navText, pantallaActual === 'Carrito' && styles.navTextActive]}>
                Carrito
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navItem, pantallaActual === 'MisPedidos' && styles.navItemActive]}
              onPress={() => onNavigate('MisPedidos')}
            >
              <Text style={[styles.navText, pantallaActual === 'MisPedidos' && styles.navTextActive]}>
                Mis Pedidos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navItem, pantallaActual === 'Perfil' && styles.navItemActive]}
              onPress={() => onNavigate('Perfil')}
            >
              <Text style={[styles.navText, pantallaActual === 'Perfil' && styles.navTextActive]}>
                Perfil
              </Text>
            </TouchableOpacity>
          </>
        )}

        {esAdmin && (
          <TouchableOpacity
            style={[styles.navItem, pantallaActual === 'Admin' && styles.navItemActive]}
            onPress={() => onNavigate('Admin')}
          >
            <Text style={[styles.navText, pantallaActual === 'Admin' && styles.navTextActive]}>
              Administración
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

// Estilos visuales del componente creados con StyleSheet.
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#212529',
    paddingTop: 45,
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  logo: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    color: '#f8f9fa',
    marginRight: 10,
    fontSize: 14,
    fontWeight: '500',
  },
  loginBtn: {
    backgroundColor: '#0d6efd',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  navScroll: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#343a40',
    paddingTop: 8,
  },
  navItem: {
    marginRight: 15,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  navItemActive: {
    backgroundColor: '#0d6efd',
  },
  navText: {
    color: '#adb5bd',
    fontSize: 14,
  },
  navTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
