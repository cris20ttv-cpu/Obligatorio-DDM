import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiService } from '../services/api.service';
import { CarritoDto, CarritoItemDto } from '../types/api.types';

interface CarritoScreenProps {
  onNavigate: (pantalla: string, params?: any) => void;
}

export const CarritoScreen: React.FC<CarritoScreenProps> = ({ onNavigate }) => {
  const [carrito, setCarrito] = useState<CarritoDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarCarrito = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.obtenerCarrito();
      setCarrito(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar el carrito');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCarrito();
  }, []);

  const handleCambiarCantidad = async (productoId: number, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      handleEliminarItem(productoId);
      return;
    }
    try {
      await apiService.actualizarCantidadCarrito(productoId, nuevaCantidad);
      cargarCarrito();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo actualizar la cantidad');
    }
  };

  const handleEliminarItem = async (productoId: number) => {
    try {
      await apiService.eliminarDelCarrito(productoId);
      cargarCarrito();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo eliminar el ítem');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Mi Carrito de Compras</Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {!carrito || carrito.items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Tu carrito está vacío.</Text>
          <TouchableOpacity style={styles.btnCatalogo} onPress={() => onNavigate('Catalogo')}>
            <Text style={styles.btnCatalogoText}>Ir al catálogo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={carrito.items}
            keyExtractor={(item) => item.productoId.toString()}
            renderItem={({ item }) => (
              <View style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.nombreProd}>{item.nombre}</Text>
                  <TouchableOpacity onPress={() => handleEliminarItem(item.productoId)}>
                    <Text style={styles.btnEliminar}>Quitar</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.precioUnitario}>
                  Precio unitario: $ {item.precioUnitario.toLocaleString('es-UY')}
                </Text>

                <View style={styles.itemFooter}>
                  <View style={styles.qtyContainer}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => handleCambiarCantidad(item.productoId, item.cantidad - 1)}
                    >
                      <Text style={styles.qtyBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.cantidad}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() =>
                        handleCambiarCantidad(item.productoId, Math.min(item.stockDisponible, item.cantidad + 1))
                      }
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.subtotalText}>
                    Subtotal: $ {item.subtotal.toLocaleString('es-UY')}
                  </Text>
                </View>
              </View>
            )}
          />

          <View style={styles.totalCard}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValor}>$ {carrito.total.toLocaleString('es-UY')}</Text>
            </View>

            <TouchableOpacity style={styles.btnCheckout} onPress={() => onNavigate('Checkout')}>
              <Text style={styles.btnCheckoutText}>Iniciar Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f8f9fa',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#212529',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 15,
  },
  btnCatalogo: {
    backgroundColor: '#0d6efd',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  btnCatalogoText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nombreProd: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212529',
    flex: 1,
  },
  btnEliminar: {
    color: '#dc3545',
    fontWeight: 'bold',
    fontSize: 13,
  },
  precioUnitario: {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
  },
  qtyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#e9ecef',
  },
  qtyBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  qtyText: {
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: 'bold',
  },
  subtotalText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#198754',
  },
  totalCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginTop: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
  },
  totalValor: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#198754',
  },
  btnCheckout: {
    backgroundColor: '#198754',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnCheckoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    color: '#dc3545',
    marginBottom: 10,
  },
});
