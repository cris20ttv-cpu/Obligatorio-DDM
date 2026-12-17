// Pantalla de detalle de pedido con acciones según rol y estado.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { apiService } from '../services/api.service';
import { PedidoDto, EstadoPedido, MetodoEnvio } from '../types/api.types';
import { useAuth } from '../context/AuthContext';

// Contrato de propiedades recibidas por el componente PedidoDetalleScreen.
interface PedidoDetalleScreenProps {
  pedidoId: number;
  origen?: string;
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de detalle: muestra datos del pedido y acciones disponibles.
export const PedidoDetalleScreen: React.FC<PedidoDetalleScreenProps> = ({
  pedidoId,
  origen,
  onNavigate,
}) => {
  const { esAdmin } = useAuth();
  // Estado local: conserva pedido, setPedido y permite actualizarlo con su setter.
  const [pedido, setPedido] = useState<PedidoDto | null>(null);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);
  // Estado local: conserva cancelando, setCancelando y permite actualizarlo con su setter.
  const [cancelando, setCancelando] = useState<boolean>(false);
  // Estado local: conserva guardandoAdmin, setGuardandoAdmin y permite actualizarlo con su setter.
  const [guardandoAdmin, setGuardandoAdmin] = useState<boolean>(false);

  // Campos de gestión del envío (Admin)
  // Estado local: conserva numeroSeguimiento, setNumeroSeguimiento y permite actualizarlo con su setter.
  const [numeroSeguimiento, setNumeroSeguimiento] = useState<string>('');
  // Estado local: conserva fechaEstimada, setFechaEstimada y permite actualizarlo con su setter.
  const [fechaEstimada, setFechaEstimada] = useState<string>('');

  // Consulta el pedido por identificador y guarda su detalle.
  const cargarPedido = async () => {
    setLoading(true);
    setError(null);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const data = await apiService.obtenerPedido(pedidoId);
      setPedido(data);
      setNumeroSeguimiento(data.numeroSeguimiento || '');
      setFechaEstimada(data.fechaEstimada ? data.fechaEstimada.substring(0, 10) : '');
    } catch (err: any) {
      setError(err.message || 'Error al cargar pedido');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarPedido();
  }, [pedidoId]);

  // Próximo estado válido según reglas del backend
  // Calcula el próximo estado permitido para el pedido.
  const siguienteEstado: EstadoPedido | null = pedido
    ? pedido.estado === EstadoPedido.Pendiente
      ? EstadoPedido.Pagado
      : pedido.estado === EstadoPedido.Pagado
      ? EstadoPedido.Enviado
      : pedido.estado === EstadoPedido.Enviado
      ? EstadoPedido.Entregado
      : null
    : null;

  // Avanza el pedido al siguiente estado permitido.
  const handleAvanzarEstado = async () => {
    if (siguienteEstado === null || !pedido) return;

    if (
      siguienteEstado === EstadoPedido.Enviado &&
      pedido.metodoEnvio !== MetodoEnvio.RetiroEnLocal &&
      !numeroSeguimiento.trim()
    ) {
      Alert.alert('Atención', 'Para marcar como Enviado se recomienda ingresar el número de seguimiento.');
    }

    setGuardandoAdmin(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.cambiarEstadoPedidoAdmin(
        pedidoId,
        siguienteEstado,
        numeroSeguimiento.trim() || undefined
      );
      Alert.alert('Éxito', `El pedido se actualizó a ${EstadoPedido[siguienteEstado]}.`);
      await cargarPedido();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo cambiar el estado del pedido');
    } finally {
      setGuardandoAdmin(false);
    }
  };

  // Guarda el seguimiento y la fecha estimada del envío.
  const handleGuardarEnvio = async () => {
    if (!fechaEstimada.trim()) {
      Alert.alert('Validación', 'Ingresa la fecha estimada (formato AAAA-MM-DD).');
      return;
    }

    setGuardandoAdmin(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.editarEnvioPedidoAdmin(pedidoId, {
        numeroSeguimiento: numeroSeguimiento.trim() || null,
        fechaEstimada: `${fechaEstimada.trim()}T00:00:00`,
      });
      Alert.alert('Éxito', 'Datos de envío guardados correctamente.');
      await cargarPedido();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudieron guardar los datos de envío');
    } finally {
      setGuardandoAdmin(false);
    }
  };

  // Cancela el pedido si el estado actual lo permite.
  const handleCancelar = async () => {
    Alert.alert('Confirmar Cancelación', '¿Estás seguro de que querés cancelar este pedido?', [
      { text: 'No' },
      {
        text: 'Sí, Cancelar',
        style: 'destructive',
        onPress: async () => {
          setCancelando(true);
          // Bloque protegido: intenta la operación y controla cualquier error.
          try {
            await apiService.cancelarPedido(pedidoId);
            Alert.alert('Éxito', 'El pedido ha sido cancelado.');
            cargarPedido();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'No se pudo cancelar el pedido');
          } finally {
            setCancelando(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    // Renderiza el estado de carga mientras se consulta el pedido.
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  // Define la pantalla de regreso según el origen y el rol.
  const destinoVolver = origen || (esAdmin ? 'Admin' : 'MisPedidos');
  // Define el texto del botón de regreso.
  const labelVolver =
    destinoVolver === 'Admin' ? 'Volver al panel de administración' : 'Volver a mis pedidos';

  if (error || !pedido) {
    // Renderiza el estado de error o pedido inexistente.
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Pedido no encontrado'}</Text>
        <TouchableOpacity style={styles.btnVolver} onPress={() => onNavigate(destinoVolver)}>
          <Text style={styles.btnVolverText}>← {labelVolver}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Determina si el pedido puede cancelarse según estado y rol.
  const sePuedeCancelar =
    pedido.estado === EstadoPedido.Pendiente || pedido.estado === EstadoPedido.Pagado;

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity
        style={styles.btnVolver}
        onPress={() => onNavigate(destinoVolver)}
      >
        <Text style={styles.btnVolverText}>
          ← {labelVolver}
        </Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <View style={styles.headerPedidoRow}>
          <Text style={styles.titulo}>Pedido #{pedido.id}</Text>
          <View
            style={[
              styles.estadoBadgePill,
              pedido.estado === EstadoPedido.Pendiente
                ? { backgroundColor: '#ffc107' }
                : pedido.estado === EstadoPedido.Pagado
                ? { backgroundColor: '#0d6efd' }
                : pedido.estado === EstadoPedido.Enviado
                ? { backgroundColor: '#0dcaf0' }
                : pedido.estado === EstadoPedido.Entregado
                ? { backgroundColor: '#198754' }
                : { backgroundColor: '#6c757d' },
            ]}
          >
            <Text style={styles.estadoBadgeText}>{EstadoPedido[pedido.estado]}</Text>
          </View>
        </View>

        <Text style={styles.subText}>
          Fecha: {new Date(pedido.fecha).toLocaleString('es-UY')}
        </Text>
        <Text style={styles.subText}>Cliente: {pedido.clienteNombre} ({pedido.clienteEmail})</Text>
        <Text style={styles.subText}>Método de pago: {pedido.metodoPago === 0 ? 'Tarjeta Simulada' : 'Transferencia'}</Text>
        <Text style={styles.subText}>
          Método de envío:{' '}
          {pedido.metodoEnvio === MetodoEnvio.RetiroEnLocal
            ? 'Retiro en el local'
            : pedido.metodoEnvio === MetodoEnvio.Estandar
            ? 'Estándar'
            : 'Express'}
        </Text>
        <Text style={styles.subText}>
          Entrega estimada: {new Date(pedido.fechaEstimada).toLocaleDateString('es-UY')}
        </Text>
        <Text style={styles.subText}>
          N° de seguimiento: {pedido.numeroSeguimiento || '—'}
        </Text>

        <Text style={styles.sectionTitle}>Dirección de Envío</Text>
        <Text style={styles.dirText}>{pedido.direccion}</Text>

        <Text style={styles.sectionTitle}>Productos</Text>
        {pedido.items.map((item, index) => {
          const esEntregado = pedido.estado === EstadoPedido.Entregado;
          return (
            <View key={index} style={styles.itemRow}>
              <TouchableOpacity
                style={{ flex: 1, marginRight: 10 }}
                onPress={() =>
                  onNavigate('ProductoDetalle', {
                    productoId: item.productoId,
                    origen: 'PedidoDetalle',
                    pedidoId: pedido.id,
                  })
                }
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                  <Text style={styles.itemNombreLink}>{item.nombreProducto}</Text>
                  <Text style={styles.itemVerLink}> ↗</Text>
                </View>
                <Text style={styles.itemQty}>
                  {item.cantidad} x $ {item.precioUnitario.toLocaleString('es-UY')}
                </Text>
                {esEntregado && (
                  <View style={styles.btnResenaPill}>
                    <Text style={styles.btnResenaPillText}>⭐ Dejar reseña</Text>
                  </View>
                )}
              </TouchableOpacity>
              <Text style={styles.itemSubtotal}>$ {item.subtotal.toLocaleString('es-UY')}</Text>
            </View>
          );
        })}

        <View style={styles.totalesSection}>
          <View style={styles.row}>
            <Text style={styles.label}>Subtotal:</Text>
            <Text style={styles.val}>$ {pedido.subtotal.toLocaleString('es-UY')}</Text>
          </View>
          {pedido.descuento > 0 && (
            <View style={styles.row}>
              <Text style={[styles.label, { color: '#198754' }]}>
                Descuento ({pedido.codigoCupon}):
              </Text>
              <Text style={[styles.val, { color: '#198754' }]}>
                - $ {pedido.descuento.toLocaleString('es-UY')}
              </Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Costo Envío:</Text>
            <Text style={styles.val}>$ {pedido.costoEnvio.toLocaleString('es-UY')}</Text>
          </View>

          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalVal}>$ {pedido.total.toLocaleString('es-UY')}</Text>
          </View>
        </View>

        {sePuedeCancelar && (
          <TouchableOpacity
            style={styles.btnCancelar}
            onPress={handleCancelar}
            disabled={cancelando}
          >
            <Text style={styles.btnCancelarText}>
              {cancelando ? 'Cancelando...' : 'Cancelar Pedido'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Sección de Gestión Exclusiva para Administrador */}
        {esAdmin && (
          <View style={styles.adminSection}>
            <Text style={styles.adminSectionTitle}>Gestión de Administrador</Text>

            {/* Acción de Avanzar Estado */}
            {siguienteEstado !== null ? (
              <View style={styles.adminCard}>
                <Text style={styles.adminCardLabel}>Cambiar Estado del Pedido</Text>
                <Text style={styles.adminCardDesc}>
                  El siguiente estado según el flujo es: <Text style={{ fontWeight: 'bold' }}>{EstadoPedido[siguienteEstado]}</Text>
                </Text>

                {siguienteEstado === EstadoPedido.Enviado && pedido.metodoEnvio !== MetodoEnvio.RetiroEnLocal && (
                  <View style={{ marginBottom: 10 }}>
                    <Text style={styles.inputLabel}>Número de seguimiento *</Text>
                    <TextInput
                      style={styles.input}
                      value={numeroSeguimiento}
                      onChangeText={setNumeroSeguimiento}
                      placeholder="Ej: UYU-982342"
                    />
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.btnAvanzar, guardandoAdmin && styles.btnDisabled]}
                  onPress={handleAvanzarEstado}
                  disabled={guardandoAdmin}
                >
                  {guardandoAdmin ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.btnAvanzarText}>
                      Marcar como {EstadoPedido[siguienteEstado]}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.adminInfoText}>
                Este pedido se encuentra en estado final ({EstadoPedido[pedido.estado]}).
              </Text>
            )}

            {/* Editar Datos del Envío */}
            {pedido.estado !== EstadoPedido.Entregado && pedido.estado !== EstadoPedido.Cancelado && (
              <View style={[styles.adminCard, { marginTop: 15 }]}>
                <Text style={styles.adminCardLabel}>Actualizar Datos del Envío</Text>

                <Text style={styles.inputLabel}>Número de seguimiento</Text>
                <TextInput
                  style={styles.input}
                  value={numeroSeguimiento}
                  onChangeText={setNumeroSeguimiento}
                  placeholder="Número de seguimiento"
                />

                <Text style={styles.inputLabel}>Fecha estimada (AAAA-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={fechaEstimada}
                  onChangeText={setFechaEstimada}
                  placeholder="Ej: 2026-12-20"
                />

                <TouchableOpacity
                  style={[styles.btnGuardarEnvio, guardandoAdmin && styles.btnDisabled]}
                  onPress={handleGuardarEnvio}
                  disabled={guardandoAdmin}
                >
                  <Text style={styles.btnGuardarEnvioText}>Guardar datos de envío</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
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
    padding: 20,
  },
  btnVolver: {
    marginBottom: 15,
  },
  btnVolverText: {
    color: '#0d6efd',
    fontSize: 15,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 6,
  },
  subText: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
    color: '#212529',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f5',
    paddingBottom: 4,
  },
  dirText: {
    fontSize: 14,
    color: '#6c757d',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  itemNombre: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212529',
  },
  itemNombreLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0d6efd',
  },
  itemVerLink: {
    fontSize: 14,
    color: '#0d6efd',
    fontWeight: 'bold',
  },
  btnResenaPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#ffc107',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 4,
  },
  btnResenaPillText: {
    color: '#664d03',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemQty: {
    fontSize: 12,
    color: '#6c757d',
  },
  itemSubtotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212529',
  },
  totalesSection: {
    marginTop: 15,
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    color: '#495057',
  },
  val: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#ced4da',
    paddingTop: 6,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#198754',
  },
  btnCancelar: {
    backgroundColor: '#dc3545',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 20,
  },
  btnCancelarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  errorText: {
    color: '#dc3545',
    marginBottom: 10,
  },
  headerPedidoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  estadoBadgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  estadoBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  adminSection: {
    marginTop: 25,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#dee2e6',
  },
  adminSectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0d6efd',
    marginBottom: 12,
  },
  adminCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  adminCardLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 4,
  },
  adminCardDesc: {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 10,
    color: '#212529',
  },
  btnAvanzar: {
    backgroundColor: '#0d6efd',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnAvanzarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  btnGuardarEnvio: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#0d6efd',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnGuardarEnvioText: {
    color: '#0d6efd',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  adminInfoText: {
    fontSize: 13,
    color: '#6c757d',
    fontStyle: 'italic',
  },
});
