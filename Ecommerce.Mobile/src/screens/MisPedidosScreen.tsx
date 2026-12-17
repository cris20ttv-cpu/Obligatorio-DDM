// Pantalla que muestra el historial de pedidos del usuario.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { apiService } from '../services/api.service';
import { PedidoResumenDto, EstadoPedido } from '../types/api.types';

// Contrato de propiedades recibidas por el componente MisPedidosScreen.
interface MisPedidosScreenProps {
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de historial: consulta y presenta los pedidos del usuario.
export const MisPedidosScreen: React.FC<MisPedidosScreenProps> = ({ onNavigate }) => {
  // Estado local: conserva pedidos, setPedidos y permite actualizarlo con su setter.
  const [pedidos, setPedidos] = useState<PedidoResumenDto[]>([]);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);

  // Consulta los pedidos del usuario y guarda la respuesta.
  const cargarPedidos = async () => {
    setLoading(true);
    setError(null);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const data = await apiService.misPedidos();
      setPedidos(data.items);
    } catch (err: any) {
      setError(err.message || 'Error al cargar historial de pedidos');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarPedidos();
  }, []);

  // Devuelve el estilo visual correspondiente al estado del pedido.
  const getEstadoBadgeStyle = (estado: EstadoPedido) => {
    switch (estado) {
      case EstadoPedido.Pendiente:
        return { bg: '#ffc107', text: '#212529', label: 'Pendiente' };
      case EstadoPedido.Pagado:
        return { bg: '#0d6efd', text: '#fff', label: 'Pagado' };
      case EstadoPedido.Enviado:
        return { bg: '#0dcaf0', text: '#212529', label: 'Enviado' };
      case EstadoPedido.Entregado:
        return { bg: '#198754', text: '#fff', label: 'Entregado' };
      case EstadoPedido.Cancelado:
        return { bg: '#dc3545', text: '#fff', label: 'Cancelado' };
      default:
        return { bg: '#6c757d', text: '#fff', label: 'Desconocido' };
    }
  };

  if (loading) {
    // Renderiza el estado de carga mientras se consultan los pedidos.
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  // Construye el JSX visible que devuelve este componente.
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Mis Pedidos</Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const badge = getEstadoBadgeStyle(item.estado);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => onNavigate('PedidoDetalle', { pedidoId: item.id, origen: 'MisPedidos' })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.pedidoId}>Pedido #{item.id}</Text>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>{badge.label}</Text>
                </View>
              </View>

              <Text style={styles.fechaText}>
                Fecha: {new Date(item.fecha).toLocaleDateString('es-UY')}
              </Text>

              <View style={styles.cardFooter}>
                <Text style={styles.totalText}>Total: $ {item.total.toLocaleString('es-UY')}</Text>
                <Text style={styles.verMas}>Ver detalle →</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aún no realizaste ningún pedido.</Text>
        }
      />
    </View>
  );
};

// Estilos visuales del componente creados con StyleSheet.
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
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#212529',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pedidoId: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#212529',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  fechaText: {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f3f5',
    paddingTop: 8,
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#198754',
  },
  verMas: {
    fontSize: 13,
    color: '#0d6efd',
    fontWeight: 'bold',
  },
  errorText: {
    color: '#dc3545',
    marginBottom: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6c757d',
    marginTop: 20,
  },
});
