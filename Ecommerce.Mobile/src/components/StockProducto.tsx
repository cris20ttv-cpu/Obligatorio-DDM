// Componente administrativo para consultar y registrar movimientos de stock.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiService } from '../services/api.service';
import { MovimientoDto, TipoMovimiento } from '../types/api.types';

// Contrato de propiedades recibidas por el componente StockProducto.
interface StockProductoProps {
  productoId: number;
  onStockActualizado: (nuevoStock: number) => void;
}

// Componente de stock: consulta movimientos y registra nuevos ajustes.
export const StockProducto: React.FC<StockProductoProps> = ({
  productoId,
  onStockActualizado,
}) => {
  // Estado local: conserva tipo, setTipo y permite actualizarlo con su setter.
  const [tipo, setTipo] = useState<TipoMovimiento>(TipoMovimiento.Ingreso);
  // Estado local: conserva cantidad, setCantidad y permite actualizarlo con su setter.
  const [cantidad, setCantidad] = useState<string>('');
  // Estado local: conserva motivo, setMotivo y permite actualizarlo con su setter.
  const [motivo, setMotivo] = useState<string>('');

  // Estado local: conserva movimientos, setMovimientos y permite actualizarlo con su setter.
  const [movimientos, setMovimientos] = useState<MovimientoDto[]>([]);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva guardando, setGuardando y permite actualizarlo con su setter.
  const [guardando, setGuardando] = useState<boolean>(false);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);

  // Consulta el historial de movimientos del producto.
  const cargarMovimientos = async () => {
    setLoading(true);
    setError(null);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const data = await apiService.listarMovimientosStockAdmin(productoId);
      setMovimientos(data);
      if (data.length > 0) {
        onStockActualizado(data[0].stockResultante);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar movimientos de stock.');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarMovimientos();
  }, [productoId]);

  // Valida cantidad y motivo, y registra el movimiento de stock.
  const handleRegistrar = async () => {
    const cantNum = parseInt(cantidad, 10);
    if (isNaN(cantNum) || cantNum === 0) {
      Alert.alert('Validación', 'Ingresa una cantidad válida diferente de 0.');
      return;
    }

    if (tipo === TipoMovimiento.Ingreso && cantNum <= 0) {
      Alert.alert('Validación', 'Un ingreso debe ser mayor a 0 unidades.');
      return;
    }

    if (!motivo.trim()) {
      Alert.alert(
        'Validación',
        tipo === TipoMovimiento.Ingreso
          ? 'El motivo es obligatorio en los ingresos (ej: compra de mercadería, recepción de proveedor).'
          : 'El motivo es obligatorio en los ajustes (ej: pérdida, rotura, inventario).'
      );
      return;
    }

    setGuardando(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.registrarMovimientoStockAdmin(productoId, {
        tipo,
        cantidad: cantNum,
        motivo: motivo.trim(),
      });

      Alert.alert('Éxito', 'Movimiento de stock registrado correctamente.');
      setCantidad('');
      setMotivo('');
      await cargarMovimientos();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo registrar el movimiento de stock.');
    } finally {
      setGuardando(false);
    }
  };

  // Construye el JSX visible que devuelve este componente.
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Movimientos de Stock</Text>
      <Text style={styles.subtitulo}>
        El stock no se edita directamente; se modifica registrando ingresos o ajustes con su motivo correspondiente.
      </Text>

      {/* Selector de Tipo */}
      <View style={styles.tipoContainer}>
        <TouchableOpacity
          style={[
            styles.tipoBtn,
            tipo === TipoMovimiento.Ingreso && styles.tipoBtnActiveIngreso,
          ]}
          onPress={() => setTipo(TipoMovimiento.Ingreso)}
        >
          <Text
            style={[
              styles.tipoBtnText,
              tipo === TipoMovimiento.Ingreso && styles.tipoBtnTextActive,
            ]}
          >
            Ingreso (suma)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tipoBtn,
            tipo === TipoMovimiento.Ajuste && styles.tipoBtnActiveAjuste,
          ]}
          onPress={() => setTipo(TipoMovimiento.Ajuste)}
        >
          <Text
            style={[
              styles.tipoBtnText,
              tipo === TipoMovimiento.Ajuste && styles.tipoBtnTextActive,
            ]}
          >
            Ajuste (+ o -)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Formulario */}
      <View style={styles.formRow}>
        <View style={styles.cantContainer}>
          <Text style={styles.label}>
            {tipo === TipoMovimiento.Ingreso ? 'Cantidad a ingresar' : 'Cantidad (+ o -)'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={tipo === TipoMovimiento.Ingreso ? 'Ej: 10' : 'Ej: -2 o 5'}
            value={cantidad}
            onChangeText={setCantidad}
            keyboardType="numbers-and-punctuation"
          />
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Motivo / Razón *</Text>
        <TextInput
          style={styles.input}
          placeholder={
            tipo === TipoMovimiento.Ajuste
              ? 'Ej: Rotura, pérdida, conteo de inventario...'
              : 'Ej: Recepción proveedor, compra de mercadería...'
          }
          value={motivo}
          onChangeText={setMotivo}
        />
      </View>

      <TouchableOpacity
        style={[styles.btnRegistrar, guardando && styles.btnDisabled]}
        onPress={handleRegistrar}
        disabled={guardando}
      >
        {guardando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnRegistrarText}>Registrar Movimiento</Text>
        )}
      </TouchableOpacity>

      {/* Historial de Movimientos */}
      <Text style={styles.historialTitulo}>Historial de Movimientos</Text>
      {loading ? (
        <ActivityIndicator size="small" color="#0d6efd" style={{ marginTop: 10 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : movimientos.length === 0 ? (
        <Text style={styles.emptyText}>No hay movimientos registrados para este producto.</Text>
      ) : (
        <View style={styles.tabla}>
          <View style={styles.tablaHeader}>
            <Text style={[styles.colHeader, { flex: 1.2 }]}>Fecha</Text>
            <Text style={[styles.colHeader, { flex: 1 }]}>Tipo</Text>
            <Text style={[styles.colHeader, { flex: 0.8, textAlign: 'right' }]}>Cant.</Text>
            <Text style={[styles.colHeader, { flex: 0.8, textAlign: 'right' }]}>Stock</Text>
            <Text style={[styles.colHeader, { flex: 1.5 }]}>Detalle / Motivo</Text>
          </View>
          {movimientos.map((m) => {
            const esPositivo = m.cantidad > 0;
            const tipoLabel =
              m.tipo === TipoMovimiento.Ingreso
                ? 'Ingreso'
                : m.tipo === TipoMovimiento.Venta
                ? 'Venta'
                : m.tipo === TipoMovimiento.Ajuste
                ? 'Ajuste'
                : 'Devolución';

            return (
              <View key={m.id} style={styles.tablaFila}>
                <Text style={[styles.colTexto, { flex: 1.2, fontSize: 11 }]}>
                  {new Date(m.fecha).toLocaleDateString('es-UY')}{' '}
                  {new Date(m.fecha).toLocaleTimeString('es-UY', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
                <Text style={[styles.colTexto, { flex: 1, fontWeight: '600' }]}>
                  {tipoLabel}
                </Text>
                <Text
                  style={[
                    styles.colTexto,
                    { flex: 0.8, textAlign: 'right', fontWeight: 'bold' },
                    esPositivo ? styles.textPositivo : styles.textNegativo,
                  ]}
                >
                  {esPositivo ? `+${m.cantidad}` : m.cantidad}
                </Text>
                <Text style={[styles.colTexto, { flex: 0.8, textAlign: 'right' }]}>
                  {m.stockResultante}
                </Text>
                <Text style={[styles.colTexto, { flex: 1.5, color: '#495057', fontSize: 11 }]}>
                  {m.motivo || '-'}
                  {m.pedidoId ? ` (Pedido #${m.pedidoId})` : ''}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

// Estilos visuales del componente creados con StyleSheet.
const styles = StyleSheet.create({
  container: {
    marginTop: 25,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  titulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 4,
  },
  subtitulo: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 14,
    lineHeight: 16,
  },
  tipoContainer: {
    flexDirection: 'row',
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    padding: 3,
    marginBottom: 12,
  },
  tipoBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 4,
  },
  tipoBtnActiveIngreso: {
    backgroundColor: '#198754',
  },
  tipoBtnActiveAjuste: {
    backgroundColor: '#fd7e14',
  },
  tipoBtnText: {
    fontSize: 13,
    color: '#495057',
    fontWeight: '500',
  },
  tipoBtnTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  formRow: {
    marginBottom: 10,
  },
  cantContainer: {
    flex: 1,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#212529',
  },
  btnRegistrar: {
    backgroundColor: '#0d6efd',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  btnRegistrarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  btnDisabled: {
    opacity: 0.7,
  },
  historialTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 10,
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
    paddingTop: 14,
  },
  tabla: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 6,
    overflow: 'hidden',
  },
  tablaHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f3f5',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  colHeader: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#495057',
  },
  tablaFila: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f5',
    alignItems: 'center',
  },
  colTexto: {
    fontSize: 12,
    color: '#212529',
  },
  textPositivo: {
    color: '#198754',
  },
  textNegativo: {
    color: '#dc3545',
  },
  emptyText: {
    color: '#6c757d',
    fontStyle: 'italic',
    fontSize: 13,
    marginTop: 5,
  },
  errorText: {
    color: '#dc3545',
    fontSize: 13,
    marginTop: 5,
  },
});
