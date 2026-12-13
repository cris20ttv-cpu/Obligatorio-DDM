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

export default function App() {
  const [pantallaActual, setPantallaActual] = useState<string>('Catalogo');
  const [params, setParams] = useState<any>({});

  const handleNavigate = (pantalla: string, nuevosParams?: any) => {
    setPantallaActual(pantalla);
    setParams(nuevosParams || {});
  };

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  body: {
    flex: 1,
  },
});
