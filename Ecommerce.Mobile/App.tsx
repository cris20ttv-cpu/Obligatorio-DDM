// Componente raíz: mantiene la navegación interna y selecciona la pantalla visible.

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { Header } from './src/components/Header';

import { CatalogoScreen } from './src/screens/CatalogoScreen';
import { ProductoDetalleScreen } from './src/screens/ProductoDetalleScreen';
import { CarritoScreen } from './src/screens/CarritoScreen';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { MisPedidosScreen } from './src/screens/MisPedidosScreen';
import { PedidoDetalleScreen } from './src/screens/PedidoDetalleScreen';
import { PerfilScreen } from './src/screens/PerfilScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { AdminScreen } from './src/screens/AdminScreen';
import { ProductoFormScreen } from './src/screens/ProductoFormScreen';

// Componente raíz: administra la pantalla actual y los parámetros de navegación.
export default function App() {
  // Estado local: conserva pantallaActual, setPantallaActual y permite actualizarlo con su setter.
  const [pantallaActual, setPantallaActual] = useState<string>('Catalogo');
  // Estado local: conserva params, setParams y permite actualizarlo con su setter.
  const [params, setParams] = useState<any>({});

  // Actualiza la pantalla visible y reemplaza los parámetros asociados.
  const handleNavigate = (pantalla: string, nuevosParams?: any) => {
    setPantallaActual(pantalla);
    setParams(nuevosParams || {});
  };

  // Selecciona y construye el componente correspondiente a la pantalla actual.
  const renderPantalla = () => {
    switch (pantallaActual) {
      case 'Catalogo':
        return <CatalogoScreen onNavigate={handleNavigate} />;
      case 'ProductoDetalle':
        return (
          <ProductoDetalleScreen
            productoId={params.productoId}
            origen={params?.origen}
            pedidoId={params?.pedidoId}
            onNavigate={handleNavigate}
          />
        );
      case 'Carrito':
        return <CarritoScreen onNavigate={handleNavigate} />;
      case 'Checkout':
        return <CheckoutScreen onNavigate={handleNavigate} />;
      case 'MisPedidos':
        return <MisPedidosScreen onNavigate={handleNavigate} />;
      case 'PedidoDetalle':
        return (
          <PedidoDetalleScreen
            pedidoId={params.pedidoId}
            origen={params?.origen}
            onNavigate={handleNavigate}
          />
        );
      case 'Perfil':
        return <PerfilScreen onNavigate={handleNavigate} />;
      case 'Login':
        return <AuthScreen modoInicial="login" onNavigate={handleNavigate} />;
      case 'Registro':
        return <AuthScreen modoInicial="registro" onNavigate={handleNavigate} />;
      case 'Admin':
        return <AdminScreen onNavigate={handleNavigate} />;
      case 'ProductoForm':
        return (
          <ProductoFormScreen
            productoId={params?.productoId}
            onNavigate={handleNavigate}
          />
        );
      default:
        return <CatalogoScreen onNavigate={handleNavigate} />;
    }
  };

  // Construye el JSX visible que devuelve este componente.
  return (
    <AuthProvider>
      <View style={styles.container}>
        <Header onNavigate={handleNavigate} pantallaActual={pantallaActual} />
        <View style={styles.body}>{renderPantalla()}</View>
        <StatusBar style="light" />
      </View>
    </AuthProvider>
  );
}

// Estilos visuales del componente creados con StyleSheet.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  body: {
    flex: 1,
  },
});
